import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function updateJson(relPath, fn) {
  const fullPath = path.join(ROOT, relPath);
  const data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
  fn(data);
  fs.writeFileSync(fullPath, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`Updated ${relPath}`);
}

// 1. ppf-calculator (EN): Target 15+5+5 Block Extension & 5th-of-Month Rule
updateJson("src/dictionaries/en/ppf-calculator.json", (d) => {
  d.meta_title = "PPF Calculator 2026 (7.1% EEE) – 15+5+5 Block Extension & 5th-of-Month Rule";
  d.meta_description =
    "Calculate PPF maturity at 7.1% tax-free with 5-year block extensions (20/25/30 yrs). Learn the 5th-of-month deposit rule and compare vs FD & NPS.";
  d.h1 = "PPF Calculator 2026 — 15+5+5 Year Block Extension & 5th-of-Month Rule";
  d.seo_sources = [
    { label: "National Savings Institute (NSI) – Public Provident Fund Rules", url: "https://www.nsiindia.gov.in/" },
    { label: "Income Tax India – Section 80C & EEE Exemption", url: "https://www.incometaxindia.gov.in/" },
  ];
  d.seo_sections = [
    {
      id: "ppf-5th-of-month-and-block-extension",
      title: "PPF 15+5+5 Block Extension & the 5th-of-Month Interest Rule",
      blocks: [
        {
          type: "paragraph",
          text: "Every PPF subscriber earns <strong>7.1% p.a. (compounded annually, 100% tax-free EEE)</strong>, but two rules make a multi-lakh difference over 15–25 years: <strong>depositing before the 5th of the month</strong> and <strong>extending in 5-year blocks after Year 15</strong>.",
        },
        {
          type: "table",
          caption: "Illustrative ₹1,50,000/Year PPF Corpus Across 15, 20 & 25 Years (At 7.1% p.a.)",
          headers: ["Tenure (5-Year Blocks)", "Total Invested", "Tax-Free Interest Earned", "Estimated Maturity Corpus"],
          rows: [
            ["15 Years (Initial Lock-In)", "₹22,50,000", "₹18,18,209", "₹40,68,209"],
            ["20 Years (15 + 5 Extension, With Contribution)", "₹30,00,000", "₹36,58,288", "₹66,58,288"],
            ["25 Years (15 + 5 + 5 Extension, With Contribution)", "₹37,50,000", "₹65,58,015", "₹1,03,08,015 (₹1 Cr+ Tax-Free)"],
          ],
        },
        {
          type: "alert",
          title: "The 5th-of-Month Deposit Rule (Don't Lose a Full Month's Interest)",
          text: "PPF calculates monthly interest on the <strong>lowest balance between the close of the 5th day and the end of the month</strong>. If you deposit ₹1,50,000 on April 6 instead of on or before April 5, you lose an entire month of 7.1% interest on that ₹1.5 lakh (~₹887 every year, compounding to ₹35,000+ over 15–25 years).",
        },
        {
          type: "paragraph",
          text: "Compare PPF against taxed fixed deposits in our <a href=\"/{lang}/fd-vs-ppf-calculator\" class=\"text-primary underline\">FD vs PPF Calculator</a>, compare against market-linked retirement in <a href=\"/{lang}/ppf-vs-nps-calculator\" class=\"text-primary underline\">PPF vs NPS Calculator</a>, or check <a href=\"/{lang}/epf-calculator\" class=\"text-primary underline\">EPF + EPS (8.25%)</a> and <a href=\"/{lang}/ssy-calculator\" class=\"text-primary underline\">Sukanya Samriddhi (8.2%)</a>.",
        },
      ],
    },
  ];
});

// 2. apy-calculator (EN): Target Age 18-40 Chart & Oct 2022 Taxpayer Rule
updateJson("src/dictionaries/en/apy-calculator.json", (d) => {
  d.meta_title = "APY Calculator 2026 – Age 18–40 Chart (₹5,000 Pension) & Oct 2022 Taxpayer Rule";
  d.meta_description =
    "Calculate Atal Pension Yojana (APY) monthly contribution from age 18 to 40 for ₹1,000–₹5,000 pension. Includes Oct 2022 income-taxpayer rule & nominee corpus.";
  d.h1 = "APY Calculator 2026 — Age 18–40 Chart & Oct 2022 Eligibility Rule";
});

