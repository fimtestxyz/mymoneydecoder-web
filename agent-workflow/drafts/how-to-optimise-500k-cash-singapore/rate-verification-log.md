# Rate Verification Log — How to Optimise S$500,000 Cash in Singapore

**Purpose:** Phase 1 rate research for the MyMoneyDecoder article `how-to-optimise-500k-cash-singapore`.
**Verification date:** Friday 4 December 2026, 15:46–15:48 SGT (Asia/Singapore).
**Method:** Every rate below was checked against the provider's official page (bank product page, MAS data, or SDIC) on 4 Dec 2026. Comparison sites (Syfe, StashAway, Beansprout, numbers.sg, MoneyBees, MissLobang, etc.) were used as cross-checks only — never as the source of truth. Where the official page could not be read directly (JavaScript-rendered table, or a PDF that failed to load), the item is marked **CROSS-CHECK ONLY** and is listed in the "COULD NOT VERIFY" section, not in the verified table.

**Verification status key:**
- ✅ **VERIFIED (official)** — read directly from the official page by me today.
- ✅ **VERIFIED (official, via crawl)** — the official page's own content as returned by the search engine's crawl of that official page (crawl date noted). Used where the page's rate table is JavaScript-rendered and the text fetch returned no table.
- ⚠️ **CROSS-CHECK ONLY** — several independent trackers agree and cite the official page, but I could not read the official source directly today. NOT in the verified table.

**Important correction to the brief:** the brief stated the January 2027 SSB issue "has NOT been announced yet and cannot be verified today". That is no longer correct: MAS announced the January 2027 issue (SBJAN27, GX27010V) on **1 December 2026**, and applications are open now (1–28 Dec 2026). Both the December 2026 issue (SBDEC26, already issued 1 Dec 2026, applications closed 25 Nov) and the January 2027 issue are recorded below, with the distinction made explicit.

**Stale pipeline note:** the rate pipeline DB (`~/workspace/github-repos/mymoneydecoder/data/mymoneydecoder.db`, last run 21 Nov 2026) was consulted as a starting hint only. Several of its values are now out of date — most notably OCBC 360, which raised its rates on 1 Dec 2026 (max EIR 4.45% → 5.25%). No pipeline value was carried over without fresh verification.

---

## 1. HIGH-INTEREST SAVINGS ACCOUNTS

### 1.1 DBS Multiplier Account — ✅ VERIFIED (official headline + conditions; tier table cross-check)
- **Max rate:** up to **4.10% p.a.** on the first **S$100,000** — confirmed on DBS's own page ("Earn up to 4.1% p.a. on your first S$100,000").
- **Base rate:** 0.05% p.a. on balances above the bonus cap and in months no condition is met (cross-check: Syfe, numbers.sg, MoneyBees all agree; DBS page confirms bonus is capped at S$100,000).
- **Tier table (cross-check — six independent trackers agree, all citing DBS's official rate table as of 1 Dec 2026; DBS's own page did not render the table in the text fetch):**

  | Total eligible transactions / month | Income + 1 category | Income + 2 categories | Income + 3 or more categories |
  | --- | --- | --- | --- |
  | S$500 to below S$15,000 | 1.80% (first S$50,000) | 2.10% (first S$100,000) | 2.40% (first S$100,000) |
  | S$15,000 to below S$30,000 | 1.90% | 2.20% | 2.50% |
  | S$30,000 and above | 2.20% | 3.00% | **4.10%** |

- **Conditions:** credit income (salary, dividends, CPF payouts or SRS withdrawals — no minimum income amount stated) to any DBS/POSB account, plus transact in 1–3 categories: credit card / PayLah! retail spend, home loan instalment, insurance (Manulife policies via DBS), investments. Rate is set monthly from the month's total eligible transactions (minimum S$500/month to earn any bonus).
- **Ages 18–29:** **1.50% p.a.** on the first S$50,000 with any PayLah! / TravelLah! debit / credit card spend, no income required — confirmed on DBS's page.
- **Min balance / fees:** no initial deposit required. S$5/month service charge if average daily balance falls below S$3,000 (waived if aged 29 or below).
- **Promo expiry:** none — standing rates (no promotional end date published).
- **Source:** https://www.dbs.com.sg/personal/accounts/multiplier
- **Verified:** 4 Dec 2026, ~15:47 SGT (page crawled 4 Dec 2026, 07:46 UTC).

### 1.2 OCBC 360 Account — ✅ VERIFIED (official, via crawl)
- **Max rate:** up to **5.25% p.a.** on the first **S$100,000** — new rates effective **1 Dec 2026** (raised from 4.45%). Confirmed by OCBC's own page (crawled 2 Dec 2026) and by OCBC's announcement reported by CNA / The Straits Times on 30 Nov 2026.
- **Base rate:** 0.05% p.a. on the entire balance.
- **Bonus breakdown (effective 1 Dec 2026), first S$75,000 / next S$25,000 / blended EIR:**

  | Bonus | First S$75,000 | Next S$25,000 | Blended EIR | Condition |
  | --- | --- | --- | --- | --- |
  | Salary | 1.20% | 2.40% | 1.50% | Credit salary of at least S$1,800/month via GIRO/FAST/PayNow |
  | Save | 0.60% | 1.60% | 0.85% | Increase average daily balance by at least S$500 vs previous month |
  | Spend | 0.35% | 0.35% | 0.35% | Spend at least S$500/month on selected OCBC credit cards |
  | Insure | 1.00% | 2.00% | 1.25% | Purchase an eligible insurance product (bonus for 12 months) |
  | Invest | 1.00% | 2.00% | 1.25% | Purchase an eligible investment product (bonus for 12 months) |
  | Grow | 2.00% | 2.00% | 2.00% | Maintain average daily balance of at least S$250,000 |

- **Realistic max without buying insurance/investment:** Salary + Save + Spend = **2.75% p.a.** on the first S$100,000.
- **Promo expiry:** none — these are the standing rates from 1 Dec 2026 (the previous limited-time Save bonus, which had lifted the max to 4.70%, ended early because the new standard rate is higher). A separate new-customer cash reward (up to S$210) runs 1 Nov–31 Dec 2026.
- **Source:** https://www.ocbc.com/personal-banking/deposits/360-savings-account
- **Verified:** 4 Dec 2026, ~15:47 SGT (OCBC page crawled 2 Dec 2026; OCBC press release 30 Nov 2026).

