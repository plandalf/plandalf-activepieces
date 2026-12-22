import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const catalog = JSON.parse(readFileSync(new URL('../catalog.json', import.meta.url)));
registerHooks({
  resolve(name, context, next) {
    if (name.startsWith('.') && context.parentURL?.includes('/src/') && !context.parentURL.includes('/node_modules/')) name = name.replace(/\.js$/, '.ts');
    return next(name, context);
  },
});
const { plandalf: piece } = await import('../src/index.ts');
const { httpClient } = await import('@activepieces/pieces-common');
const plandalf = { triggers: Object.values(piece.triggers()), actions: Object.values(piece.actions()) };
const auth = { type: 'SECRET_TEXT', secret_text: 'fixture' };
const base = 'https://admin.plandalf.dev/api/v1';
function expectRequest(method, path, response) {
  const calls = [];
  httpClient.sendRequest = async (request) => {
    calls.push(request);
    assert.equal(request.headers.Authorization, 'Bearer fixture');
    assert.equal(request.url, base + path);
    assert.equal(request.method, method);
    return { body: response, status: 200 };
  };
  return () => {
    assert.equal(calls.length, 1);
    return calls[0];
  };
}

test('generated modules match the catalog', () => {
  execFileSync(process.execPath, ['scripts/generate.mjs', '--check'], { cwd: new URL('../', import.meta.url) });
  assert.equal(plandalf.triggers.length, 9);
  assert.equal(plandalf.actions.length, 5);
  for (const group of ['triggers', 'actions']) {
    catalog[group].forEach((item, index) => {
      const step = plandalf[group][index];
      assert.equal(step.name, item.key.replaceAll('.', '_'));
      assert.equal(step.displayName, item.label);
      assert.equal(
        step.description,
        item.description.replaceAll(' \u2014 ', ', ')
      );
      assert.deepEqual(Object.keys(step.props), [
        ...item.props.map((p) => p.key),
      ]);
      for (const field of item.props) {
        const prop = step.props[field.key];
        assert.equal(prop.required, field.required);
        assert.equal(prop.displayName, field.label);
        assert.equal(prop.defaultValue, field.default);
        if (field.options)
          assert.deepEqual(prop.options.options, field.options);
        if (field.dynamic)
          assert.equal(
            prop.type,
            field.multiple ? 'MULTI_SELECT_DROPDOWN' : 'DROPDOWN'
          );
      }
    });
  }
});

const secret = 'whsec_example';
function signed(rawBody, timestamp = Math.floor(Date.now() / 1000)) {
  const digest = createHmac('sha256', secret)
    .update(timestamp + '.')
    .update(rawBody)
    .digest('hex');
  return {
    rawBody,
    headers: { 'plandalf-signature': 't=' + timestamp + ',v1=' + digest },
  };
}

for (const [i, item] of catalog.triggers.entries())
  test(item.key + ' subscription, delivery, test and cleanup', async () => {
    const step = plandalf.triggers[i];
    assert.equal(step.type, 'WEBHOOK');
    const object = step.sampleData;
    assert.equal(object.event_type, item.key);
    assert.match(object.customer_email, /@example\.com$/);
    assert.ok(object.total > 0);
    assert.ok(object.invoice_ulid || object.session_uuid);
    const rawBody = JSON.stringify({ data: { object } }, null, 2);
    const store = new Map();
    store.put = store.set;
    const webhookUrl = 'https://hooks.example.org/event';
    const path = '/automation/triggers/' + item.key;
    for (let round = 0; round < 2; round++) {
      const configuration = { offer: ['a'] };
      const check = expectRequest('POST', path + '/subscriptions', {
        id: 73,
        secret,
      });
      await step.onEnable({
        auth,
        store,
        webhookUrl,
        // Activepieces adds the connection to the settings; it must not reach Plandalf.
        propsValue: { ...configuration, auth },
      });
      assert.deepEqual(check().body, {
        url: webhookUrl,
        configuration,
      });
      assert.deepEqual(store.get('subscription'), {
        endpointId: '73',
        secret,
      });
      assert.deepEqual(
        await step.run({
          store,
          payload: {
            ...signed(rawBody),
            body: { data: { object: 'tampered' } },
          },
        }),
        [object]
      );
      let deletes = 0;
      httpClient.sendRequest = async ({ headers, method, url }) => {
        assert.equal(method, 'DELETE');
        assert.equal(url, base + '/webhook_endpoints/73');
        assert.equal(headers.Authorization, 'Bearer fixture');
        if (++deletes === 1) throw new Error('Temporary outage');
      };
      await assert.rejects(step.onDisable({ auth, store }), /Temporary outage/);
      assert.ok(store.has('subscription'));
      await step.onDisable({ auth, store });
      await step.onDisable({ auth, store });
      assert.equal(deletes, 2);
      assert.equal(store.size, 0);
      assert.deepEqual(await step.run({ store, payload: signed(rawBody) }), []);
    }
    const get = expectRequest('GET', path + '/samples', {
      data: [{ payload: object }],
    });
    assert.deepEqual(await step.test({ auth }), [object]);
    assert.deepEqual(get().queryParams, { limit: '1' });
  });

