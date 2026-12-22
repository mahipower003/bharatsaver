import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

// Compile src/lib/lic-new-jeevan-sathi.ts to in-memory JS via TypeScript API
const srcPath = path.resolve('src/lib/lic-new-jeevan-sathi.ts');
const source = fs.readFileSync(srcPath, 'utf8');
const transpiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
const mod = { exports: {} };
const fn = new Function('exports', 'module', transpiled.outputText);
fn(mod.exports, mod);

const {
  calculateNewJeevanSathi,
  getAllowedTermsForOption,
  JEEVAN_SATHI_UIN,
} = mod.exports;

let passed = 0;
function check(name, fnCheck) {
  fnCheck();
  passed++;
  console.log(`PASS: ${name}`);
}

check('UIN and Option term lists match Plan 888 rules', () => {
  assert.equal(JEEVAN_SATHI_UIN, '512N393V01');
  assert.deepEqual(getAllowedTermsForOption('I'), [10, 15, 20, 25]);
  assert.deepEqual(getAllowedTermsForOption('II'), [10, 15]);
});

check('Exact Guaranteed Additions ₹3L SA × 10Y = ₹2.1L GA / ₹5.1L Maturity', () => {
  const res = calculateNewJeevanSathi({
    option: 'I',
    primaryAge: 32,
    spouseAge: 29,
    policyTerm: 10,
    sumAssured: 300000,
    quotedSinglePremium: 300000,
  });
  assert.equal(res.isEligible, true);
  assert.equal(res.gaPerYear, 21000);
  assert.equal(res.totalGuaranteedAdditions, 210000);
  assert.equal(res.maturityBenefit, 510000);
  assert.equal(res.gstAmount, 0);
  assert.equal(res.isIllustrativePremium, false);
});

check('Exact Guaranteed Additions ₹10L SA × 20Y = ₹14L GA / ₹24L Maturity', () => {
  const res = calculateNewJeevanSathi({
    option: 'I',
    primaryAge: 35,
    spouseAge: 33,
    policyTerm: 20,
    sumAssured: 1000000,
  });
  assert.equal(res.isIllustrativePremium, true);
  assert.equal(res.gaPerYear, 70000);
  assert.equal(res.totalGuaranteedAdditions, 1400000);
  assert.equal(res.maturityBenefit, 2400000);
  assert.equal(res.guaranteedIrrPct, 4.47);
});

check('Option I Death Benefit = higher of 1.25× Single Premium or Basic SA & fails 10(10D)', () => {
  const resA = calculateNewJeevanSathi({
    option: 'I',
    primaryAge: 45,
    spouseAge: 42,
    policyTerm: 15,
    sumAssured: 1000000,
    quotedSinglePremium: 900000,
  });
  assert.equal(resA.deathSumAssured, 1125000); // 1.25 * 9L > 10L
  assert.equal(resA.passesTenTimesCoverRule, false);
  assert.equal(resA.likely1010DExempt, false);
  assert.equal(resA.estimatedTdsIfTaxable, Math.round((2050000 - 900000) * 0.02));

  const resB = calculateNewJeevanSathi({
    option: 'I',
    primaryAge: 45,
    spouseAge: 42,
    policyTerm: 25,
    sumAssured: 1000000,
    quotedSinglePremium: 700000,
  });
  assert.equal(resB.deathSumAssured, 1000000); // Basic SA > 1.25 * 7L (8.75L)
  assert.equal(resB.passesTenTimesCoverRule, false);
});

check('Option II Death Benefit = 10× Single Premium, dual 10(10D) check with ₹5L cap', () => {
  const exemptCase = calculateNewJeevanSathi({
    option: 'II',
    primaryAge: 30,
    spouseAge: 28,
    policyTerm: 15,
    sumAssured: 500000,
    quotedSinglePremium: 450000,
  });
  assert.equal(exemptCase.isEligible, true);
  assert.equal(exemptCase.deathSumAssured, 4500000);
  assert.equal(exemptCase.passesTenTimesCoverRule, true);
  assert.equal(exemptCase.passesFiveLakhCap, true);
  assert.equal(exemptCase.likely1010DExempt, true);
  assert.equal(exemptCase.estimatedTdsIfTaxable, 0);

  const overCapCase = calculateNewJeevanSathi({
    option: 'II',
    primaryAge: 30,
    spouseAge: 28,
    policyTerm: 10,
    sumAssured: 1000000,
    quotedSinglePremium: 800000,
  });
  assert.equal(overCapCase.deathSumAssured, 8000000);
  assert.equal(overCapCase.passesTenTimesCoverRule, true);
  assert.equal(overCapCase.passesFiveLakhCap, false);
  assert.equal(overCapCase.likely1010DExempt, false);
});

check('Joint-life First, Second, and Simultaneous Death payouts + GSV floors', () => {
  const res = calculateNewJeevanSathi({
    option: 'II',
    primaryAge: 28,
    spouseAge: 27,
    policyTerm: 10,
    sumAssured: 600000,
    quotedSinglePremium: 500000,
  });
  assert.equal(res.gsvYears1to3Floor, 375000); // 75%
  assert.equal(res.gsvYear4PlusFloor, 450000); // 90%
  assert.equal(res.yearlySchedule[2].gsvBasePct, 75);
  assert.equal(res.yearlySchedule[3].gsvBasePct, 90);
  const yr5 = res.yearlySchedule[4];
  assert.equal(yr5.accruedGa, 210000); // 42,000 * 5
  assert.equal(yr5.firstDeathPayout, 5000000);
  assert.equal(yr5.secondDeathTotal, 5210000);
  assert.equal(yr5.simultaneousDeathTotal, 10210000);
});

check('Eligibility validation catches older spouse exceeding max maturity/entry age', () => {
  const tooOldOptI = calculateNewJeevanSathi({
    option: 'I',
    primaryAge: 50,
    spouseAge: 58,
    policyTerm: 20, // spouse matures at 78 > 75
    sumAssured: 500000,
  });
  assert.equal(tooOldOptI.isEligible, false);
  assert.ok(tooOldOptI.eligibilityIssues.some((m) => m.includes('75')));

  const tooOldOptII = calculateNewJeevanSathi({
    option: 'II',
    primaryAge: 32,
    spouseAge: 37, // > 35 entry cap
    policyTerm: 15,
    sumAssured: 500000,
  });
  assert.equal(tooOldOptII.isEligible, false);
  assert.ok(tooOldOptII.eligibilityIssues.some((m) => m.includes('35')));

  const badTermOptII = calculateNewJeevanSathi({
    option: 'II',
    primaryAge: 28,
    spouseAge: 26,
    policyTerm: 20, // invalid under Option II
    sumAssured: 500000,
  });
  assert.equal(badTermOptII.isEligible, false);
  assert.equal(badTermOptII.policyTerm, 10); // falls back cleanly
});

check('Historical Rule 32(4)(c) 4.5% GST reference & minimum SA rounding', () => {
  const res = calculateNewJeevanSathi({
    option: 'I',
    primaryAge: 30,
    spouseAge: 28,
    policyTerm: 15,
    sumAssured: 150000, // below ₹3L min
    quotedSinglePremium: 400000,
  });
  assert.equal(res.sumAssured, 300000);
  assert.equal(res.historicalRule324cGstSavings, 18000); // 4.5% of ₹4L
});

console.log(`\nALL ${passed} UNIT TESTS PASSED.`);
