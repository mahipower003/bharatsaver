import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const repoRoot = process.cwd();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lic721-test-'));

try {
  const tscBin = path.join(repoRoot, 'node_modules', 'typescript', 'bin', 'tsc');
  execFileSync(
    process.execPath,
    [
      tscBin,
      path.join(repoRoot, 'src', 'lib', 'lic-money-back-25.ts'),
      '--outDir', tmpDir, '--module', 'commonjs', '--target', 'es2020', '--strict', '--esModuleInterop',
    ],
    { stdio: 'inherit' }
  );

  const require = createRequire(import.meta.url);
  const m = require(path.join(tmpDir, 'lic-money-back-25.js'));

  // 1. Verified benefit structure — age 30, ₹5L, yearly, indicative premium
  const r = m.calculateMoneyBack25({ entryAge: 30, sumAssured: 500000, paymentMode: 'yearly', startYear: 2027 });
  assert.equal(r.uin, '512N278V03');
  assert.equal(r.policyTerm, 25);
  assert.equal(r.ppt, 20);
  assert.equal(r.maturityAge, 55);
  assert.equal(r.maturityYear, 2052);
  assert.equal(r.survivalBenefitEach, 75000);
  assert.equal(r.totalSurvivalBenefits, 300000);
  assert.equal(r.guaranteedMaturityPortion, 200000);
  assert.equal(r.totalGuaranteedPayout, 500000);
  assert.equal(r.sumAssuredOnDeath, 625000);
  assert.equal(r.gstAmount, 0);
  assert.equal(r.usesQuotedPremium, false);
  assert.equal(r.indicativeRatePer1000, 63.75);
  assert.equal(r.annualPremium, 31238); // 500 × 63.75 × 0.98
  assert.equal(r.totalPremiumsPaid, 31238 * 20);
  assert.equal(r.srbRateUsed, 41);
  assert.equal(r.estimatedVestedSrb, 512500);
  assert.equal(r.estimatedFab, 0);
  assert.equal(r.estimatedMaturityPayout, 712500);
  assert.equal(r.estimatedTotalPayout, 1012500);

  // 2. Schedule: premiums only for 20 years, SB at 5/10/15/20, maturity at 25
  assert.equal(r.schedule.length, 25);
  assert.equal(r.schedule[19].premiumPaid, 31238);
  assert.equal(r.schedule[20].premiumPaid, 0);
  for (const y of [5, 10, 15, 20]) assert.equal(r.schedule[y - 1].survivalBenefit, 75000);
  assert.equal(r.schedule[3].survivalBenefit, 0);
  assert.equal(r.schedule[24].maturityBenefit, 712500);
  // Death benefit year 1 = 125% SA + 1 year SRB (SB not deducted)
  assert.equal(r.schedule[0].deathBenefit, 625000 + 20500);
  // Year 20: 105% floor of ₹6,24,760 = ₹6,55,998 > ₹6,25,000
  assert.equal(r.schedule[19].deathBenefit, Math.round(31238 * 20 * 1.05) + 410000);

  // 3. Quoted premium overrides indicative estimate
  const q = m.calculateMoneyBack25({ entryAge: 30, sumAssured: 500000, paymentMode: 'monthly', quotedAnnualPremium: 30000 });
  assert.equal(q.usesQuotedPremium, true);
  assert.equal(q.annualPremium, 30000);
  assert.equal(q.installmentPremium, 2500);
  assert.equal(q.installmentsPerYear, 12);

  // 4. Mode rebates
  assert.equal(m.getModeRebatePct('yearly'), 2);
  assert.equal(m.getModeRebatePct('half-yearly'), 1);
  assert.equal(m.getModeRebatePct('quarterly'), 0);
  assert.equal(m.getModeRebatePct('monthly'), 0);

  // 5. Edge cases: age & SA clamping, ₹25,000 multiples, 7× annual premium death rule
  const e = m.calculateMoneyBack25({ entryAge: 60, sumAssured: 100000, paymentMode: 'yearly' });
  assert.equal(e.entryAge, 45);
  assert.equal(e.maturityAge, 70);
  assert.equal(e.sumAssured, 200000);
  assert.equal(m.normaliseSumAssured(512000), 500000);
  assert.equal(m.normaliseSumAssured(540000), 550000);
  const hi = m.calculateMoneyBack25({ entryAge: 30, sumAssured: 200000, paymentMode: 'yearly', quotedAnnualPremium: 40000 });
  assert.equal(hi.sumAssuredOnDeath, 280000); // 7 × 40,000 > 125% × 2L
  assert.equal(m.calculateMoneyBack25({ entryAge: 12, sumAssured: 300000, paymentMode: 'yearly' }).entryAge, 13);
  assert.equal(m.getDefaultSrbRate(475000), 40);

  // 6. IRR sanity: guaranteed-only IRR below bonus-inclusive IRR, both finite
  assert.ok(r.estimatedIrrPct !== null && r.guaranteedOnlyIrrPct !== null);
  assert.ok(r.estimatedIrrPct > r.guaranteedOnlyIrrPct);
  assert.ok(r.estimatedIrrPct > 0 && r.estimatedIrrPct < 10);
  assert.equal(m.computeIrr([-100, 110]), 10);

  console.log('ALL_721_TESTS_PASSED', { irr: r.estimatedIrrPct, gIrr: r.guaranteedOnlyIrrPct });
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
