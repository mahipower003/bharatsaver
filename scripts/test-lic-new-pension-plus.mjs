import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-new-pension-plus.ts');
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
  calculateNewPensionPlus,
  getAllocationChargeRate,
  getMonthlyPolicyAdminCharge,
  getGuaranteedAdditionRate,
  getDiscontinuanceCharge,
  getPartialWithdrawalCapPct,
} = mod.exports;

// 1. Official Premium Allocation Charge table checks
assert.equal(getAllocationChargeRate('regular', 'offline', 1, 30000), 0.07);
assert.equal(getAllocationChargeRate('regular', 'offline', 2, 30000), 0.045);
assert.equal(getAllocationChargeRate('regular', 'offline', 5, 30000), 0.045);
assert.equal(getAllocationChargeRate('regular', 'offline', 6, 30000), 0.035);
assert.equal(getAllocationChargeRate('regular', 'offline', 1, 100000), 0.07);
assert.equal(getAllocationChargeRate('regular', 'offline', 3, 100000), 0.04);
assert.equal(getAllocationChargeRate('regular', 'offline', 8, 100000), 0.03);
assert.equal(getAllocationChargeRate('regular', 'online', 1, 30000), 0.025);
assert.equal(getAllocationChargeRate('regular', 'online', 4, 100000), 0.015);
assert.equal(getAllocationChargeRate('regular', 'online', 10, 100000), 0.01);
assert.equal(getAllocationChargeRate('single', 'offline', 1, 200000), 0.033);
assert.equal(getAllocationChargeRate('single', 'online', 1, 200000), 0.015);
assert.equal(getAllocationChargeRate('single', 'offline', 2, 200000), 0);

// 2. Official Policy Admin Charge table checks
assert.equal(getMonthlyPolicyAdminCharge('regular', 1, 30000, 'yearly'), 57); // min(0.0019 * 30000 * 1, 57) = 57
assert.equal(getMonthlyPolicyAdminCharge('regular', 2, 30000, 'yearly'), 55);
assert.equal(getMonthlyPolicyAdminCharge('regular', 3, 30000, 'yearly'), 53);
assert.equal(getMonthlyPolicyAdminCharge('regular', 4, 30000, 'yearly'), 51);
assert.equal(getMonthlyPolicyAdminCharge('regular', 5, 30000, 'yearly'), 49);
assert.equal(getMonthlyPolicyAdminCharge('regular', 6, 30000, 'yearly'), 0);
assert.equal(getMonthlyPolicyAdminCharge('regular', 1, 3000, 'monthly'), Math.min(0.0019 * 3000 * 5.95, 57));
assert.equal(getMonthlyPolicyAdminCharge('single', 1, 100000, 'yearly'), 80);
assert.equal(getMonthlyPolicyAdminCharge('single', 2, 100000, 'yearly'), 76);
assert.equal(getMonthlyPolicyAdminCharge('single', 3, 100000, 'yearly'), 73);
assert.equal(getMonthlyPolicyAdminCharge('single', 4, 100000, 'yearly'), 70);
assert.equal(getMonthlyPolicyAdminCharge('single', 5, 100000, 'yearly'), 67);
assert.equal(getMonthlyPolicyAdminCharge('single', 6, 100000, 'yearly'), 0);

// 3. Official Guaranteed Additions schedule checks (Regular & Single)
assert.equal(getGuaranteedAdditionRate('regular', 5), 0);
assert.equal(getGuaranteedAdditionRate('regular', 6), 0.05);
assert.equal(getGuaranteedAdditionRate('regular', 9), 0);
assert.equal(getGuaranteedAdditionRate('regular', 10), 0.1);
assert.equal(getGuaranteedAdditionRate('regular', 11), 0.04);
assert.equal(getGuaranteedAdditionRate('regular', 15), 0.04);
assert.equal(getGuaranteedAdditionRate('regular', 16), 0.055);
assert.equal(getGuaranteedAdditionRate('regular', 21), 0.07);
assert.equal(getGuaranteedAdditionRate('regular', 26), 0.0875);
assert.equal(getGuaranteedAdditionRate('regular', 31), 0.1075);
assert.equal(getGuaranteedAdditionRate('regular', 36), 0.13);
assert.equal(getGuaranteedAdditionRate('regular', 41), 0.155);
assert.equal(getGuaranteedAdditionRate('regular', 42), 0.155);
assert.equal(getGuaranteedAdditionRate('single', 6), 0.04);
assert.equal(getGuaranteedAdditionRate('single', 10), 0.05);
assert.equal(getGuaranteedAdditionRate('single', 12), 0.0125);
assert.equal(getGuaranteedAdditionRate('single', 18), 0.015);
assert.equal(getGuaranteedAdditionRate('single', 23), 0.02);
assert.equal(getGuaranteedAdditionRate('single', 28), 0.025);
assert.equal(getGuaranteedAdditionRate('single', 33), 0.03);
assert.equal(getGuaranteedAdditionRate('single', 38), 0.0375);
assert.equal(getGuaranteedAdditionRate('single', 42), 0.045);

