import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const repoRoot = process.cwd();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lic732-test-'));

try {
  const tscBin = path.join(repoRoot, 'node_modules', 'typescript', 'bin', 'tsc');
  execFileSync(
    process.execPath,
    [
      tscBin,
      path.join(repoRoot, 'src', 'lib', 'lic-childrens-money-back.ts'),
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
  const {
    calculateChildrensMoneyBack,
    getMinSumAssured,
    getHighSumAssuredRebate,
    getRiskCommencementDelay,
    getDefaultSrbRate,
    interpolateIndicativeRate,
  } = require(path.join(tmpDir, 'lic-childrens-money-back.js'));

  // 1. Official LIC Plan 732 brochure validation (₹2,00,000 Basic SA, yearly mode, excl. GST)
  const b0 = calculateChildrensMoneyBack({
    planVersion: '732',
    childAge: 0,
    sumAssured: 200000,
    paymentMode: 'yearly',
    includePwbRider: false,
    startYear: 2026,
  });
  const b5 = calculateChildrensMoneyBack({
    planVersion: '732',
    childAge: 5,
    sumAssured: 200000,
    paymentMode: 'yearly',
    includePwbRider: false,
    startYear: 2026,
  });
  const b10 = calculateChildrensMoneyBack({
    planVersion: '732',
    childAge: 10,
    sumAssured: 200000,
    paymentMode: 'yearly',
    includePwbRider: false,
    startYear: 2026,
  });
  assert.equal(b0.totalAnnualPayable, 9006, 'Age 0 ₹2L must match official brochure ₹9,006');
  assert.equal(b5.totalAnnualPayable, 11682, 'Age 5 ₹2L must match official brochure ₹11,682');
  assert.equal(b10.totalAnnualPayable, 16395, 'Age 10 ₹2L must match official brochure ₹16,395');
  assert.equal(b0.isBrochureAnchorAge, true);
  assert.equal(b5.isBrochureAnchorAge, true);
  assert.equal(b10.isBrochureAnchorAge, true);

  // 2. Plan 732 vs legacy Plan 932 minimum SA and UIN
  assert.equal(getMinSumAssured('732'), 200000);
  assert.equal(getMinSumAssured('932'), 100000);
  const r732Clamp = calculateChildrensMoneyBack({
    planVersion: '732',
    childAge: 5,
    sumAssured: 100000,
    paymentMode: 'yearly',
    includePwbRider: false,
    startYear: 2026,
  });
  assert.equal(r732Clamp.sumAssured, 200000);
  assert.equal(r732Clamp.uin, '512N296V03');
  const r932Min = calculateChildrensMoneyBack({
    planVersion: '932',
    childAge: 5,
    sumAssured: 100000,
    paymentMode: 'yearly',
    includePwbRider: false,
    startYear: 2026,
  });
  assert.equal(r932Min.sumAssured, 100000);
  assert.equal(r932Min.uin, '512N296V02');

  // 3. Official High Sum Assured (HSA) rebates
  assert.equal(getHighSumAssuredRebate(200000), 0);
  assert.equal(getHighSumAssuredRebate(490000), 0);
  assert.equal(getHighSumAssuredRebate(500000), 2.5);
  assert.equal(getHighSumAssuredRebate(990000), 2.5);
  assert.equal(getHighSumAssuredRebate(1000000), 4.0);
  assert.equal(getHighSumAssuredRebate(2500000), 4.0);

  // 4. Risk commencement rules (entry < 8 vs >= 8)
  assert.equal(getRiskCommencementDelay(0), 2);
  assert.equal(getRiskCommencementDelay(5), 2);
  assert.equal(getRiskCommencementDelay(6), 2);
  assert.equal(getRiskCommencementDelay(7), 1);
  assert.equal(getRiskCommencementDelay(8), 0);
  assert.equal(getRiskCommencementDelay(12), 0);

  // 5. Survival + Maturity invariant, 0% GST, FAB defaults to 0
  for (const age of [0, 3, 5, 7, 8, 10, 12]) {
    const r = calculateChildrensMoneyBack({
      planVersion: '732',
      childAge: age,
      sumAssured: 500000,
      paymentMode: 'yearly',
      includePwbRider: false,
      startYear: 2026,
    });
    assert.equal(r.policyTerm, 25 - age);
    assert.equal(r.ppt, 25 - age);
    assert.equal(r.survivalBenefitEach, 100000);
    assert.equal(r.totalSurvivalBenefits, 300000);
    assert.equal(r.guaranteedMaturityPortion, 200000);
    assert.equal(r.totalGuaranteedPayout, 500000);
    assert.equal(r.gstAmount, 0);
    assert.equal(r.estimatedFab, 0);
    assert.equal(r.milestones.map((m) => m.childAge).join(','), '18,20,22,25');
    assert.equal(r.deathSumAssured, Math.max(500000, r.totalAnnualPayable * 7));
    assert.ok(r.estimatedIrrPct !== null && r.estimatedIrrPct > 3 && r.estimatedIrrPct < 7);
  }

  // 6. Mode rebates
  const rY = calculateChildrensMoneyBack({ planVersion: '732', childAge: 5, sumAssured: 500000, paymentMode: 'yearly', includePwbRider: false, startYear: 2026 });
  const rH = calculateChildrensMoneyBack({ planVersion: '732', childAge: 5, sumAssured: 500000, paymentMode: 'half-yearly', includePwbRider: false, startYear: 2026 });
  const rQ = calculateChildrensMoneyBack({ planVersion: '732', childAge: 5, sumAssured: 500000, paymentMode: 'quarterly', includePwbRider: false, startYear: 2026 });
  const rM = calculateChildrensMoneyBack({ planVersion: '732', childAge: 5, sumAssured: 500000, paymentMode: 'monthly', includePwbRider: false, startYear: 2026 });
  assert.equal(rY.modeRebatePct, 2);
  assert.equal(rH.modeRebatePct, 1);
  assert.equal(rQ.modeRebatePct, 0);
  assert.equal(rM.modeRebatePct, 0);
  assert.ok(rY.totalAnnualPayable < rH.totalAnnualPayable);
  assert.ok(rH.totalAnnualPayable < rQ.totalAnnualPayable);
  assert.equal(rQ.totalAnnualPayable, rM.totalAnnualPayable);

  // 7. SRB valuation bracket defaults
  assert.equal(getDefaultSrbRate(25, 200000), 45);
  assert.equal(getDefaultSrbRate(25, 500000), 46);
  assert.equal(getDefaultSrbRate(20, 200000), 39);
  assert.equal(getDefaultSrbRate(20, 500000), 40);
  assert.equal(getDefaultSrbRate(15, 200000), 35);
  assert.equal(getDefaultSrbRate(15, 500000), 36);

  // 8. Edge clamping
  const rEdge = calculateChildrensMoneyBack({
    planVersion: '732',
    childAge: -4,
    sumAssured: -500,
    paymentMode: 'yearly',
    includePwbRider: true,
    fabRatePer1000: -10,
    bonusRatePer1000: 999,
    startYear: 2026,
  });
  assert.equal(rEdge.childAge, 0);
  assert.equal(rEdge.sumAssured, 200000);
  assert.equal(rEdge.bonusRateUsed, 80);
  assert.equal(rEdge.fabRateUsed, 0);
  assert.equal(rEdge.pwbRiderAnnualEstimate, 440);

  // 9. Print exact worked examples for dictionary parity
  const ex1 = calculateChildrensMoneyBack({ planVersion: '732', childAge: 5, sumAssured: 500000, paymentMode: 'yearly', includePwbRider: false, startYear: 2026 });
  const ex2 = calculateChildrensMoneyBack({ planVersion: '732', childAge: 0, sumAssured: 1000000, paymentMode: 'yearly', includePwbRider: false, startYear: 2026 });
  const ex3 = calculateChildrensMoneyBack({ planVersion: '732', childAge: 10, sumAssured: 1000000, paymentMode: 'yearly', includePwbRider: false, startYear: 2026 });
  const ex4 = calculateChildrensMoneyBack({ planVersion: '732', childAge: 5, sumAssured: 500000, paymentMode: 'yearly', includePwbRider: true, startYear: 2026 });

  const pick = (r) => ({
    rate: r.indicativeTabularRatePer1000,
    hsaRebatePer1000: r.hsaRebatePer1000,
    hsaRebateAnnual: r.hsaRebateAnnual,
    term: r.policyTerm,
    riskDelay: r.riskCommencementYears,
    annualBeforeRebate: r.annualBaseBeforeRebate,
    annualAfterRebate: r.annualBaseAfterRebate,
    pwb: r.pwbRiderAnnualEstimate,
    totalAnnual: r.totalAnnualPayable,
    totalPaid: r.totalPremiumsPaid,
    oldGstYr1: r.oldGstFirstYearSavings,
    oldGstRen: r.oldGstRenewalSavingsTotal,
    sbEach: r.survivalBenefitEach,
    sbTotal: r.totalSurvivalBenefits,
    matGuaranteed: r.guaranteedMaturityPortion,
    srbRate: r.bonusRateUsed,
    srb: r.estimatedVestedSrb,
    finalMat: r.estimatedFinalMaturityPayout,
    totalCashflow: r.estimatedTotalCashflow,
    deathSa: r.deathSumAssured,
    minDeathFloor: r.minDeathFloor,
    premToSaPct: r.annualPremiumToSaPct,
    passes1010D: r.passesTenPercent1010DRule,
    irr: r.estimatedIrrPct,
  });

  console.log('ALL PLAN 732 UNIT TESTS PASSED (including exact official brochure checks ₹9,006 / ₹11,682 / ₹16,395)');
  console.log(
    JSON.stringify(
      {
        brochure_2L_age0: pick(b0),
        brochure_2L_age5: pick(b5),
        brochure_2L_age10: pick(b10),
        ex1_5L_age5: pick(ex1),
        ex2_10L_age0: pick(ex2),
        ex3_10L_age10: pick(ex3),
        ex4_5L_age5_pwb: pick(ex4),
        modes_5L_age5: {
          Y_inst: rY.totalInstallmentPayable,
          Y_yr: rY.totalAnnualPayable,
          H_inst: rH.totalInstallmentPayable,
          H_yr: rH.totalAnnualPayable,
          Q_inst: rQ.totalInstallmentPayable,
          Q_yr: rQ.totalAnnualPayable,
          M_inst: rM.totalInstallmentPayable,
          M_yr: rM.totalAnnualPayable,
        },
        rates_per_1000: {
          age0: interpolateIndicativeRate(0),
          age3: interpolateIndicativeRate(3),
          age5: interpolateIndicativeRate(5),
          age8: interpolateIndicativeRate(8),
          age10: interpolateIndicativeRate(10),
          age12: interpolateIndicativeRate(12),
        },
      },
      null,
      2
    )
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
