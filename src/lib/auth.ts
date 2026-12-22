import { HttpMethod, httpClient } from '@activepieces/pieces-common';
import { PieceAuth } from '@activepieces/pieces-framework';

export const plandalfAuth = PieceAuth.SecretText({
  displayName: 'API key',
  description:
    'In Plandalf, open Settings, then API Keys. A test key works with test purchases and a live key with live ones.',
  required: true,
  validate: async ({ auth }) => {
    try {
      await httpClient.sendRequest({
        method: HttpMethod.GET,
        url: 'https://admin.plandalf.dev/api/v1/me',
        headers: { Authorization: 'Bearer ' + auth, Accept: 'application/json' },
      });
      return { valid: true };
    } catch {
      return { valid: false, error: 'Plandalf did not accept this API key.' };
    }
  },
});
