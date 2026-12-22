import { HttpMethod } from '@activepieces/pieces-common';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Store } from '@activepieces/pieces-framework';
import { request, settingsOnly } from '../api.js';

type Subscription = {
  endpointId: string;
  secret: string;
};

export async function subscribe(
  store: Store,
  apiKey: string,
  key: string,
  url: string,
  configuration: Record<string, unknown>
) {
  const { body } = await request<{ id: string | number; secret: string }>(
    apiKey,
    {
      method: HttpMethod.POST,
      path: '/automation/triggers/' + key + '/subscriptions',
      body: { url, configuration: settingsOnly(configuration) },
    }
  );
  if (!body.id) throw new Error('Missing Plandalf webhook endpoint ID.');
  if (!body.secret) throw new Error('Missing Plandalf webhook secret.');
  await store.put<Subscription>('subscription', {
    endpointId: String(body.id),
    secret: body.secret,
  });
}

export async function unsubscribe(apiKey: string, store: Store) {
  const subscription = await store.get<Subscription>('subscription');
  if (!subscription) return;
  await request(apiKey, {
    method: HttpMethod.DELETE,
    path: '/webhook_endpoints/' + encodeURIComponent(subscription.endpointId),
  });
  await store.delete('subscription');
}

export async function delivery(
  store: Store,
  payload: { headers: Record<string, string>; rawBody?: unknown }
) {
  const subscription = await store.get<Subscription>('subscription');
  const header = Object.entries(payload.headers).find(
    ([name]) => name.toLowerCase() === 'plandalf-signature'
  )?.[1];
  const match = header?.match(/^t=(\d+),v1=([a-f0-9]{64})$/);
  const { rawBody } = payload;
  if (
    !subscription?.secret ||
    !match ||
    Math.abs(Math.floor(Date.now() / 1000) - Number(match[1])) > 300 ||
    !(typeof rawBody === 'string' || Buffer.isBuffer(rawBody))
  ) {
    return [];
  }
  const expected = createHmac('sha256', subscription.secret)
    .update(match[1] + '.')
    .update(rawBody)
    .digest();
  if (!timingSafeEqual(expected, Buffer.from(match[2], 'hex'))) return [];

  const envelope = JSON.parse(rawBody.toString());
  return envelope?.data?.object == null ? [] : [envelope.data.object];
}

export async function samples(apiKey: string, key: string) {
  const { body } = await request<{ data: { payload: unknown }[] }>(apiKey, {
    method: HttpMethod.GET,
    path: '/automation/triggers/' + key + '/samples',
    queryParams: { limit: '1' },
  });
  return body.data.map((sample) => sample.payload);
}
