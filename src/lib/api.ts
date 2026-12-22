import { httpClient, HttpMethod } from '@activepieces/pieces-common';

export const baseUrl = 'https://admin.plandalf.dev/api/v1';

type Request = {
  method: HttpMethod;
  path: string;
  body?: unknown;
  queryParams?: Record<string, string>;
};

export function connectionHeaders(apiKey: string) {
  return { Authorization: 'Bearer ' + apiKey, Accept: 'application/json' };
}

/** Activepieces puts the connection in a step's settings. Only the settings go to Plandalf, never the API key. */
export function settingsOnly({ auth: _connection, ...settings }: Record<string, unknown>) {
  return settings;
}

export async function request<T>(apiKey: string, options: Request) {
  const { path, method, body, queryParams } = options;
  return httpClient.sendRequest<T>({
    method,
    url: baseUrl + path,
    body,
    queryParams,
    headers: connectionHeaders(apiKey),
  });
}

export async function choices(apiKey: string | undefined, resource: string) {
  if (!apiKey)
    return {
      disabled: true,
      placeholder: 'Connect Plandalf first',
      options: [],
    };
  const { body } = await request<{
    data: { label: string; value: string | number }[];
  }>(apiKey, {
    method: HttpMethod.GET,
    path: '/automation/resources/' + resource,
  });
  return {
    disabled: false,
    options: body.data.map(({ label, value }) => ({
      label,
      value: String(value),
    })),
  };
}
