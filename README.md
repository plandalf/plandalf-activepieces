# Plandalf for Activepieces

Start [Activepieces](https://www.activepieces.com) flows from Plandalf checkouts, invoices and upsells, and act in Plandalf from any flow.

## Install

On a self-hosted Activepieces, open **Platform Admin → Pieces → Install Piece**. Keep **Package Type** on **NPM Registry**, then enter the package name and the version:

```
@plandalf/piece-plandalf
0.1.1
```

It needs Activepieces 0.88.2 or later.

## Connect

In Plandalf, open **Settings → API Keys**, create a key and paste it into the connection. A test key works with test purchases and a live key with live ones, so build your flow with a test key first.

## Triggers

- Checkout Completed: Triggers when a customer completes a main checkout and the invoice is paid.
- Cart Abandoned: Fires after a configurable wait if the visitor identified themselves at checkout but never paid. Add Send Email (and more Delay / Email pairs for a drip series) to follow up.
- Cart Recovery: Fires when a customer payment fails (card declined, abandoned 3DS, etc). Add Send Email with the retry URL to recover the sale, tip: add a Delay step (1–24h) before the email so the customer has time to retry on their own.
- Invoice Paid: Triggers every time an invoice is paid (checkouts, upsells, renewals, admin invoices).
- Invoice Finalized: Triggers when a draft invoice is finalized and ready for payment.
- Invoice Voided: Triggers when an invoice is voided (cancelled without payment).
- Invoice Refunded: Triggers when a paid invoice is refunded. Use it to remove access in your other apps.
- Upsell Created: Triggers when a new upsell invoice is created post-checkout.
- Upsell Accepted: Triggers when a customer pays an upsell offered after their main checkout.

Activepieces needs a public HTTPS address to receive these. Every delivery is checked against its signature, and deliveries that fail the check are ignored.

## Actions

- Send Email: Send personalized emails to recipients using dynamic content from your workflow triggers and previous actions.
- Send Order Receipt: Send a receipt email to the order's customer using the OrderReceipt template.
- Start a Deadline Timer: Start a person's deadline timer, as if they had just joined it. Ref can be an email; a missing email is taken from it.
- Invite to Partner Program: Invite a buyer to become a partner in your affiliate program, by sending your signup link or by making them a partner straight away. Each person is only ever invited once.
- Custom API Call: call any path of the [Plandalf API](https://plandalf.com/docs).

## Development

```sh
npm install
npm test
```

`catalog.json` lists the triggers and actions. After changing it, run `npm run generate`. `npm run build` writes the package to `dist`.
