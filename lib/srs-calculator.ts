/**
 * SRS decision engine — pure functions, no React.
 *
 * Every number comes from the IRAS-verified fact sheet
 * (~/workspace/srs-research-facts.md, checked 29 Nov 2026):
 *
 * - Contribution limits: S$15,300/year citizens/PRs, S$35,700/year
 *   foreigners (unchanged since 1 Jan 2016).
 * - Relief: a contribution cuts chargeable income dollar-for-dollar,
 *   granted in the YA after the contribution year — 2026 contributions
 *   earn YA 2027 relief. ALL personal reliefs together are capped at
 *   S$80,000 per YA (SRS included); relief above the cap is disregarded.
 * - Resident tax rates "from YA 2024 onwards" (applies to YA 2026 and
 *   YA 2027). No personal income tax rebate for YA 2026; none assumed
 *   for YA 2027.
 * - Prescribed retirement age is the statutory retirement age prevailing
 *   at the FIRST SRS contribution: 62 (before 1 Jul 2022), 63
 *   (1 Jul 2022 – 30 Jun 2026), 64 (from 1 Jul 2026). Anyone opening
 *   SRS now locks in 64 — this engine uses 64 for a new joiner and
 *   says so in the UI.
 * - From the prescribed age, 50% of withdrawals are taxable, spreadable
 *   over 10 years from the FIRST penalty-free withdrawal. Early
 *   withdrawal: 100% taxable + 5% penalty.
 *
 * The engine never multiplies a marginal rate by the contribution to
 * get the saving — it computes tax-with vs tax-without on the full
 * rate table, because a contribution usually spans two bands.
 */

export const SRS_LIMITS = {
  citizenPR: 15_300,
  foreigner: 35_700,
} as const;

/** Overall personal income tax relief cap, per YA (SRS included). */
export const SRS_RELIEF_CAP = 80_000;

/** Prescribed SRS retirement age for a new joiner (first contribution
    from 1 Jul 2026). */
export const SRS_PRESCRIBED_AGE = 64;

/** Illustrative investment return used for the growth projection.
    Labelled illustrative in the UI — never presented as a forecast. */
export const SRS_ILLUSTRATIVE_RETURN = 0.05;

export type SrsStatus = "citizenPR" | "foreigner";

export type SrsBand = { upTo: number; rate: number };

/** Resident income tax rates, "from YA 2024 onwards" (IRAS). */
export const RESIDENT_TAX_BANDS: SrsBand[] = [
  { upTo: 20_000, rate: 0 },
  { upTo: 30_000, rate: 0.02 },
  { upTo: 40_000, rate: 0.035 },
  { upTo: 80_000, rate: 0.07 },
  { upTo: 120_000, rate: 0.115 },
  { upTo: 160_000, rate: 0.15 },
  { upTo: 200_000, rate: 0.18 },
  { upTo: 240_000, rate: 0.19 },
  { upTo: 280_000, rate: 0.195 },
  { upTo: 320_000, rate: 0.2 },
  { upTo: 500_000, rate: 0.22 },
  { upTo: 1_000_000, rate: 0.23 },
  { upTo: Number.POSITIVE_INFINITY, rate: 0.24 },
];

/** Tax payable on a chargeable income, YA2026/YA2027 resident table.
    Cross-check (IRAS rates): tax on S$100,000 = S$5,650. */
const finiteOr = (value: number, fallback: number): number =>
  Number.isFinite(value) ? value : fallback;
const nonNegativeFinite = (value: number): number =>
  Math.max(0, finiteOr(value, 0));

/**
 * Chargeable income derived from annual income minus existing
 * reliefs, with reliefs capped at the S$80,000 overall cap:
 * income − min(reliefs, 80,000), floored at 0. Reliefs above the
 * cap are disregarded, so they must not reduce the derived
 * chargeable income either.
 */
