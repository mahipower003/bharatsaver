import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-jan-suraksha.ts');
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
const { calculateJanSuraksha } = mod.exports;

const res = calculateJanSuraksha({
  entryAge: 30,
  policyTerm: 15,
  basicSumAssured: 100000,
  annualPremium: 9500,
  mode: 'yearly',
});

assert.equal(res.ppt, 10);
assert.equal(res.totalPremiumPaid, 95000);
assert.equal(res.annualGuaranteedAddition, 380); // 4% of 9500
assert.equal(res.totalGuaranteedAdditions, 5700); // 380 * 15
assert.equal(res.guaranteedMaturityBenefit, 105700);
assert.equal(res.isTaxFree1010D, true);

console.log('ALL_880_TESTS_PASSED');