for (const [i, item] of catalog.actions.entries())
  test(item.key + ' input and failures', async () => {
    const path = '/automation/actions/' + item.key;
    const propsValue = Object.fromEntries(
      item.props.map((p) => [p.key, p.default ?? 'sample'])
    );
    const run = () => plandalf.actions[i].run({ auth, propsValue: { ...propsValue, auth } });
    const check = expectRequest('POST', path, { ok: true });
    assert.deepEqual(await run(), { ok: true });
    assert.deepEqual(check().body, { input: propsValue });
    expectRequest('POST', path, { skipped: true, reason: 'already enrolled' });
    await assert.rejects(run, /already enrolled/);
    expectRequest('POST', path, { status: 'failed', error: 'mail failed' });
    await assert.rejects(run, /mail failed/);
  });

test('resource dropdowns use label and value', async () => {
  for (const group of ['actions', 'triggers'])
    for (const [i, item] of catalog[group].entries())
      for (const field of item.props.filter((p) => p.dynamic)) {
        const check = expectRequest(
          'GET',
          '/automation/resources/' + field.dynamicSource.split('.')[0],
          { data: [{ label: 'One', value: 1 }] }
        );
        const { options } = await plandalf[group][i].props[field.key].options({
          auth,
        });
        assert.deepEqual(options, [{ label: 'One', value: '1' }]);
        check();
      }
});

test('verify exact bytes, signature, timestamp and header casing', async () => {
  const store = new Map([['subscription', { secret }]]);
  const run = (payload) => plandalf.triggers[0].run({ store, payload });
  const rawBody = '{"data":{"object":{"name":"Café"}}}';
  const valid = signed(rawBody);
  const header = valid.headers['plandalf-signature'];
  assert.deepEqual(
    await run({
      rawBody: Buffer.from(rawBody),
      headers: { 'Plandalf-Signature': header },
    }),
    [{ name: 'Café' }]
  );
  for (const payload of [
    { ...valid, rawBody: rawBody + ' ' },
    { ...valid, rawBody: undefined, body: JSON.parse(rawBody) },
    { rawBody, headers: {} },
    { rawBody, headers: { 'plandalf-signature': header.slice(0, -1) } },
    signed(rawBody, Math.floor(Date.now() / 1000) - 301),
    signed(rawBody, Math.floor(Date.now() / 1000) + 600),
  ])
    assert.deepEqual(await run(payload), []);
  store.set('subscription', { secret: 'different' });
  assert.deepEqual(await run(valid), []);
});

test('connection check accepts a working key and refuses a bad one', async () => {
  httpClient.sendRequest = async ({ url, headers }) => {
    assert.equal(url, base + '/me');
    if (headers.Authorization !== 'Bearer good') throw new Error('401');
    return { body: {} };
  };
  assert.deepEqual(await piece.auth.validate({ auth: 'good' }), { valid: true });
  assert.equal((await piece.auth.validate({ auth: 'bad' })).valid, false);
});

test('custom API call stays on the Plandalf API', async () => {
  const custom = plandalf.actions.at(-1);
  const calls = [];
  httpClient.sendRequest = async (request) => {
    calls.push(request);
    return { status: 200, body: { ok: true } };
  };
  const run = (url, headers = {}) =>
    custom.run({ auth, propsValue: { url: { url }, method: 'GET', headers, queryParams: {}, failsafe: false } });
  await run('/me');
  assert.equal(calls[0].url, base + '/me');
  assert.equal(calls[0].headers.Authorization, 'Bearer fixture');
  for (const url of ['https://example.org', '//example.org', '/../other']) await assert.rejects(run(url), /relative/);
  for (const key of ['authorization', 'Host']) await assert.rejects(run('/me', { [key]: 'x' }), /connection headers/);
  assert.equal(calls.length, 1);
});

test('the bundle loads on its own and describes the piece', () => {
  const file = new URL('../dist/src/index.js', import.meta.url);
  const metadata = createRequire(import.meta.url)(fileURLToPath(file)).plandalf.metadata();
  assert.equal(metadata.displayName, 'Plandalf');
  assert.equal(Object.keys(metadata.triggers).length, 9);
  assert.equal(Object.keys(metadata.actions).length, 5);
  const manifest = JSON.parse(readFileSync(new URL('../dist/package.json', import.meta.url)));
  assert.equal(manifest.dependencies, undefined);
});

test('a subscription without a secret is rejected', async () => {
  expectRequest(
    'POST',
    '/automation/triggers/checkout.completed/subscriptions',
    { id: 1 }
  );
  await assert.rejects(
    plandalf.triggers[0].onEnable({ auth, propsValue: {} }),
    /secret/
  );
});

test('receipt describes the order field', () => {
  assert.match(
    plandalf.actions.find((a) => a.name === 'send_receipt').props.order_uuid
      .description,
    /UUID of the order/
  );
});