export function derivedChargeableIncome(
  annualIncome: number,
  existingReliefs: number,
): number {
  return Math.max(
    0,
    nonNegativeFinite(annualIncome) -
      Math.min(nonNegativeFinite(existingReliefs), SRS_RELIEF_CAP),
  );
}

export function taxOnChargeableIncome(chargeable: number): number {
  const income = nonNegativeFinite(chargeable);
  let tax = 0;
  let prev = 0;
  for (const band of RESIDENT_TAX_BANDS) {
    if (income <= prev) break;
    const taxableInBand = Math.min(income, band.upTo) - prev;
    if (taxableInBand > 0) tax += taxableInBand * band.rate;
    prev = band.upTo;
  }
  return tax;
}

/** Marginal rate on the next dollar of chargeable income. */
export function marginalRateAt(chargeable: number): number {
  const income = nonNegativeFinite(chargeable);
  for (const band of RESIDENT_TAX_BANDS) {
    if (income < band.upTo) return band.rate;
  }
  return 0.24;
}

export type SrsInputs = {
  age: number;
  status: SrsStatus;
  /** Annual income, before reliefs — context for the reader; the tax
      maths runs on chargeableIncome. */
  annualIncome: number;
  /** Estimated chargeable income BEFORE any SRS contribution (income
      after existing reliefs). */
  chargeableIncome: number;
  /** Personal tax reliefs already claimed this YA (S$). */
  existingReliefs: number;
  /** Proposed SRS contribution (S$). */
  contribution: number;
  targetFireAge: number;
  monthlyExpenses: number;
  investableAssets: number;
};

export type SrsVerdict = "maximise" | "partial" | "liquidity" | "no-benefit";

export type SrsResult = {
  /** Status contribution cap (S$). */
  statusCap: number;
  /** Room left under the S$80,000 overall relief cap (S$). */
  capRoom: number;
  /** Amount actually contributed (proposed, capped by the status limit). */
  contributedAmount: number;
  /** Of the contributed amount, the part that earns tax relief (capped
      by the remaining relief-cap room). */
  effectiveContribution: number;
  taxWithoutSrs: number;
  taxWithSrs: number;
  /** Estimated tax saving (S$) — tax-with vs tax-without, full table. */
  taxSaving: number;
  /** Average rate the saving works out at (saving / effective). */
  averageRate: number;
  marginalRate: number;
  /** Contribution as months of expenses. */
  monthsOfExpenses: number;
  /** Contribution as a share of investable assets (0–1, 1 = all of it). */
  pctOfInvestable: number;
  remainingInvestable: number;
  yearsToPrescribedAge: number;
  /** Illustrative value of the contributed amount at age 64 at 5% p.a. */
  futureValueAt64: number;
  /** Years from the target FIRE age to 64 that the bridge must fund. */
  bridgeYears: number;
  bridgeCost: number;
  bridgeFunded: boolean;
  /** Suggested partial contribution (S$) when the verdict is partial.
      Capped to the amount that actually earns tax relief at a rate
      above 0% (chargeable income above the S$20,000 zero-rate floor). */
  suggestedPartial: number;
  /** Of the effective contribution, the part that reduces tax: relief
      only saves tax while chargeable income stays above the
      S$20,000 zero-rate floor. */
  taxBenefitingContribution: number;
  /** Effective relief wasted against the S$20,000 floor — it reduces
      chargeable income that was already taxed at 0%, saving nothing. */
  wastedReliefAmount: number;
  verdict: SrsVerdict;
  /** 2–3 sentences explaining WHY, referencing the reader's own inputs. */
  reasons: string[];
};

const fmtSgd = (n: number): string =>
  `S$${Math.round(n).toLocaleString("en-SG")}`;
const fmtPct = (r: number): string => `${(r * 100).toFixed(1)}%`;

