import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const EN_DIR = path.join(ROOT, "src", "dictionaries", "en");

function updateJson(filename, fn) {
  const p = path.join(EN_DIR, filename);
  const data = JSON.parse(fs.readFileSync(p, "utf8"));
  fn(data);
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`Updated ${filename}`);
}

// 1. lic-loan-calculator.json
updateJson("lic-loan-calculator.json", (d) => {
  d.meta_title = "LIC Policy Loan Calculator 2026 – Eligibility (90%/85%) & Interest Rate (~9%–9.5%)";
  d.meta_description =
    "Calculate your LIC policy loan amount (90% of Surrender Value for in-force, 85% for paid-up) and half-yearly interest at ~9%–9.5% p.a. Avoid surrendering early.";
  d.h1 = "LIC Policy Loan Calculator – Eligibility & Interest Rate (~9%–9.5% p.a.)";
});

// 1b. Backlink from lic-surrender-value-calculator.json -> lic-loan-calculator
updateJson("lic-surrender-value-calculator.json", (d) => {
  if (Array.isArray(d.seo_sections) && d.seo_sections[0]?.blocks) {
    const alreadyLinked = JSON.stringify(d.seo_sections[0]).includes("instead of surrendering");
    if (!alreadyLinked) {
      d.seo_sections[0].blocks.unshift({
        type: "alert",
        title: "Need Cash? Check 90% LIC Policy Loan Eligibility Before Surrendering",
        text: "Before cancelling your policy at a heavy early-exit loss, <a href=\"/{lang}/lic-loan-calculator\" class=\"text-primary underline font-semibold\">check 90% LIC policy loan eligibility instead of surrendering</a> — you can borrow up to 90% of Surrender Value (85% if Paid-Up) at roughly 9%–9.5% p.a. while keeping your life cover intact.",
      });
    }
  }
});

// 2. calculate-lic-maturity-amount.json -> FAB Meaning Featured Snippet Box
updateJson("calculate-lic-maturity-amount.json", (d) => {
  d.seo_sections = d.seo_sections || [];
  const hasFab = d.seo_sections.some((s) => s.id === "what-is-fab-in-lic");
  if (!hasFab) {
    d.seo_sections.unshift({
      id: "what-is-fab-in-lic",
      title: "What Is FAB in LIC? (Final Additional Bonus Meaning)",
      blocks: [
        {
          type: "paragraph",
          text: "<strong>FAB in LIC stands for Final Additional Bonus</strong> — a one-time terminal bonus paid by LIC only at the time of maturity or a death claim (never every year). Unlike Simple Reversionary Bonus (SRB), FAB is typically payable only if your policy has stayed in force for at least <strong>15 years or longer</strong> (depending on the plan and Sum Assured slab).",
        },
        {
          type: "paragraph",
          text: "For example, on a ₹10,00,000 policy maturing after 20–25 years, FAB can add ₹25 to ₹450+ per ₹1,000 Sum Assured depending on the plan and term. Estimate both your annual SRB and one-time terminal bonus in our <a href=\"/{lang}/lic-bonus-calculator\" class=\"text-primary underline font-semibold\">LIC Bonus Calculator</a>.",
        },
      ],
    });
  }
});

// 3. lic-premium-calculator.json -> Amount-wise ₹5L, ₹10L, ₹25L, ₹50L table + Hindi link
updateJson("lic-premium-calculator.json", (d) => {
  d.seo_sources = [
    { label: "LIC of India – Official Plan Brochures", url: "https://licindia.in/" },
    { label: "Income Tax India – Section 80C & 10(10D)", url: "https://www.incometaxindia.gov.in/" },
  ];
  d.seo_sections = [
    {
      id: "lic-amount-wise-premium-table",
      title: "₹5 Lakh, ₹10 Lakh, ₹25 Lakh & ₹50 Lakh LIC Policy Premium Comparison",
      blocks: [
        {
          type: "paragraph",
          text: "Choosing between a ₹5 lakh starter cover and a ₹25 lakh or ₹50 lakh policy changes both your annual outlay and your high-Sum-Assured rebate. Higher Sum Assured slabs (₹10L+ and ₹25L+) qualify for LIC's per-₹1,000 Sum Assured rebate, lowering your effective cost per rupee of cover.",
        },
        {
          type: "table",
          caption: "Indicative Annual Premiums by Policy Size (Age 30, 21–25 Yr Term, Excl. GST)",
          headers: ["Basic Sum Assured", "Jeevan Labh (936, 16 PPT / 25 Term)", "New Jeevan Anand (915, 21 Term)", "New Tech-Term (954, 30 Term)"],
          rows: [
            ["₹5,00,000", "~₹23,000 – ₹25,000/yr", "~₹26,000 – ₹28,500/yr", "Min SA ₹50L for Tech-Term"],
            ["₹10,00,000", "~₹45,000 – ₹48,500/yr", "~₹51,000 – ₹55,000/yr", "Min SA ₹50L for Tech-Term"],
            ["₹25,00,000", "~₹1,11,000 – ₹1,19,000/yr", "~₹1,26,000 – ₹1,36,000/yr", "Min SA ₹50L for Tech-Term"],
            ["₹50,00,000", "~₹2,20,000 – ₹2,35,000/yr", "~₹2,50,000 – ₹2,70,000/yr", "~₹7,500 – ₹9,000/yr (Pure Term)"],
          ],
        },
        {
          type: "paragraph",
          text: "हिंदी में प्रीमियम और मैच्योरिटी की गणना करने के लिए हमारा <a href=\"/hi/lic-premium-calculator\" class=\"text-primary underline font-semibold\">LIC प्रीमियम कैलकुलेटर (Hindi)</a> देखें। आप किसी भी प्लान की वास्तविक वार्षिक दर (IRR %) हमारे <a href=\"/{lang}/lic-irr-calculator\" class=\"text-primary underline\">LIC IRR कैलकुलेटर</a> या <a href=\"/{lang}/lic-plan-comparison\" class=\"text-primary underline\">LIC Plan Comparison Tool</a> से भी जाँच सकते हैं।",
        },
      ],
    },
  ];
});

