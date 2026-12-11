"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  trackFreedomBlueprintClick,
  trackFreedomScoreCtaClick,
  trackHouseholdScenarioSelect,
  trackInflationAssumptionChange,
  trackRelatedArticleClick,
  trackShareClick,
} from "@/lib/analytics";
import {
  HOUSEHOLD_SCENARIOS,
  INFLATION_AGES,
  INFLATION_RATES,
  RETIREMENT_FREEDOM_ARTICLE,
  formatInvestableAssets,
  formatSingaporeDollars,
  freedomGap,
  incomeCoveragePercent,
  inflatedMonthlySpending,
  type HouseholdScenario,
} from "@/lib/retirement-freedom-article";
import { copyTextToClipboard } from "@/lib/share";
import { SITE_URL } from "@/content/site";

const articleParams = {
  article_slug: RETIREMENT_FREEDOM_ARTICLE.slug,
  article_title: RETIREMENT_FREEDOM_ARTICLE.title,
};

function HouseholdBar({ household }: { household: HouseholdScenario }) {
  const maxSpending = 12_000;
  const incomeWidth = (household.monthlyInvestmentIncome / maxSpending) * 100;
  const gapWidth =
    (freedomGap(household.monthlySpending, household.monthlyInvestmentIncome) /
      maxSpending) *
    100;
  return (
    <div>
      <div
        className="flex h-9 overflow-hidden rounded-full bg-sage/50"
        role="img"
        aria-label={`Household ${household.id}: ${formatSingaporeDollars(household.monthlyInvestmentIncome)} of monthly investment income against ${formatSingaporeDollars(household.monthlySpending)} of monthly spending, leaving a ${formatSingaporeDollars(freedomGap(household.monthlySpending, household.monthlyInvestmentIncome))} Freedom Gap.`}
      >
        <div
          className="flex min-w-0 items-center justify-center bg-emerald px-1 text-[11px] font-bold text-ivory transition-[width] duration-300"
          style={{ width: `${incomeWidth}%` }}
        >
          Income
        </div>
        <div
          className="flex min-w-0 items-center justify-center bg-gold px-1 text-[11px] font-bold text-navy transition-[width] duration-300"
          style={{ width: `${gapWidth}%` }}
        >
          Gap
        </div>
      </div>
      <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs font-semibold text-slate">
        <span>
          Income {formatSingaporeDollars(household.monthlyInvestmentIncome)}/mo
        </span>
        <span>
          Spending {formatSingaporeDollars(household.monthlySpending)}/mo
        </span>
      </div>
    </div>
  );
}

