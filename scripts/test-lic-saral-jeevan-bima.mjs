import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-saral-jeevan-bima.ts');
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
  calculateSaralJeevanBima,
  computePolicyCancellationValue,
  getSaralTermBounds,
  isValidSaralSa,
  OFFICIAL_BROCHURE_SAMPLES_AGE30_5L_20Y,
} = mod.exports;

// 1. All 4 official LIC brochure sample figures (Age 30, ₹5L, 20Y PT, Offline)
for (const [pptType, expected] of Object.entries(OFFICIAL_BROCHURE_SAMPLES_AGE30_5L_20Y)) {
  const res = calculateSaralJeevanBima({
    entryAge: 30,
    pptType,
    policyTerm: 20,
    sumAssured: 500000,
  });
  assert.equal(res.isExactBrochureSample, true);
  assert.equal(res.baseAnnualOrSinglePremium, expected);
  assert.equal(res.gstAmount, 0);
  assert.equal(res.maturityBenefit, 0);
  assert.equal(res.ridersAvailable, false);
  assert.equal(res.loanAvailable, false);
  assert.equal(res.installmentDeathPayoutAvailable, false);
}

// 2. Sum Assured validation (₹5L–₹25L, ₹50k steps)
assert.equal(isValidSaralSa(450000), false);
assert.equal(isValidSaralSa(500000), true);
assert.equal(isValidSaralSa(550000), true);
assert.equal(isValidSaralSa(525000), false);
assert.equal(isValidSaralSa(2500000), true);
assert.equal(isValidSaralSa(2550000), false);

// 3. Term bounds & entry age cap (max entry 65, max maturity 70)
assert.deepEqual(getSaralTermBounds(65, 'regular'), { minTerm: 5, maxTerm: 5, valid: true });
assert.deepEqual(getSaralTermBounds(65, 'limited10'), { minTerm: 11, maxTerm: 5, valid: false });
assert.deepEqual(getSaralTermBounds(30, 'limited5'), { minTerm: 6, maxTerm: 40, valid: true });

// 4. Modal loading: Half-Yearly +2% / 2, Monthly +3% / 12, Single coerces to yearly
const hy = calculateSaralJeevanBima({
  entryAge: 30,
  pptType: 'regular',
  policyTerm: 20,
  sumAssured: 500000,
  mode: 'half-yearly',
});
assert.equal(hy.installmentPremium, Math.round((2095 * 1.02) / 2)); // ₹1,068
assert.equal(hy.graceDays, 30);

const mo = calculateSaralJeevanBima({
  entryAge: 30,
  pptType: 'regular',
  policyTerm: 20,
  sumAssured: 500000,
  mode: 'monthly',
});
assert.equal(mo.installmentPremium, Math.round((2095 * 1.03) / 12)); // ₹180
assert.equal(mo.graceDays, 15);

const sg = calculateSaralJeevanBima({
  entryAge: 30,
  pptType: 'single',
  policyTerm: 20,
  sumAssured: 500000,
  mode: 'monthly',
});
assert.equal(sg.mode, 'yearly');
assert.equal(sg.suicideRefundPct, 90);
assert.equal(sg.suicidePayoutWithin12m, Math.round(20310 * 0.9));
assert.equal(sg.deathMultipleFloor, Math.round(20310 * 1.25));

// 5. Policy Cancellation Value (70% pro-rata)
assert.equal(computePolicyCancellationValue('regular', 20950, 20, 10), 0);
assert.equal(computePolicyCancellationValue('limited5', 4955, 20, 1), 0); // < 2 full yrs
assert.equal(computePolicyCancellationValue('limited5', 9910, 20, 2), Math.round(0.7 * 9910 * (18 / 20))); // ₹6,243
assert.equal(computePolicyCancellationValue('single', 20310, 20, 5), Math.round(0.7 * 20310 * (15 / 20))); // ₹10,663
assert.equal(computePolicyCancellationValue('single', 20310, 20, 20), 0);

// 6. 10x Annualised Premium death floor & 80% suicide rule for Regular/Limited
const custom = calculateSaralJeevanBima({
  entryAge: 60,
  pptType: 'limited5',
  policyTerm: 10,
  sumAssured: 500000,
  quotedAnnualPremium: 65000,
});
assert.equal(custom.isUserQuote, true);
assert.equal(custom.deathMultipleFloor, 650000); // 10x ₹65k > ₹5L SA!
assert.equal(custom.effectiveDay1AccidentalDeath, 650000);
assert.equal(custom.suicideRefundPct, 80);
assert.equal(custom.suicidePayoutWithin12m, 52000);
assert.equal(custom.oldGstTotalSavings, Math.round(65000 * 5 * 0.18));

console.log('PASS: all lic-saral-jeevan-bima.ts unit tests succeeded (4 brochure samples + PCV + 10x + suicide + modal)');
