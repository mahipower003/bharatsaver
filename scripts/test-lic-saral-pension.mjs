import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-saral-pension.ts');
const source = fs.readFileSync(srcPath, 'utf8');
const transpiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;

const mod = { exports: {} };
new Function('exports', 'module', transpiled)(mod.exports, mod);

const { calculateSaralPension } = mod.exports;

// 1. Official brochure samples at Age 60 / ₹10L
const o1 = calculateSaralPension({ option: 'I', entryAge: 60, purchasePrice: 1000000, taxSlabPct: 10 });
assert.equal(o1.isOfficialBrochureSample, true);
assert.equal(o1.grossAnnualAnnuity, 62300);
assert.equal(o1.grossYieldPct, 6.23);
assert.equal(o1.postTaxAnnualAnnuity, Math.round(62300 * 0.9));
assert.equal(o1.old18GstSaved, 18000);
assert.equal(o1.criticalIllnessSurrenderValue, 950000);
assert.equal(o1.deathReturnRop, 1000000);
assert.equal(o1.loanWaitMonths, 6);
assert.equal(o1.meetsMinAnnuity, true);

const o2 = calculateSaralPension({ option: 'II', entryAge: 60, purchasePrice: 1000000, mode: 'monthly' });
assert.equal(o2.isOfficialBrochureSample, true);
assert.equal(o2.grossAnnualAnnuity, 61600);
assert.equal(o2.periodicGrossApprox, Math.round(61600 / 12)); // ₹5,133 >= ₹1,000
assert.equal(o2.meetsMinAnnuity, true);

// 2. Min annuity threshold check (₹1L PP => ~₹6,230/yr < ₹12,000 minimum!)
const low = calculateSaralPension({ option: 'I', entryAge: 60, purchasePrice: 100000, mode: 'yearly' });
assert.equal(low.meetsMinAnnuity, false);
assert.equal(low.minRequiredPeriodic, 12000);

// 3. Custom quote + 50% annuity loan cap
const q = calculateSaralPension({
  option: 'I',
  entryAge: 65,
  purchasePrice: 5000000,
  quotedAnnualAnnuity: 350000,
  loanInterestRatePct: 10,
});
assert.equal(q.isUserQuote, true);
assert.equal(q.maxLoanBy50PctAnnuity, 1750000); // (350k * 50%) / 10%
assert.equal(q.criticalIllnessSurrenderValue, 4750000);
assert.equal(q.old18GstSaved, 90000);
assert.equal(q.scssEligibleAmount, 3000000);

console.log('PASS: all lic-saral-pension.ts unit tests succeeded (Opt I/II samples, 95% CI surrender, 6m loan cap, 1.8%->0% GST)');