// 4. Discontinuance Charge & Partial Withdrawal caps
assert.equal(getDiscontinuanceCharge(1, 30000, 40000), 3000);
assert.equal(getDiscontinuanceCharge(4, 100000, 100000), 2000);
assert.equal(getDiscontinuanceCharge(5, 100000, 100000), 0);
assert.equal(getPartialWithdrawalCapPct('regular', 30000), 10);
assert.equal(getPartialWithdrawalCapPct('regular', 60000), 15);
assert.equal(getPartialWithdrawalCapPct('regular', 100000), 25);
assert.equal(getPartialWithdrawalCapPct('single', 150000), 10);
assert.equal(getPartialWithdrawalCapPct('single', 200000), 15);
assert.equal(getPartialWithdrawalCapPct('single', 500000), 25);

// 5. End-to-end Online vs Offline Regular Premium (Age 30, 30 yrs, ₹1L/yr, 8% gross)
const onlineRes = calculateNewPensionPlus({
  entryAge: 30,
  policyTerm: 30,
  premiumType: 'regular',
  mode: 'yearly',
  channel: 'online',
  installmentPremium: 100000,
  grossReturnPct: 8,
  fundId: 'balanced',
  commutationPct: 60,
});
const offlineRes = calculateNewPensionPlus({
  entryAge: 30,
  policyTerm: 30,
  premiumType: 'regular',
  mode: 'yearly',
  channel: 'offline',
  installmentPremium: 100000,
  grossReturnPct: 8,
  fundId: 'balanced',
  commutationPct: 60,
});

assert.equal(onlineRes.vestingAge, 60);
assert.equal(onlineRes.totalPremiumPaid, 3000000);
assert.equal(onlineRes.totalGuaranteedAdditions, 141250);
// Verify manual GA sum for 30 yrs: Y6(5%) + Y10(10%) + 5*4% + 5*5.5% + 5*7% + 5*8.75% = 5+10+20+27.5+35+43.75 = 141.25% of ₹1L = ₹1,41,250!
assert.equal(onlineRes.totalAdminCharge, (57 + 55 + 53 + 51 + 49) * 12); // ₹3,180 exact
assert.ok(onlineRes.finalFundValue > offlineRes.finalFundValue, 'Online must beat Offline due to lower allocation charge');
assert.ok(onlineRes.gstZeroReformBoost > 0, '0% GST must beat pre-Sep 2025 18% GST on charges');
assert.equal(onlineRes.commutedLumpSum + onlineRes.annuityCorpus, onlineRes.finalFundValue);
assert.equal(onlineRes.deathBenefitFloorAtVesting, 3150000);
assert.equal(onlineRes.yearlyBreakdown.length, 30);

// 6. Single Premium test (Age 45, 15 yrs, ₹5L online, 8% gross)
const singleRes = calculateNewPensionPlus({
  entryAge: 45,
  policyTerm: 15,
  premiumType: 'single',
  channel: 'online',
  installmentPremium: 500000,
  grossReturnPct: 8,
});
assert.equal(singleRes.totalPremiumPaid, 500000);
assert.equal(singleRes.totalAllocationCharge, 7500); // 1.5% of ₹5L
assert.equal(singleRes.totalAdminCharge, (80 + 76 + 73 + 70 + 67) * 12); // ₹4,392 exact
// Single GA for 15 yrs: Y6(4%) + Y10(5%) + 5*1.25% = 15.25% of ₹5L = ₹76,250!
assert.equal(singleRes.totalGuaranteedAdditions, 76250);
assert.ok(singleRes.gstZeroReformBoost > 0);

