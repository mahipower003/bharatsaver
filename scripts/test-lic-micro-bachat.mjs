import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-micro-bachat.ts');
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
const { calculateMicroBachat } = mod.exports;

const sample = calculateMicroBachat({
  entryAge: 30,
  policyTerm: 15,
  basicSumAssured: 100000,
  mode: 'yearly',
  illustrativeLoyaltyPer1000: 150,
});

assert.equal(sample.isOfficialSample, true);
assert.equal(sample.annualPremium, 5385);
assert.equal(sample.totalPremiumPaid, 80775);
assert.equal(sample.guaranteedMaturityBenefit, 100000);
assert.equal(sample.illustrativeLoyaltyAddition, 15000);
assert.equal(sample.totalIllustrativeMaturity, 115000);
assert.equal(sample.isTaxFree1010D, true);
assert.ok(sample.oldGstSavedTotal > 0);

console.log('ALL_751_TESTS_PASSED');
console.log('EX_751_SAMPLE:', JSON.stringify({
  annualPremium: sample.annualPremium,
  totalPaid: sample.totalPremiumPaid,
  oldGstSaved: sample.oldGstSavedTotal,
  guaranteedMaturity: sample.guaranteedMaturityBenefit,
  guaranteedIrr: sample.guaranteedIrrPct,
}));
