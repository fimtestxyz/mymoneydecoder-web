# Analytics funnel mapping — conversion spec (25 Dec 2026)

Approved approach: alias in GTM/GA4, do not rename code events blindly.
No exact financial inputs, CPF balances, exact ages or names in any event.
Banded/enum parameters only, per lib/analytics.ts. Consent rules unchanged.

| Spec funnel step | Existing code event(s) | Status / action |
|---|---|---|
| freedom_check_viewed | calculator_view (basic-freedom-check) / homepage view | Map in GTM; verify tag fires |
| freedom_check_started | freedom_check_start, calculator_start | Live code; dedupe verified in code |
| freedom_check_completed | freedom_check_complete, calculator_complete | Mark calculator_complete as GA4 key event after first receipt |
| full_score_started | freedom_score_start, calculator_start | Live code |
| full_score_completed | freedom_score_complete, calculator_complete | Live code; banded score only |
| blueprint_started | blueprint_started | Live code |
| blueprint_completed | blueprint_completed | Live code |
| premium_offer_viewed | blueprint_report_view (PR #143 only) | Needs one GTM tag; only if PR #143 merges |
| checkout_started | — (PR #143 checkout) | Add enum-only event in PR #143 follow-up, no amount/figures beyond product/price band if disclosed |
| purchase_completed | — backend-confirmed only | Fire only after Stripe webhook/session verification; never on success redirect alone; dedupe by order reference hash, no financial data |
| premium_report_downloaded | file_download / blueprint download events | Map; distinguish free vs premium by enum product tier |

## Dashboard
Use GA4 funnel exploration (7/30/90d), not a custom dashboard, until volume justifies it.
Steps: session -> freedom_check_started -> freedom_check_completed -> full_score_started -> full_score_completed -> blueprint_started -> blueprint_completed -> premium_offer_viewed -> checkout_started -> purchase_completed.
Segment by source/medium (UTM), device category. Exclude internal traffic.

## Outstanding owner/GTM steps
1. Internal Traffic filter: needs owner IP/range + Active confirmation; ?internal=1 flag already in code.
2. calculator_complete key event after first GA4 receipt.
3. GTM tag for blueprint_report_view if PR #143 merges.
4. Verify each mapped event in GA4 DebugView/Realtime before calling funnel fixed.
