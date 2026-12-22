import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-new-jeevan-sathi-limited.ts');
const source = fs.readFileSync(srcPath, 'utf8');
const transpiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
const mod = { exports: {} };
const fn = new Function('exports', 'module', transpiled.outputText);
fn(mod.exports, mod);

const {
  calculateNewJeevanSathiLimited,
  computeGaMultiplier,
  PLAN_889_UIN,
} = mod.exports;

let passed = 0;
function check(name, fnCheck) {
  fnCheck();
  passed++;
  console.log(`PASS: ${name}`);
}

check('UIN and cumulative GA multiplier match exact triangular series', () => {
  assert.equal(PLAN_889_UIN, '512N394V01');
  // PPT=15, PT=25 -> (15*16/2 + 10*15) * 0.07 = 270 * 0.07 = 18.9
  assert.equal(computeGaMultiplier(15, 25), 18.9);
  // PPT=10, PT=20 -> (55 + 100) * 0.07 = 155 * 0.07 = 10.85
  assert.equal(computeGaMultiplier(10, 20), 10.85);
  // PPT=5, PT=15 -> (15 + 50) * 0.07 = 65 * 0.07 = 4.55
  assert.equal(computeGaMultiplier(5, 15), 4.55);
});

check('Cumulative 7% GA schedule matches ₹1L Tabular AP (Yr1 ₹7k, Yr2 ₹14k, Yr3 ₹21k)', () => {
  const res = calculateNewJeevanSathiLimited({
    option: 'II',
    primaryAge: 32,
    spouseAge: 30,
    ppt: 15,
    policyTerm: 25,
    sumAssured: 1000000,
    mode: 'yearly',
    quotedAnnualPremium: 100000,
  });
  assert.equal(res.isEligible, true);
  assert.equal(res.isIllustrativePremium, false);
  assert.equal(res.yearlySchedule[0].gaAddedThisYear, 7000);
  assert.equal(res.yearlySchedule[1].gaAddedThisYear, 14000);
  assert.equal(res.yearlySchedule[1].accruedGa, 21000);
  assert.equal(res.yearlySchedule[2].gaAddedThisYear, 21000);
  assert.equal(res.yearlySchedule[2].accruedGa, 42000);
  assert.equal(res.totalGuaranteedAdditions, 1890000);
  assert.equal(res.maturityBenefit, 2890000);
  assert.equal(res.gstAmount, 0);
});

check('Option I (7×) vs Option II (10.5×) Death Benefits and First-Death Waiver', () => {
  const optI = calculateNewJeevanSathiLimited({
    option: 'I',
    primaryAge: 40,
    spouseAge: 38,
    ppt: 15,
    policyTerm: 20,
    sumAssured: 1000000,
    mode: 'yearly',
    quotedAnnualPremium: 80000,
  });
  assert.equal(optI.firstDeathPayout, 1000000); // SA ₹10L > 7 × ₹80k (₹5.6L)
  // Effective annual outlay with 2% yearly rebate = ₹78,400; 14 future years waived in Yr 1
  assert.equal(optI.effectiveAnnualOutlay, 78400);
  assert.equal(optI.waiverMaxSavingsYear1, 14 * 78400);

  const optII = calculateNewJeevanSathiLimited({
    option: 'II',
    primaryAge: 30,
    spouseAge: 28,
    ppt: 10,
    policyTerm: 20,
    sumAssured: 1000000,
    mode: 'quarterly',
    quotedAnnualPremium: 120000,
  });
  assert.equal(optII.modeRebatePct, 0);
  assert.equal(optII.installmentPremium, 30000);
  assert.equal(optII.firstDeathPayout, 1260000); // 10.5 × ₹1,20,000 > ₹10L
});

