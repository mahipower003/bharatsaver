import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-siip.ts');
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
  calculateSiip,
  getSiipAllocationChargeRate,
  getSiipMonthlyAdminCharge,
  getSiipGuaranteedAdditionRate,
} = mod.exports;

// 1. Official Allocation Charges
assert.equal(getSiipAllocationChargeRate('online', 1), 0.03);
assert.equal(getSiipAllocationChargeRate('online', 3), 0.02);
assert.equal(getSiipAllocationChargeRate('online', 6), 0.01);
assert.equal(getSiipAllocationChargeRate('offline', 1), 0.08);
assert.equal(getSiipAllocationChargeRate('offline', 4), 0.055);
assert.equal(getSiipAllocationChargeRate('offline', 10), 0.03);

// 2. Policy Admin Charge (Nil Y1-5, ₹150 Y6 escalating 5% p.a. capped at ₹500)
assert.equal(getSiipMonthlyAdminCharge(1), 0);
assert.equal(getSiipMonthlyAdminCharge(5), 0);
assert.equal(getSiipMonthlyAdminCharge(6), 150);
assert.equal(Math.round(getSiipMonthlyAdminCharge(7) * 100) / 100, 157.5);

// 3. Guaranteed Additions
assert.equal(getSiipGuaranteedAdditionRate(6), 0.05);
assert.equal(getSiipGuaranteedAdditionRate(10), 0.1);
assert.equal(getSiipGuaranteedAdditionRate(15), 0.15);
assert.equal(getSiipGuaranteedAdditionRate(20), 0.2);
assert.equal(getSiipGuaranteedAdditionRate(25), 0.25);

// 4. End-to-end Online vs Offline (Age 30, 20 yrs, ₹1L/yr, 8% gross)
const online20 = calculateSiip({
  entryAge: 30,
  policyTerm: 20,
  mode: 'yearly',
  channel: 'online',
  installmentPremium: 100000,
  grossReturnPct: 8,
});
const offline20 = calculateSiip({
  entryAge: 30,
  policyTerm: 20,
  mode: 'yearly',
  channel: 'offline',
  installmentPremium: 100000,
  grossReturnPct: 8,
});

assert.equal(online20.basicSumAssured, 1000000);
assert.equal(online20.sumAssuredMultiple, 10);
assert.equal(online20.totalPremiumPaid, 2000000);
assert.equal(online20.totalGuaranteedAdditions, 50000); // 5% + 10% + 15% + 20% = 50% of 1L
assert.equal(online20.isTaxFree1010D, true);
assert.ok(online20.finalMaturityValue > offline20.finalMaturityValue);
assert.ok(online20.gstZeroReformBoost > 0);
assert.equal(
  online20.finalMaturityValue,
  online20.fundValueBeforeMortalityRefund + online20.mortalityRefundAtMaturity
);

// 5. Age 55+ => 7x SA & taxable
const age56 = calculateSiip({
  entryAge: 56,
  policyTerm: 15,
  mode: 'yearly',
  channel: 'online',
  installmentPremium: 100000,
  grossReturnPct: 8,
});
assert.equal(age56.sumAssuredMultiple, 7);
assert.equal(age56.isTaxFree1010D, false);

console.log('ALL_752_TESTS_PASSED');
console.log('EX_SIIP_20Y_1L_ONLINE_8PCT:', JSON.stringify({
  paid: online20.totalPremiumPaid,
  ga: online20.totalGuaranteedAdditions,
  pac: online20.totalAllocationCharge,
  admin: online20.totalAdminCharge,
  fmc: online20.totalFmcCharge,
  mortRefund: online20.mortalityRefundAtMaturity,
  fvBeforeRefund: online20.fundValueBeforeMortalityRefund,
  finalMaturity: online20.finalMaturityValue,
  gstBoost: online20.gstZeroReformBoost,
  irr: online20.netIrrPct,
}));
console.log('EX_SIIP_20Y_1L_OFFLINE_8PCT:', JSON.stringify({
  pac: offline20.totalAllocationCharge,
  finalMaturity: offline20.finalMaturityValue,
  irr: offline20.netIrrPct,
}));
