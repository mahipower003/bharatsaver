import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const src = fs.readFileSync(path.resolve('src/lib/lic-bima-jyoti.ts'), 'utf8');
const transpiled = ts.transpileModule(src, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
const mod = { exports: {} };
new Function('exports', 'module', transpiled.outputText)(mod.exports, mod);

const {
  calculateBimaJyoti,
  computePlan890GaMultiplier,
  BIMA_JYOTI_VERSIONS,
} = mod.exports;

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
}

check('UINs match 890/760/860 official versions', () => {
  assert.equal(BIMA_JYOTI_VERSIONS['890'].uin, '512N395V01');
  assert.equal(BIMA_JYOTI_VERSIONS['760'].uin, '512N339V03');
  assert.equal(BIMA_JYOTI_VERSIONS['860'].uin, '512N339V02');
});

check('Plan 890 cumulative 6% GA multipliers are exact', () => {
  assert.equal(computePlan890GaMultiplier(15), 6.3);
  assert.equal(computePlan890GaMultiplier(16), 7.26);
  assert.equal(computePlan890GaMultiplier(17), 8.28);
  assert.equal(computePlan890GaMultiplier(18), 9.36);
  assert.equal(computePlan890GaMultiplier(19), 10.5);
  assert.equal(computePlan890GaMultiplier(20), 11.7);
});

check('Plan 890 ₹10L SA, PT 20, PPT 15, ₹83,400 AP matches exact cumulative GA', () => {
  const r = calculateBimaJyoti({
    version: '890',
    entryAge: 30,
    policyTerm: 20,
    sumAssured: 1000000,
    quotedAnnualPremium: 83400,
  });
  assert.equal(r.ppt, 15);
  assert.equal(r.isIllustrativePremium, false);
  assert.equal(r.totalPremiumsPaid, 1251000);
  assert.equal(r.totalGuaranteedAdditions, 975780);
  assert.equal(r.maturityBenefit, 1975780);
  assert.equal(r.guaranteedIrrPct, 3.49);
  assert.equal(r.gstAmount, 0);
  assert.equal(r.passesTenPercentRule, true);
  assert.equal(r.passesFiveLakhCap, true);
  assert.equal(r.likely1010DExempt, true);
  assert.equal(r.sumAssuredOnDeath, 1250000); // 125% SA > 7 * 83,400 (5.838L)
});

check('Legacy Plan 760 & 860 keep exact ₹50/₹1,000 SA/yr GA math', () => {
  const r760 = calculateBimaJyoti({
    version: '760',
    entryAge: 30,
    policyTerm: 20,
    sumAssured: 500000,
  });
  assert.equal(r760.totalGuaranteedAdditions, 500000);
  assert.equal(r760.maturityBenefit, 1000000);
  assert.equal(r760.gaMultiplier890, null);

  const r860 = calculateBimaJyoti({
    version: '860',
    entryAge: 35,
    policyTerm: 15,
    sumAssured: 100000, // min ₹1L on 860
  });
  assert.equal(r860.sumAssured, 100000);
  assert.equal(r860.totalGuaranteedAdditions, 75000);
  assert.equal(r860.maturityBenefit, 175000);
});

check('Dual 10(10D) check catches >10% SA and >₹5L annual cap', () => {
  const highPct = calculateBimaJyoti({
    version: '890',
    entryAge: 40,
    policyTerm: 15,
    sumAssured: 1000000,
    quotedAnnualPremium: 112000,
  });
  assert.equal(highPct.passesTenPercentRule, false);
  assert.equal(highPct.likely1010DExempt, false);
  assert.ok(highPct.estimatedTdsIfTaxable > 0);

  const overCap = calculateBimaJyoti({
    version: '890',
    entryAge: 30,
    policyTerm: 20,
    sumAssured: 8000000,
    quotedAnnualPremium: 550000,
  });
  assert.equal(overCap.passesTenPercentRule, true);
  assert.equal(overCap.passesFiveLakhCap, false);
  assert.equal(overCap.likely1010DExempt, false);
});

check('Maturity age > 75 flagged by eligibility validator', () => {
  const r = calculateBimaJyoti({
    version: '890',
    entryAge: 58,
    policyTerm: 20, // matures at 78 > 75
    sumAssured: 500000,
  });
  assert.equal(r.isEligible, false);
  assert.ok(r.eligibilityIssues.some((m) => m.includes('75')));
});

console.log(`\nALL ${passed} BIMA JYOTI TESTS PASSED.`);
