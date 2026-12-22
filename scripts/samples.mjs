const now = '2026-05-07T14:30:00Z';
const paid_at = '2026-05-05T10:15:00Z';
const offer = { offer_id: 42, offer_name: 'Studio workshop' };
const customer = {
  customer_id: 710,
  customer_email: 'alex@example.com',
  customer_name: 'Alex Rivera',
  customer_first_name: 'Alex',
  customer_last_name: 'Rivera',
  currency: 'USD',
  total: 4900,
};
const invoice = {
  ...customer,
  invoice_id: 1203,
  invoice_ulid: '01KQW1A2B3C4D5E6F7G8H9J0KM',
  invoice_number: 'INV-1203',
  type: 'checkout',
};
const item = {
  product_id: 31,
  product_name: offer.offer_name,
  price_id: 92,
  price_name: 'Standard',
  description: 'Studio workshop ticket',
  quantity: 1,
  unit_amount: 4900,
  unit_amount_formatted: '49.00',
  total: 4900,
  total_formatted: '49.00',
  currency: 'USD',
};
const purchase = {
  mode: 'test',
  total_amount: '49.00',
  tax_total: 0,
  items_count: 1,
  line_items_summary: '1× Studio workshop',
  paid_at,
};
const paid = {
  ...invoice,
  ...purchase,
  stripe_customer_id: 'cus_example710',
  line_items: [
    {
      ...item,
      invoice_item_id: 1204,
      subtotal: 4900,
      discount_amount: 0,
      tax_amount: 0,
      gateway_product_id: 'prod_example31',
      gateway_price_id: 'price_example92',
    },
  ],
  parent_invoice_id: null,
  external_provider: 'stripe',
  external_id: 'in_example1203',
  session_properties: { source: 'newsletter' },
};
const upsell = {
  ...customer,
  total: 1500,
  invoice_id: 1205,
  invoice_ulid: '01KQW1A2B3C4D5E6F7G8H9J0KN',
  parent_invoice_id: invoice.invoice_id,
  parent_invoice_ulid: invoice.invoice_ulid,
};
const examples = {
  'checkout.completed': {
    ...customer,
    ...purchase,
    invoice_id: invoice.invoice_id,
    invoice_ulid: invoice.invoice_ulid,
    invoice_number: invoice.invoice_number,
    subtotal: 4900,
    line_items: [item],
    offer_id: offer.offer_id,
    session_id: 803,
  },
  'checkout.email_captured': {
    ...customer,
    ...offer,
    session_id: 803,
    session_uuid: 'e45ac426-b384-47ad-8cc6-8b183569d424',
    subtotal: 4900,
    resume_url: 'https://example.com/checkout/resume/803',
  },
  'invoice.payment_failed': {
    ...invoice,
    retry_url: 'https://example.com/invoices/1203/pay',
  },
  'invoice.paid': paid,
  'invoice.finalized': {
    ...invoice,
    due_at: '2026-05-21T14:30:00Z',
    finalized_at: now,
  },
  'invoice.voided': { ...invoice, reason: 'Duplicate invoice', voided_at: now },
  'invoice.refunded': {
    ...paid,
    ...offer,
    refund_id: 're_example1203',
    refund_amount: 4900,
    refund_amount_formatted: '49.00',
    refunded_total: 4900,
    refunded_total_formatted: '49.00',
    is_full_refund: true,
    refunded_at: now,
  },
  'upsell.created': { ...upsell, items_count: 1, session_id: 803 },
  'upsell.accepted': {
    ...upsell,
    invoice_number: 'INV-1205',
    tax_total: 0,
    paid_at: now,
  },
};

export function sampleData(key) {
  const example = examples[key];
  if (!example) throw new Error('Missing example for ' + key);
  const triggered_at = ['checkout.completed', 'invoice.paid'].includes(key)
    ? paid_at
    : now;
  return { ...example, triggered_at, event_type: key };
}
