import FreedomCalculator from "@/components/FreedomCalculator";
import PrivacyPill from "@/components/PrivacyPill";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import Disclaimer from "@/components/Disclaimer";
import Disclosure from "@/components/calculator/Disclosure";
import FaqSection from "@/components/FaqSection";
import MethodologyBox from "@/components/calculator/MethodologyBox";
import PrivacyControls from "@/components/calculator/PrivacyControls";
import RelatedReading from "@/components/calculator/RelatedReading";
import Tooltip from "@/components/calculator/Tooltip";
import TrackedLink from "@/components/TrackedLink";
import { SITE_URL } from "@/content/site";
import { CALCULATOR_FAQS } from "@/lib/freedom-faqs";
import { faqPageJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";
import Link from "next/link";

export const metadata = pageMetadata({
  title: "Freedom Score Calculator — Singapore",
  description:
    "Predict your Freedom Number and Freedom Age in about 2 minutes. How financially free are you in Singapore? Illustrative and educational. Not financial advice.",
  path: "/tools/freedom-calculator",
});

const OUTPUTS = [
  { value: "0–100", label: "Freedom Score" },
  { value: "S$ amount", label: "Freedom Number" },
  { value: "Age", label: "Freedom Age" },
] as const;

const DIMENSIONS = [
  { label: "Financial Progress", weight: 35 },
  { label: "Passive Income", weight: 25 },
  { label: "Resilience", weight: 20 },
  { label: "Accumulation", weight: 10 },
  { label: "Flexibility", weight: 10 },
] as const;

const TRUST = ["About 2 minutes", "Rough figures fine", "Draft saved on this device", "Not advice"] as const;

const inputTitleClass = "font-display text-base font-bold text-navy";
const inputTextClass = "mt-1 text-sm leading-relaxed text-slate";

/**
 * Full Freedom Score page, visual-first (2026-12-15): compact hero,
 * dimension weight bars and trust chips above the wizard; compact
 * 3-step stepper and collapsed detail below. Calculator engine,
 * wizard, results, carry-forward and analytics untouched.
 */
export default function FreedomCalculatorPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <BreadcrumbJsonLd trail={[{ name: "Tools & Calculators", path: "/tools" }, { name: "Freedom Score", path: "/tools/freedom-calculator" }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd(CALCULATOR_FAQS)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            webApplicationJsonLd({
              name: "Freedom Score",
              url: `${SITE_URL}/tools/freedom-calculator`,
              description:
                "Predict your Freedom Number and Freedom Age in about 2 minutes. How financially free are you in Singapore? Illustrative and educational. Not financial advice.",
            }),
          ),
        }}
      />

      <header className="text-center">
        <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
          Step 2 of 3 · Score yourself
        </p>
        <h1 className="mt-2 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
          How financially free are you?
        </h1>
        <p className="mt-3 text-base text-slate">
          How close is work to optional?
        </p>

        <div
          aria-label="What you will get"
          className="mx-auto mt-7 grid max-w-2xl grid-cols-3 gap-3"
        >
          {OUTPUTS.map((output) => (
            <div
              key={output.label}
              className="rounded-3xl border border-sage/80 bg-white px-2 py-4 shadow-card sm:px-6"
            >
              <p className="font-display text-xl font-extrabold leading-tight text-navy sm:text-3xl">
                {output.value}
              </p>
              <p className="mt-1 text-xs font-bold leading-snug text-slate sm:text-sm">
                {output.label}
              </p>
            </div>
          ))}
        </div>

        <div
          aria-label="Five dimensions, weighted"
          className="mx-auto mt-4 max-w-2xl rounded-3xl border border-sage/80 bg-white px-5 py-4 text-left shadow-card"
        >
          <ul className="grid gap-2">
            {DIMENSIONS.map((dimension) => (
              <li key={dimension.label} className="flex items-center gap-3">
                <span className="w-36 shrink-0 text-xs font-bold text-navy sm:w-44 sm:text-sm">
                  {dimension.label}
                </span>
                <span
                  aria-hidden="true"
                  className="h-2.5 flex-1 overflow-hidden rounded-full bg-sage/50"
                >
                  <span
                    className="block h-full rounded-full bg-emerald-dark"
                    style={{ width: `${dimension.weight}%` }}
                  />
                </span>
                <span className="w-10 shrink-0 text-right font-display text-sm font-extrabold text-navy">
                  {dimension.weight}%
                </span>
              </li>
            ))}
          </ul>
        </div>

        <ul aria-label="Good to know" className="mt-5 flex flex-wrap justify-center gap-1.5">
          {TRUST.map((item) => (
            <li
              key={item}
              className="rounded-full bg-sage/40 px-2.5 py-1 text-xs font-bold text-navy"
            >
              {item}
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate">
          Exact figures are not sent to us. Your draft saves
          automatically on this device until you delete it.
          Analytics records usage and banded results, never exact
          figures; a cookie identifier is used only if you accept
          analytics cookies.
        </p>
        <div className="mt-3 flex justify-center">
          <PrivacyPill />
        </div>
      </header>

      <div className="mt-8 sm:mt-10">
        <FreedomCalculator />
      </div>

      <nav aria-label="Journey steps" className="mx-auto mt-14 max-w-xl">
        <ol className="relative flex items-start justify-between">
          <span
            aria-hidden="true"
            className="absolute left-[16%] right-[16%] top-5 h-0.5 bg-sage"
          />
          <li className="relative z-10 w-1/3">
            <Link
              href="/#basic-freedom-check"
              className="group flex flex-col items-center gap-2"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy font-display text-base font-extrabold text-gold ring-4 ring-ivory transition group-hover:bg-emerald-dark">
                1
              </span>
              <span className="px-1 text-center text-sm font-bold leading-tight text-navy">
                See your number
              </span>
            </Link>
          </li>
          <li className="relative z-10 w-1/3" aria-current="step">
            <span className="flex flex-col items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold font-display text-base font-extrabold text-navy ring-4 ring-ivory">
                2
              </span>
              <span className="px-1 text-center text-sm font-bold leading-tight text-navy">
                Score yourself
              </span>
              <span className="text-xs font-semibold text-gold-dark">
                ● You are here
              </span>
            </span>
          </li>
          <li className="relative z-10 w-1/3">
            <TrackedLink
              href="/tools/freedom-blueprint"
              events={[
                {
                  event: "wealth_tool_click",
                  tool: "freedom-blueprint",
                  location: "journey-strip",
                },
              ]}
              className="group flex flex-col items-center gap-2"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy font-display text-base font-extrabold text-gold ring-4 ring-ivory transition group-hover:bg-emerald-dark">
                3
              </span>
              <span className="px-1 text-center text-sm font-bold leading-tight text-navy">
                See your action plan
              </span>
            </TrackedLink>
          </li>
        </ol>
      </nav>

      <section aria-label="More about the Freedom Score" className="mt-14">
        <h2 className="font-display text-2xl font-extrabold leading-tight text-navy">
          More, if you want it
        </h2>
        <div className="mt-5">
<Disclosure title="What you'll enter">
          <p className="max-w-2xl text-sm leading-relaxed text-slate">
            Seven short sections across four screens, totals first; detail only if you want it.
            Leave anything blank — blank never means zero.
          </p>
          <ol className="mt-4 divide-y divide-sage/70">
            <li className="py-4 first:pt-0">
              <p className={inputTitleClass}>1. Your freedom</p>
              <p className={inputTextClass}>
                What financial freedom means to you. It frames your results and
                never changes your score.
              </p>
            </li>
            <li className="py-4">
              <p className={inputTitleClass}>2. Introduction</p>
              <p className={inputTextClass}>
                What you will get, how missing figures work, and optional
                example figures.
              </p>
            </li>
            <li className="py-4">
              <p className={inputTitleClass}>3. About you</p>
              <p className={inputTextClass}>
                Your ages and household context, including when you would like
                work to become optional.
              </p>
            </li>
            <li className="py-4">
              <p className={inputTitleClass}>
                4. Income
                <Tooltip term="Monthly savings surplus">
                  Your monthly income less your monthly spending — what you
                  could invest. It is separate from your monthly investment
                  contribution, which is what you actually invest.
                </Tooltip>
              </p>
              <p className={inputTextClass}>
                What comes in after tax, including sustainable passive income.
                Return of capital is never counted as income.
              </p>
            </li>
            <li className="py-4">
              <p className={inputTitleClass}>
                5. Spending
                <Tooltip term="Freedom Number">
                  Your annual retirement spending divided by your withdrawal
                  rate — the wealth the calculator uses as your target.
                </Tooltip>
              </p>
              <p className={inputTextClass}>
                Current, essential and retirement spending. Retirement
                spending sets your Freedom Number.
              </p>
            </li>
            <li className="py-4">
              <p className={inputTitleClass}>
                6. Assets &amp; liabilities
                <Tooltip term="Accessible investable assets">
                  Cash plus listed investments — the capital that can fund
                  freedom. CPF and your home&apos;s equity are shown separately
                  and never counted here.
                </Tooltip>
              </p>
              <p className={inputTextClass}>
                Cash, investments, CPF, property and debts. CPF counts toward
                net worth only, never as accessible capital.
              </p>
            </li>
            <li className="py-4 last:pb-0">
              <p className={inputTitleClass}>
                7. Assumptions
                <Tooltip term="Withdrawal rate">
                  The share of your Freedom Number you would draw each year. An
                  assumption you choose — not a guaranteed sustainable rate. A
                  lower rate gives a larger Freedom Number.
                </Tooltip>
                <Tooltip term="Real return">
                  Your nominal return less inflation — the growth the projection
                  uses, in today&apos;s dollars.
                </Tooltip>
              </p>
              <p className={inputTextClass}>
                Withdrawal rate, return and inflation. Change any assumption
                and the results change with it.
              </p>
            </li>
          </ol>
        </Disclosure>

        <Disclosure title="How this is calculated">
          <MethodologyBox plain />
        </Disclosure>

        <Disclosure title="Questions">
          <FaqSection faqs={CALCULATOR_FAQS} collapsible hideHeading />
        </Disclosure>

        <Disclosure title="Related reading">
          <RelatedReading pillar="fire-and-freedom" plain />
        </Disclosure>

        <Disclosure title="Privacy">
          <PrivacyControls
            plain
            automaticDraft
            draftKeys={["mmd-freedom-calculator-draft-v1"]}
          />
        </Disclosure>

        <Disclosure title="Disclaimer">
          <Disclaimer plain />
        </Disclosure>
        </div>
      </section>
    </div>
  );
}