// 3. ssy-calculator (EN / HI / TA): Target Age 18 50% Withdrawal + Regional SERPs
updateJson("src/dictionaries/en/ssy-calculator.json", (d) => {
  d.meta_title = "SSY Calculator 2026 (8.2% Tax-Free) – Age 18 50% Withdrawal & 21-Yr Maturity";
  d.meta_description =
    "Calculate Sukanya Samriddhi Yojana (SSY) maturity at 8.2% p.a. Simulate 50% partial withdrawal at age 18 for higher education and 21-year tax-free corpus.";
  d.h1 = "SSY Calculator 2026 (8.2%) — Age 18 50% Withdrawal & Maturity";
  d.seo_sources = [
    { label: "India Post – Sukanya Samriddhi Account Rules", url: "https://www.indiapost.gov.in/Financial/Pages/Content/Post-Office-Saving-Schemes.aspx" },
    { label: "National Savings Institute – SSY 8.2% Rate", url: "https://www.nsiindia.gov.in/" },
  ];
  d.seo_sections = [
    {
      id: "ssy-age-18-partial-withdrawal",
      title: "How SSY 50% Partial Withdrawal at Age 18 Works for Higher Education",
      blocks: [
        {
          type: "paragraph",
          text: "Parents do not have to wait all 21 years to use Sukanya Samriddhi Yojana funds. Once your daughter turns <strong>18 years old</strong> (or passes Class 10, whichever is earlier), you can withdraw up to <strong>50% of the closing balance of the preceding financial year</strong> specifically for her higher education fees.",
        },
        {
          type: "paragraph",
          text: "Read this guide in regional languages: <a href=\"/hi/ssy-calculator\" class=\"text-primary underline font-semibold\">सुकन्या समृद्धि योजना कैलकुलेटर (Hindi)</a> | <a href=\"/ta/ssy-calculator\" class=\"text-primary underline font-semibold\">சுகன்யா சம்ரித்தி கால்குலேட்டர் (Tamil)</a>. Compare SSY (8.2% EEE) against <a href=\"/{lang}/lic-jeevan-tarun-calculator\" class=\"text-primary underline\">LIC Jeevan Tarun (734/834)</a> and <a href=\"/{lang}/lic-amritbaal-calculator\" class=\"text-primary underline\">LIC Amritbaal (774/874)</a>.",
        },
      ],
    },
  ];
});

updateJson("src/dictionaries/hi/ssy-calculator.json", (d) => {
  d.meta_title = "सुकन्या समृद्धि योजना (SSY) कैलकुलेटर 2026 (8.2% ब्याज) – 18 वर्ष निकासी नियम";
  d.meta_description =
    "2026 के 8.2% टैक्स-फ्री ब्याज दर के साथ सुकन्या समृद्धि योजना (SSY) की मैच्योरिटी और 18 वर्ष की उम्र में 50% शिक्षा निकासी की गणना करें।";
  d.h1 = "सुकन्या समृद्धि योजना (SSY) कैलकुलेटर 2026 — 8.2% ब्याज व 50% शिक्षा निकासी";
});

updateJson("src/dictionaries/ta/ssy-calculator.json", (d) => {
  d.meta_title = "சுகன்யா சம்ரித்தி (SSY) கால்குலேட்டர் 2026 (8.2% வட்டி) – முதிர்வுத் தொகை";
  d.meta_description =
    "2026-ன் 8.2% வரி இல்லா வட்டியுடன் SSY முதிர்வுத் தொகை மற்றும் மகளின் 18 வயதில் 50% கல்வி பணம் எடுக்கும் விதியை கணக்கிடுங்கள்.";
  d.h1 = "சுகன்யா சம்ரித்தி யோஜனா (SSY) கால்குலேட்டர் 2026 (8.2%)";
});

// 4. lic-term-insurance (EN): Target LIC New Tech-Term 954 ₹1 Crore Premium Table
updateJson("src/dictionaries/en/lic-term-insurance.json", (d) => {
  d.meta = d.meta || {};
  d.meta.title = "LIC New Tech-Term (954) ₹1 Crore Premium Table & Calculator 2026";
  d.meta.description =
    "Check LIC New Tech-Term (Plan 954) vs Jeevan Amar (Plan 955) ₹1 Crore term insurance premium table by age (25–40) for smokers & non-smokers.";
  d.h1 = "LIC New Tech-Term (Plan 954) ₹1 Crore Premium Table & Calculator";
});
