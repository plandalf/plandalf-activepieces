import { createPiece } from '@activepieces/pieces-framework';
import { PieceCategory } from '@activepieces/shared';
import { plandalfAuth } from './lib/auth.js';
import { triggers } from './lib/triggers/generated.js';
import { actions } from './lib/actions/generated.js';
import { customApiCall } from './lib/actions/custom.js';

export const plandalf = createPiece({
  displayName: 'Plandalf',
  description: 'Automate checkout, invoice, upsell and partner workflows.',
  minimumSupportedRelease: '0.88.2',
  logoUrl: 'https://admin.plandalf.dev/favicon-192x192.png',
  authors: ['plandalf'],
  categories: [PieceCategory.COMMERCE, PieceCategory.PAYMENT_PROCESSING],
  auth: plandalfAuth,
  triggers,
  actions: [...actions, customApiCall],
});