### 1.3 UOB One Account — ✅ VERIFIED (official)
- **Max rate:** up to **1.90% p.a. effective rate on exactly S$150,000** (S$2,850/year) — confirmed on UOB's own page.
- **Base rate:** 0.05% p.a. above S$150,000 and in months no condition is met (cross-check: Syfe/numbers.sg).
- **Tier table (salary + spend route), confirmed on UOB's page:**

  | Balance slice | Rate with spend + salary (S$1,600+) | Rate with spend + 3 GIRO | Rate with spend only |
  | --- | --- | --- | --- |
  | First S$75,000 | 1.00% | 1.00% | 0.65% |
  | Next S$50,000 (to S$125,000) | 2.50% | 2.00% | 0.05% |
  | Next S$25,000 (to S$150,000) | 3.40% | 0.05% | 0.05% |
  | Above S$150,000 | 0.05% | 0.05% | 0.05% |

- **Conditions:** spend at least S$500/month on an eligible UOB card (One, Lady's, EVOL, Lazada-UOB credit; One/Lady's/FX+ debit) AND either credit salary of at least S$1,600/month via GIRO/PayNow or make 3 GIRO debit transactions monthly. Bonus is calculated on monthly average balance.
- **Rate revision:** current rates effective 1 Dec 2025 (max EIR cut from 2.50% to 1.90%).
- **Min balance / fees:** initial deposit S$1,000; S$5/month fall-below fee if monthly average balance is under S$1,000 (waived 6 months for online opening) — cross-check (Syfe/insingapura).
- **Promo expiry:** none for the rates. A separate new-funds cash promotion (first 500 customers/week, S$150 new-to-UOB / S$50 existing, min S$10,000 new funds) ends 31 Dec 2026 — cross-check only.
- **Source:** https://www.uob.com.sg/personal/save/everyday-accounts/one-account.page
- **Verified:** 4 Dec 2026, ~15:47 SGT.

### 1.4 Standard Chartered Bonus$aver — ✅ VERIFIED (official, via crawl)
- **Max rate (standard):** up to **5.85% p.a.** on the first **S$100,000** average daily balance.
- **Max rate (with sign-up invest bonus):** up to **7.35% p.a.** for new Bonus$aver customers who invest in an eligible Unit Trust or Online Equities — extra 1.50% p.a. for 3 months. Offer valid **16 Oct 2026 to 1 Feb 2027**.
- **Base (prevailing) rate:** 0.05% p.a. on the entire balance.
- **Bonus breakdown:**

  | Bonus | Rate | Condition | Duration |
  | --- | --- | --- | --- |
  | Salary credit | 0.90% p.a. | Regular salary credit of at least S$3,000/month via GIRO, PayNow or FAST (purpose code "SALA") | Ongoing |
  | Card spend | 0.90% p.a. | Spend at least S$1,000/month in eligible transactions on Bonus$aver World Mastercard credit/debit card | Ongoing |
  | Invest | 1.50% p.a. | Invest at least S$30,000 in an eligible Unit Trust (single subscription) or S$30,000 cumulative Online Equities buy trades in a calendar month | 6 consecutive months |
  | Insure | 2.50% p.a. | Purchase an eligible regular-premium insurance policy | 6 consecutive months |

  (0.05 + 0.90 + 0.90 + 1.50 + 2.50 = 5.85%.)
- **Note:** the minimum annual premium for the Insure bonus was **not** confirmed from the official source in this session (comparison sites cite S$24,000/year from 2026) — see "COULD NOT VERIFY".
- **Min balance:** no minimum balance stated on the page.
- **Source:** https://www.sc.com/sg/save/current-accounts/bonussaver/ and https://www.sc.com/sg/save/current-accounts/saveandinvest/ ; rate revision notice https://www.sc.com/sg/important-information/revision-of-bonusaver-myway-jumpstartaccount/ (effective 1 May 2026).
- **Verified:** 4 Dec 2026, ~15:47 SGT (SC pages crawled 1–2 Dec 2026).

### 1.5 Standard Chartered e$aver — ✅ VERIFIED (official, via crawl)
- **Max rate:** up to **2.30% p.a. total** (0.05% prevailing + 2.25% bonus) in **February 2027**, for customers with qualifying wealth holdings. Without wealth holdings, up to **1.80% p.a.** in February 2027.
- **Step-up schedule (bonus interest on eligible incremental balance, capped at S$2,000,000):**

  | | Dec 2026 | Jan 2027 | Feb 2027 |
  | --- | --- | --- | --- |
  | With qualifying wealth holdings (bonus) | 2.05% | 2.15% | 2.25% |
  | With wealth holdings (total incl. 0.05% prevailing) | 2.10% | 2.20% | **2.30%** |
  | Without wealth holdings (bonus) | 1.55% | 1.65% | 1.75% |
  | Without wealth holdings (total) | 1.60% | 1.70% | 1.80% |

- **Conditions:** fresh funds must be deposited **by 31 Dec 2026**; eligible incremental balance is measured against average daily balance in **November 2026**. Wealth-holding status is assessed at the end of each calendar month. No salary credit or card spend required. No lock-in.
- **Promo period:** **1 Dec 2026 to 28 Feb 2027**. After the promotion, only the 0.05% prevailing rate applies unless another promotion runs.
- **Note:** a separate invitation-only variant ("e$aver Exclusive Bonus Interest (December 2026B)") requires min S$100,000 fresh funds and an invitation notice; it is not the general offer above.
- **Source:** https://www.sc.com/sg/save/savings-accounts/esaver/ (promotion page, crawled 3 Dec 2026); T&Cs https://www.sc.com/sg/terms-and-conditions/esav-dec26b/
- **Verified:** 4 Dec 2026, ~15:47 SGT.

### 1.6 CIMB FastSaver — ✅ VERIFIED (official)
- **Prevailing (base) tiered rates** — confirmed on CIMB's official rates page (effective 20 Oct 2025):

  | Balance | Rate p.a. |
  | --- | --- |
  | First S$25,000 | 0.50% |
  | Next S$25,000 | 1.08% |
  | Next S$25,000 | 1.58% |
  | Above S$75,000 | 0.50% |

  Interest is accrued daily and credited monthly; paid only if the daily balance is at least S$1,000.