check('Dual Section 10(10D) check flags >10% SA and >₹5L annual cap', () => {
  const exempt = calculateNewJeevanSathiLimited({
    option: 'II',
    primaryAge: 30,
    spouseAge: 29,
    ppt: 15,
    policyTerm: 25,
    sumAssured: 1000000,
    quotedAnnualPremium: 75000,
  });
  assert.equal(exempt.passesTenPercentRule, true);
  assert.equal(exempt.passesFiveLakhCap, true);
  assert.equal(exempt.likely1010DExempt, true);
  assert.equal(exempt.estimatedTdsIfTaxable, 0);

  const overTenPct = calculateNewJeevanSathiLimited({
    option: 'I',
    primaryAge: 32,
    spouseAge: 30,
    ppt: 10,
    policyTerm: 15,
    sumAssured: 1000000,
    quotedAnnualPremium: 115000,
  });
  assert.equal(overTenPct.passesTenPercentRule, false);
  assert.equal(overTenPct.likely1010DExempt, false);
  assert.ok(overTenPct.estimatedTdsIfTaxable > 0);

  const overFiveLakh = calculateNewJeevanSathiLimited({
    option: 'II',
    primaryAge: 30,
    spouseAge: 28,
    ppt: 15,
    policyTerm: 20,
    sumAssured: 8000000,
    quotedAnnualPremium: 550000,
  });
  assert.equal(overFiveLakh.passesTenPercentRule, true);
  assert.equal(overFiveLakh.passesFiveLakhCap, false);
  assert.equal(overFiveLakh.likely1010DExempt, false);
});

check('Joint-life First, Second & Simultaneous Death math checks out', () => {
  const res = calculateNewJeevanSathiLimited({
    option: 'II',
    primaryAge: 30,
    spouseAge: 28,
    ppt: 10,
    policyTerm: 15,
    sumAssured: 1000000,
    mode: 'yearly',
    quotedAnnualPremium: 100000,
  });
  const yr5 = res.yearlySchedule[4];
  assert.equal(yr5.accruedGa, 105000); // (1+2+3+4+5) * 7,000 = 15 * 7,000 = 1,05,000
  assert.equal(yr5.firstDeathPayout, 1050000); // 10.5 * 1L
  assert.equal(yr5.secondDeathTotal, 1155000);
  assert.equal(yr5.simultaneousDeathTotal, 2205000);
  assert.equal(yr5.waiverSavingsIfFirstDeathHere, 5 * 98000);
});

check('Eligibility validator catches older spouse exceeding Option II (60) / Option I (75) and PT < PPT', () => {
  const badOptII = calculateNewJeevanSathiLimited({
    option: 'II',
    primaryAge: 35,
    spouseAge: 42,
    ppt: 15,
    policyTerm: 20, // spouse matures at 62 > 60
    sumAssured: 500000,
  });
  assert.equal(badOptII.isEligible, false);
  assert.ok(badOptII.eligibilityIssues.some((m) => m.includes('60')));

  const badTerm = calculateNewJeevanSathiLimited({
    option: 'I',
    primaryAge: 30,
    spouseAge: 28,
    ppt: 15,
    policyTerm: 10, // PT < PPT
    sumAssured: 500000,
  });
  assert.equal(badTerm.isEligible, false);
  assert.equal(badTerm.policyTerm, 15);
});

check('Old GST savings & SA rounding (step ₹10,000, min ₹3L)', () => {
  const res = calculateNewJeevanSathiLimited({
    option: 'I',
    primaryAge: 30,
    spouseAge: 28,
    ppt: 10,
    policyTerm: 15,
    sumAssured: 200000,
    mode: 'yearly',
    quotedAnnualPremium: 100000,
  });
  assert.equal(res.sumAssured, 300000);
  assert.equal(res.oldGstFirstYearSavings, Math.round(98000 * 0.045));
  assert.equal(res.oldGstRenewalSavingsTotal, Math.round(98000 * 0.0225 * 9));
});

console.log(`\nALL ${passed} UNIT TESTS PASSED.`);
