import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const repoRoot = process.cwd();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bima-shree-test-'));

try {
  const tscBin = path.join(repoRoot, 'node_modules', 'typescript', 'bin', 'tsc');
  execFileSync(
    process.execPath,
    [
      tscBin,
      path.join(repoRoot, 'src', 'lib', 'lic-bima-shree.ts'),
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
    calculateBimaShree,
    BIMA_SHREE_TERMS,
    BIMA_SHREE_TERM_LIST,
    getBimaShreeHsaRebate,
    computeBimaShreeGa,
  } = require(path.join(tmpDir, 'lic-bima-shree.js'));

  // 1. Validate ALL 21 official LIC Bima Shree brochure sample annual premiums (₹10L Basic SA, yearly, excl. GST)
  const officialBrochureMatrix = [
    [14, 20, 108780], [14, 30, 109270], [14, 40, 111622], [14, 50, 118580],
    [16, 20, 91483],  [16, 30, 92071],  [16, 40, 94717],  [16, 50, 101969],
    [18, 20, 78890],  [18, 30, 79576],  [18, 40, 82516],  [18, 50, 90111],
    [20, 20, 70168],  [20, 30, 71050],  [20, 40, 74382],
    [24, 20, 55125],  [24, 30, 56301],  [24, 40, 60172],
    [28, 20, 44982],  [28, 30, 46501],  [28, 40, 51009],
  ];

  for (const [term, age, expectedAnnual] of officialBrochureMatrix) {
    const res = calculateBimaShree({
      planVersion: '748',
      entryAge: age,
      policyTerm: term,
      sumAssured: 1000000,
      paymentMode: 'yearly',
      startYear: 2026,
    });
    assert.equal(
      res.annualBaseAfterRebate,
      expectedAnnual,
      `Brochure mismatch for Term ${term}, Age ${age}: expected ${expectedAnnual}, got ${res.annualBaseAfterRebate}`
    );
    assert.equal(res.isBrochureAnchorAge, true);
    assert.equal(res.gstAmount, 0);
    assert.equal(res.estimatedLoyaltyAddition, 0, 'LA must default to 0');
  }

  // 2. Verify Guaranteed Additions (₹50 Yrs 1-5 + ₹55 Yrs 6-PPT ONLY, NOT last 4 yrs)
  const expectedGaPer1000 = { 14: 525, 16: 635, 18: 745, 20: 855, 24: 1075, 28: 1295 };
  for (const term of BIMA_SHREE_TERM_LIST) {
    const cfg = BIMA_SHREE_TERMS[term];
    assert.equal(cfg.ppt, term - 4);
    assert.equal(cfg.maxEntryAge + term, 69);
    assert.equal(cfg.sbPctEach * 2 + cfg.maturitySaPct, 100);
    const ga = computeBimaShreeGa(1000000, cfg.ppt);
    assert.equal(ga.total, expectedGaPer1000[term] * 1000);
  }

  // 3. Official HSA rebates
  assert.equal(getBimaShreeHsaRebate(1000000), 0);
  assert.equal(getBimaShreeHsaRebate(1950000), 0);
  assert.equal(getBimaShreeHsaRebate(2000000), 0.4);
  assert.equal(getBimaShreeHsaRebate(4950000), 0.4);
  assert.equal(getBimaShreeHsaRebate(5000000), 0.7);
  assert.equal(getBimaShreeHsaRebate(10000000), 0.7);

  // 4. Dual 10(10D) tax trap detection
  const t14 = calculateBimaShree({ planVersion: '748', entryAge: 30, policyTerm: 14, sumAssured: 1000000, paymentMode: 'yearly', startYear: 2026 });
  assert.equal(t14.passesTenPercentRule, false, '14Y term MUST fail 10% 10(10D) rule');
  assert.equal(t14.likely1010DExempt, false);

  const t16_50 = calculateBimaShree({ planVersion: '748', entryAge: 50, policyTerm: 16, sumAssured: 1000000, paymentMode: 'yearly', startYear: 2026 });
  assert.equal(t16_50.passesTenPercentRule, false, '16Y term at Age 50 MUST fail 10% 10(10D) rule');

  const t20_30 = calculateBimaShree({ planVersion: '748', entryAge: 30, policyTerm: 20, sumAssured: 1000000, paymentMode: 'yearly', startYear: 2026 });
  assert.equal(t20_30.passesTenPercentRule, true);
  assert.equal(t20_30.passesFiveLakhCap, true);
  assert.equal(t20_30.likely1010DExempt, true);

  const t16_1cr = calculateBimaShree({ planVersion: '748', entryAge: 35, policyTerm: 16, sumAssured: 10000000, paymentMode: 'yearly', startYear: 2026 });
  assert.equal(t16_1cr.passesFiveLakhCap, false, '₹1 Cr SA MUST flag >₹5L annual premium cap');
  assert.equal(t16_1cr.likely1010DExempt, false);

  // 5. Edge clamping & UIN toggle
  const legacy = calculateBimaShree({ planVersion: '948', entryAge: 99, policyTerm: 28, sumAssured: 100000, paymentMode: 'monthly', loyaltyAdditionPer1000: -20, startYear: 2026 });
  assert.equal(legacy.uin, '512N316V02');
  assert.equal(legacy.entryAge, 41, '28Y term clamps entry age to 41');
  assert.equal(legacy.sumAssured, 1000000, 'SA clamps to min ₹10L');
  assert.equal(legacy.laRateUsed, 0);
  assert.equal(legacy.installmentsPerYear, 12);

  // 6. Print exact worked examples & all-6-term comparison for dictionary parity
  const ex1 = calculateBimaShree({ planVersion: '748', entryAge: 30, policyTerm: 16, sumAssured: 1000000, paymentMode: 'yearly', startYear: 2026 });
  const ex2 = calculateBimaShree({ planVersion: '748', entryAge: 30, policyTerm: 20, sumAssured: 2500000, paymentMode: 'yearly', startYear: 2026 });
  const ex3 = calculateBimaShree({ planVersion: '748', entryAge: 40, policyTerm: 14, sumAssured: 5000000, paymentMode: 'yearly', startYear: 2026 });
  const ex4 = calculateBimaShree({ planVersion: '748', entryAge: 30, policyTerm: 28, sumAssured: 1000000, paymentMode: 'yearly', startYear: 2026 });

  const pick = (r) => ({
    term: r.policyTerm,
    ppt: r.ppt,
    age: r.entryAge,
    sa: r.sumAssured,
    rate: r.tabularRatePer1000,
    hsaPer1k: r.hsaRebatePer1000,
    hsaAnnual: r.hsaRebateAnnual,
    annual: r.annualBaseAfterRebate,
    totalPaid: r.totalPremiumsPaid,
    oldGstYr1: r.oldGstFirstYearSavings,
    oldGstRen: r.oldGstRenewalSavingsTotal,
    sbEach: r.survivalBenefitEach,
    sbTotal: r.totalSurvivalBenefits,
    sbYears: r.sbYears,
    matSa: r.guaranteedMaturitySaPortion,
    ga5: r.gaFirst5YearsTotal,
    gaRest: r.gaRemainingPptTotal,
    gaTotal: r.totalGuaranteedAdditions,
    finalMatGtd: r.guaranteedFinalMaturity,
    totalGtd: r.totalGuaranteedPayout,
    deathSa: r.deathSumAssuredAtStart,
    premToSaPct: r.annualPremiumToSaPct,
    pass10: r.passesTenPercentRule,
    pass5L: r.passesFiveLakhCap,
    gtdIrr: r.guaranteedIrrPct,
  });

  const all6Age30_10L = BIMA_SHREE_TERM_LIST.map((term) =>
    pick(calculateBimaShree({ planVersion: '748', entryAge: 30, policyTerm: term, sumAssured: 1000000, paymentMode: 'yearly', startYear: 2026 }))
  );

  const modesEx1 = {
    Y: calculateBimaShree({ planVersion: '748', entryAge: 30, policyTerm: 16, sumAssured: 1000000, paymentMode: 'yearly', startYear: 2026 }),
    H: calculateBimaShree({ planVersion: '748', entryAge: 30, policyTerm: 16, sumAssured: 1000000, paymentMode: 'half-yearly', startYear: 2026 }),
    Q: calculateBimaShree({ planVersion: '748', entryAge: 30, policyTerm: 16, sumAssured: 1000000, paymentMode: 'quarterly', startYear: 2026 }),
    M: calculateBimaShree({ planVersion: '748', entryAge: 30, policyTerm: 16, sumAssured: 1000000, paymentMode: 'monthly', startYear: 2026 }),
  };

  console.log('ALL 21 OFFICIAL LIC BIMA SHREE BROCHURE CHECKS & INVARIANTS PASSED');
  console.log(
    JSON.stringify(
      {
        all6Age30_10L,
        ex1_10L_age30_16Y: pick(ex1),
        ex2_25L_age30_20Y: pick(ex2),
        ex3_50L_age40_14Y: pick(ex3),
        ex4_10L_age30_28Y: pick(ex4),
        modes_10L_age30_16Y: {
          Y_inst: modesEx1.Y.installmentPayable, Y_yr: modesEx1.Y.annualBaseAfterRebate,
          H_inst: modesEx1.H.installmentPayable, H_yr: modesEx1.H.annualBaseAfterRebate,
          Q_inst: modesEx1.Q.installmentPayable, Q_yr: modesEx1.Q.annualBaseAfterRebate,
          M_inst: modesEx1.M.installmentPayable, M_yr: modesEx1.M.annualBaseAfterRebate,
        },
      },
      null,
      2
    )
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
