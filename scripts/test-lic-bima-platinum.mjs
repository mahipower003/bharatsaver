import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const repoRoot = process.cwd();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bima-platinum-test-'));

try {
  const tscBin = path.join(repoRoot, 'node_modules', 'typescript', 'bin', 'tsc');
  execFileSync(
    process.execPath,
    [
      tscBin,
      path.join(repoRoot, 'src', 'lib', 'lic-bima-platinum.ts'),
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
    calculateBimaPlatinum,
    BIMA_PLATINUM_PPT_LIST,
    isPlan770Closed,
  } = require(path.join(tmpDir, 'lic-bima-platinum.js'));

  // 0. Validate automatic close-date helper (IST boundary after 31 March 2027)
  assert.equal(isPlan770Closed(new Date('2026-12-22T16:10:00+05:30')), false, 'Dec 2026 must be open');
  assert.equal(isPlan770Closed(new Date('2027-03-31T23:59:59+05:30')), false, 'Last second of 31 Mar 2027 IST must be open');
  assert.equal(isPlan770Closed(new Date('2027-04-01T00:00:00+05:30')), true, '00:00 IST 1 Apr 2027 must be closed');

  // 1. Validate ALL 15 official offline 30Y sample annual premiums (₹3,00,000 SA, Ages 15/25/35)
  const anchors = [
    [7, 15, 81810],  [7, 25, 83145],  [7, 35, 87495],
    [10, 15, 54735], [10, 25, 55275], [10, 35, 57015],
    [12, 15, 43020], [12, 25, 43290], [12, 35, 147.2 * 300],
    [15, 15, 32145], [15, 25, 32220], [15, 35, 32445],
    [18, 15, 24990], [18, 25, 25005], [18, 35, 25005],
  ];
  for (const [ppt, age, expected] of anchors) {
    const r = calculateBimaPlatinum({
      ppt,
      policyTerm: 30,
      entryAge: age,
      sumAssured: 300000,
      isExistingPolicyholder: false,
      startYear: 2026,
    });
    assert.equal(r.annualizedPremium, Math.round(expected), `Mismatch PPT ${ppt} Age ${age}`);
    assert.equal(r.isBrochure30YAnchor, true);
    assert.equal(r.gstAmount, 0);
    assert.equal(r.boosterYear, ppt + 5);
    assert.equal(r.payoutYears, 30 - ppt);
    assert.equal(r.deathSumAssured, Math.max(r.annualizedPremium * 11, 300000));
  }

  // 2. Verify Existing Policyholder GA enhancements (+1.00 / +1.25 / +1.50 / +1.75 / +2.00)
  const expectedEnh = { 7: 1.0, 10: 1.25, 12: 1.5, 15: 1.75, 18: 2.0 };
  for (const ppt of BIMA_PLATINUM_PPT_LIST) {
    const r = calculateBimaPlatinum({
      ppt,
      policyTerm: 30,
      entryAge: 25,
      sumAssured: 300000,
      isExistingPolicyholder: true,
      startYear: 2026,
    });
    assert.equal(r.effectiveGaRatePer1000, 70 + expectedEnh[ppt]);
  }

  // 3. Verify Section 10(10D) 10% trap on PPT 7/10/12/15 vs PASS on PPT 18 (Age 25, ₹3L, 30Y)
  for (const ppt of [7, 10, 12, 15]) {
    const r = calculateBimaPlatinum({ ppt, policyTerm: 30, entryAge: 25, sumAssured: 300000, isExistingPolicyholder: false, startYear: 2026 });
    assert.equal(r.passesTenPercentRule, false, `PPT ${ppt} MUST fail 10% rule`);
  }
  const r18 = calculateBimaPlatinum({ ppt: 18, policyTerm: 30, entryAge: 25, sumAssured: 300000, isExistingPolicyholder: false, startYear: 2026 });
  assert.equal(r18.passesTenPercentRule, true, 'PPT 18 must pass 10% rule');
  assert.equal(r18.likely1010DExempt, true);

  // 4. Custom quoted premium mode (e.g., Age 30, ₹10L SA, Term 20, PPT 10, ₹1,83,300/yr)
  const exCustom = calculateBimaPlatinum({
    ppt: 10,
    policyTerm: 20,
    entryAge: 30,
    sumAssured: 1000000,
    isExistingPolicyholder: false,
    customAnnualizedPremium: 183300,
    startYear: 2026,
  });
  assert.equal(exCustom.isUsingCustomPremium, true);
  assert.equal(exCustom.totalRegularIncome, 1000000);
  assert.equal(exCustom.boosterIncome, 700000);
  assert.equal(exCustom.boosterYear, 15);
  assert.equal(exCustom.deathSumAssured, 2016300); // 11 × 1,83,300
  assert.equal(exCustom.passesTenPercentRule, false); // 18.33% > 10%

  // 5. Edge clamping (min SA ₹3L, age capped per PPT, maturity capped at 75)
  const rEdge = calculateBimaPlatinum({
    ppt: 7,
    policyTerm: 40,
    entryAge: 55,
    sumAssured: 100000,
    isExistingPolicyholder: false,
    extraGaEnhancementPer1000: -5,
    startYear: 2026,
  });
  assert.equal(rEdge.sumAssured, 300000);
  assert.equal(rEdge.policyTerm, 20, 'Age 55 must cap term to 75-55 = 20');
  assert.equal(rEdge.maturityAge, 75);
  assert.equal(rEdge.extraGaEnhancement, 0);

  // 6. Dump exact worked examples & all-5-PPT comparison
  const pick = (r) => ({
    ppt: r.ppt,
    pt: r.policyTerm,
    age: r.entryAge,
    sa: r.sumAssured,
    ap: r.annualizedPremium,
    paid: r.totalPremiumsPaid,
    oldGstYr1: r.oldGstFirstYearSavings,
    oldGstRen: r.oldGstRenewalSavingsTotal,
    ga: r.totalGuaranteedAdditions,
    regAnnual: r.regularIncomeAnnual,
    regTotal: r.totalRegularIncome,
    payoutYrs: r.payoutYears,
    booster: r.boosterIncome,
    boosterYr: r.boosterYear,
    matLump: r.maturityLumpSum,
    totalGtd: r.totalGuaranteedPayout,
    deathSa: r.deathSumAssured,
    premToSaPct: r.annualPremiumToSaPct,
    pass10: r.passesTenPercentRule,
    pass5L: r.passesFiveLakhCap,
    irr: r.guaranteedIrrPct,
  });

  const all5Age25_3L = BIMA_PLATINUM_PPT_LIST.map((ppt) =>
    pick(calculateBimaPlatinum({ ppt, policyTerm: 30, entryAge: 25, sumAssured: 300000, isExistingPolicyholder: false, startYear: 2026 }))
  );

  const ex18_10L_age25 = pick(
    calculateBimaPlatinum({ ppt: 18, policyTerm: 30, entryAge: 25, sumAssured: 1000000, isExistingPolicyholder: false, startYear: 2026 })
  );
  const ex18_10L_existing = pick(
    calculateBimaPlatinum({ ppt: 18, policyTerm: 30, entryAge: 25, sumAssured: 1000000, isExistingPolicyholder: true, startYear: 2026 })
  );

  console.log('ALL 15 OFFICIAL PLAN 770 SAMPLE CHECKS & INVARIANTS PASSED');
  console.log(JSON.stringify({ all5Age25_3L, ex18_10L_age25, ex18_10L_existing, exCustom_10L_20_10: pick(exCustom) }, null, 2));
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