/**
 * The full SRS decision. Verdict rules (editorial — the site's
 * recommendation framework, not tax advice):
 *
 * - Prioritise liquidity when the contribution would strain liquidity:
 *   it locks more than 6 months of expenses AND more than 25% of
 *   investable assets, OR it leaves less than 3 months of expenses in
 *   investable assets; or when there is no room under the S$80,000
 *   relief cap, so the contribution earns no tax relief at all.
 * - Maximise when the money clearly earns its keep: the full proposed
 *   amount earns relief (no cap-room clipping), the average rate on
 *   the contribution is at least 15%, at least 10 years remain to the
 *   prescribed age of 64, and the early-retirement bridge is funded
 *   (or the target FIRE age is 64 or later, so no bridge is needed).
 * - Otherwise consider a partial contribution: the suggested partial
 *   is the largest amount that fits the relief-cap room AND a
 *   comfortable liquidity bound (3 months of expenses, 15% of
 *   investable assets).
 */
export function srsDecision(rawInputs: SrsInputs): SrsResult {
  // NaN / non-finite inputs sanitise to 0 (ages to the prescribed
  // age, so no phantom compounding years) — never a NaN result.
  const inputs: SrsInputs = {
    age: finiteOr(rawInputs.age, SRS_PRESCRIBED_AGE),
    status: rawInputs.status === "foreigner" ? "foreigner" : "citizenPR",
    annualIncome: nonNegativeFinite(rawInputs.annualIncome),
    chargeableIncome: nonNegativeFinite(rawInputs.chargeableIncome),
    existingReliefs: nonNegativeFinite(rawInputs.existingReliefs),
    contribution: nonNegativeFinite(rawInputs.contribution),
    targetFireAge: finiteOr(rawInputs.targetFireAge, SRS_PRESCRIBED_AGE),
    monthlyExpenses: nonNegativeFinite(rawInputs.monthlyExpenses),
    investableAssets: nonNegativeFinite(rawInputs.investableAssets),
  };
  const statusCap = SRS_LIMITS[inputs.status];
  const capRoom = Math.max(0, SRS_RELIEF_CAP - inputs.existingReliefs);
  const proposed = inputs.contribution;
  const contributedAmount = Math.min(proposed, statusCap);
  const effectiveContribution = Math.min(contributedAmount, capRoom);
  const chargeable = inputs.chargeableIncome;
  // Relief only saves tax on chargeable income above the S$20,000
  // zero-rate floor; relief beyond that is wasted.
  const taxBenefitingRoom = Math.max(0, chargeable - 20_000);
  const taxBenefitingContribution = Math.min(
    effectiveContribution,
    taxBenefitingRoom,
  );
  const wastedReliefAmount = Math.max(
    0,
    effectiveContribution - taxBenefitingRoom,
  );

  const taxWithoutSrs = taxOnChargeableIncome(chargeable);
  const taxWithSrs = taxOnChargeableIncome(chargeable - effectiveContribution);
  const taxSaving = Math.max(0, taxWithoutSrs - taxWithSrs);
  const averageRate =
    effectiveContribution > 0 ? taxSaving / effectiveContribution : 0;
  const marginalRate = marginalRateAt(chargeable);

  const monthlyExpenses = inputs.monthlyExpenses;
  const investableAssets = inputs.investableAssets;
  const monthsOfExpenses =
    monthlyExpenses > 0 ? contributedAmount / monthlyExpenses : 0;
  const pctOfInvestable =
    investableAssets > 0
      ? contributedAmount / investableAssets
      : contributedAmount > 0
        ? 1
        : 0;
  const remainingInvestable = investableAssets - contributedAmount;

  const yearsToPrescribedAge = Math.max(0, SRS_PRESCRIBED_AGE - inputs.age);
  const futureValueAt64 =
    contributedAmount *
    Math.pow(1 + SRS_ILLUSTRATIVE_RETURN, yearsToPrescribedAge);

  const bridgeYears = Math.max(0, SRS_PRESCRIBED_AGE - inputs.targetFireAge);
  const bridgeCost = bridgeYears * 12 * monthlyExpenses;
  const bridgeFunded = remainingInvestable >= bridgeCost;

  // Comfortable liquidity bound for the partial suggestion: no more
  // than 3 months of expenses, no more than 15% of investable assets.
  let comfortableBound = Number.POSITIVE_INFINITY;
  if (monthlyExpenses > 0) {
    comfortableBound = Math.min(comfortableBound, 3 * monthlyExpenses);
  }
  if (investableAssets > 0) {
    comfortableBound = Math.min(comfortableBound, 0.15 * investableAssets);
  }
  // The suggestion is also capped to the amount earning relief at a
  // rate above 0%: suggesting ~S$15k when the tax saving is S$0
  // (chargeable income at/below the S$20,000 floor) recommends
  // locking money away for no benefit.
  const suggestedPartial = Math.max(
    0,
    Math.min(contributedAmount, capRoom, comfortableBound, taxBenefitingRoom),
  );

  const liquidityStrain =
    contributedAmount > 0 &&
    ((monthsOfExpenses > 6 && pctOfInvestable > 0.25) ||
      remainingInvestable < 3 * monthlyExpenses);
  const noReliefRoom = contributedAmount > 0 && capRoom <= 0;

  const reasons: string[] = [];
  let verdict: SrsVerdict;

  if (contributedAmount <= 0) {
    verdict = "partial";
    reasons.push(
      "No contribution entered yet — put in a proposed amount to see a recommendation.",
    );
  } else if (taxSaving <= 0) {
    // No tax saving at all (chargeable income at/below the S$20,000
    // zero-rate floor, or no relief room): never recommend
    // contributing for tax. This outranks the liquidity wording so
    // the reason states the actual problem.
    verdict = "no-benefit";
    if (noReliefRoom) {
      reasons.push(
        `You have no room left under the S$80,000 overall relief cap, so a ${fmtSgd(contributedAmount)} contribution would earn no tax relief at all this year — the estimated tax saving is S$0.`,
      );
    } else {
      reasons.push(
        `At a chargeable income of ${fmtSgd(chargeable)}, your tax is already ${fmtSgd(taxWithoutSrs)} and this contribution saves an estimated S$0 — relief only saves tax on chargeable income above the S$20,000 zero-rate floor. There is no tax benefit to contributing at this income.`,
      );
    }
    reasons.push(
      "SRS money cannot be refunded once contributed, and an early withdrawal is 100% taxable plus a 5% penalty — without a tax saving, keeping the cash accessible is worth more. Revisit SRS in a year when your chargeable income is higher.",
    );
  } else if (liquidityStrain || noReliefRoom) {
    verdict = "liquidity";
    if (noReliefRoom) {
      reasons.push(
        `You have no room left under the S$80,000 overall relief cap, so a ${fmtSgd(contributedAmount)} contribution would earn no tax relief at all this year.`,
      );
    }
    if (monthsOfExpenses > 6 && pctOfInvestable > 0.25) {
      reasons.push(
        `Locking away ${fmtSgd(contributedAmount)} ties up ${monthsOfExpenses.toFixed(1)} months of expenses (${fmtPct(pctOfInvestable)} of your investable assets) — more than a prudent liquidity bound.`,
      );
    } else if (remainingInvestable < 3 * monthlyExpenses) {
      reasons.push(
        `After this contribution you would hold ${fmtSgd(Math.max(0, remainingInvestable))} in investable assets — less than 3 months of expenses (${fmtSgd(3 * monthlyExpenses)}).`,
      );
    }
    reasons.push(
      "SRS money cannot be refunded once contributed, and an early withdrawal is 100% taxable plus a 5% penalty — keep the cash liquid until the buffer is stronger.",
    );
  } else if (
    averageRate >= 0.15 &&
    yearsToPrescribedAge >= 10 &&
    effectiveContribution >= contributedAmount &&
    (inputs.targetFireAge >= SRS_PRESCRIBED_AGE || bridgeFunded)
  ) {
    verdict = "maximise";
    reasons.push(
      `Your average rate on this contribution is ${fmtPct(averageRate)} (marginal ${fmtPct(marginalRate)}), so the full ${fmtSgd(contributedAmount)} earns an estimated ${fmtSgd(taxSaving)} of tax saving in YA 2027.`,
    );
    reasons.push(
      `With ${yearsToPrescribedAge} years to the prescribed age of 64 and ${fmtSgd(remainingInvestable)} of investable assets left afterwards, the lock-in does not strain your plan${inputs.targetFireAge < SRS_PRESCRIBED_AGE ? ` — and the ${fmtSgd(bridgeCost)} bridge to 64 is already funded` : ""}.`,
    );
  } else {
    verdict = "partial";
    if (averageRate < 0.15) {
      reasons.push(
        `Your average rate on this contribution is only ${fmtPct(averageRate)} (marginal ${fmtPct(marginalRate)}), so the estimated saving is ${fmtSgd(taxSaving)} — meaningful, but not the kind of saving that justifies locking away the full amount.`,
      );
    }
    if (yearsToPrescribedAge < 10) {
      reasons.push(
        `With only ${yearsToPrescribedAge} years to the prescribed age of 64, the money has less time to compound inside SRS — the growth case for maximising is weaker.`,
      );
    }
    if (inputs.targetFireAge < SRS_PRESCRIBED_AGE && !bridgeFunded) {
      reasons.push(
        `You aim to stop work at ${inputs.targetFireAge}, but this money stays locked until 64 — the bridge of ${fmtSgd(bridgeCost)} for those ${bridgeYears} years is not yet funded, so keep more of your wealth accessible.`,
      );
    }
    if (effectiveContribution < contributedAmount) {
      reasons.push(
        `Only ${fmtSgd(effectiveContribution)} of the ${fmtSgd(contributedAmount)} earns relief — the rest is clipped by the S$80,000 overall relief cap (${fmtSgd(capRoom)} of room left).`,
      );
    }
    if (wastedReliefAmount > 0) {
      reasons.push(
        `${fmtSgd(wastedReliefAmount)} of that relief is wasted against the S$20,000 zero-rate floor: only ${fmtSgd(taxBenefitingContribution)} of the contribution reduces income that is actually taxed, so contributing more than that earns no further saving.`,
      );
    }
    if (suggestedPartial > 0 && suggestedPartial < contributedAmount) {
      reasons.push(
        `A partial contribution of about ${fmtSgd(suggestedPartial)} fits your relief room and a comfortable liquidity bound — it banks most of the saving while keeping the rest of your money free.`,
      );
    } else if (suggestedPartial >= contributedAmount) {
      reasons.push(
        `The full amount fits your liquidity and relief room, but the rate and horizon argue for a deliberate, smaller amount rather than the maximum — keep the difference liquid for optionality.`,
      );
    }
  }

  if (
    wastedReliefAmount > 0 &&
    verdict !== "partial" &&
    verdict !== "no-benefit"
  ) {
    reasons.push(
      `${fmtSgd(wastedReliefAmount)} of the relief is wasted against the S$20,000 zero-rate floor — only ${fmtSgd(taxBenefitingContribution)} of the contribution reduces income that is actually taxed.`,
    );
  }

  return {
    statusCap,
    capRoom,
    contributedAmount,
    effectiveContribution,
    taxWithoutSrs,
    taxWithSrs,
    taxSaving,
    averageRate,
    marginalRate,
    monthsOfExpenses,
    pctOfInvestable,
    remainingInvestable,
    yearsToPrescribedAge,
    futureValueAt64,
    bridgeYears,
    bridgeCost,
    bridgeFunded,
    suggestedPartial,
    taxBenefitingContribution,
    wastedReliefAmount,
    verdict,
    reasons,
  };
}
