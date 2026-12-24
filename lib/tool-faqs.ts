import type { Faq } from "@/lib/freedom-faqs";

/**
 * FAQ content for the FIRE, Passive Income, Net Worth and Freedom
 * Footprint tool pages (SEO audit 2026-12-17, PR-C).
 *
 * Same single-source pattern as lib/freedom-faqs.ts: the visible FAQ
 * section and the FAQPage JSON-LD both render from these arrays, so
 * they can never drift apart. Every answer restates what the page's
 * own methodology already says — no new claims, no invented figures.
 */

export const FIRE_FAQS: Faq[] = [
  {
    question: "How is my Freedom Number calculated?",
    answer:
      "Your annual spending divided by your withdrawal rate. For example, spending S$60,000 a year at a 4% withdrawal rate gives a Freedom Number of S$1,500,000. A lower withdrawal rate is more cautious and gives a larger number.",
  },
  {
    question: "How does the planner estimate my Freedom Age?",
    answer:
      "Year by year, in today's dollars: your portfolio grows at the real return (your expected return less inflation) and you add your annual investment each year, until it reaches your Freedom Number. The what-if sliders change one assumption at a time so you can see what moves the age most.",
  },
  {
    question: "Does CPF or my home count toward the number?",
    answer:
      "No. CPF is not included, and neither is your home or other property equity — only liquid, investable assets count. That is deliberate: you cannot spend your home, and CPF is set aside for retirement.",
  },
  {
    question: "Is this a forecast or financial advice?",
    answer:
      "Neither. The return, inflation and withdrawal rate you enter are assumed to stay constant, and tax, market ups and downs and changing income are not modelled. It is an illustration for education, based on your own assumptions — change any assumption and the results change with it.",
  },
];

export const PASSIVE_INCOME_FAQS: Faq[] = [
  {
    question: "How is monthly passive income worked out?",
    answer:
      "Portfolio × annual yield ÷ 12, plus any other monthly passive income you enter. So a S$300,000 portfolio at a 4% yield produces about S$1,000 a month before any other income is added.",
  },
  {
    question: "What does coverage of my needs mean?",
    answer:
      "Your total monthly passive income divided by your monthly income need, shown as a percentage. 100% means the income alone could cover the month you described; below that, the gap is what work or savings still has to fill.",
  },
  {
    question: "What does years covered mean?",
    answer:
      "How long the portfolio would last if you drew your monthly need from it at the stated yield. If the yield alone covers your need, it lasts indefinitely on these assumptions — which is exactly why the yield you choose matters so much.",
  },
  {
    question: "Is the yield a promise?",
    answer:
      "No. The yield is an assumption you supply, not a forecast: actual returns vary, distributions can be cut, and your portfolio can fall as well as rise. The tool is general education, not financial advice or a recommendation to buy or sell anything.",
  },
];

export const NET_WORTH_FAQS: Faq[] = [
  {
    question: "How is total net worth calculated?",
    answer:
      "All of your assets minus all of your liabilities — what you own, less what you owe. It is a snapshot of where you stand today, not a valuation.",
  },
  {
    question: "Why are property and CPF left out of investable wealth?",
    answer:
      "Investable wealth here is cash and savings, investments and other assets. Property and CPF are excluded because you cannot spend your home, and CPF is set aside for retirement and cannot be freely used. They still count in your total net worth.",
  },
  {
    question: "What is liquid wealth?",
    answer:
      "Cash and savings plus other assets — money you could reach quickly. Other assets are treated as reachable within days, so if some would take longer to sell, treat the liquid figure as an upper estimate.",
  },
  {
    question: "What values should I enter for property and CPF?",
    answer:
      "Your own estimate for property, and your latest statement balance for CPF. The figures are only as honest as the numbers you put in, and the tool is general education, not financial advice.",
  },
];

export const BLUEPRINT_FAQS: Faq[] = [
  {
    question: "What is the Freedom Blueprint?",
    answer:
      "Step 3 of 3: an eight-step questionnaire that turns your Full Freedom Score into a dated, illustrative educational action plan — your estimated financial independence age, biggest lever, three prioritised actions, passive income coverage, what happens if income stops or spending rises, and a year-by-year projection. It takes about 5–8 minutes and is free.",
  },
  {
    question: "Where are my answers saved?",
    answer:
      "In this browser on this device. Your draft saves automatically as you go, with no expiry, until you use “Delete my draft” in the tool or clear browser storage. Exact figures are not sent to MyMoneyDecoder or included in analytics; analytics records usage, choices and banded results, and a cookie identifier is used only if you accept analytics cookies.",
  },
  {
    question: "Is the downloadable Blueprint Report available?",
    answer:
      "Yes — free, in Step 9 of the Freedom Blueprint. Download the full report (formatted file or CSV) or print / save it as PDF: executive snapshot, scenario levers, sensitivity analysis, year-by-year projections, prioritised actions checklist and full methodology, generated on your device. No checkout, no email, no signup.",
  },
  {
    question: "Is this financial advice?",
    answer:
      "No. It is an illustrative educational action plan based on the figures and assumptions you enter — a dated set of actions to consider, not personalised financial advice. Change any assumption and the results change with it.",
  },
];
