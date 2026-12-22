import { createCustomApiCallAction } from '@activepieces/pieces-common';
import { plandalfAuth } from '../auth.js';
import { baseUrl, connectionHeaders } from '../api.js';

export const customApiCall = createCustomApiCallAction({
  auth: plandalfAuth,
  baseUrl: () => baseUrl,
  authMapping: async (auth, props) => {
    const path = props.url.url as string;
    if (
      !path.startsWith('/') ||
      path.startsWith('//') ||
      !new URL(baseUrl + path).href.startsWith(baseUrl + '/')
    ) {
      throw new Error('Enter a path relative to /api/v1 starting with /.');
    }
    if (
      Object.keys(props.headers ?? {}).some((key) =>
        /^(authorization|host)$/i.test(key.trim())
      )
    ) {
      throw new Error('Remove connection headers from the custom request.');
    }
    return connectionHeaders(auth.secret_text);
  },
  props: {
    url: {
      description: 'Path relative to ' + baseUrl + ', starting with /.',
      defaultValue: '/me',
    },
  },
});
