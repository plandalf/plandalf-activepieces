// Generated file, do not edit by hand
import { createTrigger, TriggerStrategy, Property } from '@activepieces/pieces-framework';
import { plandalfAuth } from '../auth.js';
import { choices } from '../api.js';
import { delivery, samples, subscribe, unsubscribe } from './webhook.js';

export const triggers = [
  createTrigger({
    auth: plandalfAuth,
    name: "checkout_completed",
    displayName: "Checkout Completed",
    description: "Triggers when a customer completes a main checkout and the invoice is paid.",
    props: {
      offer: Property.MultiSelectDropdown({
        displayName: "Offer",
        required: false,
        description: "Restrict to specific offers (leave empty for all).",
        auth: plandalfAuth,
        refreshers: [],
        options: async ({ auth }) => choices(auth?.secret_text, "offer"),
      }),
    },
    type: TriggerStrategy.WEBHOOK,
    sampleData: {
      "customer_id": 710,
      "customer_email": "alex@example.com",
      "customer_name": "Alex Rivera",
      "customer_first_name": "Alex",
      "customer_last_name": "Rivera",
      "currency": "USD",
      "total": 4900,
      "mode": "test",
      "total_amount": "49.00",
      "tax_total": 0,
      "items_count": 1,
      "line_items_summary": "1× Studio workshop",
      "paid_at": "2026-05-05T10:15:00Z",
      "invoice_id": 1203,
      "invoice_ulid": "01KQW1A2B3C4D5E6F7G8H9J0KM",
      "invoice_number": "INV-1203",
      "subtotal": 4900,
      "line_items": [
        {
          "product_id": 31,
          "product_name": "Studio workshop",
          "price_id": 92,
          "price_name": "Standard",
          "description": "Studio workshop ticket",
          "quantity": 1,
          "unit_amount": 4900,
          "unit_amount_formatted": "49.00",
          "total": 4900,
          "total_formatted": "49.00",
          "currency": "USD"
        }
      ],
      "offer_id": 42,
      "session_id": 803,
      "triggered_at": "2026-05-05T10:15:00Z",
      "event_type": "checkout.completed"
    },
    async onEnable({ auth, webhookUrl, propsValue, store }) {
      await subscribe(store, auth.secret_text, "checkout.completed", webhookUrl, propsValue);
    },
    async onDisable({ auth, store }) {
      await unsubscribe(auth.secret_text, store);
    },
    async test({ auth }) {
      return samples(auth.secret_text, "checkout.completed");
    },
    async run({ store, payload }) {
      return delivery(store, payload);
    },
  }),
  createTrigger({
    auth: plandalfAuth,
    name: "checkout_email_captured",
    displayName: "Cart Abandoned",
    description: "Fires after a configurable wait if the visitor identified themselves at checkout but never paid. Add Send Email (and more Delay / Email pairs for a drip series) to follow up.",
    props: {
      wait: Property.StaticDropdown({
        displayName: "Wait before sending",
        required: true,
        description: "How long to give the visitor to finish paying before this counts as abandoned.\n\nWhen the wait ends, the trigger fires only if the visitor still has not paid.",
        defaultValue: "1800",
        options: {"options":[{"value":"300","label":"5 minutes"},{"value":"1800","label":"30 minutes"},{"value":"3600","label":"1 hour"},{"value":"21600","label":"6 hours"},{"value":"86400","label":"24 hours"},{"value":"259200","label":"3 days"},{"value":"604800","label":"7 days"}]},
      }),
      offer: Property.MultiSelectDropdown({
        displayName: "Offer",
        required: false,
        description: "Restrict to specific offers (leave empty for all).",
        auth: plandalfAuth,
        refreshers: [],
        options: async ({ auth }) => choices(auth?.secret_text, "offer"),
      }),
      skip_gdpr: Property.Checkbox({
        displayName: "Skip GDPR-region visitors",
        required: false,
        description: "Skip visitors in the EU, EEA or UK and visitors whose country is unknown. Location alone cannot establish consent.",
        defaultValue: false,
      }),
    },
    type: TriggerStrategy.WEBHOOK,
    sampleData: {
      "customer_id": 710,
      "customer_email": "alex@example.com",
      "customer_name": "Alex Rivera",
      "customer_first_name": "Alex",
      "customer_last_name": "Rivera",
      "currency": "USD",
      "total": 4900,
      "offer_id": 42,
      "offer_name": "Studio workshop",
      "session_id": 803,
      "session_uuid": "e45ac426-b384-47ad-8cc6-8b183569d424",
      "subtotal": 4900,
      "resume_url": "https://example.com/checkout/resume/803",
      "triggered_at": "2026-05-07T14:30:00Z",
      "event_type": "checkout.email_captured"
    },
    async onEnable({ auth, webhookUrl, propsValue, store }) {
      await subscribe(store, auth.secret_text, "checkout.email_captured", webhookUrl, propsValue);
    },
    async onDisable({ auth, store }) {
      await unsubscribe(auth.secret_text, store);
    },
    async test({ auth }) {
      return samples(auth.secret_text, "checkout.email_captured");
    },
    async run({ store, payload }) {
      return delivery(store, payload);
    },
  }),
  createTrigger({
    auth: plandalfAuth,
    name: "invoice_payment_failed",
    displayName: "Cart Recovery",
    description: "Fires when a customer payment fails (card declined, abandoned 3DS, etc). Add Send Email with the retry URL to recover the sale, tip: add a Delay step (1–24h) before the email so the customer has time to retry on their own.",
    props: {
      offer: Property.MultiSelectDropdown({
        displayName: "Offer",
        required: false,
        description: "Restrict to specific offers (leave empty for all).",
        auth: plandalfAuth,
        refreshers: [],
        options: async ({ auth }) => choices(auth?.secret_text, "offer"),
      }),
    },
    type: TriggerStrategy.WEBHOOK,
    sampleData: {
      "customer_id": 710,
      "customer_email": "alex@example.com",
      "customer_name": "Alex Rivera",
      "customer_first_name": "Alex",
      "customer_last_name": "Rivera",
      "currency": "USD",
      "total": 4900,
      "invoice_id": 1203,
      "invoice_ulid": "01KQW1A2B3C4D5E6F7G8H9J0KM",
      "invoice_number": "INV-1203",
      "type": "checkout",
      "retry_url": "https://example.com/invoices/1203/pay",
      "triggered_at": "2026-05-07T14:30:00Z",
      "event_type": "invoice.payment_failed"
    },
    async onEnable({ auth, webhookUrl, propsValue, store }) {
      await subscribe(store, auth.secret_text, "invoice.payment_failed", webhookUrl, propsValue);
    },
    async onDisable({ auth, store }) {
      await unsubscribe(auth.secret_text, store);
    },
    async test({ auth }) {
      return samples(auth.secret_text, "invoice.payment_failed");
    },
    async run({ store, payload }) {
      return delivery(store, payload);
    },
  }),
  createTrigger({
    auth: plandalfAuth,
    name: "invoice_paid",
    displayName: "Invoice Paid",
    description: "Triggers every time an invoice is paid (checkouts, upsells, renewals, admin invoices).",
    props: {
      offer: Property.MultiSelectDropdown({
        displayName: "Offer",
        required: false,
        description: "Restrict to specific offers (leave empty for all).",
        auth: plandalfAuth,
        refreshers: [],
        options: async ({ auth }) => choices(auth?.secret_text, "offer"),
      }),
    },
    type: TriggerStrategy.WEBHOOK,
    sampleData: {
      "customer_id": 710,
      "customer_email": "alex@example.com",
      "customer_name": "Alex Rivera",
      "customer_first_name": "Alex",
      "customer_last_name": "Rivera",
      "currency": "USD",
      "total": 4900,
      "invoice_id": 1203,
      "invoice_ulid": "01KQW1A2B3C4D5E6F7G8H9J0KM",
      "invoice_number": "INV-1203",
      "type": "checkout",
      "mode": "test",
      "total_amount": "49.00",
      "tax_total": 0,
      "items_count": 1,
      "line_items_summary": "1× Studio workshop",
      "paid_at": "2026-05-05T10:15:00Z",
      "stripe_customer_id": "cus_example710",
      "line_items": [
        {
          "product_id": 31,
          "product_name": "Studio workshop",
          "price_id": 92,
          "price_name": "Standard",
          "description": "Studio workshop ticket",
          "quantity": 1,
          "unit_amount": 4900,
          "unit_amount_formatted": "49.00",
          "total": 4900,
          "total_formatted": "49.00",
          "currency": "USD",
          "invoice_item_id": 1204,
          "subtotal": 4900,
          "discount_amount": 0,
          "tax_amount": 0,
          "gateway_product_id": "prod_example31",
          "gateway_price_id": "price_example92"
        }
      ],
      "parent_invoice_id": null,
      "external_provider": "stripe",
      "external_id": "in_example1203",
      "session_properties": {
        "source": "newsletter"
      },
      "triggered_at": "2026-05-05T10:15:00Z",
      "event_type": "invoice.paid"
    },
    async onEnable({ auth, webhookUrl, propsValue, store }) {
      await subscribe(store, auth.secret_text, "invoice.paid", webhookUrl, propsValue);
    },
    async onDisable({ auth, store }) {
      await unsubscribe(auth.secret_text, store);
    },
    async test({ auth }) {
      return samples(auth.secret_text, "invoice.paid");
    },
    async run({ store, payload }) {
      return delivery(store, payload);
    },
  }),
  createTrigger({
    auth: plandalfAuth,
    name: "invoice_finalized",
    displayName: "Invoice Finalized",
    description: "Triggers when a draft invoice is finalized and ready for payment.",
    props: {
      offer: Property.MultiSelectDropdown({
        displayName: "Offer",
        required: false,
        description: "Restrict to specific offers (leave empty for all).",
        auth: plandalfAuth,
        refreshers: [],
        options: async ({ auth }) => choices(auth?.secret_text, "offer"),
      }),
    },
    type: TriggerStrategy.WEBHOOK,
    sampleData: {
      "customer_id": 710,
      "customer_email": "alex@example.com",
      "customer_name": "Alex Rivera",
      "customer_first_name": "Alex",
      "customer_last_name": "Rivera",
      "currency": "USD",
      "total": 4900,
      "invoice_id": 1203,
      "invoice_ulid": "01KQW1A2B3C4D5E6F7G8H9J0KM",
      "invoice_number": "INV-1203",
      "type": "checkout",
      "due_at": "2026-05-21T14:30:00Z",
      "finalized_at": "2026-05-07T14:30:00Z",
      "triggered_at": "2026-05-07T14:30:00Z",
      "event_type": "invoice.finalized"
    },
    async onEnable({ auth, webhookUrl, propsValue, store }) {
      await subscribe(store, auth.secret_text, "invoice.finalized", webhookUrl, propsValue);
    },
    async onDisable({ auth, store }) {
      await unsubscribe(auth.secret_text, store);
    },
    async test({ auth }) {
      return samples(auth.secret_text, "invoice.finalized");
    },
    async run({ store, payload }) {
      return delivery(store, payload);
    },
  }),
  createTrigger({
    auth: plandalfAuth,
    name: "invoice_voided",
    displayName: "Invoice Voided",
    description: "Triggers when an invoice is voided (cancelled without payment).",
    props: {
      offer: Property.MultiSelectDropdown({
        displayName: "Offer",
        required: false,
        description: "Restrict to specific offers (leave empty for all).",
        auth: plandalfAuth,
        refreshers: [],
        options: async ({ auth }) => choices(auth?.secret_text, "offer"),
      }),
    },
    type: TriggerStrategy.WEBHOOK,
    sampleData: {
      "customer_id": 710,
      "customer_email": "alex@example.com",
      "customer_name": "Alex Rivera",
      "customer_first_name": "Alex",
      "customer_last_name": "Rivera",
      "currency": "USD",
      "total": 4900,
      "invoice_id": 1203,
      "invoice_ulid": "01KQW1A2B3C4D5E6F7G8H9J0KM",
      "invoice_number": "INV-1203",
      "type": "checkout",
      "reason": "Duplicate invoice",
      "voided_at": "2026-05-07T14:30:00Z",
      "triggered_at": "2026-05-07T14:30:00Z",
      "event_type": "invoice.voided"
    },
    async onEnable({ auth, webhookUrl, propsValue, store }) {
      await subscribe(store, auth.secret_text, "invoice.voided", webhookUrl, propsValue);
    },
    async onDisable({ auth, store }) {
      await unsubscribe(auth.secret_text, store);
    },
    async test({ auth }) {
      return samples(auth.secret_text, "invoice.voided");
    },
    async run({ store, payload }) {
      return delivery(store, payload);
    },
  }),
  createTrigger({
    auth: plandalfAuth,
    name: "invoice_refunded",
    displayName: "Invoice Refunded",
    description: "Triggers when a paid invoice is refunded. Use it to remove access in your other apps.",
    props: {
      offer: Property.MultiSelectDropdown({
        displayName: "Offer",
        required: false,
        description: "Restrict to specific offers (leave empty for all).",
        auth: plandalfAuth,
        refreshers: [],
        options: async ({ auth }) => choices(auth?.secret_text, "offer"),
      }),
      full_refunds_only: Property.Checkbox({
        displayName: "Full refunds only",
        required: false,
        description: "Only run once the invoice has been refunded in full. Turn off to also run on partial refunds, e.g. to alert your team about every refund.",
        defaultValue: true,
      }),
    },
    type: TriggerStrategy.WEBHOOK,
    sampleData: {
      "customer_id": 710,
      "customer_email": "alex@example.com",
      "customer_name": "Alex Rivera",
      "customer_first_name": "Alex",
      "customer_last_name": "Rivera",
      "currency": "USD",
      "total": 4900,
      "invoice_id": 1203,
      "invoice_ulid": "01KQW1A2B3C4D5E6F7G8H9J0KM",
      "invoice_number": "INV-1203",
      "type": "checkout",
      "mode": "test",
      "total_amount": "49.00",
      "tax_total": 0,
      "items_count": 1,
      "line_items_summary": "1× Studio workshop",
      "paid_at": "2026-05-05T10:15:00Z",
      "stripe_customer_id": "cus_example710",
      "line_items": [
        {
          "product_id": 31,
          "product_name": "Studio workshop",
          "price_id": 92,
          "price_name": "Standard",
          "description": "Studio workshop ticket",
          "quantity": 1,
          "unit_amount": 4900,
          "unit_amount_formatted": "49.00",
          "total": 4900,
          "total_formatted": "49.00",
          "currency": "USD",
          "invoice_item_id": 1204,
          "subtotal": 4900,
          "discount_amount": 0,
          "tax_amount": 0,
          "gateway_product_id": "prod_example31",
          "gateway_price_id": "price_example92"
        }
      ],
      "parent_invoice_id": null,
      "external_provider": "stripe",
      "external_id": "in_example1203",
      "session_properties": {
        "source": "newsletter"
      },
      "offer_id": 42,
      "offer_name": "Studio workshop",
      "refund_id": "re_example1203",
      "refund_amount": 4900,
      "refund_amount_formatted": "49.00",
      "refunded_total": 4900,
      "refunded_total_formatted": "49.00",
      "is_full_refund": true,
      "refunded_at": "2026-05-07T14:30:00Z",
      "triggered_at": "2026-05-07T14:30:00Z",
      "event_type": "invoice.refunded"
    },
    async onEnable({ auth, webhookUrl, propsValue, store }) {
      await subscribe(store, auth.secret_text, "invoice.refunded", webhookUrl, propsValue);
    },
    async onDisable({ auth, store }) {
      await unsubscribe(auth.secret_text, store);
    },
    async test({ auth }) {
      return samples(auth.secret_text, "invoice.refunded");
    },
    async run({ store, payload }) {
      return delivery(store, payload);
    },
  }),
  createTrigger({
    auth: plandalfAuth,
    name: "upsell_created",
    displayName: "Upsell Created",
    description: "Triggers when a new upsell invoice is created post-checkout.",
    props: {
      offer: Property.MultiSelectDropdown({
        displayName: "Offer",
        required: false,
        description: "Restrict to specific offers (leave empty for all).",
        auth: plandalfAuth,
        refreshers: [],
        options: async ({ auth }) => choices(auth?.secret_text, "offer"),
      }),
    },
    type: TriggerStrategy.WEBHOOK,
    sampleData: {
      "customer_id": 710,
      "customer_email": "alex@example.com",
      "customer_name": "Alex Rivera",
      "customer_first_name": "Alex",
      "customer_last_name": "Rivera",
      "currency": "USD",
      "total": 1500,
      "invoice_id": 1205,
      "invoice_ulid": "01KQW1A2B3C4D5E6F7G8H9J0KN",
      "parent_invoice_id": 1203,
      "parent_invoice_ulid": "01KQW1A2B3C4D5E6F7G8H9J0KM",
      "items_count": 1,
      "session_id": 803,
      "triggered_at": "2026-05-07T14:30:00Z",
      "event_type": "upsell.created"
    },
    async onEnable({ auth, webhookUrl, propsValue, store }) {
      await subscribe(store, auth.secret_text, "upsell.created", webhookUrl, propsValue);
    },
    async onDisable({ auth, store }) {
      await unsubscribe(auth.secret_text, store);
    },
    async test({ auth }) {
      return samples(auth.secret_text, "upsell.created");
    },
    async run({ store, payload }) {
      return delivery(store, payload);
    },
  }),
  createTrigger({
    auth: plandalfAuth,
    name: "upsell_accepted",
    displayName: "Upsell Accepted",
    description: "Triggers when a customer pays an upsell offered after their main checkout.",
    props: {
      offer: Property.MultiSelectDropdown({
        displayName: "Offer",
        required: false,
        description: "Restrict to specific offers (leave empty for all).",
        auth: plandalfAuth,
        refreshers: [],
        options: async ({ auth }) => choices(auth?.secret_text, "offer"),
      }),
    },
    type: TriggerStrategy.WEBHOOK,
    sampleData: {
      "customer_id": 710,
      "customer_email": "alex@example.com",
      "customer_name": "Alex Rivera",
      "customer_first_name": "Alex",
      "customer_last_name": "Rivera",
      "currency": "USD",
      "total": 1500,
      "invoice_id": 1205,
      "invoice_ulid": "01KQW1A2B3C4D5E6F7G8H9J0KN",
      "parent_invoice_id": 1203,
      "parent_invoice_ulid": "01KQW1A2B3C4D5E6F7G8H9J0KM",
      "invoice_number": "INV-1205",
      "tax_total": 0,
      "paid_at": "2026-05-07T14:30:00Z",
      "triggered_at": "2026-05-07T14:30:00Z",
      "event_type": "upsell.accepted"
    },
    async onEnable({ auth, webhookUrl, propsValue, store }) {
      await subscribe(store, auth.secret_text, "upsell.accepted", webhookUrl, propsValue);
    },
    async onDisable({ auth, store }) {
      await unsubscribe(auth.secret_text, store);
    },
    async test({ auth }) {
      return samples(auth.secret_text, "upsell.accepted");
    },
    async run({ store, payload }) {
      return delivery(store, payload);
    },
  }),
];
