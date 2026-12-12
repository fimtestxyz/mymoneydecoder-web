/**
 * FAQ content for the Full Freedom Score methodology and calculator pages.
 *
 * Single source of truth: the visible FAQ section on each page and the
 * FAQPage JSON-LD are both rendered from these arrays, so they can
 * never drift apart. Every answer is already stated on the
 * methodology page — no new claims, no invented figures.
 */
export type Faq = {
  question: string;
  answer: string;
};

export const METHODOLOGY_FAQS: Faq[] = [
  {
    question: "What is the Full Freedom Score?",
    answer:
      "The Full Freedom Score is one number, 0–100, that describes your financial position today under the assumptions you enter. It is a snapshot of a position, not a prediction and not a plan: change any assumption and the score changes with it.",
  },
  {
    question: "What are the five dimensions of the Full Freedom Score?",
    answer:
      "Financial Progress (35%), Passive Income (25%), Resilience (20%), Accumulation (10%) and Flexibility (10%). Each dimension is scored 0–100, and the overall score is the weighted sum, rounded to the nearest whole number.",
  },
  {
    question: "What is the Freedom Number?",
    answer:
      "The Freedom Number is your annual retirement expenses divided by your withdrawal rate — the wealth the calculator uses as your target. At the default withdrawal rate of 4%, it is 25 times your annual retirement spending.",
  },
  {
    question: "What withdrawal rates can I choose?",
    answer:
      "You choose from 2.5%, 3%, 3.5% or 4%, with 4% as the default. A lower rate is a more cautious assumption: it gives a larger Freedom Number. The rate is your assumption, not a guarantee.",
  },
  {
    question: "Does my CPF count toward my Full Freedom Score?",
    answer:
      "CPF balances count toward net worth only and are never part of accessible capital, so they are never treated as capital you can spend before retirement. CPF LIFE is a future recurring income stream, counted only from its commencement age inside the projected Freedom Age simulation.",
  },
  {
    question: "Does my home count toward my Full Freedom Score?",
    answer:
      "Owner-occupied property equity is excluded from accessible capital: you cannot spend your home. Investment property equity counts toward net worth. A planned sale or downsizing contributes net sale proceeds only inside the projected Freedom Age simulation, at the planned age.",
  },
  {
    question: "Does debt affect my Full Freedom Score?",
    answer:
      "Yes. Financial Progress, your Current Freedom Status and the projected Freedom Age use accessible capital net of other liabilities — loans, cards and other non-property debt — so borrowing to invest does not raise your score. A property mortgage is not deducted again: it is already netted in the property equity, and equity is not accessible capital. Monthly debt payments are also compared with recurring household income as a debt-obligation indicator, and that ratio gates the Work-optional FI classification.",
  },
  {
    question: "What does a provisional Full Freedom Score mean?",
    answer:
      "A provisional score means some required information is missing, so it is not final. A dimension that cannot be calculated is labelled Not Assessed, contributes 0, and its weight is never redistributed. A dimension scored on partial inputs — for example cash entered but investments left blank — is also provisional until the missing part is entered (S$0 counts). Completing the missing information usually raises the score, but not always: adding debts lowers it. A score is definitive only when every required dimension is complete, and a score is never both provisional and definitive.",
  },
];

export const CALCULATOR_FAQS: Faq[] = [
  {
    question: "What is a Full Freedom Score?",
    answer:
      "The Full Freedom Score is one number, 0–100, that describes your financial position today under the assumptions you enter. It is a snapshot of a position, not a prediction and not a plan.",
  },
  {
    question: "What is the Freedom Number?",
    answer:
      "Your Freedom Number is your annual retirement expenses divided by your withdrawal rate — the wealth the calculator uses as your target. At the default rate of 4%, it is 25 times your annual retirement spending.",
  },
  {
    question: "What is a withdrawal rate?",
    answer:
      "The withdrawal rate is the share of your capital you could draw each year. You choose from 2.5%, 3%, 3.5% or 4% (default 4%). A lower rate gives a larger Freedom Number. It is an assumption you choose, not a guaranteed sustainable rate.",
  },
  {
    question: "Does my CPF count in the Full Freedom Score?",
    answer:
      "CPF counts toward net worth only, never as accessible capital — so it is never treated as capital you can spend before retirement. CPF LIFE payouts are counted only from their commencement age inside the projected Freedom Age simulation.",
  },
  {
    question: "Does debt affect my score?",
    answer:
      "Yes — accessible capital is counted net of other liabilities (loans, cards and other non-property debt), so borrowing to invest does not raise your score. A home mortgage is not deducted again, because your home is not counted as accessible capital either.",
  },
  {
    question: "Why is my Full Freedom Score provisional?",
    answer:
      "Some required information is missing, so the score is not final. A dimension that cannot be calculated is labelled Not Assessed and contributes 0; a dimension scored on partial inputs stays provisional until the missing part is entered (S$0 counts). Completing the missing information usually raises the score, but adding debts lowers it.",
  },
];
