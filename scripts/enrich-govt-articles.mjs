import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DICT_DIR = path.join(ROOT, "src", "dictionaries", "en");

const UPDATES = {
  "scss-calculator": {
    meta_title: "SCSS Calculator 2026 (8.2% p.a.) – Quarterly Interest, ₹30L Limit & TDS Rules",
    meta_description:
      "Calculate your Senior Citizen Savings Scheme (SCSS) quarterly interest at 8.2% p.a. up to ₹30 lakh. Check payout dates, 3-year extension, premature closure penalty & TDS rules.",
    sources: [
      { name: "India Post – Senior Citizen Savings Scheme (SCSS)", url: "https://www.indiapost.gov.in/Financial/Pages/Content/Post-Office-Saving-Schemes.aspx" },
      { name: "National Savings Institute (NSI) – SCSS Interest Rates", url: "https://www.nsiindia.gov.in/(S(0))/InternalPage.aspx?Id_Pk=62" },
      { name: "Income Tax India – Section 80C & TDS Rules", url: "https://www.incometaxindia.gov.in/" },
    ],
    sections: [
      {
        id: "how-scss-works",
        title: "How Senior Citizen Savings Scheme (SCSS) Works at 8.2% p.a.",
        blocks: [
          {
            type: "paragraph",
            text: "The Senior Citizen Savings Scheme (SCSS) is backed by the Government of India and pays <strong>8.2% per annum</strong>, credited directly to your linked savings account every quarter. Unlike bank fixed deposits where rates change from bank to bank and senior citizen extra spreads vary, SCSS locks in your interest rate on the day you open the account for the full 5-year tenure.",
          },
          {
            type: "paragraph",
            text: "Since the Union Budget 2023 revision, the maximum deposit limit is <strong>₹30,00,000 per individual</strong> (in multiples of ₹1,000, starting from ₹1,000). A retired couple where both spouses are 60 or above can open separate SCSS accounts and invest up to ₹60 lakh combined.",
          },
          {
            type: "table",
            caption: "Quarterly & 5-Year SCSS Payouts at 8.2% p.a. (Illustrative)",
            headers: ["Deposit Amount", "Quarterly Interest", "Annual Interest", "Total 5-Year Interest"],
            rows: [
              ["₹5,00,000", "₹10,250", "₹41,000", "₹2,05,000"],
              ["₹10,00,000", "₹20,500", "₹82,000", "₹4,10,000"],
              ["₹15,00,000", "₹30,750", "₹1,23,000", "₹6,15,000"],
              ["₹30,00,000 (Max)", "₹61,500", "₹2,46,000", "₹12,30,000"],
            ],
          },
        ],
      },
      {
        id: "eligibility-and-payout-dates",
        title: "Eligibility, Quarterly Payout Dates & 3-Year Extension",
        blocks: [
          {
            type: "list",
            items: [
              "<strong>Regular Eligibility:</strong> Resident Indians aged <strong>60 years or above</strong>.",
              "<strong>Early Retirement (Age 55–60):</strong> Individuals who retired on superannuation or VRS can invest within 1 month of receiving retirement benefits, capped at the retirement benefit amount.",
              "<strong>Retired Defence Personnel:</strong> Eligible from <strong>age 50</strong>, subject to the 1-month retirement benefit timeline.",
              "<strong>Fixed Payout Dates:</strong> Regardless of when you open the account, interest is paid on <strong>31 March, 30 June, 30 September, and 31 December</strong> (pro-rata for the first quarter).",
              "<strong>3-Year Extension:</strong> After 5 years, you can extend the account for another 3 years by submitting Form-4 within 1 year of maturity. The extended block earns the SCSS rate prevailing on the date of maturity.",
            ],
          },
        ],
      },
      {
        id: "tax-and-premature-closure",
        title: "Taxation, Form 15H & Premature Closure Penalties",
        blocks: [
          {
            type: "paragraph",
            text: "Your initial SCSS deposit qualifies for deduction up to ₹1.5 lakh under <strong>Section 80C</strong> only if you file under the Old Tax Regime. The quarterly interest you receive is <strong>fully taxable</strong> at your income tax slab rate. If your total annual SCSS interest crosses the statutory senior citizen TDS threshold under Section 194A, the post office or bank deducts TDS unless you submit <strong>Form 15H</strong> at the start of the financial year.",
          },
          {
            type: "alert",
            variant: "warning",
            title: "Premature Withdrawal Penalty",
            text: "Closing SCSS before 1 year forfeits all interest (any quarterly interest already paid is recovered from principal). Closing between 1 and 2 years deducts <strong>1.5%</strong> of the deposit; closing between 2 and 5 years deducts <strong>1%</strong>. Note: an extended account can be closed after 1 year of extension with zero penalty.",
          },
          {
            type: "paragraph",
            text: "Need a monthly payout instead of quarterly? Compare SCSS with the <a href=\"/{lang}/post-office-mis-calculator\" class=\"text-primary underline\">Post Office MIS Calculator (7.4%)</a>, check tax-efficient mutual fund withdrawals in our <a href=\"/{lang}/swp-calculator\" class=\"text-primary underline\">SWP Calculator</a>, or plan your total nest egg with the <a href=\"/{lang}/retirement-corpus-calculator\" class=\"text-primary underline\">Retirement Corpus Calculator</a> and <a href=\"/{lang}/fd-vs-ppf-calculator\" class=\"text-primary underline\">FD vs PPF Calculator</a>.",
          },
        ],
      },
    ],
  },
  "post-office-mis-calculator": {
    meta_title: "Post Office MIS Calculator 2026 (7.4% p.a.) – Monthly Income for ₹9L & ₹15L",
    meta_description:
      "Calculate monthly income from Post Office Monthly Income Scheme (POMIS) at 7.4% p.a. Compare ₹9 lakh single vs ₹15 lakh joint account payouts, lock-in, and tax rules.",
    sources: [
      { name: "India Post – Post Office Monthly Income Scheme (MIS)", url: "https://www.indiapost.gov.in/Financial/Pages/Content/Post-Office-Saving-Schemes.aspx" },
      { name: "National Savings Institute (NSI) – POMIS Rules", url: "https://www.nsiindia.gov.in/" },
    ],
    sections: [
      {
        id: "how-pomis-works",
        title: "How Post Office MIS (7.4% p.a.) Pays Monthly Income",
        blocks: [
          {
            type: "paragraph",
            text: "The Post Office Monthly Income Scheme (POMIS) is designed for investors who want a predictable monthly payout backed by the Government of India without equity market risk. At the current <strong>7.4% per annum</strong> rate, your principal stays intact for 5 years while simple interest is divided by 12 and credited to your Post Office Savings Account every month.",
          },
          {
            type: "table",
            caption: "Monthly & 5-Year POMIS Payouts at 7.4% p.a.",
            headers: ["Deposit Amount", "Account Type", "Monthly Income", "Annual Income", "Total 5-Year Interest"],
            rows: [
              ["₹3,00,000", "Single", "₹1,850", "₹22,200", "₹1,11,000"],
              ["₹5,00,000", "Single", "₹3,083", "₹37,000", "₹1,85,000"],
              ["₹9,00,000 (Max)", "Single", "₹5,550", "₹66,600", "₹3,33,000"],
              ["₹15,00,000 (Max)", "Joint (2–3 adults)", "₹9,250", "₹1,11,000", "₹5,55,000"],
            ],
          },
        ],
      },
      {
        id: "pomis-rules-and-tax",
        title: "Deposit Limits, Premature Closure & Tax Rules",
        blocks: [
          {
            type: "list",
            items: [
              "<strong>Account Limits:</strong> Minimum deposit is ₹1,000 (multiples of ₹1,000). Maximum is <strong>₹9,00,000</strong> for a single account and <strong>₹15,00,000</strong> for a joint account (shared equally among up to 3 joint holders).",
              "<strong>5-Year Maturity:</strong> Your original principal is returned in full after 5 years. Unlike SCSS, POMIS does not auto-pay higher interest if left unclaimed after maturity.",
              "<strong>Premature Closure:</strong> Allowed only after 1 year. Closing between 1 and 3 years deducts <strong>2%</strong> of principal; closing between 3 and 5 years deducts <strong>1%</strong>.",
              "<strong>Taxation:</strong> POMIS does <strong>not</strong> qualify for Section 80C deduction, and monthly interest is taxable at your slab rate. However, Post Offices generally do not deduct TDS on POMIS interest — you declare it in your ITR under Income from Other Sources.",
            ],
          },
          {
            type: "paragraph",
            text: "If you are 60 or above, <a href=\"/{lang}/scss-calculator\" class=\"text-primary underline\">SCSS pays 8.2% p.a.</a> (0.80% higher than POMIS) with a ₹30 lakh cap. For non-senior investors in the 20%–30% tax bracket, also compare monthly cash flows in our <a href=\"/{lang}/swp-calculator\" class=\"text-primary underline\">Mutual Fund SWP Calculator</a>, or check guaranteed growth schemes like <a href=\"/{lang}/nsc-calculator\" class=\"text-primary underline\">NSC (7.7%)</a> and <a href=\"/{lang}/kvp-calculator\" class=\"text-primary underline\">KVP (7.5%)</a>.",
          },
        ],
      },
    ],
  },
  "nsc-calculator": {
    meta_title: "NSC Calculator 2026 (7.7% p.a.) – 5-Year Maturity Value & 80C Tax Benefit",
    meta_description:
      "Calculate National Savings Certificate (NSC VIII Issue) maturity amount at 7.7% compounded annually. See year-by-year 80C deemed reinvestment breakdown and post-tax return.",
    sources: [
      { name: "India Post – National Savings Certificate (VIII Issue)", url: "https://www.indiapost.gov.in/Financial/Pages/Content/Post-Office-Saving-Schemes.aspx" },
      { name: "National Savings Institute (NSI) – NSC Interest Table", url: "https://www.nsiindia.gov.in/" },
    ],
    sections: [
      {
        id: "how-nsc-compounds",
        title: "How NSC (7.7% p.a.) Compounds Over 5 Years",
        blocks: [
          {
            type: "paragraph",
            text: "The National Savings Certificate (VIII Issue) earns <strong>7.7% per annum compounded annually</strong> and pays out the entire principal plus accrued interest at the end of 5 years. Every ₹1,000 invested grows to <strong>₹1,449</strong> after 5 years (`1,000 × 1.077⁵`). There is no upper investment limit.",
          },
          {
            type: "example",
            title: "Worked Example: ₹1,00,000 in NSC at 7.7% p.a.",
            text: "If you invest ₹1,00,000 in FY 2026–27 under the Old Tax Regime, your Year 1 interest is ₹7,700, Year 2 is ₹8,293, Year 3 is ₹8,931, Year 4 is ₹9,619, and Year 5 is ₹10,360 — maturing at <strong>₹1,44,903</strong>. Because Years 1 to 4 interest is deemed reinvested in NSC, you can claim those amounts under Section 80C (within your ₹1.5 lakh annual cap) in each respective year.",
          },
        ],
      },
      {
        id: "nsc-tax-and-lockin",
        title: "Section 80C Deemed Reinvestment & Year-5 Tax Catch",
        blocks: [
          {
            type: "list",
            items: [
              "<strong>Year 1–4 Interest:</strong> Taxable as Income from Other Sources, but simultaneously eligible for Section 80C deduction under the Old Tax Regime (effectively neutralizing tax if you have headroom under ₹1.5L).",
              "<strong>Year 5 Interest:</strong> Paid out on maturity, so it is <strong>not reinvested</strong> and does not qualify for Section 80C — you pay tax on Year 5 interest at your slab rate.",
              "<strong>New Tax Regime Note:</strong> Under the New Tax Regime, Section 80C is unavailable, so all 5 years of NSC interest are taxed at your slab rate. In the 30% bracket, post-tax IRR drops to roughly ~5.4%.",
              "<strong>Strict 5-Year Lock-In:</strong> Premature encashment is not permitted except on the holder's death, forfeiture by a pledgee, or court order. However, NSC certificates can be pledged as collateral for bank loans.",
            ],
          },
          {
            type: "paragraph",
            text: "Compare NSC with <a href=\"/{lang}/kvp-calculator\" class=\"text-primary underline\">Kisan Vikas Patra (7.5%, doubles in 115 months)</a>, tax-free <a href=\"/{lang}/ppf-calculator\" class=\"text-primary underline\">PPF (7.1% EEE)</a>, or <a href=\"/{lang}/fd-vs-ppf-calculator\" class=\"text-primary underline\">FD vs PPF</a>. If you want monthly income instead of lump-sum compounding, see <a href=\"/{lang}/post-office-mis-calculator\" class=\"text-primary underline\">Post Office MIS (7.4%)</a>.",
          },
        ],
      },
    ],
  },
  "kvp-calculator": {
    meta_title: "KVP Calculator 2026 (7.5% p.a.) – Kisan Vikas Patra Doubling Time (115 Months)",
    meta_description:
      "Calculate Kisan Vikas Patra (KVP) maturity date and value at 7.5% p.a. Your money doubles in 115 months (9 years 7 months). Check premature exit & tax rules.",
    sources: [
      { name: "India Post – Kisan Vikas Patra (KVP)", url: "https://www.indiapost.gov.in/Financial/Pages/Content/Post-Office-Saving-Schemes.aspx" },
      { name: "National Savings Institute (NSI) – KVP Rules", url: "https://www.nsiindia.gov.in/" },
    ],
    sections: [
      {
        id: "how-kvp-doubles",
        title: "How Kisan Vikas Patra Doubles Your Money in 115 Months",
        blocks: [
          {
            type: "paragraph",
            text: "Kisan Vikas Patra (KVP) is a sovereign-backed lump-sum certificate from India Post. At the current <strong>7.5% per annum (compounded annually)</strong> rate, any deposit starting from ₹1,000 (with no maximum cap) doubles in exactly <strong>115 months (9 years and 7 months)</strong>.",
          },
          {
            type: "table",
            caption: "KVP Maturity Schedule at 7.5% p.a. (115 Months)",
            headers: ["One-Time Investment", "Doubled Maturity Value", "Total Interest Earned", "Lock-In / Exit After"],
            rows: [
              ["₹1,00,000", "₹2,00,000", "₹1,00,000", "2 yrs 6 months (30 months)"],
              ["₹5,00,000", "₹10,00,000", "₹5,00,000", "2 yrs 6 months (30 months)"],
              ["₹10,00,000", "₹20,00,000", "₹10,00,000", "2 yrs 6 months (30 months)"],
            ],
          },
        ],
      },
      {
        id: "kvp-tax-and-alternatives",
        title: "KVP Taxation, Premature Closure & Better Alternatives",
        blocks: [
          {
            type: "list",
            items: [
              "<strong>No Section 80C Benefit:</strong> Unlike PPF, SSY, or NSC, KVP offers zero tax deduction on investment.",
              "<strong>Interest Fully Taxable:</strong> The 7.5% annual interest is taxed at your slab rate (no TDS by India Post, but you must report accrued annual interest in your ITR).",
              "<strong>Premature Closure:</strong> Allowed after <strong>2 years and 6 months (30 months)</strong> from the issue date at reduced premature encashment values published by India Post.",
              "<strong>Transferability:</strong> KVP certificates can be transferred from one person to another or pledged as security for a loan.",
            ],
          },
          {
            type: "paragraph",
            text: "If you are in the 0% or 5% tax slab and want a set-and-forget 10-year sovereign deposit, KVP is simple. If you fall in the 20% or 30% bracket, compare KVP against <a href=\"/{lang}/ppf-calculator\" class=\"text-primary underline\">PPF (7.1% tax-free)</a>, <a href=\"/{lang}/nsc-calculator\" class=\"text-primary underline\">NSC (7.7% with 80C)</a>, or <a href=\"/{lang}/scss-calculator\" class=\"text-primary underline\">SCSS (8.2% for 60+)</a>.",
          },
        ],
      },
    ],
  },
  "ppf-vs-nps-calculator": {
    meta_title: "PPF vs NPS Calculator 2026 – Compare Corpus, Tax Rules & Post-Retirement Income",
    meta_description:
      "Compare Public Provident Fund (PPF at 7.1% EEE) vs National Pension System (NPS) side-by-side. See 15–30 year corpus, Section 80CCD(1B)/(2) tax rules & annuity trade-off.",
    sources: [
      { name: "PFRDA / NPS Trust – National Pension System Rules", url: "https://npstrust.org.in/" },
      { name: "National Savings Institute – Public Provident Fund (PPF)", url: "https://www.nsiindia.gov.in/" },
    ],
    sections: [
      {
        id: "ppf-vs-nps-core-difference",
        title: "PPF vs NPS: Guaranteed Tax-Free Liquidity vs Higher Market-Linked Corpus",
        blocks: [
          {
            type: "paragraph",
            text: "Choosing between PPF and NPS comes down to what you value more: <strong>100% tax-free certainty after 15 years (PPF)</strong> or <strong>higher long-term compounding with a mandatory 40% annuity at age 60 (NPS)</strong>. Both are government-regulated retirement pillars, and many salaried Indians use both together.",
          },
          {
            type: "table",
            caption: "PPF vs NPS Tier-I Key Rules Comparison",
            headers: ["Feature", "PPF (Public Provident Fund)", "NPS (Tier-I Account)"],
            rows: [
              ["Return Type", "Fixed Govt Rate (7.1% p.a.)", "Market-linked (~9%–12% long-term historical)"],
              ["Lock-In", "15 years (+ 5-year block extensions)", "Till age 60 (partial withdrawal rules apply)"],
              ["Tax on Maturity", "100% Tax-Free (EEE)", "60% Lump Sum tax-free; 40% Annuity taxable"],
              ["Old Regime Tax Break", "Sec 80C up to ₹1.5L", "80CCD(1) ₹1.5L + 80CCD(1B) extra ₹50k"],
              ["New Regime Tax Break", "None", "80CCD(2) Employer contribution up to 14%"],
            ],
          },
        ],
      },
      {
        id: "when-to-pick-which",
        title: "Which One Should You Prioritise?",
        blocks: [
          {
            type: "list",
            items: [
              "<strong>Pick PPF if:</strong> You want sovereign safety, zero market volatility, full tax-free access to 100% of your money after 15 years, or you are self-employed without employer NPS.",
              "<strong>Pick NPS if:</strong> You are in the 20%–30% tax bracket under the New Tax Regime (where employer <strong>80CCD(2)</strong> up to 14% of Basic+DA is one of the few remaining tax breaks) and have 15+ years to retirement.",
              "<strong>Use Both Together:</strong> Put ₹1.5L/year in PPF (or EPF) for your safe debt base and route employer 80CCD(2) into NPS for equity-tilted retirement growth.",
            ],
          },
          {
            type: "paragraph",
            text: "Dive deeper into each scheme with our <a href=\"/{lang}/ppf-calculator\" class=\"text-primary underline\">PPF Calculator (with 5-year block extension)</a>, <a href=\"/{lang}/nps-calculator\" class=\"text-primary underline\">NPS Calculator</a>, <a href=\"/{lang}/epf-calculator\" class=\"text-primary underline\">EPF + EPS Calculator</a>, and <a href=\"/{lang}/tax-regime-calculator\" class=\"text-primary underline\">Old vs New Tax Regime Calculator</a>.",
          },
        ],
      },
    ],
  },
  "epf-calculator": {
    meta_title: "EPF Calculator 2026 (8.25% p.a.) – EPF + EPS Pension Split & Maturity Corpus",
    meta_description:
      "Calculate your EPF corpus at 8.25% p.a. and monthly EPS pension. Understand the 12% employee + 3.67% EPF / 8.33% EPS split, ₹15,000 wage ceiling & ₹2.5L tax rule.",
    sources: [
      { name: "Employees' Provident Fund Organisation (EPFO)", url: "https://www.epfindia.gov.in/" },
      { name: "Income Tax India – EPF Interest Taxation above ₹2.5 Lakh", url: "https://www.incometaxindia.gov.in/" },
    ],
    sections: [
      {
        id: "how-epf-eps-split-works",
        title: "How Your 12% + 12% EPF & EPS Split Actually Works",
        blocks: [
          {
            type: "paragraph",
            text: "Most salaried employees see 12% deducted from their Basic + DA and assume their employer puts another 12% into the exact same pot. In reality, your <strong>entire 12% goes into EPF</strong> (earning 8.25% p.a.), while your employer's 12% is split: <strong>8.33% goes into EPS (Employees' Pension Scheme)</strong> — capped at a statutory wage ceiling of ₹15,000/month (maximum ₹1,250/month) — and the remaining <strong>3.67% plus any excess over ₹1,250</strong> goes into your EPF account.",
          },
          {
            type: "example",
            title: "Worked Example: ₹50,000 Basic + DA Salary",
            text: "Employee EPF (12% of ₹50,000) = <strong>₹6,000/month</strong>. Employer total (12%) = ₹6,000/month, split into <strong>EPS = ₹1,250/month</strong> (8.33% of ₹15,000 cap) and <strong>Employer EPF = ₹4,750/month</strong>. Total monthly addition to your interest-earning EPF balance is <strong>₹10,750/month</strong>.",
          },
        ],
      },
      {
        id: "epf-tax-and-eps-pension",
        title: "EPS Pension Formula & the ₹2.5 Lakh EPF Tax Threshold",
        blocks: [
          {
            type: "list",
            items: [
              "<strong>Monthly EPS Pension Formula:</strong> `(Pensionable Salary × Pensionable Service in years) / 70`, available from age 58 if you have completed at least 10 years of eligible service.",
              "<strong>₹2.5 Lakh Annual Cap:</strong> If your own EPF + VPF contributions exceed <strong>₹2,50,000 in a financial year</strong>, interest earned on the excess portion is taxable at your slab rate.",
              "<strong>5-Year Continuous Service Rule:</strong> Withdrawing EPF before completing 5 years of continuous service makes the payout taxable (subject to specific involuntary termination/illness exceptions).",
              "<strong>Interest Credit Timing:</strong> EPF interest is computed monthly on running balances and credited annually after government ratification.",
            ],
          },
          {
            type: "paragraph",
            text: "Plan your complete retirement stack alongside EPF using our <a href=\"/{lang}/nps-calculator\" class=\"text-primary underline\">NPS Calculator</a>, <a href=\"/{lang}/ppf-calculator\" class=\"text-primary underline\">PPF Calculator</a>, <a href=\"/{lang}/retirement-corpus-calculator\" class=\"text-primary underline\">Retirement Corpus Calculator</a>, and <a href=\"/{lang}/ups-pension-calculator\" class=\"text-primary underline\">UPS Pension Calculator</a>.",
          },
        ],
      },
    ],
  },
  "swp-calculator": {
    meta_title: "SWP Calculator 2026 – Mutual Fund Monthly Withdrawal, Corpus Longevity & Tax",
    meta_description:
      "Calculate how long your mutual fund corpus lasts with a Systematic Withdrawal Plan (SWP). Model monthly payouts, step-up withdrawals, sequence risk & capital gains tax.",
    sources: [
      { name: "AMFI India – Mutual Fund Investor Education", url: "https://www.amfiindia.com/" },
      { name: "Income Tax India – Capital Gains on Mutual Funds", url: "https://www.incometaxindia.gov.in/" },
    ],
    sections: [
      {
        id: "why-swp-beats-fd-on-tax",
        title: "Why SWP Is More Tax-Efficient Than Bank FDs or POMIS",
        blocks: [
          {
            type: "paragraph",
            text: "In a bank FD or Post Office MIS, 100% of the monthly or quarterly interest you receive is added to your income and taxed at your slab rate (up to 30% plus cess). In a Mutual Fund <strong>Systematic Withdrawal Plan (SWP)</strong>, you withdraw money by redeeming a few units each month — and tax applies <strong>only to the capital gain portion</strong> of the redeemed units, not your original principal.",
          },
          {
            type: "example",
            title: "Worked Example: ₹50,00,000 Corpus With ₹30,000/Month SWP (7.2% Withdrawal Rate)",
            text: "Suppose you invest ₹50,00,000 in a balanced hybrid or equity-savings fund averaging 9% p.a. and withdraw ₹30,000/month (₹3,60,000/year). In Year 1, only a small fraction of each ₹30,000 redemption is profit; the rest is your own principal coming back tax-free. For equity-oriented funds held over 12 months, up to <strong>₹1,25,000 of long-term capital gains per financial year</strong> is completely exempt.",
          },
        ],
      },
      {
        id: "sequence-risk-and-safe-rate",
        title: "Managing Sequence-of-Returns Risk in Retirement",
        blocks: [
          {
            type: "list",
            items: [
              "<strong>Keep Withdrawal Rates Realistic:</strong> In India, withdrawing <strong>5% to 6.5% per year</strong> from a diversified hybrid/equity mix gives your corpus a much better chance of surviving 25–30 years of inflation than withdrawing 9%–10%.",
              "<strong>Watch Sequence Risk:</strong> If the stock market drops 20% in Years 1–2 of your retirement while you keep redeeming fixed rupees, you sell far more units at low prices. Hold 12–24 months of expenses in a liquid fund or <a href=\"/{lang}/scss-calculator\" class=\"text-primary underline\">SCSS (8.2%)</a> so you don't sell equity at market bottoms.",
              "<strong>Combine Guaranteed + SWP:</strong> Use <a href=\"/{lang}/scss-calculator\" class=\"text-primary underline\">SCSS</a> or <a href=\"/{lang}/post-office-mis-calculator\" class=\"text-primary underline\">POMIS</a> for fixed household bills and SWP for inflation-beating top-ups.",
            ],
          },
          {
            type: "paragraph",
            text: "Also explore our <a href=\"/{lang}/retirement-corpus-calculator\" class=\"text-primary underline\">Retirement Corpus Calculator</a>, <a href=\"/{lang}/lic-vs-sip-calculator\" class=\"text-primary underline\">LIC vs SIP Calculator</a>, and <a href=\"/{lang}/mutual-fund-overlap-calculator\" class=\"text-primary underline\">Mutual Fund Overlap Calculator</a>.",
          },
        ],
      },
    ],
  },
};

let updatedCount = 0;
for (const [slug, patch] of Object.entries(UPDATES)) {
  const filePath = path.join(DICT_DIR, `${slug}.json`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing dictionary file: ${filePath}`);
  }
  const existing = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const merged = {
    ...existing,
    meta_title: patch.meta_title,
    meta_description: patch.meta_description,
    sections: patch.sections,
    sources: patch.sources,
  };
  fs.writeFileSync(filePath, JSON.stringify(merged, null, 2) + "\n", "utf8");
  updatedCount++;
  console.log(`Enriched ${slug}.json`);
}
console.log(`Done. Enriched ${updatedCount}/${Object.keys(UPDATES).length} files.`);
