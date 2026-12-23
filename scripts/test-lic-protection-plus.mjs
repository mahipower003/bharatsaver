import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-protection-plus.ts');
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
const { calculateProtectionPlus, getProtectionPlusMinAnnualPremium } = mod.exports;

assert.equal(getProtectionPlusMinAnnualPremium(10), 60000);
assert.equal(getProtectionPlusMinAnnualPremium(15), 36000);

const res = calculateProtectionPlus({
  entryAge: 30,
  policyTerm: 20,
  ppt: 10,
  mode: 'yearly',
  channel: 'online',
  installmentPremium: 100000,
  grossReturnPct: 8,
  saMultiple: 7,
});

assert.equal(res.totalPremiumPaid, 1000000);
assert.equal(res.basicSumAssured, 700000);
assert.equal(res.isTaxFree1010D, false);
assert.ok(res.gstZeroReformBoost > 0);
assert.equal(res.finalMaturityValue, res.fundValueBeforeMortalityRefund + res.mortalityRefundAtMaturity);

console.log('ALL_886_TESTS_PASSED');
console.log('EX_886_20Y_PPT10_1L_8PCT:', JSON.stringify({
  paid: res.totalPremiumPaid,
  pac: res.totalAllocationCharge,
  admin: res.totalAdminCharge,
  fmc: res.totalFmcCharge,
  mortRefund: res.mortalityRefundAtMaturity,
  finalMaturity: res.finalMaturityValue,
  gstBoost: res.gstZeroReformBoost,
  irr: res.netIrrPct,
}));
