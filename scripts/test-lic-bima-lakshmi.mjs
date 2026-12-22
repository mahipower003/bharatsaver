import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const repoRoot = process.cwd();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bima-lakshmi-test-'));

try {
  const tscBin = path.join(repoRoot, 'node_modules', 'typescript', 'bin', 'tsc');
  execFileSync(
    process.execPath,
    [
      tscBin,
      path.join(repoRoot, 'src', 'lib', 'lic-bima-lakshmi.ts'),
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
  const { calculateBimaLakshmi } = require(path.join(tmpDir, 'lic-bima-lakshmi.js'));

  const optA = calculateBimaLakshmi({ option: 'A', ppt: 15, entryAge: 30, sumAssured: 1000000, startYear: 2026 });
  const optB = calculateBimaLakshmi({ option: 'B', ppt: 15, entryAge: 30, sumAssured: 1000000, startYear: 2026 });
  const optC = calculateBimaLakshmi({ option: 'C', ppt: 15, entryAge: 30, sumAssured: 1000000, startYear: 2026 });

  assert.equal(optA.annualizedPremium, 111850);
  assert.equal(optB.annualizedPremium, 166200);
  assert.equal(optC.annualizedPremium, 160050);
  assert.equal(optA.isReferenceSample, true);
  assert.equal(optA.survivalPayoutCount, 1);
  assert.equal(optA.totalSurvivalBenefits, 500000);
  assert.equal(optB.survivalPayoutCount, 12);
  assert.equal(optB.totalSurvivalBenefits, 900000);
  assert.equal(optC.survivalPayoutCount, 6);
  assert.equal(optC.totalSurvivalBenefits, 900000);
  assert.equal(optA.gstAmount, 0);
  assert.equal(optA.passesTenPercentRule, false);
  assert.equal(optB.passesTenPercentRule, false);
  assert.equal(optC.passesTenPercentRule, false);
  assert.equal(optA.deathSumAssured, 1118500);

  // Custom quote override & edge clamping
  const custom = calculateBimaLakshmi({
    option: 'A',
    ppt: 10,
    entryAge: 65,
    sumAssured: 100000,
    customAnnualizedPremium: 22590,
    startYear: 2026,
  });
  assert.equal(custom.entryAge, 50);
  assert.equal(custom.sumAssured, 200000);
  assert.equal(custom.isUsingCustomPremium, true);
  assert.equal(custom.annualizedPremium, 22590);

  const pick = (r) => ({
    option: r.option,
    ap: r.annualizedPremium,
    paid: r.totalPremiumsPaid,
    oldGstYr1: r.oldGstFirstYearSavings,
    oldGstRen: r.oldGstRenewalSavingsTotal,
    sbCount: r.survivalPayoutCount,
    sbEach: r.survivalPayoutAmountEach,
    sbTotal: r.totalSurvivalBenefits,
    ga: r.totalGuaranteedAdditions,
    mat: r.maturityLumpSum,
    totalGtd: r.totalGuaranteedPayout,
    deathSa: r.deathSumAssured,
    premToSaPct: r.annualPremiumToSaPct,
    irr: r.guaranteedIrrPct,
  });

  console.log('ALL PLAN 881 UNIT TESTS PASSED');
  console.log(JSON.stringify({ optA: pick(optA), optB: pick(optB), optC: pick(optC) }, null, 2));
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
