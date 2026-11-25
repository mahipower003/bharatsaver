/**
 * apply-seo-fixes.mjs
 * Updates meta_title, meta_description, og_title, og_description
 * in all priority English dictionary files based on GSC CTR analysis.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DICT_DIR = path.join(__dirname, '..', 'src', 'dictionaries', 'en');

const fixes = {
  'lic-jeevan-labh-calculator.json': {
    meta_title: "LIC Jeevan Labh Calculator 2026 — Plan 936 & 736 Premium, Maturity & Bonus",
    meta_description: "Calculate LIC Jeevan Labh (Plan 936/736) premium, maturity amount & bonus instantly. Free online calculator — enter age, sum assured & term. Get surrender value too. No login needed.",
    og_title: "LIC Jeevan Labh Calculator 2026 — Plan 936 & 736",
    og_description: "Free LIC Jeevan Labh premium & maturity calculator. Plan 936 & 736 — includes bonus, surrender value & paid-up value estimates. Instant results.",
  },
  'lic-jeevan-anand-calculator.json': {
    meta_title: "LIC Jeevan Anand Calculator 2026 — Plan 915 & 715 Premium, Maturity & Double Cover",
    meta_description: "Calculate LIC Jeevan Anand (Plan 915/715) premium & maturity. Get sum assured, bonus, double death cover & surrender value in seconds. Free tool — no registration.",
    og_title: "LIC New Jeevan Anand Calculator 2026 — Plan 915 & 715",
    og_description: "Free LIC Jeevan Anand premium & maturity calculator. Includes double death benefit, bonus & surrender value for Plans 915 and 715.",
  },
  'jeevan-utsav-calculator.json': {
    meta_title: "LIC Jeevan Utsav Calculator 2026 — Plan 771 & 883 Premium & Guaranteed Returns",
    meta_description: "Free LIC Jeevan Utsav calculator for Plan 771 & 883. Calculate guaranteed additions, survival benefits, premium chart & maturity value. Instant online results.",
    og_title: "LIC Jeevan Utsav Calculator 2026 — Plan 771 & 883",
    og_description: "Calculate LIC Jeevan Utsav guaranteed returns, survival benefits & maturity for Plan 771 and 883. Free instant calculator.",
  },
  'lic-jeevan-umang-calculator.json': {
    meta_title: "LIC Jeevan Umang Calculator 2026 — Plan 745 Premium, 8% Annual Income & Maturity",
    meta_description: "Calculate LIC Jeevan Umang (Plan 745) premium, 8% annual survival benefit & maturity. Free online calculator — includes bonus, surrender value & premium chart.",
    og_title: "LIC Jeevan Umang Calculator 2026 — Plan 745",
    og_description: "Free LIC Jeevan Umang premium & maturity calculator. 8% annual income, bonus & surrender value for Plan 745. Instant results.",
  },
  'lic-maturity-calculator.json': {
    meta_title: "LIC Maturity Calculator 2026 — Calculate Any LIC Plan's Maturity Amount + Bonus",
    meta_description: "Calculate maturity amount for any LIC policy with bonus. Covers endowment, money back, Jeevan Labh, Jeevan Anand & more. Free instant calculator — no login.",
    og_title: "LIC Maturity Calculator 2026 — All Plans",
    og_description: "Free LIC maturity amount calculator for all plans. Enter sum assured, term & plan — get maturity with loyalty bonus instantly.",
  },
  'lic-single-premium-endowment-calculator.json': {
    meta_title: "LIC Single Premium Endowment Calculator 2026 — Plan 917/717 Maturity & Returns",
    meta_description: "Calculate LIC Single Premium Endowment Plan 917/717 returns, maturity amount & guaranteed additions. One-time premium, lifelong cover. Free online calculator.",
    og_title: "LIC Single Premium Endowment Calculator 2026 — Plan 917/717",
    og_description: "Free LIC Single Premium Endowment maturity calculator for Plans 917 and 717. One-time premium, guaranteed additions & full cover.",
  },
  'lic-surrender-value-calculator.json': {
    meta_title: "LIC Surrender Value Calculator 2026 — Guaranteed & Special Surrender Value Instantly",
    meta_description: "Calculate your LIC policy's exact surrender value in seconds. Enter policy details — get guaranteed SVF, special surrender value & net payout. Free, no login, all LIC plans covered.",
    og_title: "LIC Surrender Value Calculator 2026 — All Plans",
    og_description: "Instant LIC surrender value calculator. Get guaranteed surrender value, special surrender value & net payout for any LIC plan. Free & no login.",
  },
  'lic-loan-calculator.json': {
    meta_title: "LIC Policy Loan Calculator 2026 — Check Eligibility & Interest Rate Online",
    meta_description: "Check LIC policy loan eligibility, loan amount (up to 90% of surrender value) & interest rate instantly. Free calculator — no branch visit needed.",
    og_title: "LIC Loan Calculator 2026 — Instant Eligibility Check",
    og_description: "Free LIC policy loan calculator. Check eligible loan amount, interest rate & EMI. Up to 90% of surrender value. No paperwork.",
  },
  'lic-paid-up-value.json': {
    meta_title: "LIC Paid-Up Value Calculator 2026 — Stop Premiums & Check Policy Value",
    meta_description: "Check your LIC policy's paid-up value if you stop paying premiums. Calculate reduced death benefit, maturity value & compare with surrender option. Free online tool.",
    og_title: "LIC Paid-Up Value Calculator 2026",
    og_description: "Free LIC paid-up value calculator. Stop premiums safely — check reduced cover, maturity value & compare with surrendering.",
  },
  'retirement-corpus-calculator.json': {
    meta_title: "Retirement Corpus Calculator India 2026 — How Much Do You Need to Retire?",
    meta_description: "Calculate exactly how much corpus you need to retire in India. Accounts for inflation, life expectancy & expected returns. Free retirement planning tool for 2026.",
    og_title: "Retirement Corpus Calculator India 2026",
    og_description: "Plan your retirement in India. Calculate required corpus accounting for inflation, life expectancy & SWP strategy. Free instant tool.",
  },
  'lic-premium-calculator.json': {
    meta_title: "LIC Premium Calculator 2026 — Calculate Any LIC Plan Premium Online",
    meta_description: "Calculate LIC premium for any plan — Jeevan Labh, Jeevan Anand, Jeevan Umang & more. Get yearly/monthly premium, GST & maturity amount. Free instant tool.",
    og_title: "LIC Premium Calculator 2026 — All Plans",
    og_description: "Free LIC premium calculator for all plans. Get yearly & monthly premium with GST, maturity amount & plan comparison. Instant results.",
  },
};

let updated = 0;
let skipped = 0;

for (const [filename, updates] of Object.entries(fixes)) {
  const filePath = path.join(DICT_DIR, filename);
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  Not found: ${filename}`);
    skipped++;
    continue;
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    console.log(`❌  JSON parse error: ${filename}`);
    skipped++;
    continue;
  }

  let changed = false;
  for (const [key, value] of Object.entries(updates)) {
    if (data[key] !== undefined && data[key] !== value) {
      console.log(`  [${filename}] ${key}:`);
      console.log(`    OLD: ${data[key].substring(0, 80)}...`);
      console.log(`    NEW: ${value.substring(0, 80)}...`);
      data[key] = value;
      changed = true;
    } else if (data[key] === undefined) {
      console.log(`  [${filename}] Adding missing key: ${key}`);
      data[key] = value;
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`✅  Updated: ${filename}\n`);
    updated++;
  } else {
    console.log(`✓   Already correct: ${filename}`);
    skipped++;
  }
}

console.log(`\nDone. Updated: ${updated}  Skipped: ${skipped}`);
