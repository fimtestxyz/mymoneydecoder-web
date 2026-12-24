# Stripe Checkout — Freedom Blueprint Report (S$29 SGD)

Implemented 24 Dec 2026. Product: **Freedom Blueprint Report**,
**S$29.00 SGD**, one payment, no subscription. **No GST is charged**
while MyMoneyDecoder is not GST-registered: Stripe automatic tax is
off and S$29 is the total the customer reviews on Stripe Checkout
(report name, price and total payable shown before payment).

## Flow

1. `/blueprint-report` buy button → `POST /api/blueprint-checkout`
   creates a Stripe Checkout Session (inline `price_data`, or
   `STRIPE_BLUEPRINT_PRICE_ID` if set).
2. Success → `/blueprint-report/access?session_id=…`; the server
   re-verifies with Stripe (complete + paid + product + S$29 SGD)
   before issuing a signed entitlement token (12 months, covers the
   annual refresh). Stripe also emails its invoice/receipt
   (`invoice_creation` enabled).
3. Webhook `POST /api/stripe-webhook` verifies the Stripe signature;
   only `checkout.session.completed` with a verified paid session
   sends the confirmation email with the access link (Resend, when
   configured). Expired/failed/cancelled payments grant no access.
4. Access link `/blueprint-report/access?token=…` verifies the token.
   No database; exact financial figures never leave the device.

## Fees (Stripe Singapore, checked 24 Dec 2026, stripe.com/en-sg/pricing)

- Domestic cards: **3.4% + S$0.50** per successful transaction
  → **S$1.49 on S$29** (net S$27.51).
- PayNow: **1.3%** → **S$0.38 on S$29** (net S$28.62), if PayNow is
  enabled on the Stripe account.
- No setup fee, no monthly fee, standard payouts free.
- Possible extras: +0.5% international cards, +2% currency
  conversion, S$15 per dispute, instant payouts 1%. Refunds: no
  Stripe refund fee, but the original processing fee is not returned.
- No additional integration cost in code (no paid SDK/service);
  Resend email is optional and has a free tier at this volume.

## Owner setup before it can take money (test mode first)

Stripe is connected in Muse, but the only account context returned
24 Dec 2026 was a **live** account named "Buymeacoffee" — no
test/sandbox context. Confirm that is the intended MyMoneyDecoder
account (rename/branding in Stripe) before any live sale, and do
test-mode verification with test keys below; do not test with real
cards on the live account.

In Vercel project env vars (Preview = test, Production = live):

- `STRIPE_SECRET_KEY` — `sk_test_…` in Preview, `sk_live_…` in Production
- `STRIPE_WEBHOOK_SECRET` — from the webhook endpoint below
- `BLUEPRINT_ENTITLEMENT_SECRET` — long random string
- Optional `STRIPE_BLUEPRINT_PRICE_ID`, `RESEND_API_KEY`,
  `BLUEPRINT_EMAIL_FROM` (verified sender domain)
- `STRIPE_GST_ENABLED` — leave unset/false now. If GST registration
  happens: register, configure Stripe Tax, set `true`, and update
  price/tax copy before further sales.

Stripe Dashboard (test mode first): enable card + PayNow; add webhook
endpoint `https://<preview-or-production-domain>/api/stripe-webhook`
for `checkout.session.completed` and `checkout.session.expired`;
set public business name/descriptor to MyMoneyDecoder; enable
customer receipt/invoice emails.

Test: Preview deploy with `sk_test_…`, buy with card `4242 4242 4242 4242`,
confirm access page unlocks + email arrives; cancel and failed-card
(`4000 0000 0000 0002`) attempts must show no access.

Until env vars are set, checkout returns "not configured" and
charges nothing — merging this PR alone does not start sales.
