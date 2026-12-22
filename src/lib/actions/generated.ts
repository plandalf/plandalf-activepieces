// Generated file, do not edit by hand
import { createAction, Property } from '@activepieces/pieces-framework';
import { plandalfAuth } from '../auth.js';
import { choices } from '../api.js';
import { runAction } from './run.js';

export const actions = [
  createAction({
    auth: plandalfAuth,
    name: "send_email",
    displayName: "Send Email",
    description: "Send personalized emails to recipients using dynamic content from your workflow triggers and previous actions.",
    props: {
      to: Property.ShortText({
        displayName: "Recipient Email",
        required: true,
        description: "The email address of the recipient. You can use dynamic data from previous steps.\n\nExample: recipient@example.com",
      }),
      subject: Property.ShortText({
        displayName: "Email Subject",
        required: true,
        description: "The subject line of the email. Supports dynamic content from previous workflow steps.\n\nExample: Your email subject here",
      }),
      body: Property.LongText({
        displayName: "Email Body",
        required: true,
        description: "The HTML or plain text content of the email. You can include dynamic data using field mappings.\n\nExample: Write your email content here...",
      }),
      from: Property.ShortText({
        displayName: "Sender Email",
        required: false,
        description: "The email address that will appear as the sender. Must be a verified sending domain. Leave it blank to send as your organization from Plandalf's sending address, with replies going to you.\n\nExample: sender@yourdomain.com",
      }),
    },
    async run({ auth, propsValue }) {
      return runAction(auth.secret_text, "send_email", propsValue);
    },
  }),
  createAction({
    auth: plandalfAuth,
    name: "send_receipt",
    displayName: "Send Order Receipt",
    description: "Send a receipt email to the order's customer using the OrderReceipt template.",
    props: {
      order_uuid: Property.ShortText({
        displayName: "Order UUID",
        required: true,
        description: "The UUID of the order to send the receipt for.",
      }),
      to: Property.ShortText({
        displayName: "Recipient Email",
        required: false,
        description: "If not provided, the order's customer email will be used.",
      }),
      test: Property.Checkbox({
        displayName: "Send as Test",
        required: false,
        description: "If enabled, marks the email subject as TEST and avoids side-effects.",
        defaultValue: false,
      }),
    },
    async run({ auth, propsValue }) {
      return runAction(auth.secret_text, "send_receipt", propsValue);
    },
  }),
  createAction({
    auth: plandalfAuth,
    name: "enroll_in_promo",
    displayName: "Start a Deadline Timer",
    description: "Start a person's deadline timer, as if they had just joined it. Ref can be an email; a missing email is taken from it.",
    props: {
      promo: Property.Dropdown({
        displayName: "Deadline timer",
        required: true,
        description: "The deadline timer to start for this person.",
        auth: plandalfAuth,
        refreshers: [],
        options: async ({ auth }) => choices(auth?.secret_text, "promo"),
      }),
      ref: Property.ShortText({
        displayName: "Ref",
        required: true,
        description: "A unique identifier for the participant. If you enter an email address, it also fills the email field.",
      }),
      email: Property.ShortText({
        displayName: "Email",
        required: false,
        description: "Optional. Defaults to ref when ref looks like an email.",
      }),
      start_date: Property.ShortText({
        displayName: "Start date",
        required: false,
        description: "Optional. ISO 8601, UTC epoch, or \"YYYY-MM-DD HH:MM:SS\" (UTC). Defaults to now. Future dates clamp to now.\n\nExample: 2026-04-21T00:00:00Z",
      }),
    },
    async run({ auth, propsValue }) {
      return runAction(auth.secret_text, "enroll_in_promo", propsValue);
    },
  }),
  createAction({
    auth: plandalfAuth,
    name: "invite_to_partner_program",
    displayName: "Invite to Partner Program",
    description: "Invite a buyer to become a partner in your affiliate program, by sending your signup link or by making them a partner straight away. Each person is only ever invited once.",
    props: {
      campaign: Property.Dropdown({
        displayName: "Campaign",
        required: false,
        description: "Buyers who join become partners in this campaign and earn its commission. Leave empty for your always-on campaign.",
        auth: plandalfAuth,
        refreshers: [],
        options: async ({ auth }) => choices(auth?.secret_text, "affiliate_campaign"),
      }),
      email: Property.ShortText({
        displayName: "Email",
        required: true,
        description: "Who gets the invite.",
      }),
      name: Property.ShortText({
        displayName: "Name",
        required: false,
        description: "Optional. Greets them by name and fills in their partner profile.",
      }),
      mode: Property.StaticDropdown({
        displayName: "How they join",
        required: true,
        description: "Signup link: they fill in your join form and you approve them like anyone else who applies. Partner now: approved straight away, and the email has their referral link and a sign-in link to their partner dashboard.",
        defaultValue: "signup_link",
        options: {"options":[{"value":"signup_link","label":"Send your signup link"},{"value":"partner_now","label":"Make them a partner now"}]},
      }),
      invoice_id: Property.ShortText({
        displayName: "Purchase",
        required: false,
        description: "The purchase this invite follows. Used to skip buyers who were refunded.",
      }),
      skip_refunded: Property.Checkbox({
        displayName: "Skip refunded purchases",
        required: false,
        description: "Don't invite anyone whose purchase was refunded, in full or in part, before this step ran.",
        defaultValue: true,
      }),
      skip_existing_partners: Property.Checkbox({
        displayName: "Skip existing partners",
        required: false,
        description: "Don't invite anyone who's already in your program, or who applied and was declined.",
        defaultValue: true,
      }),
      subject: Property.ShortText({
        displayName: "Email subject",
        required: true,
        description: "Example: Earn by sharing us with your friends",
      }),
      message: Property.LongText({
        displayName: "Message",
        required: true,
        description: "Leave a blank line between paragraphs. The email greets them by name, adds their commission, and ends with the join button (or their referral link). It is sent from your partner program, with its logo and colours.",
        defaultValue: "Thanks for buying from us. If you know people who'd get value from it too, join our partner program and earn a commission on every sale you send our way.",
      }),
    },
    async run({ auth, propsValue }) {
      return runAction(auth.secret_text, "invite_to_partner_program", propsValue);
    },
  }),
];