export function HouseholdComparison() {
  const [selectedId, setSelectedId] = useState<HouseholdScenario["id"]>("C");
  const selected =
    HOUSEHOLD_SCENARIOS.find((household) => household.id === selectedId) ??
    HOUSEHOLD_SCENARIOS[2];
  const selectedGap = freedomGap(
    selected.monthlySpending,
    selected.monthlyInvestmentIncome,
  );
  const coverage = incomeCoveragePercent(
    selected.monthlySpending,
    selected.monthlyInvestmentIncome,
  );

  return (
    <figure
      className="my-8 overflow-hidden rounded-3xl border border-sage bg-white shadow-sm"
      aria-labelledby="household-comparison-title"
    >
      <div className="px-5 py-6 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald">
          Four illustrative households
        </p>
        <p
          id="household-comparison-title"
          className="mt-2 font-display text-2xl font-extrabold text-navy"
        >
          Same country. Very different Freedom Gaps.
        </p>
        <p className="mt-3 leading-relaxed text-slate">
          Household C has joint-highest investable assets among these examples
          — tied with Household D at S$3m — but also the largest Freedom Gap.
          Select a household to compare its income coverage.
        </p>

        <div
          className="mt-6 grid grid-cols-4 gap-2"
          role="group"
          aria-label="Select a household scenario"
        >
          {HOUSEHOLD_SCENARIOS.map((household) => {
            const active = household.id === selectedId;
            return (
              <button
                key={household.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedId(household.id);
                  trackHouseholdScenarioSelect({
                    ...articleParams,
                    section: "household-comparison",
                    household_scenario: household.id,
                  });
                }}
                className={`min-h-12 rounded-2xl border px-2 py-2 font-display font-extrabold transition-colors ${
                  active
                    ? "border-navy bg-navy text-ivory"
                    : "border-sage bg-ivory text-navy hover:border-emerald"
                }`}
              >
                {household.id}
                <span className="block text-[11px] font-semibold">
                  {formatInvestableAssets(household.investableAssets)}
                </span>
              </button>
            );
          })}
        </div>

        <section
          className="mt-5 rounded-3xl bg-ivory px-5 py-6"
          aria-live="polite"
          aria-label={`Household ${selected.id} details`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald">
                Household {selected.id} · {selected.housing}
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-navy">
                {selected.label}
              </p>
            </div>
            <div className="rounded-2xl bg-navy px-4 py-3 text-right text-ivory">
              <p className="text-[11px] font-bold uppercase tracking-wide text-gold">
                Freedom Gap
              </p>
              <p className="font-display text-2xl font-extrabold">
                {formatSingaporeDollars(selectedGap)}/mo
              </p>
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-3 gap-3">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate/70">
                Investable assets
              </dt>
              <dd className="mt-1 font-display text-lg font-extrabold text-navy sm:text-2xl">
                {formatInvestableAssets(selected.investableAssets)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate/70">
                Monthly spending
              </dt>
              <dd className="mt-1 font-display text-lg font-extrabold text-navy sm:text-2xl">
                {formatSingaporeDollars(selected.monthlySpending)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate/70">
                Income coverage
              </dt>
              <dd className="mt-1 font-display text-lg font-extrabold text-navy sm:text-2xl">
                {coverage.toFixed(1)}%
              </dd>
            </div>
          </dl>
          <div className="mt-6">
            <HouseholdBar household={selected} />
          </div>
        </section>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {HOUSEHOLD_SCENARIOS.map((household) => (
            <section
              key={household.id}
              className={`rounded-2xl border px-4 py-4 ${
                household.id === "C"
                  ? "border-gold bg-gold/10"
                  : "border-sage bg-white"
              }`}
              aria-label={`Household ${household.id} summary`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display font-extrabold text-navy">
                    Household {household.id}
                  </p>
                  <p className="text-sm text-slate">{household.housing}</p>
                </div>
                <p className="text-right font-display font-extrabold text-navy">
                  {formatSingaporeDollars(
                    freedomGap(
                      household.monthlySpending,
                      household.monthlyInvestmentIncome,
                    ),
                  )}
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate/70">
                    monthly gap
                  </span>
                </p>
              </div>
              <p className="mt-2 text-sm font-semibold text-emerald">
                {household.label}
              </p>
              <p className="mt-1 text-sm text-slate">
                {formatInvestableAssets(household.investableAssets)} investable
                assets · {formatSingaporeDollars(household.monthlySpending)}{" "}
                spending ·{" "}
                {formatSingaporeDollars(household.monthlyInvestmentIncome)}{" "}
                investment income
              </p>
              <div className="mt-3">
                <HouseholdBar household={household} />
              </div>
            </section>
          ))}
        </div>
      </div>
      <figcaption className="border-t border-sage bg-ivory px-5 py-4 text-sm leading-relaxed text-slate sm:px-8">
        Illustrative scenarios for educational purposes only. Investment
        income is assumed, not guaranteed. These examples do not establish
        retirement adequacy and exclude CPF savings, CPF LIFE payouts, taxes,
        fees, inflation adjustments and other financial obligations.
      </figcaption>
    </figure>
  );
}

export function InflationExplorer() {
  const [rate, setRate] = useState<(typeof INFLATION_RATES)[number]>(0.03);
  const [age, setAge] = useState<(typeof INFLATION_AGES)[number]>(65);
  const values = INFLATION_AGES.map((itemAge) => ({
    age: itemAge,
    value: inflatedMonthlySpending(itemAge, rate),
  }));
  const selectedValue = inflatedMonthlySpending(age, rate);
  const maxValue = values[values.length - 1].value;
  const points = values
    .map(({ value }, index) => {
      const x = 28 + index * 112;
      const y = 218 - (value / maxValue) * 176;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <figure
      className="my-8 overflow-hidden rounded-3xl border border-sage bg-white shadow-sm"
      aria-labelledby="inflation-explorer-title"
    >
      <div className="px-5 py-6 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald">
          The cost of time
        </p>
        <p
          id="inflation-explorer-title"
          className="mt-2 font-display text-2xl font-extrabold text-navy"
        >
          S$10,000 a month at 45 does not stay S$10,000
        </p>
        <p className="mt-3 leading-relaxed text-slate">
          This is a hypothetical inflation illustration, not a forecast. It
          assumes monthly household spending of S$10,000 at age 45 and then
          applies the selected annual inflation rate.
        </p>

        <div
          className="mt-6 grid grid-cols-3 gap-2"
          role="group"
          aria-label="Select a hypothetical annual inflation assumption"
        >
          {INFLATION_RATES.map((itemRate) => {
            const percent = Math.round(itemRate * 100);
            const active = itemRate === rate;
            return (
              <button
                key={itemRate}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setRate(itemRate);
                  trackInflationAssumptionChange({
                    ...articleParams,
                    section: "inflation-explorer",
                    inflation_assumption_percent: percent,
                  });
                }}
                className={`min-h-12 rounded-full border px-3 py-2 font-display font-extrabold transition-colors ${
                  active
                    ? "border-emerald bg-emerald text-ivory"
                    : "border-sage bg-ivory text-navy hover:border-emerald"
                }`}
              >
                {percent}% inflation
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-3xl bg-ivory px-4 py-5 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate/70">
                At age {age}
              </p>
              <p className="font-display text-4xl font-extrabold text-navy" aria-live="polite">
                {formatSingaporeDollars(selectedValue)}
                <span className="text-base font-bold text-slate"> / month</span>
              </p>
            </div>
            <p className="text-sm font-semibold text-slate">
              Hypothetical {Math.round(rate * 100)}% annual inflation
            </p>
          </div>
          <svg
            viewBox="0 0 620 260"
            className="mt-4 h-auto w-full"
            role="img"
            aria-label={`Line chart of hypothetical monthly spending from age 45 to 95 at ${Math.round(rate * 100)} percent annual inflation. At age ${age}, monthly spending is ${formatSingaporeDollars(selectedValue)}.`}
          >
            {[42, 86, 130, 174, 218].map((y) => (
              <line key={y} x1="28" x2="592" y1={y} y2={y} stroke="var(--color-sage)" strokeWidth="1" />
            ))}
            <polyline
              points={points}
              fill="none"
              stroke="var(--color-emerald)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {values.map(({ age: itemAge, value }, index) => {
              const x = 28 + index * 112;
              const y = 218 - (value / maxValue) * 176;
              const active = itemAge === age;
              return (
                <g key={itemAge}>
                  <circle
                    cx={x}
                    cy={y}
                    r={active ? 10 : 6}
                    fill={active ? "var(--color-gold)" : "var(--color-navy)"}
                    stroke="white"
                    strokeWidth="3"
                  />
                  <text x={x} y="248" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--color-navy)">
                    {itemAge}
                  </text>
                </g>
              );
            })}
          </svg>
          <div
            className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6"
            role="group"
            aria-label="Select an age"
          >
            {values.map(({ age: itemAge, value }) => (
              <button
                key={itemAge}
                type="button"
                aria-pressed={itemAge === age}
                onClick={() => setAge(itemAge)}
                className={`min-h-14 rounded-2xl border px-2 py-2 text-center transition-colors ${
                  itemAge === age
                    ? "border-navy bg-navy text-ivory"
                    : "border-sage bg-white text-navy hover:border-emerald"
                }`}
              >
                <span className="block text-xs font-bold uppercase tracking-wide">
                  Age {itemAge}
                </span>
                <span className="block text-sm font-extrabold">
                  {formatSingaporeDollars(value)}
                </span>
              </button>
            ))}
          </div>
        </div>
        <p className="mt-5 leading-relaxed text-slate">
          That is why retiring at 45 is a different financial challenge from
          retiring at 65: the spending target has more years to compound, and
          the portfolio may need to support more years before and after CPF
          LIFE begins.
        </p>
      </div>
    </figure>
  );
}

export function FreedomScoreArticleCta() {
  return (
    <aside
      className="my-10 overflow-hidden rounded-3xl bg-emerald px-5 py-8 text-center text-ivory shadow-sm sm:px-10"
      aria-labelledby="freedom-score-article-cta-title"
    >
      <p
        id="freedom-score-article-cta-title"
        className="font-display text-3xl font-extrabold leading-tight"
      >
        How Close Are You to Financial Freedom?
      </p>
      <p className="mx-auto mt-4 max-w-xl leading-relaxed text-ivory/90">
        Your financial freedom number is personal. Explore how your assets,
        liabilities, expenses and passive income work together to support your
        desired lifestyle.
      </p>
      <Link
        href="/tools/freedom-calculator"
        onClick={() =>
          trackFreedomScoreCtaClick({
            ...articleParams,
            section: "freedom-gap-cta",
          })
        }
        className="mt-7 flex min-h-14 w-full items-center justify-center rounded-full bg-navy px-7 py-4 font-display text-lg font-extrabold shadow-sm transition-transform hover:-translate-y-0.5 sm:mx-auto sm:w-auto sm:min-w-80"
        style={{ color: "#F7F6F1", backgroundImage: "none" }}
      >
        Take the Full Freedom Score
      </Link>
    </aside>
  );
}

const CHECKS = [
  {
    title: "Calculate your investable assets separately from your home value.",
    href: "/articles/how-much-wealth-retire-singapore",
    linkTitle: "How Much Wealth Do You Need to Retire Comfortably in Singapore?",
  },
  {
    title: "Review your outstanding mortgage and other liabilities.",
    href: "/articles/wealth-foundations-five-numbers",
    linkTitle: "Wealth Foundations: Five Numbers Worth Knowing Before Anything Else",
  },
  {
    title: "Understand your actual monthly household spending.",
    href: "/articles/is-one-million-enough-early-retirement-singapore",
    linkTitle: "Is S$1 Million Enough for Early Retirement in Singapore?",
  },
  {
    title: "Estimate sustainable income from investments and other sources.",
    href: "/articles/financially-independent-without-a-salary",
    linkTitle: "Financially Independent, But Financially Invisible? The Hidden Challenges of Living Without a Monthly Salary",
  },
  {
    title: "Account for CPF LIFE, inflation and the length of your retirement.",
    href: "/articles/problem-with-chasing-a-number-financial-freedom",
    linkTitle: "The Problem With Chasing a Number for Financial Freedom",
  },
] as const;

const EXPLORE = [
  {
    href: "/articles/how-much-wealth-retire-singapore",
    title: "How Much Wealth Do You Need to Retire Comfortably in Singapore?",
  },
  {
    href: "/articles/is-one-million-enough-early-retirement-singapore",
    title: "Is S$1 Million Enough for Early Retirement in Singapore?",
  },
  {
    href: "/articles/problem-with-chasing-a-number-financial-freedom",
    title: "The Problem With Chasing a Number for Financial Freedom",
  },
] as const;

function slugFromHref(href: string): string {
  return href.replace("/articles/", "");
}

export function RetirementChecksAndActions() {
  const [shareStatus, setShareStatus] = useState("");
  const canonicalUrl = `${SITE_URL}/articles/${RETIREMENT_FREEDOM_ARTICLE.slug}`;
  const storageKey = `mmd-saved-article:${RETIREMENT_FREEDOM_ARTICLE.slug}`;
  const saved = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("storage", onStoreChange);
      window.addEventListener("mmd-saved-article-change", onStoreChange);
      return () => {
        window.removeEventListener("storage", onStoreChange);
        window.removeEventListener("mmd-saved-article-change", onStoreChange);
      };
    },
    () => {
      try {
        return window.localStorage.getItem(storageKey) === "1";
      } catch {
        return false;
      }
    },
    () => false,
  );

  const toggleSaved = () => {
    try {
      if (saved) window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, "1");
      window.dispatchEvent(new Event("mmd-saved-article-change"));
    } catch {
      setShareStatus("Saving is unavailable in this browser.");
    }
  };

  const shareArticle = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: RETIREMENT_FREEDOM_ARTICLE.title,
          text: "Wealth is not the same as freedom.",
          url: canonicalUrl,
        });
        trackShareClick({
          platform: "native_share",
          article_slug: RETIREMENT_FREEDOM_ARTICLE.slug,
          article_title: RETIREMENT_FREEDOM_ARTICLE.title,
          article_category: "fire-and-freedom",
          content_url: canonicalUrl,
          location: "article-actions",
        });
        setShareStatus("Share sheet opened.");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          setShareStatus("");
          return;
        }
      }
    }
    const copied = await copyTextToClipboard(canonicalUrl);
    if (copied) {
      trackShareClick({
        platform: "copy_link",
        article_slug: RETIREMENT_FREEDOM_ARTICLE.slug,
        article_title: RETIREMENT_FREEDOM_ARTICLE.title,
        article_category: "fire-and-freedom",
        content_url: canonicalUrl,
        location: "article-actions",
      });
      setShareStatus("Link copied.");
    } else {
      setShareStatus("Copy was unavailable in this browser.");
    }
  };

  return (
    <div className="my-8 space-y-6">
      <section
        className="overflow-hidden rounded-3xl border border-sage bg-white shadow-sm"
        aria-labelledby="retirement-checks-title"
      >
        <div className="px-5 py-6 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald">
            Practical next steps
          </p>
          <p
            id="retirement-checks-title"
            className="mt-2 font-display text-2xl font-extrabold text-navy"
          >
            Five Things to Check Before You Decide You Can Retire
          </p>
          <ol className="mt-6 space-y-3" style={{ listStyle: "none", paddingLeft: 0 }}>
            {CHECKS.map((check, index) => (
              <li
                key={check.title}
                className="flex gap-4 rounded-2xl bg-ivory px-4 py-4"
                style={{ marginBottom: 0 }}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald font-display font-extrabold text-ivory">
                  {index + 1}
                </span>
                <div>
                  <p className="font-semibold leading-relaxed text-navy">{check.title}</p>
                  <Link
                    href={check.href}
                    onClick={() =>
                      trackRelatedArticleClick({
                        ...articleParams,
                        related_article_slug: slugFromHref(check.href),
                        related_article_title: check.linkTitle,
                        section: "five-retirement-checks",
                      })
                    }
                    className="text-sm font-semibold"
                  >
                    Read: {check.linkTitle}
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="rounded-3xl border border-sage bg-ivory px-5 py-6 sm:px-8"
        aria-labelledby="article-actions-title"
      >
        <p id="article-actions-title" className="font-display text-xl font-extrabold text-navy">
          Keep exploring
        </p>
        <div className="mt-4 space-y-2">
          {EXPLORE.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() =>
                trackRelatedArticleClick({
                  ...articleParams,
                  related_article_slug: slugFromHref(item.href),
                  related_article_title: item.title,
                  section: "article-actions-explore",
                })
              }
              className="block rounded-2xl border border-sage bg-white px-4 py-3 font-semibold leading-snug"
            >
              {item.title} →
            </Link>
          ))}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={shareArticle}
            className="min-h-12 rounded-full bg-navy px-5 py-3 font-display font-extrabold text-ivory transition-colors hover:bg-emerald"
          >
            Share this article
          </button>
          <button
            type="button"
            aria-pressed={saved}
            onClick={toggleSaved}
            className={`min-h-12 rounded-full border px-5 py-3 font-display font-extrabold transition-colors ${
              saved
                ? "border-emerald bg-emerald text-ivory"
                : "border-navy/25 bg-white text-navy hover:border-emerald"
            }`}
          >
            {saved ? "Saved for later ✓" : "Save this article for later"}
          </button>
        </div>
        <p className="mt-3 min-h-6 text-sm text-slate" aria-live="polite">
          {shareStatus}
          {saved && !shareStatus
            ? "Saved on this device. Tap again to remove it."
            : ""}
        </p>
      </section>
    </div>
  );
}

