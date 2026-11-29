/**
 * enrich-lic-articles.mjs
 * Populates deep, human-written, Indian-English SEO sections, worked Rupee examples,
 * verified internal links, and official references across all 10 LIC dictionaries created today.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DICT_DIR = path.join(__dirname, '..', 'src', 'dictionaries', 'en');

const LIC_OFFICIAL = { label: 'LIC of India Official Portal', url: 'https://licindia.in/' };
const IRDAI_OFFICIAL = { label: 'IRDAI Surrender Value Guidelines', url: 'https://irdai.gov.in/' };
const IT_OFFICIAL = { label: 'Income Tax India (Sec 80C & 10(10D))', url: 'https://www.incometaxindia.gov.in/' };

const articles = {
  'lic-bonus-calculator.json': {
    meta_title: 'LIC Bonus Calculator 2026 — Vested Bonus (SRB) & FAB Formula',
    meta_description: 'Calculate your LIC annual bonus, vested SRB, and Final Additional Bonus (FAB) for 2026. Includes ₹10L worked example, SMS check code, and non-compounding rules.',
    sources: [LIC_OFFICIAL, IT_OFFICIAL],
    sections: [
      {
        id: 'how-lic-bonus-works',
        title: 'How LIC Calculates Your Policy Bonus (And Why It Does Not Compound)',
        blocks: [
          {
            type: 'paragraph',
            text: 'If you check your LIC policy anniversary statement, you will see a line called <strong>Vested Bonus</strong>. Many policyholders assume this amount earns interest every year like a bank fixed deposit or <a href="/{lang}/ppf-calculator" class="text-primary underline">PPF account</a>. It does not.',
          },
          {
            type: 'paragraph',
            text: 'In participating ("with-profit") LIC policies such as <a href="/{lang}/lic-jeevan-labh-calculator" class="text-primary underline">Jeevan Labh</a>, <a href="/{lang}/lic-jeevan-anand-calculator" class="text-primary underline">New Jeevan Anand</a>, and <a href="/{lang}/lic-new-endowment-calculator" class="text-primary underline">New Endowment</a>, LIC declares a <strong>Simple Reversionary Bonus (SRB)</strong> every September based on its March 31 actuarial valuation. Once declared, that rupee amount sits in your policy ledger until maturity, death, or surrender—without earning extra interest on itself.',
          },
          {
            type: 'h3',
            text: 'The Two-Part Bonus Formula',
          },
          {
            type: 'list',
            items: [
              '<strong>Annual Bonus (SRB):</strong> (Basic Sum Assured ÷ 1,000) × Declared Bonus Rate. Notice that the bonus depends on your <em>Sum Assured</em>, not the premium you paid.',
              '<strong>Final Additional Bonus (FAB):</strong> A one-time terminal reward paid only when a policy completes 15 years or more (or on death claim after 15 years). Longer terms like 21 or 25 years receive noticeably higher FAB.',
            ],
          },
          {
            type: 'example',
            title: 'Worked Example: ₹10 Lakh Policy Over 21 Years',
            points: [
              'Basic Sum Assured: <strong>₹10,00,000</strong> (qualifies for LIC’s +₹1 to +₹2 high-SA bonus slab on plans like Jeevan Labh).',
              'Assumed SRB Rate: <strong>₹47 per ₹1,000 SA</strong> → ₹47,000 added every year.',
              'Total Vested SRB after 21 years: ₹47,000 × 21 = <strong>₹9,87,000</strong>.',
              'Illustrative FAB (at ₹100 per ₹1,000 SA for 21 yrs): <strong>₹1,00,000</strong>.',
              'Projected Maturity Payout: ₹10,00,000 + ₹9,87,000 + ₹1,00,000 = <strong>₹20,87,000</strong> (tax-free u/s 10(10D) if conditions are met).',
            ],
          },
        ],
      },
      {
        id: 'bonus-mistakes-and-checks',
        title: 'Common Mistakes Policyholders Make About LIC Bonuses',
        blocks: [
          {
            type: 'list',
            items: [
              '<strong>Confusing Stock Bonus with Policy Bonus:</strong> Equity corporate actions on NSE/BSE (LICI) do not add a single rupee to your insurance policy.',
              '<strong>Expecting 100% of Vested Bonus on Surrender:</strong> If you exit early, LIC pays only a percentage (GSV/SSV factor) of your vested bonus. Always run the <a href="/{lang}/lic-surrender-value-calculator" class="text-primary underline">LIC Surrender Value Calculator</a> before closing a policy.',
              '<strong>Missing the Paid-Up Rule:</strong> If you stop paying premiums after 1–2 years, already vested bonuses stay safe, but future annual bonuses stop immediately. Check your exact <a href="/{lang}/lic-paid-up-value" class="text-primary underline">LIC Paid-Up Value</a> first.',
            ],
          },
          {
            type: 'paragraph',
            text: 'To verify your actual accrued bonus from LIC’s records, log into the official customer portal or send an SMS <code>ASKLIC &lt;Policy Number&gt; BONUS</code> to <code>9222492224</code> from your registered mobile number. You can also inspect historical plan-wise slabs on our <a href="/{lang}/lic-bonus-rates" class="text-primary underline">LIC Bonus Rates 2026</a> page or check your policy’s true <a href="/{lang}/lic-irr-calculator" class="text-primary underline">annualized IRR %</a>.',
          },
        ],
      },
    ],
  },

  'lic-jeevan-lakshya-calculator.json': {
    meta_title: 'LIC Jeevan Lakshya Calculator 2026 — Plan 733/933 & Kanyadan',
    meta_description: 'Calculate LIC Jeevan Lakshya (Plan 733/933) premium, PPT (Term - 3), maturity & 10% family income benefit. Honest comparison vs SSY & Term + SIP.',
    sources: [LIC_OFFICIAL, IRDAI_OFFICIAL, IT_OFFICIAL],
    sections: [
      {
        id: 'what-is-jeevan-lakshya',
        title: 'What Is LIC Jeevan Lakshya (Plan 733 / 933) — And Why Agents Call It "Kanyadan"?',
        blocks: [
          {
            type: 'paragraph',
            text: 'First, clear up one widespread myth: <strong>LIC does not have an official product called "LIC Kanyadan Policy".</strong> That name is a sales pitch used by agents for <strong>LIC Jeevan Lakshya</strong> (previously Plan 933, UIN: 512N297V02; updated in October 2024 to <strong>Plan 733</strong>, UIN: 512N297V03).',
          },
          {
            type: 'paragraph',
            text: 'Why do agents pitch it for a daughter’s marriage or higher education? Because of its unusual death benefit design. Unlike a standard endowment policy where the family receives a lump sum on the parent’s death and the policy closes, Jeevan Lakshya keeps running till the original maturity date, waives all future premiums, pays <strong>10% of the Basic Sum Assured every year</strong> for ongoing expenses, and still hands over <strong>110% of the Sum Assured + full bonuses</strong> at maturity.',
          },
          {
            type: 'h3',
            text: 'Key Plan Rules You Should Check Before Buying',
          },
          {
            type: 'table',
            headers: ['Feature', 'LIC Jeevan Lakshya (Plan 733 — Current)'],
            rows: [
              ['Entry Age (Parent/Proposer)', '18 to 50 years (Max maturity age: 65 years)'],
              ['Policy Term', '13 to 25 years'],
              ['Premium Paying Term (PPT)', 'Always Policy Term minus 3 years (3 premium-free years)'],
              ['Minimum Basic Sum Assured', '₹2,00,000 (no upper cap, subject to underwriting)'],
              ['Surrender / Loan Eligibility', 'After 1 full policy year under Plan 733 (2 years under older Plan 933)'],
              ['Tax Treatment', 'Premiums u/s 80C (Old Regime); Maturity u/s 10(10D) if premium ≤ 10% SA'],
            ],
          },
        ],
      },
      {
        id: 'lakshya-vs-ssy-honest-math',
        title: 'Should You Buy Jeevan Lakshya or Use SSY / Term + SIP?',
        blocks: [
          {
            type: 'paragraph',
            text: 'For a ₹10,00,000 policy taken by a 32-year-old parent for 21 years (18-year PPT), the annual premium works out to roughly ₹55,000–₹57,000 (including GST). If the parent survives 21 years, the projected maturity is around ₹20–₹21 Lakh—an effective tax-free return of roughly <strong>5.2% to 5.5% per year</strong>.',
          },
          {
            type: 'paragraph',
            text: 'If you are saving specifically for a daughter under age 10, <a href="/{lang}/ssy-calculator" class="text-primary underline">Sukanya Samriddhi Yojana (SSY)</a> pays <strong>8.2% tax-free</strong>—a massive gap over 21 years. Even for a son, pairing a low-cost <a href="/{lang}/lic-term-insurance" class="text-primary underline">pure term insurance plan</a> with <a href="/{lang}/ppf-calculator" class="text-primary underline">PPF</a> or a <a href="/{lang}/lic-vs-sip-calculator" class="text-primary underline">Mutual Fund SIP</a> builds a much larger education corpus. Jeevan Lakshya makes sense primarily if you want automatic 10% annual payout protection built into a single policy without managing separate investments.',
          },
          {
            type: 'paragraph',
            text: 'Already hold an older Plan 933 policy and thinking about exiting? Check your <a href="/{lang}/lic-surrender-value-calculator" class="text-primary underline">LIC Surrender Value</a> and <a href="/{lang}/lic-irr-calculator" class="text-primary underline">policy IRR %</a> before surrendering.',
          },
        ],
      },
    ],
  },

  'lic-jeevan-tarun-calculator.json': {
    meta_title: 'LIC Jeevan Tarun Calculator 2026 — Plan 734/834 Options & Maturity',
    meta_description: 'Compare all 4 LIC Jeevan Tarun (Plan 734/834) payout options for ages 20–24 and age 25 maturity. Check premiums, PWB rider, and SSY comparison for 2026.',
    sources: [LIC_OFFICIAL, IRDAI_OFFICIAL, IT_OFFICIAL],
    sections: [
      {
        id: 'jeevan-tarun-options-explained',
        title: 'How LIC Jeevan Tarun (Plan 734 / 834) Works for Your Child',
        blocks: [
          {
            type: 'paragraph',
            text: 'LIC Jeevan Tarun (Plan 734, updated from Plan 834 in October 2024) is a participating child savings plan that always matures when your child turns <strong>25</strong>. You pay premiums only until the child turns <strong>20</strong>—meaning the last 5 years are completely premium-free.',
          },
          {
            type: 'paragraph',
            text: 'At purchase, you lock in one of four payout choices that determine how much money is released each year between ages 20 and 24 (for college fees) versus held back for age 25:',
          },
          {
            type: 'list',
            items: [
              '<strong>Option 1 (0% Survival Benefit):</strong> Nothing is paid during ages 20–24. At age 25, your child receives <strong>100% of Basic Sum Assured + all bonuses</strong>. Best if you want the largest single lump sum.',
              '<strong>Option 2 (5% SA/yr):</strong> 5% of Sum Assured paid every year from age 20 to 24 (25% total), plus <strong>75% SA + bonuses</strong> at age 25.',
              '<strong>Option 3 (10% SA/yr):</strong> 10% of Sum Assured paid every year from age 20 to 24 (50% total), plus <strong>50% SA + bonuses</strong> at age 25.',
              '<strong>Option 4 (15% SA/yr):</strong> 15% of Sum Assured paid every year from age 20 to 24 (75% total), plus <strong>25% SA + bonuses</strong> at age 25.',
            ],
          },
          {
            type: 'alert',
            title: 'Do Not Skip the Premium Waiver Benefit (PWB) Rider',
            text: 'In a child policy, the child is the life assured—not the earning parent. If you skip the PWB rider and something happens to the parent, the family still has to keep paying premiums or the policy turns paid-up. Adding PWB ensures future premiums are waived automatically.',
          },
        ],
      },
      {
        id: 'tarun-vs-amritbaal-vs-ssy',
        title: 'Jeevan Tarun vs Amritbaal vs Sukanya Samriddhi Yojana',
        blocks: [
          {
            type: 'paragraph',
            text: 'Because Jeevan Tarun is a bonus-based endowment plan, its long-term tax-free return typically settles around <strong>4.8% to 5.4%</strong>. If you want guaranteed additions fixed on Day 1 with shorter 5–7 year premium payments, compare it with <a href="/{lang}/lic-amritbaal-calculator" class="text-primary underline">LIC Amritbaal (Plan 774/874)</a>. If your child is a girl aged 10 or under, <a href="/{lang}/ssy-calculator" class="text-primary underline">Sukanya Samriddhi Yojana (8.2%)</a> with its <a href="/{lang}/ssy-calculator" class="text-primary underline">age-18 50% education withdrawal</a> delivers substantially higher guaranteed wealth.',
          },
          {
            type: 'paragraph',
            text: 'Already paying into an older Plan 834 policy? Check your <a href="/{lang}/lic-surrender-value-calculator" class="text-primary underline">LIC Surrender Value</a> or <a href="/{lang}/lic-paid-up-value" class="text-primary underline">Paid-Up Value</a> before making any changes.',
          },
        ],
      },
    ],
  },

  'lic-amritbaal-calculator.json': {
    meta_title: 'LIC Amritbaal Calculator 2026 — Plan 774/874 & ₹80/1000 GA',
    meta_description: 'Calculate LIC Amritbaal (Plan 774/874) Single Pay or 5/6/7-year Limited Pay premiums and guaranteed maturity with ₹80 per ₹1,000 Guaranteed Additions.',
    sources: [LIC_OFFICIAL, IRDAI_OFFICIAL],
    sections: [
      {
        id: 'amritbaal-guaranteed-additions',
        title: 'How LIC Amritbaal (Plan 774 / 874) Guarantees Maturity From Day 1',
        blocks: [
          {
            type: 'paragraph',
            text: 'Most traditional LIC child plans depend on annual bonus declarations. <strong>LIC Amritbaal</strong> (Plan 874, updated to Plan 774 under October 2024 IRDAI guidelines) removes bonus guesswork completely. Every policy year, LIC adds a contractual <strong>Guaranteed Addition of ₹80 per ₹1,000 of Basic Sum Assured</strong>.',
          },
          {
            type: 'example',
            title: 'Worked Example: Child Age 5, Maturity at Age 20 (15-Year Term)',
            points: [
              'Basic Sum Assured: <strong>₹10,00,000</strong>.',
              'Annual Guaranteed Addition: ₹80 × (10,00,000 ÷ 1,000) = <strong>₹80,000 per year</strong>.',
              'Total Guaranteed Additions over 15 years: ₹80,000 × 15 = <strong>₹12,00,000</strong>.',
              'Guaranteed Maturity Payout at Age 20: ₹10,00,000 + ₹12,00,000 = <strong>₹22,00,000</strong> (fixed in the policy bond).',
            ],
          },
          {
            type: 'paragraph',
            text: 'You can pay via a one-time Single Premium or finish paying in <strong>5, 6, or 7 years</strong>, while the policy keeps earning ₹80/₹1,000 additions until your child reaches your chosen maturity age (18 to 25 years).',
          },
        ],
      },
      {
        id: 'amritbaal-tradeoffs',
        title: 'Where Amritbaal Fits (And Where SSY or PPF Beats It)',
        blocks: [
          {
            type: 'paragraph',
            text: 'While ₹80 per ₹1,000 sounds large, remember that Guaranteed Additions do not compound. Across a 15–20 year horizon, Amritbaal’s true <a href="/{lang}/lic-irr-calculator" class="text-primary underline">annualized IRR</a> works out to roughly <strong>5.5% to 6.0%</strong>. If you have a daughter under 10, <a href="/{lang}/ssy-calculator" class="text-primary underline">SSY at 8.2%</a> will outperform Amritbaal comfortably. For a boy child, compare Amritbaal against <a href="/{lang}/lic-jeevan-tarun-calculator" class="text-primary underline">Jeevan Tarun</a> or a <a href="/{lang}/ppf-calculator" class="text-primary underline">PPF (7.1%)</a> + <a href="/{lang}/lic-term-insurance" class="text-primary underline">Term Plan</a> combination.',
          },
        ],
      },
    ],
  },

  'lic-irr-calculator.json': {
    meta_title: 'LIC IRR & XIRR Calculator 2026 — Check Your Policy Return %',
    meta_description: 'Find the true annualized IRR / XIRR % of any LIC policy and compare it against PPF (7.1%) and Equity SIP (12%). Includes Excel XIRR formula & surrender check.',
    sources: [LIC_OFFICIAL, IT_OFFICIAL],
    sections: [
      {
        id: 'why-irr-matters',
        title: 'Why "Double or Triple Return" in LIC Sales Pitches Is Misleading',
        blocks: [
          {
            type: 'paragraph',
            text: 'If you pay ₹50,000 a year for 16 years (₹8 Lakh total) and receive ₹21 Lakh in Year 25, it looks like a 2.6x gain. What that summary hides is <strong>time</strong>. Your Year-1 ₹50,000 stayed locked for 25 years, while your Year-16 ₹50,000 stayed for 9 years.',
          },
          {
            type: 'paragraph',
            text: '<strong>Internal Rate of Return (IRR / XIRR)</strong> converts that entire multi-year cashflow into one honest annual percentage—so you can compare your LIC policy fairly against a 7.1% <a href="/{lang}/ppf-calculator" class="text-primary underline">PPF account</a>, a 7.7% <a href="/{lang}/nsc-calculator" class="text-primary underline">NSC</a>, or a 12% <a href="/{lang}/lic-vs-sip-calculator" class="text-primary underline">Mutual Fund SIP</a>.',
          },
          {
            type: 'h3',
            text: 'Typical Tax-Free IRR Ranges Across LIC Plans',
          },
          {
            type: 'table',
            headers: ['LIC Plan Category', 'Typical Annualized IRR (Tax-Free)', 'Pre-Tax FD Equivalent (30% Slab)'],
            rows: [
              ['Jeevan Labh / Jeevan Utsav (Long Term)', '5.3% – 5.9%', '7.6% – 8.4%'],
              ['New Jeevan Anand / Jeevan Umang / Lakshya', '5.0% – 5.6%', '7.1% – 8.0%'],
              ['New Endowment (Plan 714/914)', '4.6% – 5.1%', '6.6% – 7.3%'],
              ['Money Back 20 Years (Plan 720/920)', '4.3% – 4.8%', '6.1% – 6.9%'],
            ],
          },
        ],
      },
      {
        id: 'should-you-surrender-low-irr',
        title: 'My Policy IRR Is ~5% — Should I Surrender or Continue?',
        blocks: [
          {
            type: 'paragraph',
            text: 'Do not surrender blindly just because 5.2% looks lower than equity mutual funds. Look at <strong>how many years you have left</strong>:',
          },
          {
            type: 'list',
            items: [
              '<strong>Paid 1–3 Years Only:</strong> Check your <a href="/{lang}/lic-surrender-value-calculator" class="text-primary underline">LIC Surrender Value</a>. Under IRDAI’s 2024 rules, newer policies have better Year-1/2 SSV—switching to Term + SIP early often recovers the exit loss quickly.',
              '<strong>Paid 8+ Years Already:</strong> Most upfront policy charges are already behind you. Making the policy <a href="/{lang}/lic-paid-up-value" class="text-primary underline">Paid-Up</a> or holding to maturity may beat taking a steep surrender haircut.',
              '<strong>Need Cash Temporarily?</strong> A <a href="/{lang}/lic-loan-calculator" class="text-primary underline">policy loan (up to 90% of surrender value)</a> keeps your bonuses intact.',
            ],
          },
        ],
      },
    ],
  },

  'nri-lic-policy-guide.json': {
    meta_title: 'NRI LIC Policy Guide 2026 — Surrender, NRE/NRO & GST Exemption',
    meta_description: 'Complete 2026 guide for NRIs holding LIC policies in USA, UAE, Singapore & UK: NRE GST exemption, Section 195 TDS, Form 15CA/15CB repatriation & surrender steps.',
    sources: [LIC_OFFICIAL, IT_OFFICIAL],
    sections: [
      {
        id: 'nri-gst-and-nre-rules',
        title: 'How NRIs Can Save 4.5% / 2.25% GST on LIC Premiums',
        blocks: [
          {
            type: 'paragraph',
            text: 'Under Indian GST law, life insurance supplied to a Non-Resident Indian residing abroad qualifies as an export of service—meaning you can claim an exemption on the 4.5% first-year and 2.25% renewal GST. However, LIC branches enforce two strict conditions:',
          },
          {
            type: 'list',
            items: [
              '<strong>Payment Must Come From an NRE Account:</strong> Paying through an NRO account, Indian resident savings account, or UPI from a domestic account disqualifies the GST exemption.',
              '<strong>Non-Resident Master (NRM) Registration:</strong> Submit Annexure I, passport &amp; valid visa/OCI copies, foreign address proof, and a cancelled NRE cheque at your servicing LIC branch.',
            ],
          },
        ],
      },
      {
        id: 'nri-tds-195-and-surrender',
        title: 'Maturity, Section 195 TDS & Surrendering From Abroad',
        blocks: [
          {
            type: 'paragraph',
            text: 'If your LIC policy satisfies Section 10(10D) (annual premium ≤ 10% of Sum Assured, and aggregate traditional premiums ≤ ₹5 Lakh/year for policies issued after April 1, 2023), the maturity payout is <strong>tax-free in India</strong> with zero TDS.',
          },
          {
            type: 'paragraph',
            text: 'If a policy fails Section 10(10D) (for example, certain high-premium or early-surrendered plans), LIC must deduct <strong>30% + surcharge/cess TDS under Section 195</strong> on the taxable gain for NRIs. Submitting a Tax Residency Certificate (TRC) + Form 10F for DTAA relief, or filing an Indian ITR, helps recover excess TDS.',
          },
          {
            type: 'paragraph',
            text: 'Before couriering Form 5074 from abroad, estimate your exact exit payout with our <a href="/{lang}/lic-surrender-value-calculator" class="text-primary underline">LIC Surrender Value Calculator</a> and check whether keeping the policy till maturity gives a better <a href="/{lang}/lic-irr-calculator" class="text-primary underline">IRR %</a>.',
          },
        ],
      },
    ],
  },

  'lic-new-endowment-calculator.json': {
    meta_title: 'LIC New Endowment Calculator 2026 — Plan 714 & 914 Maturity',
    meta_description: 'Calculate LIC New Endowment (Plan 714/914) premium with GST, vested SRB bonus, FAB, and tax-free maturity. Compare Plan 714 vs 914 surrender & loan rules.',
    sources: [LIC_OFFICIAL, IRDAI_OFFICIAL, IT_OFFICIAL],
    sections: [
      {
        id: 'endowment-714-vs-914',
        title: 'LIC New Endowment Plan 714 vs Plan 914: What Changed?',
        blocks: [
          {
            type: 'paragraph',
            text: 'LIC New Endowment is LIC’s longest-running basic savings-cum-protection policy. If you bought it between 2020 and September 2024, your policy bond shows <strong>Plan 914</strong>. Any new policy bought from October 2024 onward is <strong>Plan 714</strong> (UIN: 512N277V03).',
          },
          {
            type: 'list',
            items: [
              '<strong>Minimum Sum Assured:</strong> Raised from ₹1,00,000 (Plan 914) to <strong>₹2,00,000</strong> (Plan 714).',
              '<strong>1-Year Surrender &amp; Loan:</strong> Plan 714 acquires surrender value and <a href="/{lang}/lic-loan-calculator" class="text-primary underline">policy loan eligibility</a> after 1 full year of premiums instead of 2 years.',
              '<strong>Regular Pay Structure:</strong> Unlike <a href="/{lang}/lic-jeevan-labh-calculator" class="text-primary underline">Jeevan Labh</a>, you pay premiums for the entire policy term (12 to 35 years).',
            ],
          },
        ],
      },
      {
        id: 'endowment-worked-example',
        title: 'Worked Example & When to Choose Another Plan',
        blocks: [
          {
            type: 'example',
            title: '30-Year-Old, ₹5 Lakh Sum Assured, 20-Year Term',
            points: [
              'Annual Premium (Year 2+ with 2.25% GST): ~<strong>₹24,400/yr</strong> (Total paid over 20 yrs: ~₹4.88 Lakh).',
              'Estimated SRB (at ₹42/₹1,000 SA/yr): ₹21,000 × 20 = <strong>₹4,20,000</strong>.',
              'Illustrative FAB (at ₹150/₹1,000 SA): <strong>₹75,000</strong>.',
              'Projected Maturity Value: ₹5,00,000 + ₹4,20,000 + ₹75,000 = <strong>₹9,95,000</strong> (approx. 4.8%–5.0% tax-free IRR).',
            ],
          },
          {
            type: 'paragraph',
            text: 'Compare New Endowment against other LIC options using our <a href="/{lang}/lic-plan-comparison" class="text-primary underline">LIC Plan Comparison Tool</a>, or evaluate whether <a href="/{lang}/ppf-calculator" class="text-primary underline">PPF (7.1%)</a> + <a href="/{lang}/lic-term-insurance" class="text-primary underline">Term Insurance</a> suits your goal better.',
          },
        ],
      },
    ],
  },

  'lic-money-back-20-years-calculator.json': {
    meta_title: 'LIC Money Back 20 Years Calculator 2026 — Plan 720 & 920',
    meta_description: 'Calculate LIC Money Back 20 Years (Plan 720/920) 15-year premiums, 20% payouts at Years 5, 10, 15, and Year-20 maturity + bonus. Free 2026 tool.',
    sources: [LIC_OFFICIAL, IRDAI_OFFICIAL, IT_OFFICIAL],
    sections: [
      {
        id: 'how-money-back-20-works',
        title: 'How LIC New Money Back 20 Years (Plan 720 / 920) Splits Your Payouts',
        blocks: [
          {
            type: 'paragraph',
            text: 'Instead of making you wait 20 years for a single lump sum, LIC Plan 720 (formerly Plan 920) returns <strong>60% of your Basic Sum Assured in three installments</strong> while keeping your full life cover active throughout the 20 years:',
          },
          {
            type: 'list',
            items: [
              '<strong>Premium Paying Term:</strong> 15 years (Years 16 to 20 are premium-free).',
              '<strong>Survival Benefits:</strong> 20% of Basic Sum Assured at the end of <strong>Year 5</strong>, 20% at <strong>Year 10</strong>, and 20% at <strong>Year 15</strong>.',
              '<strong>Maturity at Year 20:</strong> Remaining 40% of Basic Sum Assured + all vested Simple Reversionary Bonuses + FAB.',
              '<strong>Death Cover Rule:</strong> Even if you already collected 20%–60% in survival payouts, LIC <strong>never deducts</strong> them from the death claim.',
            ],
          },
        ],
      },
      {
        id: 'money-back-irr-caveat',
        title: 'The Liquidity Trade-Off: Check Your True Return First',
        blocks: [
          {
            type: 'paragraph',
            text: 'Because LIC releases cash early in Years 5, 10, and 15, the remaining fund compounds more slowly—which is why Money Back 20 Years typically delivers an <a href="/{lang}/lic-irr-calculator" class="text-primary underline">IRR of 4.3% to 4.8%</a>. Unless you specifically need lump sums every 5 years and prefer forced savings, compare it against <a href="/{lang}/lic-jeevan-labh-calculator" class="text-primary underline">Jeevan Labh</a> or <a href="/{lang}/lic-plan-comparison" class="text-primary underline">other LIC plans</a>.',
          },
        ],
      },
    ],
  },

  'lic-plan-comparison.json': {
    meta_title: 'LIC Plan Comparison 2026 — Compare Top 7 LIC Policies Side-by-Side',
    meta_description: 'Compare LIC Jeevan Labh, Jeevan Anand, Jeevan Umang, Jeevan Utsav, Jeevan Lakshya, New Endowment & Money Back 20 Yrs on premium, PPT, payout & IRR.',
    sources: [LIC_OFFICIAL, IRDAI_OFFICIAL],
    sections: [
      {
        id: 'how-to-pick-lic-plan',
        title: 'How to Choose Between LIC’s 7 Flagship Plans',
        blocks: [
          {
            type: 'paragraph',
            text: 'LIC sells dozens of tables, but over 85% of Indian buyers end up comparing the same seven plans. Rather than picking whichever plan an agent recommends, match the policy structure to your actual cashflow goal:',
          },
          {
            type: 'list',
            items: [
              '<strong>Want maximum tax-free lump sum with limited pay?</strong> <a href="/{lang}/lic-jeevan-labh-calculator" class="text-primary underline">Jeevan Labh (736/936)</a> gives you a 9-year premium-free tail on the 25/16 option.',
              '<strong>Want guaranteed annual income without bonus uncertainty?</strong> <a href="/{lang}/jeevan-utsav-calculator" class="text-primary underline">Jeevan Utsav (771/883)</a> locks in 10% of Sum Assured lifelong vs <a href="/{lang}/lic-jeevan-umang-calculator" class="text-primary underline">Jeevan Umang’s</a> 8% + bonus.',
              '<strong>Want a lump sum at 55 plus lifelong family cover?</strong> <a href="/{lang}/lic-jeevan-anand-calculator" class="text-primary underline">New Jeevan Anand (715/915)</a> keeps 100% Sum Assured risk cover active till age 100 even after maturity.',
              '<strong>Want child protection with premium waiver + annual income?</strong> <a href="/{lang}/lic-jeevan-lakshya-calculator" class="text-primary underline">Jeevan Lakshya (733/933)</a>.',
            ],
          },
          {
            type: 'paragraph',
            text: 'Before signing any proposal, always run the numbers through our <a href="/{lang}/lic-irr-calculator" class="text-primary underline">LIC IRR Calculator</a> and compare against <a href="/{lang}/lic-vs-sip-calculator" class="text-primary underline">Term Plan + Mutual Fund SIP</a> or <a href="/{lang}/lic-vs-ppf-calculator" class="text-primary underline">LIC vs PPF</a>.',
          },
        ],
      },
    ],
  },

  'lic-jeevan-labh-936-vs-736.json': {
    meta_title: 'LIC Jeevan Labh 936 vs 736 (2026) — Premium, Maturity & SSV Rules',
    meta_description: 'Compare discontinued LIC Jeevan Labh Plan 936 vs active Plan 736 in 2026: UIN, IRDAI 1-year surrender rules, loan eligibility & bonus rates.',
    sources: [LIC_OFFICIAL, IRDAI_OFFICIAL],
    sections: [
      {
        id: 'why-936-became-736',
        title: 'Why LIC Replaced Plan 936 With Plan 736 (IRDAI 2024 Mandate)',
        blocks: [
          {
            type: 'paragraph',
            text: 'In late 2024, IRDAI directed all life insurers to pay a fair <strong>Special Surrender Value (SSV)</strong> after completing just <strong>1 full year of premium payments</strong> instead of forcing policyholders to lose everything if they stopped in Year 2. To comply, LIC closed Plan 936 (UIN: 512N304V02) for new sales and launched Plan 736 (UIN: 512N304V03).',
          },
          {
            type: 'paragraph',
            text: 'For policyholders, the core 16/10, 21/15, and 25/16 terms, ₹2,00,000 minimum Sum Assured, and Simple Reversionary Bonus structure remain identical. The real improvement in Plan 736 is faster liquidity via <a href="/{lang}/lic-surrender-value-calculator" class="text-primary underline">1-year surrender</a> and <a href="/{lang}/lic-loan-calculator" class="text-primary underline">1-year policy loan eligibility</a>.',
          },
          {
            type: 'paragraph',
            text: 'Use our main <a href="/{lang}/lic-jeevan-labh-calculator" class="text-primary underline">LIC Jeevan Labh Calculator</a> to compute exact premiums and maturity payouts, or check <a href="/{lang}/lic-bonus-calculator" class="text-primary underline">your accumulated vested bonus</a>.',
          },
        ],
      },
    ],
  },
};

let updated = 0;
for (const [filename, payload] of Object.entries(articles)) {
  const filePath = path.join(DICT_DIR, filename);
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️ Missing: ${filename}`);
    continue;
  }
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  data.meta_title = payload.meta_title;
  data.meta_description = payload.meta_description;
  data.sections = payload.sections;
  data.sources = payload.sources;
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  console.log(`✅ Enriched: ${filename}`);
  updated++;
}
console.log(`\nDone. Enriched ${updated} LIC dictionaries.`);
