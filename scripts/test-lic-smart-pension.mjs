import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const repoRoot = process.cwd();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lic879-test-'));

try {
  const tscBin = path.join(repoRoot, 'node_modules', 'typescript', 'bin', 'tsc');
  execFileSync(
    process.execPath,
    [
      tscBin,
      path.join(repoRoot, 'src', 'lib', 'lic-smart-pension.ts'),
      '--outDir',
      tmpDir,
      '--module',
      'commonjs',
      '--target',
      'es2020',
      '--strict',
      '--esModuleInterop',
    ],
    { stdio: 'inherit' }
  );

  const require = createRequire(import.meta.url);
  const m = require(path.join(tmpDir, 'lic-smart-pension.js'));

  // 1. Official Brochure Sample validation: ₹10L, Age 60, Option A, Yearly -> ₹85,000/yr, 0% GST
  const a60 = m.calculateSmartPension({
    option: 'A',
    entryAge: 60,
    purchasePrice: 1000000,
    mode: 'yearly',
  });
  assert.equal(a60.planNo, '879');
  assert.equal(a60.uin, '512N386V01');
  assert.equal(a60.isOfficialBrochureSample, true);
  assert.equal(a60.year1GrossAnnualAnnuity, 85000);
  assert.equal(a60.effectiveYear1YieldPct, 8.5);
  assert.equal(a60.gstAmount, 0);
  assert.equal(a60.old18GstSaved, 18000);
  assert.equal(a60.liquidityAndLoanAllowed, false);

  // 2. All 21 option variants (A..J) registered cleanly
  assert.equal(m.SMART_PENSION_OPTION_LIST.length, 21);

  // 3. Option F: 100% ROP + 5-year Liquidity withdrawal simulation (40% of ₹10L = ₹4L at Year 5)
  const f60 = m.calculateSmartPension({
    option: 'F',
    entryAge: 60,
    purchasePrice: 1000000,
    assumedBaseRatePct: 6.4,
    taxSlabPct: 20,
    liquidityWithdrawalPctAtYr5: 40,
  });
  assert.equal(f60.liquidityAndLoanAllowed, true);
  assert.equal(f60.maxLiquidityWithdrawalCap60Pct, 600000);
  assert.equal(f60.year1GrossAnnualAnnuity, 64000);
  assert.equal(f60.year1PostTaxAnnualAnnuity, 51200);
  assert.equal(f60.simulatedWithdrawalAmountYr5, 400000);
  assert.equal(f60.postWithdrawalGrossAnnualAnnuity, 38400); // 60% of 64,000
  // Year 5 row gets ₹4,00,000 refund and death benefit drops from ₹10L to ₹6L
  assert.equal(f60.projection[3].deathBenefitIfClaimAtYearEnd, 1000000);
  assert.equal(f60.projection[4].aliveCapitalRefund, 400000);
  assert.equal(f60.projection[4].deathBenefitIfClaimAtYearEnd, 600000);
  assert.equal(f60.projection[5].grossAnnuity, 38400);

  // 4. Option C2: Simple +6% p.a. escalation (Year 1 = base, Year 11 = 1.60 × base)
  const c2 = m.calculateSmartPension({
    option: 'C2',
    entryAge: 60,
    purchasePrice: 1000000,
    assumedBaseRatePct: 5.5,
  });
  assert.equal(c2.projection[0].grossAnnuity, 55000);
  assert.equal(c2.projection[10].grossAnnuity, 88000); // 55,000 × (1 + 10 × 0.06)

  // 5. Option D: Return of Balance Purchase Price diminishes as annuity is paid
  const d60 = m.calculateSmartPension({
    option: 'D',
    entryAge: 60,
    purchasePrice: 1000000,
    assumedBaseRatePct: 8.0,
  });
  assert.equal(d60.projection[0].deathBenefitIfClaimAtYearEnd, 920000);
  assert.equal(d60.projection[12].deathBenefitIfClaimAtYearEnd, 0); // 13 × 80k = 10.4L > 10L

  // 6. Option E2: 100% ROP alive at Age 75 (entry age 60 -> Year 15 = age 75)
  const e2 = m.calculateSmartPension({
    option: 'E2',
    entryAge: 60,
    purchasePrice: 1000000,
    assumedBaseRatePct: 5.4,
  });
  assert.equal(e2.projection[14].age, 75);
  assert.equal(e2.projection[14].aliveCapitalRefund, 1000000);
  assert.equal(e2.projection[14].deathBenefitIfClaimAtYearEnd, 0);
  // Pension still continues at age 76!
  assert.equal(e2.projection[15].grossAnnuity, 54000);

  // 7. Option E5: 5% ROP yearly from age 76 to 95 (20 × 5% = 100%)
  const e5 = m.calculateSmartPension({
    option: 'E5',
    entryAge: 65,
    purchasePrice: 1000000,
    assumedBaseRatePct: 5.9,
  });
  const age76Row = e5.projection.find((r) => r.age === 76);
  const age95Row = e5.projection.find((r) => r.age === 95);
  assert.equal(age76Row.aliveCapitalRefund, 50000);
  assert.equal(age76Row.deathBenefitIfClaimAtYearEnd, 950000);
  assert.equal(age95Row.aliveCapitalRefund, 50000);
  assert.equal(age95Row.deathBenefitIfClaimAtYearEnd, 0);

  // 8. Mutual exclusivity of NPS (+3%) vs Online (+2.5%) & User Official Quote override
  const npsJ = m.calculateSmartPension({
    option: 'J',
    entryAge: 60,
    secondaryAge: 56,
    purchasePrice: 2000000,
    assumedBaseRatePct: 6.3,
    incentive: 'nps',
  });
  assert.equal(npsJ.incentiveBoostPct, 3.0);
  assert.equal(npsJ.year1GrossAnnualAnnuity, Math.round(2000000 * 0.063 * 1.03));
  assert.equal(npsJ.optionMeta.advancedAnnuityAllowed, true);

  const exactQuote = m.calculateSmartPension({
    option: 'J',
    entryAge: 60,
    purchasePrice: 2000000,
    quotedAnnualAnnuity: 131400,
    incentive: 'nps',
  });
  assert.equal(exactQuote.isUserQuote, true);
  assert.equal(exactQuote.year1GrossAnnualAnnuity, 131400);

  console.log('ALL_879_TESTS_PASSED', {
    a60Annual: a60.year1GrossAnnualAnnuity,
    optionsCount: m.SMART_PENSION_OPTION_LIST.length,
    npsJAnnual: npsJ.year1GrossAnnualAnnuity,
  });
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
