import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-index-plus.ts');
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
const {
  calculateIndexPlus,
  getIndexPlusAllocationChargeRate,
  getIndexPlusGuaranteedAdditionRate,
} = mod.exports;

assert.equal(getIndexPlusAllocationChargeRate('online', 1), 0.03);
assert.equal(getIndexPlusAllocationChargeRate('online', 3), 0.02);
assert.equal(getIndexPlusAllocationChargeRate('online', 6), 0.015);
assert.equal(getIndexPlusAllocationChargeRate('offline', 1), 0.08);
assert.equal(getIndexPlusAllocationChargeRate('offline', 4), 0.055);
assert.equal(getIndexPlusAllocationChargeRate('offline', 10), 0.04);

assert.equal(getIndexPlusGuaranteedAdditionRate(6, 30000), 0.03);
assert.equal(getIndexPlusGuaranteedAdditionRate(6, 48000), 0.05);
assert.equal(getIndexPlusGuaranteedAdditionRate(15, 48000), 0.2);
assert.equal(getIndexPlusGuaranteedAdditionRate(25, 48000), 0.3);

const online20 = calculateIndexPlus({
  entryAge: 30,
  policyTerm: 20,
  mode: 'yearly',
  channel: 'online',
  installmentPremium: 100000,
  grossReturnPct: 8,
});
const offline20 = calculateIndexPlus({
  entryAge: 30,
  policyTerm: 20,
  mode: 'yearly',
  channel: 'offline',
  installmentPremium: 100000,
  grossReturnPct: 8,
});

assert.equal(online20.basicSumAssured, 1000000);
assert.equal(online20.totalGuaranteedAdditions, 60000); // 5%+10%+20%+25% = 60% of 1L
assert.equal(online20.isTaxFree1010D, true);
assert.ok(online20.finalMaturityValue > offline20.finalMaturityValue);
assert.ok(online20.gstZeroReformBoost > 0);

console.log('ALL_873_TESTS_PASSED');
console.log('EX_873_20Y_1L_ONLINE_8PCT:', JSON.stringify({
  paid: online20.totalPremiumPaid,
  ga: online20.totalGuaranteedAdditions,
  pac: online20.totalAllocationCharge,
  fmc: online20.totalFmcCharge,
  mortRefund: online20.mortalityRefundAtMaturity,
  finalMaturity: online20.finalMaturityValue,
  gstBoost: online20.gstZeroReformBoost,
  irr: online20.netIrrPct,
}));
console.log('EX_873_20Y_1L_OFFLINE_8PCT:', JSON.stringify({
  pac: offline20.totalAllocationCharge,
  finalMaturity: offline20.finalMaturityValue,
  irr: offline20.netIrrPct,
}));
