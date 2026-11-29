import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DICT_DIR = path.join(ROOT, "src", "dictionaries", "en");

const UPDATES = {
  "lic-surrender-value-calculator": {
    seo_sources: [
      { label: "LIC of India – Policy Servicing & Surrender Guidelines", url: "https://licindia.in/" },
      { label: "IRDAI – Master Circular on Life Insurance Products (2024 SSV Rules)", url: "https://irdai.gov.in/" },
    ],
    seo_sections: [
      {
        id: "irdai-2024-ssv-table",
        title: "Year 1–5 Surrender Value & IRDAI 2024 1-Year Special Surrender Value (SSV) Rules",
        blocks: [
          {
            type: "paragraph",
            text: "Under IRDAI's revised 2024 surrender norms, policies issued under newer UINs acquire a <strong>Special Surrender Value (SSV) after completing just 1 full year of premium payment</strong>, whereas Guaranteed Surrender Value (GSV) still typically requires 2 full years of premiums. When you surrender, LIC pays whichever is higher between GSV and SSV.",
          },
          {
            type: "table",
            caption: "Indicative Year 1–5 Surrender Value Comparison (Illustrative ₹10L Endowment, ₹50,000/yr Premium)",
            headers: ["Completed Policy Years", "Total Premiums Paid (Excl. GST)", "Guaranteed Surrender Value (GSV)", "Special Surrender Value (SSV) Rule"],
            rows: [
              ["Year 1 (IRDAI 2024 UINs)", "₹50,000", "₹0 (GSV starts Year 2)", "Discounted Paid-Up Value payable under revised SSV norms"],
              ["Year 2", "₹1,00,000", "~30% of premiums = ₹30,000", "Higher of GSV or discounted Paid-Up SA + Vested Bonus"],
              ["Year 3", "₹1,50,000", "~35% of premiums = ₹52,500", "Discounted Paid-Up Value + Vested Bonus factor"],
              ["Year 4–5", "₹2,00,000 – ₹2,50,000", "~50% of premiums + bonus factor", "Usually exceeds GSV as vested bonus builds up"],
            ],
          },
          {
            type: "alert",
            title: "Money Back Plans (720/920 & 721/921): Survival Benefit Deduction",
            text: "If you hold an LIC Money Back policy and have already received a 15% or 20% survival payout (for example at Year 5 or Year 10), LIC deducts those survival benefits already paid from your Paid-Up / Surrender Value calculation. Always subtract prior payouts before comparing against your agent's illustration.",
          },
        ],
      },
      {
        id: "plan-165-jeevan-saral",
        title: "LIC Plan 165 (Jeevan Saral) Surrender Value & Loyalty Addition",
        blocks: [
          {
            type: "paragraph",
            text: "LIC Jeevan Saral (Table 165) works very differently from standard endowment plans because the <strong>Maturity Sum Assured (MSA)</strong> depends on your entry age and policy term — for older entrants (age 40+), MSA can actually be lower than the Death Sum Assured (`250 × monthly premium`).",
          },
          {
            type: "list",
            items: [
              "<strong>Paid-Up / Surrender Base:</strong> In Plan 165, surrender value is linked to the Paid-Up <em>Maturity Sum Assured</em> (not the higher Death Sum Assured) plus Loyalty Addition if eligible.",
              "<strong>Loyalty Addition Eligibility:</strong> Jeevan Saral pays a one-time Loyalty Addition only after completing at least <strong>10 policy years</strong> (or on maturity/death after 10 years, depending on valuation rates). Surrendering before 10 years forfeits Loyalty Addition completely.",
              "<strong>Before You Exit:</strong> Check our <a href=\"/{lang}/lic-paid-up-value\" class=\"text-primary underline\">LIC Paid-Up Value Calculator</a> and <a href=\"/{lang}/lic-irr-calculator\" class=\"text-primary underline\">LIC IRR Calculator</a> — converting to Paid-Up or taking a <a href=\"/{lang}/lic-loan-calculator\" class=\"text-primary underline\">Policy Loan</a> often preserves more value than an early surrender.",
            ],
          },
        ],
      },
    ],
  },
  "lic-maturity-calculator": {
    seo_sources: [
      { label: "LIC of India – Participating Endowment Plans", url: "https://licindia.in/" },
      { label: "Income Tax India – Section 10(10D) Maturity Exemption", url: "https://www.incometaxindia.gov.in/" },
    ],
    seo_sections: [
      {
        id: "preset-maturity-comparison-table",
        title: "₹5 Lakh vs ₹10 Lakh vs ₹25 Lakh Maturity Comparison (Plans 714, 715 & 736)",
        blocks: [
          {
            type: "paragraph",
            text: "Most LIC buyers want to see what a ₹5 lakh, ₹10 lakh, or ₹25 lakh policy actually pays at maturity after 20–21 years. The table below uses indicative 2026 Simple Reversionary Bonus (SRB) rates and Final Additional Bonus (FAB) slabs so you can compare how sum assured size and plan structure change your final payout.",
          },
          {
            type: "table",
            caption: "Illustrative 20–21 Year Maturity Estimates Across Popular LIC Plans (Age 30 Entry)",
            headers: ["Plan (20–21 Yr Term)", "₹5 Lakh Sum Assured", "₹10 Lakh Sum Assured", "₹25 Lakh Sum Assured"],
            rows: [
              ["New Endowment (714/914, 20 Yrs)", "~₹9.6L – ₹10.2L", "~₹19.5L – ₹20.8L", "~₹49.0L – ₹52.0L"],
              ["New Jeevan Anand (715/915, 21 Yrs)", "~₹10.1L – ₹10.8L (+ lifelong cover)", "~₹20.5L – ₹21.9L (+ lifelong cover)", "~₹51.5L – ₹54.8L (+ lifelong cover)"],
              ["Jeevan Labh (736/936, 21 Yrs / 15 PPT)", "~₹10.2L – ₹10.9L", "~₹20.8L – ₹22.1L", "~₹52.2L – ₹55.4L"],
            ],
          },
          {
            type: "paragraph",
            text: "Want to test your exact age and bonus rate? Use our <a href=\"/{lang}/lic-bonus-calculator\" class=\"text-primary underline\">LIC Bonus Calculator</a>, compare plans side-by-side on the <a href=\"/{lang}/lic-plan-comparison\" class=\"text-primary underline\">LIC Plan Comparison Tool</a>, or check the true annualised return in our <a href=\"/{lang}/lic-irr-calculator\" class=\"text-primary underline\">LIC IRR / XIRR Calculator</a>.",
          },
        ],
      },
    ],
  },
  "calculate-lic-maturity-amount": {
    seo_sources: [
      { label: "LIC of India – Bonus & Maturity Guidelines", url: "https://licindia.in/" },
      { label: "Income Tax India – Section 10(10D)", url: "https://www.incometaxindia.gov.in/" },
    ],
    seo_sections: [
      {
        id: "preset-maturity-comparison-table",
        title: "₹5 Lakh, ₹10 Lakh & ₹25 Lakh Maturity Comparison Across Plans 714, 715 & 736",
        blocks: [
          {
            type: "paragraph",
            text: "Whether you hold a ₹5 lakh starter policy or a ₹25 lakh cover, LIC maturity follows one core formula: <strong>Basic Sum Assured + Vested Simple Reversionary Bonus (SRB) + Final Additional Bonus (FAB)</strong>. Larger Sum Assured tiers (₹10L+ and ₹25L+) also qualify for LIC's high-sum-assured premium rebate, improving net IRR slightly.",
          },
          {
            type: "table",
            caption: "Illustrative 20–21 Year Maturity Comparison (Age 30, Indicative 2026 Bonus Rates)",
            headers: ["LIC Plan", "₹5 Lakh SA Maturity", "₹10 Lakh SA Maturity", "₹25 Lakh SA Maturity"],
            rows: [
              ["New Endowment (Plan 714/914, 20 Yrs)", "~₹9.6L – ₹10.2L", "~₹19.5L – ₹20.8L", "~₹49.0L – ₹52.0L"],
              ["New Jeevan Anand (Plan 715/915, 21 Yrs)", "~₹10.1L – ₹10.8L", "~₹20.5L – ₹21.9L", "~₹51.5L – ₹54.8L"],
              ["Jeevan Labh (Plan 736/936, 21 Yrs / 15 PPT)", "~₹10.2L – ₹10.9L", "~₹20.8L – ₹22.1L", "~₹52.2L – ₹55.4L"],
            ],
          },
          {
            type: "paragraph",
            text: "Use the interactive <a href=\"/{lang}/lic-maturity-calculator\" class=\"text-primary underline\">LIC Maturity Calculator</a> for exact year-by-year numbers, check your <a href=\"/{lang}/lic-surrender-value-calculator\" class=\"text-primary underline\">Surrender Value</a>, or compare against <a href=\"/{lang}/lic-vs-sip-calculator\" class=\"text-primary underline\">Term Plan + Equity SIP</a>.",
          },
        ],
      },
    ],
  },
  "lic-jeevan-anand-calculator": {
    seo_sources: [
      { label: "LIC of India – New Jeevan Anand (Plan 715 / 915)", url: "https://licindia.in/" },
      { label: "IRDAI – Product Filing & Surrender Norms", url: "https://irdai.gov.in/" },
    ],
    seo_sections: [
      {
        id: "plan-915-vs-715-and-100yr-cover",
        title: "LIC Plan 915 vs Plan 715 & How the 100-Year Double Cover Works",
        blocks: [
          {
            type: "paragraph",
            text: "Jeevan Anand is LIC's signature combination of an Endowment plan and a Whole-Life cover. Even after you collect your full maturity lump sum at the end of the policy term (say at age 51), <strong>your Basic Sum Assured life cover continues free of further premiums until age 100 or death</strong> — which is why agents call it the \"double cover\" benefit.",
          },
          {
            type: "table",
            caption: "LIC New Jeevan Anand: Plan 715 (Current) vs Plan 915 (Previous UIN)",
            headers: ["Feature", "Plan 915 (Earlier UIN)", "Plan 715 (Current 2024+ UIN)"],
            rows: [
              ["Minimum Basic Sum Assured", "₹1,00,000", "₹2,00,000"],
              ["Policy Term & PPT", "15–35 Years (PPT = Policy Term)", "15–35 Years (PPT = Policy Term)"],
              ["Special Surrender Value (SSV)", "Acquired after 2 full years of premiums", "Acquired after 1 full year (IRDAI 2024 norm)"],
              ["Post-Maturity Cover", "100% Basic SA continues till death / age 100", "100% Basic SA continues till death / age 100"],
            ],
          },
          {
            type: "example",
            title: "100-Year Double Cover Timeline (Illustrative ₹10L Policy, Age 30, 21-Yr Term)",
            points: [
              "<strong>Age 30 to 51 (Premium Phase):</strong> You pay annual premiums for 21 years; life cover starts at 125% of Basic SA (₹12.5L) + accrued bonuses.",
              "<strong>Age 51 (Maturity Milestone):</strong> You receive ₹10L Basic SA + ~21 years of Simple Reversionary Bonus + Final Additional Bonus (tax-free u/s 10(10D)).",
              "<strong>Age 51 to 100 (Free Whole-Life Cover):</strong> You pay ₹0 more, and your nominee still receives ₹10,00,000 on death (or at age 100).",
            ],
          },
          {
            type: "paragraph",
            text: "Compare Jeevan Anand with limited-pay <a href=\"/{lang}/lic-jeevan-labh-calculator\" class=\"text-primary underline\">Jeevan Labh (936)</a> or <a href=\"/{lang}/lic-jeevan-umang-calculator\" class=\"text-primary underline\">Jeevan Umang (945)</a> in our <a href=\"/{lang}/lic-plan-comparison\" class=\"text-primary underline\">LIC Plan Comparison Tool</a>.",
          },
        ],
      },
    ],
  },
  "lic-jeevan-umang-calculator": {
    seo_sources: [
      { label: "LIC of India – Jeevan Umang (Plan 745 / 945)", url: "https://licindia.in/" },
      { label: "IRDAI – Whole Life & Surrender Guidelines", url: "https://irdai.gov.in/" },
    ],
    seo_sections: [
      {
        id: "plan-745-vs-945-and-surrender",
        title: "8% Survival Income Schedule, Plan 745 vs 945 & Surrender Rules",
        blocks: [
          {
            type: "paragraph",
            text: "LIC Jeevan Umang pays a guaranteed <strong>8% of Basic Sum Assured every year</strong> from the end of your Premium Paying Term (PPT) right up to age 99, followed by Basic Sum Assured + Vested Bonuses + FAB at age 100. For a ₹10,00,000 policy, that means ₹80,000 every year for life after PPT ends.",
          },
          {
            type: "table",
            caption: "Jeevan Umang: Plan 945 (Earlier) vs Plan 745 (Revised 2024+ UIN)",
            headers: ["Parameter", "Plan 945 (Earlier UIN)", "Plan 745 (Revised UIN)"],
            rows: [
              ["Minimum Sum Assured", "₹2,00,000", "₹2,00,000"],
              ["PPT Options", "15, 20, 25, or 30 Years", "15, 20, 25, or 30 Years"],
              ["Guaranteed Survival Income", "8% of Basic SA p.a. post-PPT till age 99", "8% of Basic SA p.a. post-PPT till age 99"],
              ["Surrender Acquisition", "After 2 full years of premiums", "SSV after 1 full year (IRDAI 2024 norm)"],
            ],
          },
          {
            type: "alert",
            title: "Surrendering Jeevan Umang Early Is Expensive",
            text: "Because Jeevan Umang runs up to age 100, its GSV factors in the first 5–7 years are relatively low compared to 15–20 year endowment plans. Check your exact <a href=\"/{lang}/lic-surrender-value-calculator\" class=\"text-primary underline\">LIC Surrender Value</a> or <a href=\"/{lang}/lic-paid-up-value\" class=\"text-primary underline\">Paid-Up Value</a> before exiting, and compare against <a href=\"/{lang}/jeevan-utsav-calculator\" class=\"text-primary underline\">Jeevan Utsav (10% guaranteed income)</a>.",
          },
        ],
      },
    ],
  },
  "jeevan-utsav-calculator": {
    seo_sources: [
      { label: "LIC of India – Jeevan Utsav (Plan 771 / 883)", url: "https://licindia.in/" },
      { label: "IRDAI – Non-Participating Guaranteed Plans", url: "https://irdai.gov.in/" },
    ],
    seo_sections: [
      {
        id: "plan-771-vs-883-regular-vs-flexi",
        title: "Jeevan Utsav Plan 771 vs 883 & Regular vs Flexi Income Comparison",
        blocks: [
          {
            type: "paragraph",
            text: "Unlike Jeevan Umang (which depends on annual bonus declarations), LIC Jeevan Utsav is a <strong>non-participating guaranteed plan</strong> that credits ₹40 per ₹1,000 Sum Assured as Guaranteed Additions during the Premium Paying Term (5–16 years) and then pays 10% of Basic Sum Assured every year for life.",
          },
          {
            type: "table",
            caption: "Option 1 (Regular Income) vs Option 2 (Flexi Income) & Plan 871/771 vs 883",
            headers: ["Feature", "Option 1: Regular Income Benefit", "Option 2: Flexi Income Benefit"],
            rows: [
              ["Annual Payout Rate", "10% of Basic Sum Assured paid out every year", "10% of Basic Sum Assured deferred & accumulated"],
              ["Interest on Deferred Payouts", "Not applicable (paid directly to bank)", "5.5% p.a. compounded on accumulated Flexi balance"],
              ["Liquidity", "Fixed annual cashflow", "Withdraw up to 75% of accumulated Flexi balance anytime"],
              ["Plan 871/771 vs 883", "871/771: Standard PPT (5–16 yrs) regular/limited pay", "883: Revised UIN variant with updated surrender/single-pay options"],
            ],
          },
          {
            type: "paragraph",
            text: "Compare Jeevan Utsav's 10% guaranteed income with <a href=\"/{lang}/lic-jeevan-umang-calculator\" class=\"text-primary underline\">Jeevan Umang (8% + bonus)</a> or check market-linked retirement income in our <a href=\"/{lang}/swp-calculator\" class=\"text-primary underline\">SWP Calculator</a>.",
          },
        ],
      },
    ],
  },
  "lic-loan-calculator": {
    seo_sources: [
      { label: "LIC of India – Loan Against Policy Terms", url: "https://licindia.in/" },
    ],
    seo_sections: [
      {
        id: "loan-eligibility-90-vs-85",
        title: "LIC Policy Loan Eligibility: 90% In-Force vs 85% Paid-Up Rules",
        blocks: [
          {
            type: "paragraph",
            text: "If you need emergency cash without cancelling your life insurance cover, an LIC policy loan lets you borrow against your policy's Surrender Value — typically at around <strong>9% to 9.5% p.a.</strong> (compounded half-yearly), which is much cheaper than personal loans or credit cards.",
          },
          {
            type: "table",
            caption: "LIC Policy Loan Limits: In-Force vs Paid-Up Policies",
            headers: ["Policy Status", "Maximum Loan Allowed", "Interest Payment Rule", "What Happens on Non-Payment?"],
            rows: [
              ["In-Force Policy (Premiums Up to Date)", "Up to 90% of Surrender Value", "Half-yearly interest billed every 6 months", "Unpaid interest compounds; foreclosure only if loan+interest > SV"],
              ["Paid-Up Policy (Premiums Stopped)", "Up to 85% of Surrender Value", "Half-yearly interest billed every 6 months", "Deducted from maturity or death claim if unpaid"],
            ],
          },
          {
            type: "paragraph",
            text: "First estimate your Surrender Value with our <a href=\"/{lang}/lic-surrender-value-calculator\" class=\"text-primary underline\">LIC Surrender Value Calculator</a>, or compare keeping the policy via loan vs stopping premiums in our <a href=\"/{lang}/lic-paid-up-value\" class=\"text-primary underline\">Paid-Up Value Calculator</a>.",
          },
        ],
      },
    ],
  },
  "apy-calculator": {
    seo_sources: [
      { label: "PFRDA – Atal Pension Yojana (APY) Official Chart", url: "https://www.pfrda.org.in/" },
      { label: "Ministry of Finance – Oct 2022 APY Income-Taxpayer Exclusion", url: "https://financialservices.gov.in/" },
    ],
    seo_sections: [
      {
        id: "apy-oct-2022-and-full-chart",
        title: "Oct 2022 Income-Taxpayer Exclusion Rule & Age 18–40 Contribution Chart",
        blocks: [
          {
            type: "alert",
            title: "Important Eligibility Rule (Effective 1 October 2022)",
            text: "Any citizen who is or has been an <strong>income-tax payer</strong> is not eligible to join Atal Pension Yojana (APY) on or after 1 October 2022. Existing subscribers who joined before 1 October 2022 continue normally. If you pay income tax, use <a href=\"/{lang}/nps-calculator\" class=\"text-primary underline\">NPS</a> or <a href=\"/{lang}/ppf-calculator\" class=\"text-primary underline\">PPF</a> instead.",
          },
          {
            type: "table",
            caption: "PFRDA APY Monthly Contribution Chart (Ages 18 to 40)",
            headers: ["Entry Age", "For ₹1,000/mo Pension", "For ₹2,000/mo Pension", "For ₹3,000/mo Pension", "For ₹5,000/mo Pension", "Nominee Corpus (₹5k Tier)"],
            rows: [
              ["18 Years", "₹42 / mo", "₹84 / mo", "₹126 / mo", "₹210 / mo", "₹8,50,000"],
              ["20 Years", "₹50 / mo", "₹100 / mo", "₹150 / mo", "₹248 / mo", "₹8,50,000"],
              ["25 Years", "₹76 / mo", "₹151 / mo", "₹226 / mo", "₹376 / mo", "₹8,50,000"],
              ["30 Years", "₹116 / mo", "₹231 / mo", "₹347 / mo", "₹577 / mo", "₹8,50,000"],
              ["35 Years", "₹181 / mo", "₹362 / mo", "₹543 / mo", "₹902 / mo", "₹8,50,000"],
              ["40 Years", "₹291 / mo", "₹582 / mo", "₹873 / mo", "₹1,454 / mo", "₹8,50,000"],
            ],
          },
        ],
      },
    ],
  },
  "nps-calculator": {
    seo_sources: [
      { label: "NPS Trust / PFRDA – Tier I vs Tier II & Exit Rules", url: "https://npstrust.org.in/" },
      { label: "Income Tax India – Section 80CCD(1B) & 80CCD(2)", url: "https://www.incometaxindia.gov.in/" },
    ],
    seo_sections: [
      {
        id: "tier1-vs-tier2-and-annuity-split",
        title: "NPS Tier I vs Tier II Tax Rules & 40% vs 60% Annuity Split",
        blocks: [
          {
            type: "paragraph",
            text: "Before contributing to NPS, check whether your money is going into <strong>Tier I (the locked-in retirement account with Section 80CCD tax benefits)</strong> or <strong>Tier II (an optional voluntary savings account with zero lock-in and no tax deduction for private-sector employees)</strong>.",
          },
          {
            type: "table",
            caption: "NPS Tier I vs Tier II Comparison",
            headers: ["Feature", "NPS Tier I (Retirement Account)", "NPS Tier II (Voluntary Add-On)"],
            rows: [
              ["Minimum Contribution", "₹500 at opening; ₹1,000/FY", "₹1,000 at opening; no annual minimum"],
              ["Lock-In & Exit", "Locked till age 60 (max 3 partial withdrawals)", "Zero lock-in; withdraw anytime"],
              ["Old Regime Tax Breaks", "80CCD(1) ₹1.5L + 80CCD(1B) extra ₹50,000", "None (for non-govt employees)"],
              ["New Regime Tax Break", "80CCD(2) Employer contribution up to 14%", "None"],
              ["Maturity Taxation", "60% Lump Sum tax-free u/s 10(12A); 40% Annuity taxable", "Gains taxed at slab rate on withdrawal"],
            ],
          },
          {
            type: "paragraph",
            text: "Compare NPS against guaranteed tax-free PPF in our <a href=\"/{lang}/ppf-vs-nps-calculator\" class=\"text-primary underline\">PPF vs NPS Calculator</a>, or combine it with <a href=\"/{lang}/epf-calculator\" class=\"text-primary underline\">EPF + EPS</a> and <a href=\"/{lang}/swp-calculator\" class=\"text-primary underline\">SWP</a>.",
          },
        ],
      },
    ],
  },
  "lic-term-insurance": {
    seo_sources: [
      { label: "LIC of India – New Tech-Term (Plan 954) & Jeevan Amar (Plan 955)", url: "https://licindia.in/" },
    ],
    seo_sections: [
      {
        id: "tech-term-illustrative-quote-table",
        title: "Indicative LIC New Tech-Term (Plan 954) Annual Premium Matrix (₹1 Crore Cover)",
        blocks: [
          {
            type: "paragraph",
            text: "LIC's online-only <strong>New Tech-Term (Plan 954)</strong> is noticeably cheaper than offline Jeevan Amar (Plan 955) because there is no agent commission. The table below shows indicative annual non-smoker vs smoker premiums for a 30-year Level Sum Assured cover of ₹1 Crore.",
          },
          {
            type: "table",
            caption: "Indicative LIC Tech-Term ₹1 Crore Cover (30-Year Term, Male, Excl. GST)",
            headers: ["Entry Age", "Non-Smoker (Indicative Annual)", "Smoker (Indicative Annual)", "Monthly Equivalent (Non-Smoker)"],
            rows: [
              ["25 Years", "~₹10,800 – ₹12,000", "~₹17,500 – ₹19,500", "~₹940 – ₹1,040"],
              ["30 Years", "~₹13,500 – ₹15,000", "~₹22,000 – ₹24,500", "~₹1,170 – ₹1,300"],
              ["35 Years", "~₹18,000 – ₹20,500", "~₹29,500 – ₹33,000", "~₹1,560 – ₹1,780"],
              ["40 Years", "~₹25,500 – ₹29,000", "~₹41,000 – ₹46,000", "~₹2,210 – ₹2,510"],
            ],
          },
          {
            type: "paragraph",
            text: "Pair pure term insurance with an equity SIP using our <a href=\"/{lang}/lic-vs-sip-calculator\" class=\"text-primary underline\">LIC vs SIP Calculator</a> instead of locking into low-IRR endowment plans.",
          },
        ],
      },
    ],
  },
  "fd-vs-ppf-calculator": {
    seo_sources: [
      { label: "Income Tax India – Section 194A Bank FD TDS Rules", url: "https://www.incometaxindia.gov.in/" },
      { label: "National Savings Institute – Public Provident Fund (PPF)", url: "https://www.nsiindia.gov.in/" },
    ],
    seo_sections: [
      {
        id: "fd-30-percent-tax-tds-impact",
        title: "How the 30% Tax Slab & Section 194A TDS Destroy Bank FD Real Returns",
        blocks: [
          {
            type: "paragraph",
            text: "A bank FD advertising <strong>7.25% p.a.</strong> looks slightly higher on paper than PPF's <strong>7.1% p.a.</strong> — until you apply income tax. Under Section 194A, banks deduct 10% TDS once annual FD interest crosses ₹40,000 (₹50,000 for senior citizens), and you still pay the balance tax up to your full 30% + 4% cess (31.2%) slab when filing your ITR.",
          },
          {
            type: "table",
            caption: "Post-Tax Effective Return: 7.25% Bank FD vs 7.10% PPF (₹1.5L/Yr for 15 Years)",
            headers: ["Tax Slab (Incl. 4% Cess)", "7.25% Bank FD Post-Tax IRR", "7.10% PPF Post-Tax IRR (EEE)", "Net Advantage for PPF"],
            rows: [
              ["0% Slab (Below Exemption)", "7.25%", "7.10%", "-0.15% (FD slightly ahead)"],
              ["10.4% Slab (10% + Cess)", "6.50%", "7.10%", "+0.60% p.a. to PPF"],
              ["20.8% Slab (20% + Cess)", "5.74%", "7.10%", "+1.36% p.a. to PPF"],
              ["31.2% Slab (30% + Cess)", "4.99%", "7.10%", "+2.11% p.a. to PPF"],
            ],
          },
          {
            type: "paragraph",
            text: "Also compare PPF against market-linked retirement options in our <a href=\"/{lang}/ppf-vs-nps-calculator\" class=\"text-primary underline\">PPF vs NPS Calculator</a> or <a href=\"/{lang}/nsc-calculator\" class=\"text-primary underline\">NSC Calculator (7.7%)</a>.",
          },
        ],
      },
    ],
  },
  "mutual-fund-overlap-calculator": {
    seo_sources: [
      { label: "AMFI India – Mutual Fund Portfolio Disclosure Norms", url: "https://www.amfiindia.com/" },
    ],
    seo_sections: [
      {
        id: "why-portfolio-overlap-matters",
        title: "How to Use Portfolio Overlap to Avoid Over-Diversification",
        blocks: [
          {
            type: "paragraph",
            text: "Many Indian investors hold 5 or 6 equity mutual funds thinking they are diversified, only to discover that 45% to 65% of their money sits in the exact same top 15 Nifty stocks (HDFC Bank, ICICI Bank, Reliance, Infosys, TCS). Holding two funds with <strong>over 40% overlap</strong> gives you the same concentration risk while paying double expense ratios.",
          },
          {
            type: "list",
            items: [
              "<strong>Below 20% Overlap:</strong> Healthy diversification (e.g., a Nifty 50 Index fund paired with a pure Mid-Cap or Small-Cap fund).",
              "<strong>20%–35% Overlap:</strong> Acceptable if the investment styles differ (e.g., Value vs Growth).",
              "<strong>Above 40% Overlap:</strong> Redundant holdings — consider consolidating into one stronger fund and redirecting future SIPs.",
            ],
          },
          {
            type: "paragraph",
            text: "Once you clean up overlapping funds, project your long-term retirement withdrawals in our <a href=\"/{lang}/swp-calculator\" class=\"text-primary underline\">SWP Calculator</a> or compare SIPs vs insurance in <a href=\"/{lang}/lic-vs-sip-calculator\" class=\"text-primary underline\">LIC vs SIP</a>.",
          },
        ],
      },
    ],
  },
};

let count = 0;
for (const [slug, patch] of Object.entries(UPDATES)) {
  const filePath = path.join(DICT_DIR, `${slug}.json`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing dictionary file: ${filePath}`);
  }
  const existing = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const merged = {
    ...existing,
    seo_sections: patch.seo_sections,
    seo_sources: patch.seo_sources,
  };
  fs.writeFileSync(filePath, JSON.stringify(merged, null, 2) + "\n", "utf8");
  count++;
  console.log(`Updated ${slug}.json`);
}
console.log(`Done. Updated ${count}/${Object.keys(UPDATES).length} dictionaries.`);
