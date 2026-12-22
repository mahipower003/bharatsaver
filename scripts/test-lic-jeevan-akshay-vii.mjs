import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-jeevan-akshay-vii.ts');
const source = fs.readFileSync(srcPath, 'utf8');
const transpiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;

const mod = { exports: {} };
new Function('exports', 'module', transpiled)(mod.exports, mod);

const {
  calculateJeevanAkshay,
  getMinPurchasePrice,
  AKSHAY_OPTIONS,
  OFFICIAL_BROCHURE_SAMPLES_10L_AGE60,
} = mod.exports;

// 1. All 4 official brochure samples match verbatim at Age 60 / ₹10L
for (const [opt, expected] of Object.entries(OFFICIAL_BROCHURE_SAMPLES_10L_AGE60)) {
  const res = calculateJeevanAkshay({
    option: opt,
    entryAge: 60,
    purchasePrice: 1000000,
    taxSlabPct: 0,
  });
  assert.equal(res.isOfficialBrochureSample, true);
  assert.equal(res.grossAnnualAnnuity, expected);
  assert.equal(res.gstAmount, 0);
  assert.equal(res.old18GstSaved, 18000); // 1.8% x ₹10L
  assert.equal(res.loanAndSurrenderAllowed, false);
}

// 2. Entry age caps & min purchase price rules
assert.equal(getMinPurchasePrice(25), 1000000);
assert.equal(getMinPurchasePrice(29), 1000000);
assert.equal(getMinPurchasePrice(30), 100000);
assert.equal(AKSHAY_OPTIONS.F.maxEntryAge, 100);
assert.equal(AKSHAY_OPTIONS.J.maxEntryAge, 85);

// 3. Loan & Surrender ONLY on F and J; dual cap check
const optF = calculateJeevanAkshay({
  option: 'F',
  entryAge: 60,
  purchasePrice: 1000000,
  quotedAnnualAnnuity: 66000,
  taxSlabPct: 20,
  loanInterestRatePct: 9.5,
});
assert.equal(optF.loanAndSurrenderAllowed, true);
assert.equal(optF.surrenderMax95Cap, 950000);
assert.equal(optF.loanCapBy80PctSv, 760000);
assert.equal(optF.loanCapBy50PctAnnuity, Math.round(33000 / 0.095)); // ₹3,47,368
assert.equal(optF.maxEstimatedLoanUpperBound, 347368); // tighter 50%-annuity cap wins!
assert.equal(optF.postTaxAnnualAnnuity, Math.round(66000 * 0.8)); // ₹52,800

const optJ = calculateJeevanAkshay({
  option: 'J',
  entryAge: 60,
  purchasePrice: 5000000,
  quotedAnnualAnnuity: 325000,
});
assert.equal(optJ.loanAndSurrenderAllowed, true);
assert.equal(optJ.old18GstSaved, 90000); // 1.8% x ₹50L
assert.equal(optJ.scssEligibleAmount, 3000000); // capped at ₹30L!

// 4. Option G: exact simple +3% annual escalation
const optG = calculateJeevanAkshay({
  option: 'G',
  entryAge: 60,
  purchasePrice: 1000000,
  quotedAnnualAnnuity: 70000,
});
assert.equal(optG.projection[0].annualGross, 70000); // Y1
assert.equal(optG.projection[10].annualGross, 91000); // Y11 = +30% simple
assert.equal(optG.projection[19].annualGross, 109900); // Y20 = +57% simple

// 5. Options E-J without custom quote return 0 (no fabricated rates!)
const optNoQuote = calculateJeevanAkshay({
  option: 'F',
  entryAge: 60,
  purchasePrice: 1000000,
});
assert.equal(optNoQuote.grossAnnualAnnuity, 0);
assert.equal(optNoQuote.isOfficialBrochureSample, false);

console.log('PASS: all lic-jeevan-akshay-vii.ts unit tests succeeded (A-D samples, F/J dual loan cap, 1.8%->0% GST, G +3% simple)');