export function BenchmarkScoreCta() {
  return (
    <aside className="my-8 rounded-3xl border border-sage bg-ivory px-5 py-6 text-center sm:px-8" aria-labelledby="benchmark-score-cta-title">
      <p id="benchmark-score-cta-title" className="font-display text-2xl font-extrabold text-navy">Where do you sit?</p>
      <p className="mx-auto mt-2 max-w-xl leading-relaxed text-slate">
        Benchmarks describe Singapore. Your Full Freedom Score starts with your home, spending and income.
      </p>
      <Link
        href="/tools/freedom-calculator"
        onClick={() => trackFreedomScoreCtaClick({ ...articleParams, section: "benchmark-soft-cta" })}
        className="mt-5 flex min-h-12 w-full items-center justify-center rounded-full bg-emerald px-6 py-3 font-display font-extrabold text-ivory transition-colors hover:bg-navy sm:mx-auto sm:w-auto sm:min-w-72"
        style={{ color: "#F7F6F1", backgroundImage: "none" }}
      >
        Take the Full Freedom Score
      </Link>
    </aside>
  );
}

export function FreedomBlueprintArticleCta() {
  return (
    <aside className="my-10 overflow-hidden rounded-3xl bg-navy px-5 py-8 text-ivory sm:px-8" aria-labelledby="blueprint-article-cta-title">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Free score now · Deeper plan later</p>
      <p id="blueprint-article-cta-title" className="mt-3 font-display text-3xl font-extrabold leading-tight">
        Want the fuller picture behind your number?
      </p>
      <p className="mt-3 max-w-2xl leading-relaxed text-ivory/85">
        Start with the free Full Freedom Score. When you want a deeper, personalised view of your Freedom Date, CPF, housing and monthly gap, build your Freedom Footprint — eight short steps to a dated plan.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-ivory/10 px-4 py-4">
          <p className="font-display font-extrabold">1 · Full Freedom Score</p>
          <p className="mt-1 text-sm leading-relaxed text-ivory/80">A free first read on where you stand.</p>
        </div>
        <div className="rounded-2xl bg-ivory/10 px-4 py-4">
          <p className="font-display font-extrabold">2 · Freedom Footprint</p>
          <p className="mt-1 text-sm leading-relaxed text-ivory/80">Eight short steps that turn your score into a plan with a date on it. Free to use.</p>
        </div>
      </div>
      <Link
        href="/tools/freedom-blueprint#blueprint-report-notify"
        onClick={() => trackFreedomBlueprintClick({ ...articleParams, cta_placement: "article-end-blueprint" })}
        className="mt-6 flex min-h-14 w-full items-center justify-center rounded-full bg-gold px-7 py-4 text-center font-display text-lg font-extrabold text-navy transition-transform hover:-translate-y-0.5 sm:w-auto sm:min-w-80"
        style={{ backgroundImage: "none" }}
      >
        Explore the Freedom Footprint
      </Link>
      <p className="mt-4 text-sm leading-relaxed text-ivory/70">
        Educational planning only — not personalised financial advice.
      </p>
    </aside>
  );
}
