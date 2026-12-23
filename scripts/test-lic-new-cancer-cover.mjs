import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-new-cancer-cover.ts');
const source = fs.readFileSync(srcPath, 'utf8');
const transpiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
    esModuleInterop: true,
  },
}).outputText;

const mod = { exports: {} };
new Function('exports', 'module', 'require', transpiled)(mod.exports, mod, () => ({}));
const { calculateNewCancerCover, getApplicableSumInsured } = mod.exports;

assert.equal(getApplicableSumInsured('I', 2000000, 6), 2000000);
assert.equal(getApplicableSumInsured('II', 2000000, 1), 2000000);
assert.equal(getApplicableSumInsured('II', 2000000, 6), 3000000); // 150%

const res = calculateNewCancerCover({
  option: 'II',
  entryAge: 35,
  policyTerm: 15,
  basicSumInsured: 2000000,
  diagnosisYear: 6,
  quotedAnnualPremium: 10000,
});

assert.equal(res.applicableSumInsuredAtDiagnosis, 3000000);
assert.equal(res.earlyStageLumpSum, 750000); // 25% of 30L
assert.equal(res.majorStageLumpSumDirect, 3000000);
assert.equal(res.majorStageLumpSumAfterEarly, 2250000);
assert.equal(res.majorStageMonthlyIncome, 30000); // 1% of 30L
assert.equal(res.majorStageTotal10YrIncome, 3600000); // 30k * 120
assert.equal(res.totalCombinedMaxBenefit, 6600000); // 30L + 36L
assert.equal(res.old18GstAnnualSaved, 1800);

console.log('ALL_908_TESTS_PASSED');