// 7. Age/Term clamping check (Entry 70 -> max term = 15, vesting 85)
const oldAgeRes = calculateNewPensionPlus({
  entryAge: 70,
  policyTerm: 30,
  premiumType: 'single',
  channel: 'offline',
  installmentPremium: 100000,
  grossReturnPct: 4,
});
assert.equal(oldAgeRes.policyTerm, 15);
assert.equal(oldAgeRes.vestingAge, 85);

// 8. Print canonical worked examples for prose/table exact parity!
const reg4 = calculateNewPensionPlus({
  entryAge: 30,
  policyTerm: 30,
  premiumType: 'regular',
  mode: 'yearly',
  channel: 'online',
  installmentPremium: 100000,
  grossReturnPct: 4,
  commutationPct: 60,
});
const reg8 = onlineRes;
const regOff8 = offlineRes;
const reg10 = calculateNewPensionPlus({
  entryAge: 30,
  policyTerm: 30,
  premiumType: 'regular',
  mode: 'yearly',
  channel: 'online',
  installmentPremium: 100000,
  grossReturnPct: 10,
  commutationPct: 60,
});
console.log('ALL_TESTS_PASSED');
console.log('WORKED_EX_REGULAR_30Y_1L_ONLINE_4PCT:', JSON.stringify({
  paid: reg4.totalPremiumPaid,
  ga: reg4.totalGuaranteedAdditions,
  pac: reg4.totalAllocationCharge,
  admin: reg4.totalAdminCharge,
  fmc: reg4.totalFmcCharge,
  fv: reg4.finalFundValue,
  oldGstFv: reg4.old18GstFinalFundValue,
  gstBoost: reg4.gstZeroReformBoost,
  irr: reg4.netYieldPct,
  comm60: reg4.commutedLumpSum,
  ann40: reg4.annuityCorpus,
  yrAnn: reg4.estimatedAnnualAnnuity,
  moAnn: reg4.estimatedMonthlyAnnuity,
}));
console.log('WORKED_EX_REGULAR_30Y_1L_ONLINE_8PCT:', JSON.stringify({
  paid: reg8.totalPremiumPaid,
  ga: reg8.totalGuaranteedAdditions,
  pac: reg8.totalAllocationCharge,
  admin: reg8.totalAdminCharge,
  fmc: reg8.totalFmcCharge,
  fv: reg8.finalFundValue,
  oldGstFv: reg8.old18GstFinalFundValue,
  gstBoost: reg8.gstZeroReformBoost,
  irr: reg8.netYieldPct,
  comm60: reg8.commutedLumpSum,
  ann40: reg8.annuityCorpus,
  yrAnn: reg8.estimatedAnnualAnnuity,
  moAnn: reg8.estimatedMonthlyAnnuity,
}));
console.log('WORKED_EX_REGULAR_30Y_1L_OFFLINE_8PCT:', JSON.stringify({
  paid: regOff8.totalPremiumPaid,
  ga: regOff8.totalGuaranteedAdditions,
  pac: regOff8.totalAllocationCharge,
  admin: regOff8.totalAdminCharge,
  fmc: regOff8.totalFmcCharge,
  fv: regOff8.finalFundValue,
  oldGstFv: regOff8.old18GstFinalFundValue,
  gstBoost: regOff8.gstZeroReformBoost,
  irr: regOff8.netYieldPct,
}));
console.log('WORKED_EX_REGULAR_30Y_1L_ONLINE_10PCT:', JSON.stringify({
  fv: reg10.finalFundValue,
  irr: reg10.netYieldPct,
  comm60: reg10.commutedLumpSum,
  ann40: reg10.annuityCorpus,
  yrAnn: reg10.estimatedAnnualAnnuity,
  moAnn: reg10.estimatedMonthlyAnnuity,
}));
console.log('WORKED_EX_SINGLE_15Y_5L_ONLINE_8PCT:', JSON.stringify({
  paid: singleRes.totalPremiumPaid,
  ga: singleRes.totalGuaranteedAdditions,
  pac: singleRes.totalAllocationCharge,
  admin: singleRes.totalAdminCharge,
  fmc: singleRes.totalFmcCharge,
  fv: singleRes.finalFundValue,
  oldGstFv: singleRes.old18GstFinalFundValue,
  gstBoost: singleRes.gstZeroReformBoost,
  irr: singleRes.netYieldPct,
  comm60: singleRes.commutedLumpSum,
  ann40: singleRes.annuityCorpus,
  yrAnn: singleRes.estimatedAnnualAnnuity,
  moAnn: singleRes.estimatedMonthlyAnnuity,
}));
