# Freedom Blueprint Engine — Changelog

## 1.0.0 — 2026-12-01

Initial methodology (Phase 1).

- Monthly projection engine: nominal cash flows, monthly compounding
  at `(1 + annual)^(1/12) - 1`, accumulation to retirement then
  decumulation to longevity.
- Freedom Date defined as the earliest retirement date (month
  precision) at which the full simulation never runs out of eligible
  assets; "Not reached within current projection" when no such date
  exists within the horizon (leaving at least 12 months of
  retirement).
- Net worth, investable assets, retirement-accessible assets (CPF
  eligible from 55), FI targets (essential and desired) and FI
  progress.
- Passive income coverage split actual / estimated / future.
- CPF: OA/SA split, eligibility from 55, user-supplied CPF LIFE
  estimate (65/70), SA/RA annuitised at CPF LIFE start.
- Household model: `Person[]` (1 = individual, 2 = household) plus
  shared inputs; single-owner lines, no double counting by
  construction; different retirement dates per partner.
- Freedom Score: four components (FI progress 40%, passive coverage
  25%, resilience 20%, trajectory 15%) with documented threshold
  tables; labelled an educational MyMoneyDecoder indicator.
- Freedom Accelerator: five user-adjustable levers, each a full
  engine re-run.
- Validation returns an error list; ages are rounded, nothing else
  silently corrected. Deterministic: explicit `asOf`, no clock, no
  randomness, no network, no AI.
