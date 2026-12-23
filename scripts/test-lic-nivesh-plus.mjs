import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-nivesh-plus.ts');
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
  calculateNiveshPlus,
  getAllocationChargeRate749,
  getGuaranteedAdditionRate749,
  getPartialWithdrawalCapPct749,
} = mod.exports;

// 1. Official Allocation Charge & Guaranteed Additions
assert.equal(getAllocationChargeRate749('online'), 0.015);
assert.equal(getAllocationChargeRate749('offline'), 0.033);
assert.equal(getGuaranteedAdditionRate749(5), 0);
assert.equal(getGuaranteedAdditionRate749(6), 0.03);
assert.equal(getGuaranteedAdditionRate749(10), 0.04);
assert.equal(getGuaranteedAdditionRate749(15), 0.05);
assert.equal(getGuaranteedAdditionRate749(20), 0.06);
assert.equal(getGuaranteedAdditionRate749(25), 0.07);

// 2. Partial Withdrawal caps
assert.equal(getPartialWithdrawalCapPct749(5), 0);
assert.equal(getPartialWithdrawalCapPct749(6), 15);
assert.equal(getPartialWithdrawalCapPct749(11), 20);
assert.equal(getPartialWithdrawalCapPct749(16), 25);
assert.equal(getPartialWithdrawalCapPct749(21), 30);

// 3. Option 1 (1.25x) vs Option 2 (10x) & Section 10(10D)
const opt1Online = calculateNiveshPlus({
  entryAge: 35,
  policyTerm: 15,
  option: '1',
  channel: 'online',
  singlePremium: 500000,
  grossReturnPct: 8,
});
assert.equal(opt1Online.basicSumAssured, 625000);
assert.equal(opt1Online.allocationCharge, 7500);
assert.equal(opt1Online.totalGuaranteedAdditions, 60000); // 3% + 4% + 5% = 12% of 5L
assert.equal(opt1Online.isTaxFree1010D, false);
assert.ok(opt1Online.gstZeroReformBoost > 0);

const opt2TaxFree = calculateNiveshPlus({
  entryAge: 30,
  policyTerm: 15,
  option: '2',
  channel: 'online',
  singlePremium: 200000,
  grossReturnPct: 8,
});
assert.equal(opt2TaxFree.basicSumAssured, 2000000);
assert.equal(opt2TaxFree.isTaxFree1010D, true);

const opt2Taxable = calculateNiveshPlus({
  entryAge: 30,
  policyTerm: 15,
  option: '2',
  channel: 'online',
  singlePremium: 300000,
  grossReturnPct: 8,
});
assert.equal(opt2Taxable.isTaxFree1010D, false);

console.log('ALL_749_TESTS_PASSED');
console.log('EX1_OPT1_5L_15Y_8PCT:', JSON.stringify({
  fv: opt1Online.finalFundValue,
  ga: opt1Online.totalGuaranteedAdditions,
  pac: opt1Online.allocationCharge,
  fmc: opt1Online.totalFmcCharge,
  mort: opt1Online.totalMortalityCharge,
  gstBoost: opt1Online.gstZeroReformBoost,
  cagr: opt1Online.netCagrPct,
}));
console.log('EX2_OPT2_2L_15Y_8PCT:', JSON.stringify({
  fv: opt2TaxFree.finalFundValue,
  ga: opt2TaxFree.totalGuaranteedAdditions,
  pac: opt2TaxFree.allocationCharge,
  fmc: opt2TaxFree.totalFmcCharge,
  mort: opt2TaxFree.totalMortalityCharge,
  gstBoost: opt2TaxFree.gstZeroReformBoost,
  cagr: opt2TaxFree.netCagrPct,
}));
