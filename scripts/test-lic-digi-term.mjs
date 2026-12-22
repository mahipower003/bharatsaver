import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-digi-term.ts');
const source = fs.readFileSync(srcPath, 'utf8');
const transpiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;

const mod = { exports: {} };
const fn = new Function('exports', 'module', transpiled);
fn(mod.exports, mod);

const {
  calculateDigiTerm,
  getCoverAtPolicyYear,
  getAllowedTermBounds,
  isValidDigiTermSa,
  computeInstallmentPayout,
  OFFICIAL_BROCHURE_SAMPLES_50L_20Y,
} = mod.exports;

// 1. All 24 official LIC brochure sample cells match verbatim
for (const [opt, ages] of Object.entries(OFFICIAL_BROCHURE_SAMPLES_50L_20Y)) {
  for (const [ageStr, ppts] of Object.entries(ages)) {
    const age = Number(ageStr);
    for (const [pptType, expectedPrem] of Object.entries(ppts)) {
      const res = calculateDigiTerm({
        option: opt,
        entryAge: age,
        pptType,
        policyTerm: 20,
        sumAssured: 5000000,
      });
      assert.equal(res.isExactBrochureSample, true, `Expected exact brochure flag for ${opt}/${age}/${pptType}`);
      assert.equal(res.baseAnnualOrSinglePremium, expectedPrem, `Mismatch for ${opt}/${age}/${pptType}`);
      assert.equal(res.gstAmount, 0, 'GST must be 0%');
      assert.equal(res.maturityBenefit, 0, 'Pure term maturity must be 0');
    }
  }
}

// 2. Option II Increasing SA curve: 100% Y1-Y5, +10%/yr Y6-Y15, 200% Y16+
const sa = 10000000; // ₹1 Cr
assert.equal(getCoverAtPolicyYear(sa, 'level', 1), 10000000);
assert.equal(getCoverAtPolicyYear(sa, 'level', 25), 10000000);
assert.equal(getCoverAtPolicyYear(sa, 'increasing', 1), 10000000);
assert.equal(getCoverAtPolicyYear(sa, 'increasing', 5), 10000000);
assert.equal(getCoverAtPolicyYear(sa, 'increasing', 6), 11000000);
assert.equal(getCoverAtPolicyYear(sa, 'increasing', 10), 15000000);
assert.equal(getCoverAtPolicyYear(sa, 'increasing', 15), 20000000);
assert.equal(getCoverAtPolicyYear(sa, 'increasing', 30), 20000000);

// 3. Term bounds respect entryAge, min maturity 33, max maturity 75, and PPT 15 min term 20
assert.deepEqual(getAllowedTermBounds(18, 'regular'), { minTerm: 15, maxTerm: 40, valid: true });
assert.deepEqual(getAllowedTermBounds(18, 'limited15'), { minTerm: 20, maxTerm: 40, valid: true });
assert.deepEqual(getAllowedTermBounds(45, 'regular'), { minTerm: 15, maxTerm: 30, valid: true });
assert.deepEqual(getAllowedTermBounds(45, 'limited15'), { minTerm: 20, maxTerm: 30, valid: true });

// 4. SA multiple validation slabs
assert.equal(isValidDigiTermSa(4900000), false);
assert.equal(isValidDigiTermSa(5000000), true);
assert.equal(isValidDigiTermSa(7100000), true);
assert.equal(isValidDigiTermSa(7600000), false);
assert.equal(isValidDigiTermSa(10000000), true);
assert.equal(isValidDigiTermSa(17500000), false);
assert.equal(isValidDigiTermSa(20000000), true);
assert.equal(isValidDigiTermSa(45000000), false);
assert.equal(isValidDigiTermSa(50000000), true);

// 5. Half-yearly modal loading (+2% conversion rate / 2) & 18% GST savings
const hy = calculateDigiTerm({
  option: 'level',
  entryAge: 30,
  pptType: 'regular',
  policyTerm: 20,
  sumAssured: 5000000,
  mode: 'half-yearly',
});
assert.equal(hy.installmentPremium, Math.round((4700 * 1.02) / 2)); // ₹2,397
assert.equal(hy.effectiveAnnualOutlay, 2397 * 2); // ₹4,794
assert.equal(hy.totalPremiumsPaid, 4794 * 20); // ₹95,880
assert.equal(hy.oldGstTotalSavings, Math.round(95880 * 0.18)); // ₹17,258

// 6. Custom licindia.in quote + URPV eligibility + Accident Benefit Rider cap
const custom = calculateDigiTerm({
  option: 'increasing',
  entryAge: 32,
  pptType: 'limited10',
  policyTerm: 30,
  sumAssured: 20000000, // ₹2 Cr
  quotedAnnualPremium: 38000,
});
assert.equal(custom.isUserQuote, true);
assert.equal(custom.isExactBrochureSample, false);
assert.equal(custom.peakDeathBenefit, 40000000); // 2x ₹2 Cr
assert.equal(custom.urpvEligibleFromYear, 3);
assert.equal(custom.accidentRiderMaxSa, 10000000); // capped at ₹1 Cr across LIC
assert.equal(custom.accidentRiderCeaseAge, 62); // maturity 62 < 70

const regularUrpv = calculateDigiTerm({
  option: 'level',
  entryAge: 30,
  pptType: 'regular',
  policyTerm: 30,
  sumAssured: 10000000,
  quotedAnnualPremium: 12000,
});
assert.equal(regularUrpv.urpvEligibleFromYear, null);

const singleUrpv = calculateDigiTerm({
  option: 'level',
  entryAge: 40,
  pptType: 'single',
  policyTerm: 20,
  sumAssured: 5000000,
  mode: 'half-yearly', // must coerce to yearly
});
assert.equal(singleUrpv.mode, 'yearly');
assert.equal(singleUrpv.urpvEligibleFromYear, 1);
assert.equal(singleUrpv.deathMultipleFloor, Math.round(104900 * 1.25));

// 7. Installment minimum threshold gates
const instOk = computeInstallmentPayout(10000000, 10, 'monthly', 0);
assert.equal(instOk.principalOnlyInstallment, 83333);
assert.equal(instOk.eligibleForInstallments, true);

const instFail = computeInstallmentPayout(800000, 15, 'monthly', 0);
assert.equal(instFail.principalOnlyInstallment, 4444);
assert.equal(instFail.eligibleForInstallments, false);

const instWithRate = computeInstallmentPayout(10000000, 10, 'yearly', 6);
assert.ok(instWithRate.estimatedInstallmentWithRate > instWithRate.principalOnlyInstallment);

console.log('PASS: all lic-digi-term.ts unit tests succeeded (24 brochure cells + rules + edge cases)');
