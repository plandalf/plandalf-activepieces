import { HttpMethod } from '@activepieces/pieces-common';
import { request, settingsOnly } from '../api.js';

type Result = {
  skipped?: boolean;
  status?: string;
  reason?: string;
  error?: string;
  message?: string;
};

export async function runAction(
  apiKey: string,
  key: string,
  input: Record<string, unknown>
) {
  const { body } = await request<Result>(apiKey, {
    method: HttpMethod.POST,
    path: '/automation/actions/' + key,
    body: { input: settingsOnly(input) },
  });
  if (body.skipped === true || body.status === 'failed') {
    throw new Error(
      body.reason ||
        body.error ||
        body.message ||
        'Plandalf could not run ' + key
    );
  }
  return body;
}
