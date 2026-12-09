export const RETIREMENT_FREEDOM_ARTICLE = {
  slug: "do-you-really-need-3-million-to-retire-singapore",
  title: "Do You Really Need S$3 Million to Retire in Singapore?",
} as const;

export type HouseholdScenario = {
  id: "A" | "B" | "C" | "D";
  label: string;
  housing: string;
  investableAssets: number;
  monthlySpending: number;
  monthlyInvestmentIncome: number;
};

export const HOUSEHOLD_SCENARIOS: readonly HouseholdScenario[] = [
  {
    id: "A",
    label: "Closer than you think.",
    housing: "Fully paid HDB",
    investableAssets: 1_500_000,
    monthlySpending: 4_000,
    monthlyInvestmentIncome: 3_500,
  },
  {
    id: "B",
    label: "Building towards freedom.",
    housing: "Fully paid private home",
    investableAssets: 2_000_000,
    monthlySpending: 6_000,
    monthlyInvestmentIncome: 5_000,
  },
  {
    id: "C",
    label: "Wealthy but financially stretched.",
    housing: "Private home with mortgage",
    investableAssets: 3_000_000,
    monthlySpending: 12_000,
    monthlyInvestmentIncome: 7_000,
  },
  {
    id: "D",
    label: "More assets, but still a lifestyle gap.",
    housing: "Fully paid private home",
    investableAssets: 3_000_000,
    monthlySpending: 10_000,
    monthlyInvestmentIncome: 8_000,
  },
] as const;

export function freedomGap(monthlySpending: number, monthlyIncome: number): number {
  return Math.max(0, monthlySpending - monthlyIncome);
}

export function incomeCoveragePercent(
  monthlySpending: number,
  monthlyIncome: number,
): number {
  if (monthlySpending <= 0) return 0;
  return Math.min(100, Math.max(0, (monthlyIncome / monthlySpending) * 100));
}

export const INFLATION_AGES = [45, 55, 65, 75, 85, 95] as const;
export const INFLATION_RATES = [0.02, 0.03, 0.04] as const;

export function inflatedMonthlySpending(
  age: number,
  annualRate: number,
  startingAge = 45,
  startingSpending = 10_000,
): number {
  return Math.round(startingSpending * (1 + annualRate) ** (age - startingAge));
}

export function formatSingaporeDollars(value: number): string {
  return `S$${value.toLocaleString("en-SG")}`;
}

export function formatInvestableAssets(value: number): string {
  return `S$${(value / 1_000_000).toLocaleString("en-SG", {
    maximumFractionDigits: 1,
  })}m`;
}

/** Verified Singapore benchmarks used in the article visuals. */
export const SINGAPORE_BENCHMARKS = {
  residentHouseholdMonthlySpend: 5_931,
  residentPerMemberMonthlySpend: 1_986,
  retireeHouseholdMonthlySpend: 2_349,
  retireePerMemberMonthlySpend: 1_383.6,
  spendShares: [
    { label: "Housing", percent: 29.8 },
    { label: "Food", percent: 20.0 },
    { label: "Transport", percent: 13.4 },
  ],
  retireePerMemberByDwelling: [
    { label: "HDB 1–2 room", amount: 892.7 },
    { label: "HDB 3-room", amount: 1_058.3 },
    { label: "HDB 4-room", amount: 1_159.1 },
    { label: "HDB 5-room / executive", amount: 1_464 },
    { label: "Landed", amount: 2_444.2 },
    { label: "Condo / other", amount: 2_840.3 },
  ],
  cpfTurning55In2026: [
    { label: "Basic Retirement Sum", sum: 110_200, monthlyPayoutFrom65: 950 },
    { label: "Full Retirement Sum", sum: 220_400, monthlyPayoutFrom65: 1_780 },
    { label: "Enhanced Retirement Sum", sum: 440_800, monthlyPayoutFrom65: 3_440 },
  ],
  lifeExpectancyAt65: 86.6,
  expectedYearsAfter65: 21.6,
} as const;
