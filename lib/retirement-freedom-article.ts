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
