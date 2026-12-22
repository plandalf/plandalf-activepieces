import { readFileSync, writeFileSync } from 'node:fs';
import { sampleData } from './samples.mjs';

const source = new URL('../catalog.json', import.meta.url);
const catalog = JSON.parse(
  readFileSync(process.env.PLANDALF_CATALOG || source)
);
const quote = (value) => JSON.stringify(value).replaceAll(' \u2014 ', ', ');

const help = {
  ref: 'A unique identifier for the participant. If you enter an email address, it also fills the email field.',
  wait: 'When the wait ends, the trigger fires only if the visitor still has not paid.',
  skip_gdpr:
    'Skip visitors in the EU, EEA or UK and visitors whose country is unknown. Location alone cannot establish consent.',
};

function field(prop) {
  const config = {
    displayName: prop.label,
    required: prop.required,
    description:
      [
        prop.description,
        help[prop.key] ?? prop.help,
        prop.placeholder &&
          !prop.placeholder.includes('{{') &&
          'Example: ' + prop.placeholder,
      ]
        .filter(Boolean)
        .join('\n\n') || undefined,
    defaultValue: prop.default,
    options: prop.options && { options: prop.options },
  };
  let kind = {
    string: 'ShortText',
    email: 'ShortText',
    text: 'LongText',
    boolean: 'Checkbox',
    select: 'StaticDropdown',
  }[prop.type];
  if (!kind) throw new Error('Unknown type ' + prop.type);
  const lines = Object.entries(config)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => k + ': ' + quote(v));
  if (prop.dynamic) {
    const [resource, format] = prop.dynamicSource.split('.');
    if (
      format !== 'id,name' ||
      !catalog.resources.some((r) => r.key === resource)
    )
      throw new Error(prop.dynamicSource);
    kind = prop.multiple ? 'MultiSelectDropdown' : 'Dropdown';
    lines.push(
      'auth: plandalfAuth',
      'refreshers: []',
      `options: async ({ auth }) => choices(auth?.secret_text, ${quote(resource)})`
    );
  }
  return `      ${prop.key}: Property.${kind}({
        ${lines.join(',\n        ')},
      }),`;
}

function step(item, trigger) {
  const key = quote(item.key);
  return `  ${trigger ? 'createTrigger' : 'createAction'}({
    auth: plandalfAuth,
    name: ${quote(item.key.replaceAll('.', '_'))},
    displayName: ${quote(item.label)},
    description: ${quote(item.description)},
    props: {
${item.props.map(field).join('\n')}
    },
${
  trigger
    ? `    type: TriggerStrategy.WEBHOOK,
    sampleData: ${JSON.stringify(sampleData(item.key), null, 2).replaceAll('\n', '\n    ')},
    async onEnable({ auth, webhookUrl, propsValue, store }) {
      await subscribe(store, auth.secret_text, ${key}, webhookUrl, propsValue);
    },
    async onDisable({ auth, store }) {
      await unsubscribe(auth.secret_text, store);
    },
    async test({ auth }) {
      return samples(auth.secret_text, ${key});
    },
    async run({ store, payload }) {
      return delivery(store, payload);
    },`
    : `    async run({ auth, propsValue }) {
      return runAction(auth.secret_text, ${key}, propsValue);
    },`
}
  }),`;
}

for (const group of ['actions', 'triggers']) {
  const trigger = group === 'triggers';
  const source = `// Generated file, do not edit by hand
import { ${trigger ? 'createTrigger, TriggerStrategy' : 'createAction'}, Property } from '@activepieces/pieces-framework';
import { plandalfAuth } from '../auth.js';
import { choices } from '../api.js';
${trigger ? "import { delivery, samples, subscribe, unsubscribe } from './webhook.js';" : "import { runAction } from './run.js';"}

export const ${group} = [
${catalog[group].map((item) => step(item, trigger)).join('\n')}
];
`;
  const file = new URL(
    `../src/lib/${group}/generated.ts`,
    import.meta.url
  );
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8') !== source)
      throw new Error('Regenerate ' + group);
  } else writeFileSync(file, source);
}