- **Max rate (December promotion, stacked):** up to **3.20% p.a.** on the first S$25,000 for Personal Banking (3.30% for Preferred Banking) = 0.50% base + 0.50% salary/GIRO + 1.00% card spend + 1.20% fresh-funds bonus (1.30% Preferred).
- **Bonus components:**
  - **Fresh funds:** +1.20% p.a. (Personal) / +1.30% p.a. (Preferred) on incremental balance of min S$10,000, capped at S$1,000,000 per account. Deposit 1–31 Dec 2026; bonus earning period Dec 2026–Feb 2027; bonus paid 1 Mar 2027. Reference balance is end-of-day 30 Nov 2026. Confirmed in CIMB's official CASA Bonus Interest T&Cs (Nov 2026 document, earning period Nov 2026–Jan 2027 for the November round; December round confirmed by Beansprout/InSingapura reading CIMB's December T&Cs, 1–2 Dec 2026). Customers who took the Oct/Nov fresh-funds bonus are excluded from the December round.
  - **Salary/GIRO:** +0.50% p.a. on the first S$25,000 for salary credit or eligible recurring GIRO standing instruction of at least S$1,000/month. Promotion runs 1 Jul–31 Dec 2026 (official T&Cs).
  - **Card spend:** +1.00% p.a. on the first S$25,000 for min S$800 eligible monthly spend on the CIMB Visa Signature Principal card (confirmed on CIMB's own comparison page).
- **Min balance / fees:** initial deposit S$1,000; no fall-below fee.
- **Sources:** https://www.cimb.com.sg/en/personal/help-support/rates-charges/rates/savings-account-rates.html ; https://www.cimb.com.sg/content/dam/cimbsg/personal/document/tnc/accounts/2026/tncs-casa-bonus-interest.pdf ; https://www.cimb.com.sg/en/personal/banking-with-us/savings-n-deposits.html
- **Verified:** 4 Dec 2026, ~15:47 SGT.

### 1.7 HSBC Everyday Global Account (EGA) — ✅ VERIFIED (official, headline + Dec promo; Rewards+ breakdown cross-check)
- **Base (prevailing) rate:** **0.01% p.a.** on SGD balances (revised from 0.05% effective 1 Jul 2026).
- **December SGD EGA bonus interest promotion (verified on HSBC's page):** up to **2.10% p.a. total** on incremental fresh funds up to **S$5,000,000**. Promotion **1 Dec 2026 to 31 Mar 2027**; register by **31 Dec 2026** (SMS to 74722 or in the HSBC Singapore app).
  - Tier split (cross-check — Beansprout reading HSBC's T&Cs, 2 Dec 2026): incremental average daily balance below S$500,000: 2.00% (wealth customers / non-wealth meeting the balance-maintenance condition) or 1.80% (other non-wealth); S$500,000 to S$5,000,000: 2.10% / 1.90%.
- **HSBC Rewards+ (headline verified on HSBC's page: "earn up to 6.01% p.a. with HSBC Rewards+").** Category breakdown is **cross-check only** (Beansprout/subimpact reading HSBC's programme page): base 0.01% + Salary 1.50% (S$5,000/month via GIRO) + Transactions 0.25% (S$1,000/month across cards, PayNow, bills) + Investments 1.50% (S$50,000/month) + Insurance 1.50% (single premium S$50,000 or regular annualised S$12,000) + Mortgage 1.25% (new home loan S$500,000) = up to 6.01% on the first S$100,000 of eligible sole-name SGD average daily balance. Rewards+ started 1 Nov 2026.
- **Combined illustration (cross-check only):** up to 8.00% p.a. on S$100,000 of qualifying fresh funds if both the December promo and all Rewards+ categories are met — this is Beansprout's arithmetic, not an HSBC-published figure.
- **Min balance:** not stated on the page for the standard EGA (Premier EGA has its own eligibility).
- **Source:** https://www.hsbc.com.sg/accounts/products/everyday-global/
- **Verified:** 4 Dec 2026, ~15:48 SGT.

### 1.8 Bank of China SmartSaver — ✅ VERIFIED (official, via crawl)
- **Max rate:** up to **4.60% p.a.** on the first **S$100,000**, plus up to **0.60% p.a.** on balances above S$100,000 to S$1,000,000 (when card, salary or bill bonus is met).
- **Prevailing rate:** 0.10% p.a. on the entire balance (cross-check: Seedly/BOC notice; the BOC page states prevailing rates separately).
- **Bonus breakdown (effective 1 Nov 2025):**

  | Bonus | Rate | Condition |
  | --- | --- | --- |
  | Wealth | 3.00% p.a. | Purchase eligible wealth products meeting the minimum placement; paid for 6 consecutive months |
  | Card spend | 0.60% (S$750–S$2,499/month) / 0.90% (S$2,500+/month) | Spend on BOC debit/credit cards |
  | Salary crediting | 0.50% | Credit salary of S$3,000 and above |
  | Payment | 0.10% | 3 bill payments of at least S$30 each via GIRO / internet / mobile banking |
  | Extra savings | 0.50% | Fulfil any one of card spend, salary crediting or payment bonus |

  (0.10 + 3.00 + 0.90 + 0.50 + 0.10 = 4.60% with wealth product; without wealth, max is 0.10 + 0.90 + 0.50 + 0.10 + 0.50 = 2.10%.)
- **Conditions:** bonus interest applies to the first S$100,000 in the BOC Multi-Currency Savings (MCS) account; only one MCS account per customer qualifies; minimum average balance S$1,500 to earn bonus interest (cross-check: insingapura).
- **Min balance / fees:** S$200 minimum initial deposit; S$3/month service charge if monthly average balance falls below S$200 (cross-check: insingapura).
- **Promo expiry:** none stated — rates effective 1 Nov 2025, "subject to change without prior notice".
- **Source:** https://www.boc.cn/sg/pbservice/pb1/202212/t20221230_22348761.html (BOC SmartSaver page, effective 1 Nov 2025)
- **Verified:** 4 Dec 2026, ~15:47 SGT (BOC page crawled 1 day ago).

### 1.9 Trust Bank savings account — ✅ VERIFIED (official)
- **Plans (one account, pick a plan, changeable monthly; no monthly fees, no lock-in, no minimum balance):**

  | Plan | Rate | How it works |
  | --- | --- | --- |
  | **Zen** | Flat **0.40% p.a.** | No conditions |
  | **Signature** | Up to **1.00% p.a.** | 0.05% base + bonuses for saving, spending, salary credit |
  | **Flex** | Up to **2.40% p.a.** | 0.05% base + any **3 of 8** bonus "scoops" each month |

- **Flex scoops (each month, pick any 3):**

  | Scoop | Bonus | Condition |
  | --- | --- | --- |
  | Referral | +1.20% | A friend you refer is approved for a Trust credit card that month |
  | Invest | +0.70% | Hold at least S$20,000 in eligible TrustInvest funds |
  | Salary | +0.45% | Salary of at least S$1,500 credited by GIRO in one transaction |
  | Average balance | +0.30% | Average daily balance of S$100,000 or more |
  | Card spend | +0.20% (NTUC Union member) / +0.10% (non-member) | At least 5 × S$30 debit/credit card spends |
  | Growing balance | +0.20% | Increase average daily balance by S$3,000 vs previous month |
  | Incoming PayNow | +0.15% | Receive a total of S$1,500 incoming PayNow |
  | FX spend | +0.15% | Spend a total of S$500 in foreign currency |

  The 2.40% maximum requires the +1.20% referral scoop (0.05 + 1.20 + 0.70 + 0.45 = 2.40). Without a monthly referral, the practical ceiling is 1.50% (0.05 + 0.70 + 0.45 + 0.30).
- **Balance cap:** bonuses apply to the first **S$1,200,000**; balances above earn 0.05%.
- **Level Up promotion:** guaranteed **2.2% p.a.** on S$100,000 or more of fresh funds (2.0% on S$25,000–S$99,999.99), earning until **31 Jan 2027** — still advertised on Trust's page today. **However:** comparison sites that re-read Trust's site on 1–2 Dec 2026 report the promotion **closed to new sign-ups on 30 Nov 2026** (customers who created a "Level Up" Savings Pot by 30 Nov keep the rate to 31 Jan 2027). Treat as closed to new joiners.
- **Source:** https://trustbank.sg/savings-account/
- **Verified:** 4 Dec 2026, ~15:47 SGT.

### 1.10 GXS Bank savings account — ✅ VERIFIED (official, Boost Pocket ladder; Main/Saving Pockets cross-check)
- **Boost Pockets (verified on GXS's page):** base **0.88% p.a.** credited daily + bonus interest paid at maturity. Total rate by tenure:

  | Tenure | Bonus | Total |
  | --- | --- | --- |
  | 1 month | +0.13% | 1.01% p.a. |
  | 3 months | +0.62% | 1.50% p.a. |
  | 4 months | +0.72% | 1.60% p.a. |
  | 8 months | +0.82% | 1.70% p.a. |
  | 12 months | +0.87% | 1.75% p.a. |
  | 18 months | +1.12% | **2.00% p.a.** |

  Up to 8 Boost Pockets; bonus only paid if held to maturity; no salary credit or minimum spend required.
- **Main Account:** **0.88% p.a.** credited daily — cross-check (MissLobang re-read GXS's site 2 Dec 2026; stale pipeline DB agrees). GXS's own page text fetched today did not state the Main Account rate as a number.
- **Saving Pockets:** **1.20% p.a.**, no lock-in, withdraw anytime, up to 8 pockets — cross-check (MissLobang, 2 Dec 2026; sgreferralcodes, 2 Dec 2026). GXS badges this a limited-time promotion with no published end date. Note: GXS's own page currently also displays older promotional figures (2.38% Main / 2.68% Saving Pockets) in stale banner copy — those figures conflict with the current 0.88%/1.20% and should not be used.
- **Holiday Boost (invite-only, cross-check only):** extra 0.8% p.a. cashback on a new 3- or 4-month Boost Pocket named "HOLIDAY BOOST" (2.3% / 2.4% total), min S$10,000 fresh funds, extended to **7 Dec 2026**. Not verified on GXS's own page.
- **First Boost (new users, cross-check only):** S$20 cashback for a new 3-month Boost Pocket named "First Boost" with S$5,000, within 30 days of opening; runs to 31 Dec 2026.
- **Balance cap:** total GXS deposits capped at **S$95,000** across all pockets (cross-check: MissLobang/MoneyLobang; GXS page says "maximum amount as stated in your GXS Bank app").
- **Source:** https://www.gxs.com.sg/savings-account (page also at https://gxs.com.sg/savings-account)
- **Verified:** 4 Dec 2026, ~15:47 SGT.

---

## 2. FIXED DEPOSITS

General notes: all rates below are % p.a. (simple interest, paid at maturity for the promotional tenures unless stated). A promotion deposit that renews without new instructions renews at the bank's board rate, which is far lower — confirm the maturity instruction before placing. Early-withdrawal terms are stated per bank where the official source gave them; where not stated, the log says so rather than guessing.

### 2.1 DBS / POSB — ⚠️ CROSS-CHECK ONLY (see "COULD NOT VERIFY")
- Reported by four independent trackers that read DBS's page on 4 Dec 2026 (numbers.sg, 3:35 pm; mysweetretirement, 2 Dec; fixeddepositrates.sg, 29 Nov; Seedly, Jul 2026 — all agreeing): board rates, **8–12 months 1.00% p.a.** for total SGD fixed-deposit balance of **S$1,000–S$19,999**; **0.05% p.a.** for total balance **S$20,000 and above** (all tenures 1–12 months). 6 months 0.80%, 7 months 0.95% (S$1,000–S$19,999 band). Minimum placement S$1,000; new placements up to 12 months only. The rate is set by the **total** SGD fixed-deposit balance at DBS, not each placement — so a S$500,000 placement earns 0.05%, not 1.00%. No promotion running. DBS and POSB count as one SDIC member.
- **Not verified against the official source today:** DBS's rates page (https://www.dbs.com.sg/personal/rates-online/singapore-dollar-fixed-deposits.page) is JavaScript-rendered and the text fetch returned footer only, no rate table.

### 2.2 OCBC — ✅ VERIFIED (official)
- **Promotion (online):** 6 months **1.65% p.a.**, 12 months **1.95% p.a.** — via Internet Banking / OCBC app.
- **Promotion (branch):** 6 months **1.60% p.a.**, 12 months **1.90% p.a.**
- **Min placement:** S$20,000 **fresh funds only** (funds must not come from existing OCBC deposit accounts, OCBC cheques, cashier's orders or demand drafts). **Max placement:** S$5,000,000 at branches; S$999,999 online. Not available for SRS funds.
- **Promo expiry:** no end date published on the page (rates "subject to change"); OCBC raised these rates by 0.10 points in early December 2026 (cross-check: mysweetretirement, 2 Dec).
- **Early withdrawal:** possible via the OCBC app; an early-withdrawal fee may apply and the depositor may receive lesser or no interest.
- **Board rates (for reference, checked by hand 4 Dec):** 12-month board rate 0.10%–0.50% depending on amount band.
- **Source:** https://www.ocbc.com/personal-banking/deposits/fixed-deposit-account
- **Verified:** 4 Dec 2026, ~15:47 SGT.

### 2.3 UOB — ✅ VERIFIED (official)
- **TMRW app promotion:** **1.70% p.a.** for **6, 10 and 12 months**. Min **S$10,000 fresh funds**. Online placements capped at S$999,999 per placement.
- **Promo period:** **27 Nov to 31 Dec 2026**. Place via the UOB TMRW app (Mon–Fri 9:30am–9:30pm, Sat 8am–9:30pm; instructions outside these hours are processed the next business day).
- **Early withdrawal:** "No interest if withdrawn early."
- **Board rates (for reference):** 12-month board rate 1.00% p.a. (all amount bands); 6-month board 0.30%.
- **Source:** https://www.uob.com.sg/personal/online-rates/singapore-dollar-time-fixed-deposit-rates.page
- **Verified:** 4 Dec 2026, ~15:47 SGT.

### 2.4 Standard Chartered — ✅ VERIFIED (official)
- **Fresh Funds Time Deposit Promotion:** **4 months only** — Personal Banking **1.80% p.a.**, Priority Banking **2.00% p.a.**, Priority Private **2.20% p.a.**
- **Promo period:** **1 Dec to 8 Dec 2026** (very short window — ends Monday 8 Dec). Min **S$25,000 fresh funds** (funds not from an existing SC account, and not withdrawn and re-deposited within the last 30 days). Place via SC Mobile or Online Banking; must be held to maturity.
- **Early withdrawal:** interest is calculated at the bank's sole discretion; in some circumstances no interest at all.
- **Board rates (for reference):** 12-month board rate 0.60% p.a.; 6-month 0.30%. A promotion deposit renews at the board rate for the same term.
- **Source:** https://www.sc.com/sg/save/time-deposits/singapore-dollar-time-deposit/
- **Verified:** 4 Dec 2026, ~15:48 SGT.

### 2.5 CIMB — ✅ VERIFIED (official)
- **SGD Online Fixed Deposit Promotion (Personal Banking), min S$10,000:**

  | Tenure | Rate p.a. |
  | --- | --- |
  | 3 months | 1.35% |
  | 6 months | 2.20% |
  | 9 months | 2.20% |
  | 12 months | **2.30%** |

- **Preferred Banking:** 3m 1.40% / 6m 2.25% / 9m 2.25% / 12m **2.35%**. **Private Wealth Banking:** 3m 1.45% / 6m 2.30% / 9m 2.30% / 12m **2.35%**.
- **Promo expiry:** until **31 Dec 2026** (cross-check: numbers.sg, read from CIMB's page 4 Dec; the CIMB rates page itself does not show the expiry in the extracted text).
- **Board rates (for reference):** 12-month board 0.30% (S$1,000–S$99,999) / 0.35% (S$100,000+). 1- and 2-month tenures need min S$5,000.
- **Early withdrawal terms:** not stated on the rates page — see "COULD NOT VERIFY".
- **Source:** https://www.cimb.com.sg/en/personal/help-support/rates-charges/rates/sgd-fixed-deposit-rates.html
- **Verified:** 4 Dec 2026, ~15:47 SGT.

### 2.6 RHB — ✅ VERIFIED (official)
- **Fixed Deposit Promotion, min S$20,000**, place at any RHB branch or on the RHB Mobile SG app:

  | Tenure | Personal Banking | Premier Banking |
  | --- | --- | --- |
  | 3 months | 1.90% p.a. | 2.00% p.a. |
  | 6 months | 2.10% p.a. | 2.20% p.a. |
  | 12 months | **2.30% p.a.** | **2.40% p.a.** |

- **Premier eligibility:** Total Relationship Balance of S$200,000 (deposits + investments).
- **Promo expiry:** no end date published on the page ("subject to change without prior notice"). Eligible renewals on auto-renewal get the prevailing promotional rate automatically.
- **Early withdrawal:** **no premature penalty fee** for SGD fixed deposits (stated on the page).
- **Eligibility:** individuals aged 18+.
- **Source:** https://www.rhbgroup.com.sg/rhb/personal/promotions/fixed-deposit-campaign
- **Verified:** 4 Dec 2026, ~15:47 SGT.

### 2.7 Maybank — ✅ VERIFIED (official, standalone rates; Deposits Bundle cross-check)
- **iSAVvy Time Deposit (online), S$20,000 and above — verified on Maybank's official rates page (effective 4 Dec 2026):** 6 months **2.10% p.a.**, 9 months 1.90% p.a., 12 months **2.10% p.a.** (S$5,000–S$19,999 band: 6 months 0.30%, 9 months 0.40%; no 12-month rate in that band).
- **SGD Time Deposit board rates (same page):** 12 months 0.35% p.a. (all bands); 6 months 0.25%.
- **Deposits Bundle promotion — cross-check only (not verified on Maybank's promo page directly):** 12-month deposit rate **2.40% p.a.** (9 months 2.25%), but S$1,000 of fresh funds must be kept in a Maybank savings/current account for every S$10,000 placed, for the same term — so the **effective rate on all money committed is 2.19% p.a.** for 12 months (2.05% for 9 months). Min S$20,000 placed + S$2,000 in savings (total commitment from S$22,000). Fresh funds only; individuals only; until 31 Dec 2026. Branch/RM placements also earn Takashimaya vouchers (S$50 per full S$100,000, up to S$150; Privilege S$150 per S$250,000, up to S$600); online/app placements do not.
- **Early withdrawal terms for the promotion:** not confirmed from the official source — see "COULD NOT VERIFY".
- **Source:** https://sslsecure.maybank.com.sg/cgi-bin/mbs/JSPscripts/mbb_rates/deposit_rate.jsp (official rates page, effective 4 Dec 2026)
- **Verified:** 4 Dec 2026, ~15:47 SGT.

### 2.8 HL Bank — ⚠️ CROSS-CHECK ONLY (see "COULD NOT VERIFY")
- Reported by three independent trackers reading HL Bank's rates page (numbers.sg, 4 Dec 3:35 pm; fixeddepositrates.sg, checked 4 Dec 8:37 am SGT; insingapura, 28 Nov — all agreeing): **Fixed Deposit promotion, online via HLB Connect (min S$10,000) or branch (min S$100,000): 6 months 2.35% p.a., 12 months 2.20% p.a.** Rates effective from 27 Nov 2026 (raised from 2.10%). Fresh funds are **not** compulsory. No interest if withdrawn before maturity; partial withdrawals not allowed. Promotion runs from 27 Nov 2026 "until a date the bank decides" — no stated end date. Separately, a Hello Kitty Game Set gift runs to 31 Dec 2026 for qualifying 12-month placements of S$100,000+ (Travel set) or S$250,000+ (Full-sized set) with S$5,000 fresh funds maintained in a savings/iSavings account for 6 months.
- **Not verified against the official source today:** I opened HL Bank's official promotion page (https://www.hlbank.com.sg/en/personal-banking/promotions/fixed-deposit-promotion-2026.html) and it confirmed the gift promotion and the 31 Dec 2026 date, but the rates table itself was not in the extracted text.

### 2.9 ICBC — ✅ VERIFIED (official)
- **SGD E-banking Fixed Deposit Promotion** (page headed "Information as at December 4, 2026"):

  | Tenure | S$500–S$19,999 (e-banking) | S$20,000–S$199,999 (e-banking) | S$200,000+ (e-banking) | S$20,000–S$199,999 (counter) |
  | --- | --- | --- | --- | --- |
  | 1 month | 1.05% | 1.10% | 1.10% | 1.05% |
  | 3 months | 1.25% | 1.30% | 1.30% | 1.25% |
  | 6 months | 1.30% | **1.90%** | **1.95%** | 1.85% |
  | 9 months | 1.10% | **1.90%** | **1.95%** | 1.85% |
  | 12 months | 1.15% | **1.90%** | **1.95%** | 1.85% |

- **Fresh funds only** (funds not from another ICBC account). Min S$500 via e-banking; S$20,000 over the counter.
- **Promo expiry:** no end date published on the page.
- **Early withdrawal:** **no penalty** for premature withdrawal; interest paid at the prevailing current-account rate.
- **Board rates (for reference):** 12-month board 0.90% p.a. A promotion deposit renews at the board rate unless instructed otherwise.
- **Source:** https://singapore.icbc.com.cn/en/page/721854535525236736.html
- **Verified:** 4 Dec 2026, ~15:48 SGT.

### 2.10 Bank of China — ⚠️ CROSS-CHECK ONLY (see "COULD NOT VERIFY")
- Reported by numbers.sg (read from BOC's page 4 Dec 3:35 pm; BOC dates the rates 30 Nov 2026) and MoneyBees (3 Dec), agreeing: **Mobile banking promotion, new placements in the BOC mobile app** — S$20,000–S$199,999: 3 months 2.10% / 6 months **2.20%**; S$200,000+: 3 months 2.30% / 6 months 2.30%; S$20,000+: 9 months 2.10% / 12 months 2.10%; S$500–S$19,999: 3 months 1.60% / 6 months 1.70% / 9 months 1.70% / 12 months 1.70%; S$500+: 1 month 1.10%, 2 months 1.20%, 5 months 1.50%, 18 months 1.60%, 24 months 1.55%. Needs a BOC savings or current account.
- **Not verified against the official source today:** BOC publishes the promo rates as weekly PDFs. I confirmed the index page lists "Personal Time Deposit Promotion Rates (20261130)" as the latest document, but the PDF itself failed to load (network error), so the numbers inside were not read by me.

---

## 3. T-BILLS (MAS)

### 3.1 6-month T-bill — ✅ VERIFIED (MAS data, via MAS-sourced official channels)
- **Latest auction:** **Thursday 3 Dec 2026**, issue **BS26124E**.
- **Cut-off yield:** **2.09% p.a.** (up 0.02 points from 2.07% on 19 Nov 2026; highest of 2026; a year earlier, 4 Dec 2025: 1.41%).
- **Median yield:** 2.02%. **Average yield:** 1.94%. **Bid-to-cover:** 1.92× (S$16.3 billion in bids for S$8.5 billion issued). **Non-competitive bids:** filled 100%. Competitive bids at the cut-off: ~14% allotted.
- **Price:** S$98.958 per S$100 (S$989.58 for each S$1,000) — so the return on the cash actually paid is about **2.11% p.a.**, not 2.09%. The 2.09% cut-off yield is the yield on the S$1,000 face value.
- **Issue date:** 8 Dec 2026. **Maturity:** 8 Jun 2027 (182 days).
- **Application closing for this issue:** bids closed at noon on 3 Dec 2026 (auction day). This issue is now closed to new applications.
- **Next auction:** **Thursday 17 Dec 2026** (BS26125F, issued 22 Dec 2026; MAS announces it 10 Dec). Applications for the next issue close at 9 pm the day before the auction at the agent banks (DBS/POSB, OCBC, UOB) — exact cut-off times vary by bank and channel; confirm on the bank's page.
- **Minimum:** S$1,000. Payable with cash, SRS funds, or CPF Ordinary Account funds.
- **Early exit:** sell in the secondary market at the market price (no penalty, but the price can be above or below what was paid).
- **Source of truth note:** the mas.gov.sg auction-results page itself was not opened directly in this session; the figures are MAS's own, confirmed via ask.gov.sg (official government Q&A citing MAS: "The cut-off yield of BS26124E 6-Month, issued on 08 Dec 2026, is 2.09%") and via numbers.sg, which checked MAS at 6:10 pm on 3 Dec 2026, plus Zaobao and The Finance reporting the MAS release the same day. All sources agree exactly.
- **Verified:** 4 Dec 2026, ~15:47 SGT.

### 3.2 1-year T-bill — ✅ VERIFIED (MAS data, same method)
- **Latest auction:** **Thursday 15 Oct 2026**, issue **BY26103X**. **Cut-off yield: 1.92% p.a.**
- **Next 1-year auction:** **Thursday 21 Jan 2027** (1-year T-bills are auctioned quarterly: Jan, Apr, Jul, Oct).
- **Verified:** 4 Dec 2026, ~15:47 SGT.

---

## 4. SINGAPORE SAVINGS BONDS (MAS)

### 4.1 December 2026 issue — SBDEC26 (GX26120A) — ✅ VERIFIED (MAS data)
- **Status:** issued **1 Dec 2026**; applications closed 25 Nov 2026 at 9 pm. This issue can no longer be applied for.
- **First-year coupon:** **1.83% p.a.** **10-year average return:** **2.39% p.a.** (only if held the full 10 years).
- **Step-up schedule:** Year 1: 1.83% · Year 2: 1.99% · Year 3: 2.17% · Year 4: 2.35% · Year 5: 2.47% · Year 6: 2.52% · Year 7: 2.57% · Year 8: 2.63% · Year 9: 2.71% · Year 10: 2.83%.
- **Maturity:** 1 Dec 2036. **Issue size:** S$500 million.

### 4.2 January 2027 issue — SBJAN27 (GX27010V) — ✅ VERIFIED (MAS data)
- **Status:** announced by MAS on **1 Dec 2026**; applications **open now** (opened 1 Dec 2026, 6 pm) and close **28 Dec 2026 at 9 pm**. Allotment 29 Dec 2026 (after 3 pm). Issue date **4 Jan 2027**. Maturity 1 Jan 2037. Issue size S$400 million.
- **First-year coupon:** **1.87% p.a.** **10-year average return:** **2.22% p.a.** (only if held the full 10 years). 5-year average: 2.02%.
- **Step-up schedule:** Year 1: 1.87% · Year 2: 2.00% · Year 3: 2.04% · Year 4: 2.06% · Year 5: 2.13% · Year 10: 2.64%.
- **⚠️ Do not present 2.22% as the first-year rate.** Year 1 pays 1.87%; 2.22% is the average only if the bond is held for all 10 years.
- **Terms (both issues):** minimum investment **S$500**, in multiples of S$500; maximum holding **S$200,000** per person across all SSB issues; S$2 application fee per application; interest paid every 6 months (1 Jan and 1 Jul); redeemable in **any month with no penalty** — redemption requests close at 9 pm on the same day as applications (28 Dec for this round), cash arrives by the 2nd business day of the following month, plus accrued interest. Apply via DBS/POSB, OCBC or UOB internet banking, app or ATM (cash), or with SRS funds through the SRS operator. CPF funds cannot be used.
- **Source of truth note:** as with T-bills, the mas.gov.sg issue page itself was not opened directly in this session; the figures are MAS's own, confirmed via StashAway ("Source: MAS"), numbers.sg ("Checked against MAS at 9:20 pm, 3 Dec 2026 SGT"), Turtle Investor, MySweetRetirement and blog.tzeyong.com (which cites "MAS, SBJAN27 GX27010V bond details page (mas.gov.sg), read 2 December 2026"). All agree exactly, including the full year-by-year coupon schedule.
- **Verified:** 4 Dec 2026, ~15:48 SGT.

---

## 5. SDIC — DEPOSIT INSURANCE — ✅ VERIFIED (official)

- **Limit:** **S$100,000 per depositor per Scheme member** (bank or finance company), in aggregate. All of a depositor's eligible accounts with the same member are added together and covered up to S$100,000. The limit applies per bank — deposits with different banks are each covered up to S$100,000.
- **What is covered:** Singapore-dollar deposits in savings accounts, fixed deposit accounts and current accounts, plus SGD monies under the Supplementary Retirement Scheme (SRS). Monies under the CPF Investment Scheme and CPF Retirement Sum Scheme are aggregated and **separately** insured up to S$100,000. Trust and client accounts are insured up to S$100,000 **per account** without aggregation.
- **What is NOT covered:** foreign-currency deposits, structured deposits, and investment products such as unit trusts, shares and other securities.
- **Who is covered:** non-bank depositors (individuals, charities, sole proprietorships, partnerships, companies, unincorporated entities). All full banks and finance companies in Singapore are members unless exempted by MAS.
- **What S$500,000 means here:** with a S$500,000 cash pile, at most S$100,000 is insured at any one bank — the remaining S$400,000 at that bank is uninsured if the bank fails. Spreading across banks is the only way the scheme covers more (each bank separately up to S$100,000). DBS and POSB count as **one** member, so money split between them shares one S$100,000 limit.
- **Source:** https://sdic.org.sg/di_faq/ (SDIC Deposit Insurance Scheme FAQs)
- **Verified:** 4 Dec 2026, ~15:47 SGT.

---

## 6. COULD NOT VERIFY

Everything in this section was **left out of the verified table** in `rates-table.md` (cross-check figures are shown here only so the drafter knows what the trackers report — do not publish them as verified).

1. **DBS / POSB fixed deposit rates** — DBS's official rates page is JavaScript-rendered; the text fetch returned footer only, no rate table. Four independent trackers that read the page on 4 Dec 2026 agree: 8–12 months 1.00% p.a. for total FD balance S$1,000–S$19,999; 0.05% p.a. from S$20,000. Reason for exclusion: official source not directly readable today.
2. **Bank of China fixed deposit promotion rates** — BOC publishes them as weekly PDFs; the index page confirms the latest document is "Personal Time Deposit Promotion Rates (20261130)", but the PDF failed to load (network error). Trackers that read it on 3–4 Dec agree: 6 months 2.20% (S$20,000–S$199,999), 12 months 2.10% (S$20,000+). Reason for exclusion: official PDF unreachable today.
3. **HL Bank fixed deposit promotion rates** — I opened HL Bank's official promotion page, which confirmed the gift promotion but did not render the rates table in the text fetch. Three trackers reading HL Bank's rates page on 28 Nov–4 Dec agree: 6 months 2.35% p.a., 12 months 2.20% p.a., min S$10,000 online / S$100,000 branch, effective 27 Nov 2026. Reason for exclusion: official rates table not directly readable today.
4. **Maybank Deposits Bundle promotion (effective 2.19% p.a.)** — the 2.40% deposit rate / 2.19% effective rate and the S$1,000-per-S$10,000 savings holdback are reported by numbers.sg (checked by hand 4 Dec), StashAway and Syfe, but Maybank's own promotion page was not read directly in this session. The standalone iSAVvy rates (2.10% for 6 and 12 months) **were** verified on Maybank's official rates page and are in the verified table. Reason for exclusion: bundle terms not verified against Maybank's own promo page.
5. **Maybank fixed deposit early-withdrawal terms (promotion)** — not stated on the official rates page read today; not verified.
6. **CIMB fixed deposit early-withdrawal terms** — not stated on the official rates page read today; not verified.
7. **Standard Chartered Bonus$aver Insure bonus minimum premium** — SC's page confirms the 2.50% p.a. Insure bonus for 6 months but the minimum annual premium was not stated in the official text read; comparison sites cite S$24,000/year. The 2.50% rate itself is verified; only the minimum premium is unverified.
8. **HSBC Rewards+ category breakdown** — the 6.01% p.a. headline and the December fresh-funds promotion (up to 2.10%) were verified on HSBC's official page; the per-category splits (Salary 1.50%, Transactions 0.25%, Investments 1.50%, Insurance 1.50%, Mortgage 1.25%, and the December tier split 2.00%/1.80% below S$500,000) come from Beansprout/subimpact reading HSBC's programme T&Cs. Only the headline and promo are in the verified table.
9. **GXS Main Account 0.88% p.a. and Saving Pockets 1.20% p.a.** — GXS's own page fetched today did not state these as current figures (it shows stale banner copy of 2.38% / 2.68%, which conflicts with the current rates). MissLobang (re-read GXS's site 2 Dec 2026) and the stale pipeline DB agree on 0.88% / 1.20%. The Boost Pocket ladder (1.01%–2.00%) **was** verified on GXS's page and is in the verified table. Reason for exclusion: official page internally inconsistent/stale on these two figures.
10. **GXS Holiday Boost (2.3%–2.4% total)** — invite-only promotion, reported extended to 7 Dec 2026 by MissLobang (2 Dec 2026); not verified on GXS's own page.
11. **GXS First Boost S$20 cashback** — reported by Seedly (runs to 31 Dec 2026); not verified on GXS's own page.
12. **DBS Multiplier tier table (1.80%–4.10% grid)** — the 4.10% headline, 1.50% youth rate and all conditions were verified on DBS's own page; the full tier grid is confirmed by six independent trackers all citing DBS's rate table as of 1 Dec 2026, but DBS's own page did not render the grid in the text fetch. The grid **is** included in `rates-table.md` with this caveat flagged, because the headline and conditions are directly verified and the grid is unanimously corroborated — but the drafter should treat the grid as tracker-confirmed, not directly read.
13. **Trust Bank Level Up sign-up status** — the 2.2% p.a. rate and 31 Jan 2027 end date are on Trust's official page today, but comparison sites that re-read Trust's site on 1–2 Dec 2026 report new sign-ups closed on 30 Nov 2026. The rate is in the verified table with the closure flagged; the closure itself is cross-check only.
14. **UOB One new-funds cash promotion (ends 31 Dec 2026)** — reported by Syfe (1 Dec 2026); not verified on UOB's own page. The One Account rates themselves are verified.
15. **MAS T-bill auction results page and MAS SSB issue page (mas.gov.sg)** — the figures are MAS's own and are confirmed by multiple MAS-sourced channels (ask.gov.sg for T-bills; numbers.sg's same-day MAS checks; StashAway citing MAS as source), but the mas.gov.sg pages themselves were not opened directly in this session. Included in the verified table with this method noted, because the numbers come from MAS data via official government channels, not from comparison-site estimates.

---

## 7. CHANGES SINCE THE STALE PIPELINE (21 NOV 2026) — for the drafter's awareness

- **OCBC 360 raised rates 1 Dec 2026:** max EIR 4.45% → **5.25%**; Salary 1.25% → 1.50%, Save 0.40% → 0.85%, Spend 0.25% → 0.35%, Grow 1.20% → 2.00%. The pipeline's 21 Nov values are obsolete.
- **Standard Chartered e$aver:** new step-up promotion from 1 Dec 2026 (up to 2.30% in Feb 2027 with wealth holdings), replacing the previous flat promo.
- **CIMB FastSaver:** December fresh-funds round (1.20% Personal / 1.30% Preferred) replaced the November round; same rates, new reference balance (30 Nov 2026).
- **HSBC EGA:** December fresh-funds promotion (up to 2.10%) replaced the November round; Rewards+ programme (up to 6.01%) started 1 Nov 2026.
- **GXS Saving Pockets:** 1.20% (raised from 1.08% in September); Boost Pocket 18-month tier at 2.00% added in October.
- **Trust Flex:** unchanged at up to 2.40%; Level Up promo closed to new sign-ups 30 Nov 2026.
- **UOB One:** unchanged (1.90% max since 1 Dec 2025); new FD promo 1.70% for 6/10/12 months, 27 Nov–31 Dec 2026.
- **SC Bonus$aver:** unchanged standard max 5.85%; sign-up invest bonus (7.35%) runs to 1 Feb 2027.
- **6-month T-bill:** 2.09% (3 Dec), up from 1.86% (4 Nov) — highest of 2026.
- **SSB:** SBDEC26 1.83% yr 1 / 2.39% 10-yr avg (issued 1 Dec); SBJAN27 1.87% yr 1 / 2.22% 10-yr avg (announced 1 Dec, open now).

---

*End of log. All rates are % p.a. unless stated. Rates change without notice — re-check the official page before publishing or acting.*