// 4. mutual-fund-overlap-calculator.json -> Emphasize Compare Up to 5 Funds
updateJson("mutual-fund-overlap-calculator.json", (d) => {
  d.meta_title = "Mutual Fund Overlap Calculator India 2026 – Compare Up to 5 Funds at Once";
  d.meta_description =
    "Compare up to 5 Indian mutual funds at once to uncover hidden portfolio overlap and duplicate Nifty stocks across PPFAS, HDFC, SBI & Mirae schemes.";
});

// 5. ups-pension-calculator.json -> UPS vs NPS vs OPS comparison table
updateJson("ups-pension-calculator.json", (d) => {
  d.seo_sources = [
    { label: "Ministry of Finance / PIB – Unified Pension Scheme (UPS) Notification", url: "https://pib.gov.in/" },
    { label: "PFRDA – NPS & UPS Framework", url: "https://www.pfrda.org.in/" },
  ];
  d.seo_sections = [
    {
      id: "ups-vs-nps-vs-ops",
      title: "UPS vs NPS vs OPS: Key Differences for Central Government Employees",
      blocks: [
        {
          type: "paragraph",
          text: "The Unified Pension Scheme (UPS) blends the assured 50% pension promise of the Old Pension Scheme (OPS) with the contributory funding discipline of the National Pension System (NPS). Use the 7th CPC Pay Level presets above to test your exact Basic Pay + DA.",
        },
        {
          type: "table",
          caption: "UPS vs NPS vs OPS Comparison",
          headers: ["Parameter", "Unified Pension Scheme (UPS)", "National Pension System (NPS)", "Old Pension Scheme (OPS)"],
          rows: [
            ["Employee Contribution", "10% of (Basic + DA)", "10% of (Basic + DA)", "0% (Non-contributory)"],
            ["Govt Contribution", "18.5% of (Basic + DA)", "14% of (Basic + DA)", "Funded from Govt budget"],
            ["Assured Monthly Pension", "50% of avg last 12 months Basic (for 25+ yrs service)", "Market-linked (40% mandatory annuity)", "50% of last drawn Basic + DA"],
            ["Minimum Guaranteed Pension", "₹10,000/month (after min 10 yrs service)", "None (market-dependent)", "Fixed minimum slab"],
            ["Family Pension", "60% of employee's pension + DR", "Depends on annuity option chosen", "30%–50% of last pay + DR"],
          ],
        },
        {
          type: "paragraph",
          text: "Compare your UPS pension against market-linked retirement scenarios in our <a href=\"/{lang}/nps-calculator\" class=\"text-primary underline\">NPS Calculator</a>, <a href=\"/{lang}/epf-calculator\" class=\"text-primary underline\">EPF + EPS Calculator</a>, and <a href=\"/{lang}/ppf-vs-nps-calculator\" class=\"text-primary underline\">PPF vs NPS Calculator</a>.",
        },
      ],
    },
  ];
});

// 6. loan-optimization-calculator.json -> Home Loan Prepayment & EMI Reduction
updateJson("loan-optimization-calculator.json", (d) => {
  d.h1 = "Home Loan Prepayment & EMI Reduction Calculator (Prepay vs SIP)";
  d.summary =
    "Calculate how extra home loan prepayments cut your interest outgo and tenure, and compare prepaying your loan vs investing surplus in an equity SIP.";
});

// 7. kvp-calculator.json -> add link to fd-vs-ppf-calculator if not present
updateJson("kvp-calculator.json", (d) => {
  const lastSec = d.sections?.[d.sections.length - 1];
  const lastBlock = lastSec?.blocks?.[lastSec.blocks.length - 1];
  if (lastBlock?.type === "paragraph" && !lastBlock.text.includes("fd-vs-ppf-calculator")) {
    lastBlock.text +=
      ' Also check how bank fixed deposits compare after 30% tax in our <a href="/{lang}/fd-vs-ppf-calculator" class="text-primary underline">FD vs PPF Calculator</a>.';
  }
});
