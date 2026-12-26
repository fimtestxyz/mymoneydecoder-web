# UI optimisation audit — phone + desktop (26 Dec 2026)

Scope: global CSS guards only (`app/globals.css`). No markup, copy,
calculator engine or analytics changes. Avoids files touched by open
PRs #145 (homepage) and #147 (articles index).

Already good (prior audits, verified in code): overflow-x clip,
44px sliders/targets, safe-area footer clearance, chart label
scaling on phones, reduced-motion reveal rules, tabular numbers.

Fixed here:
1. Anchor jumps could hide under sticky header → scroll-padding-top.
2. No global keyboard focus ring → :focus-visible emerald outline.
3. iOS focus zoom risk if any field <16px → mobile field guard.
4. Article links only underlined on hover → underlined at rest on touch.
5. Heading/paragraph wrapping → balance/pretty; media max-width guard.
6. Desktop article type 17px → 18px at ≥1024px.
7. Reduced-motion now covers all animations/transitions.
8. Tap highlight / text-size-adjust / touch-action normalisation.

Outstanding (needs owner device + preview): iPhone 375px visual pass,
desktop 1920px pass, interactive click-through. Vercel preview is
the build check; no local npm per workflow.
