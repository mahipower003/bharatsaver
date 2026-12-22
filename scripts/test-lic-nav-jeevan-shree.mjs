import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const src = fs.readFileSync(path.resolve('src/lib/lic-nav-jeevan-shree.ts'), 'utf8');
const transpiled = ts.transpileModule(src, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
const mod = { exports: {} };
new Function('exports', 'module', transpiled.outputText)(mod.exports, mod);

const {
  calculateNavJeevanShree,
  getBaseGaRatePct,
  computePlan912GaMultiplier,
  PLAN_912_UIN,
} = mod.exports;

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
}

check('UIN and tiered GA rate bands match official Plan 912 rules', () => {
  assert.equal(PLAN_912_UIN, '512N387V02');
  assert.equal(getBaseGaRatePct(10), 8.5);
  assert.equal(getBaseGaRatePct(13), 8.5);
  assert.equal(getBaseGaRatePct(14), 9.0);
  assert.equal(getBaseGaRatePct(17), 9.0);
  assert.equal(getBaseGaRatePct(18), 9.5);
  assert.equal(getBaseGaRatePct(20), 9.5);
});

check('Cumulative GA multipliers match exact triangular series', () => {
  // PPT 6, PT 10 @ 8.5%: (21 + 24) * 0.085 = 45 * 0.085 = 3.825
  assert.equal(computePlan912GaMultiplier(6, 10, 8.5), 3.825);
  // PPT 10, PT 16 @ 9.0%: (55 + 60) * 0.09 = 115 * 0.09 = 10.35
  assert.equal(computePlan912GaMultiplier(10, 16, 9.0), 10.35);
  // PPT 12, PT 20 @ 9.5%: (78 + 96) * 0.095 = 174 * 0.095 = 16.53
  assert.equal(computePlan912GaMultiplier(12, 20, 9.5), 16.53);
  // PPT 15, PT 20 @ 9.5%: (120 + 75) * 0.095 = 195 * 0.095 = 18.525
  assert.equal(computePlan912GaMultiplier(15, 20, 9.5), 18.525);
});

check('Option I (7×) vs Option II (10×) death benefit & yearly schedule', () => {
  const rI = calculateNavJeevanShree({
    option: 'I',
    entryAge: 30,
    ppt: 10,
    policyTerm: 16,
    sumAssured: 1000000,
    quotedAnnualPremium: 120000,
    mode: 'yearly',
  });
  assert.equal(rI.deathMultiple, 7);
  assert.equal(rI.passesTenPercentRule, false); // 12% > 10%
  assert.equal(rI.yearlySchedule[0].gaAddedThisYear, 10800); // 9% of 1.2L
  assert.equal(rI.yearlySchedule[1].gaAddedThisYear, 21600); // 9% of 2.4L
  assert.equal(rI.totalGuaranteedAdditions, Math.round(120000 * 10.35));
  assert.equal(rI.gstAmount, 0);

  const rII = calculateNavJeevanShree({
    option: 'II',
    entryAge: 30,
    ppt: 12,
    policyTerm: 20,
    sumAssured: 1000000,
    quotedAnnualPremium: 95000,
    mode: 'yearly',
  });
  assert.equal(rII.deathMultiple, 10);
  assert.equal(rII.passesTenPercentRule, true);
  assert.equal(rII.passesFiveLakhCap, true);
  assert.equal(rII.likely1010DExempt, true);
  assert.equal(rII.estimatedTdsIfTaxable, 0);
});

check('Eligibility validation catches PPT 12 age > 59, maturity > 75, and invalid PT', () => {
  const badAge = calculateNavJeevanShree({
    option: 'I',
    entryAge: 60,
    ppt: 12,
    policyTerm: 16, // matures 76 > 75 AND entry > 59
    sumAssured: 500000,
  });
  assert.equal(badAge.isEligible, false);
  assert.ok(badAge.eligibilityIssues.length >= 2);

  const badTerm = calculateNavJeevanShree({
    option: 'II',
    entryAge: 30,
    ppt: 15,
    policyTerm: 12, // below min 18 for PPT 15
    sumAssured: 500000,
  });
  assert.equal(badTerm.isEligible, false);
  assert.equal(badTerm.policyTerm, 18);
});

check('Minimum Basic SA ₹5,00,000 enforcement & extra GA boost', () => {
  const r = calculateNavJeevanShree({
    option: 'II',
    entryAge: 28,
    ppt: 6,
    policyTerm: 12,
    sumAssured: 250000, // below ₹5L min
    quotedAnnualPremium: 100000,
    extraGaBoostPct: 0.5,
  });
  assert.equal(r.sumAssured, 500000);
  assert.equal(r.baseGaRatePct, 8.5);
  assert.equal(r.effectiveGaRatePct, 9.0);
});

console.log(`\nALL ${passed} PLAN 912 TESTS PASSED.`);
