import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-new-jeevan-dhara-ii.ts');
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
const m = mod.exports;

const baseInput = {
  premiumMode: 'yearly',
  annuityMode: 'yearly',
  channel: 'offline',
  existingPolicyholder: false,
  divyangjan: false,
  exactAnnualAnnuityQuote: null,
};

// ---------------------------------------------------------------------------
// 1. Plan metadata, options and flags
// ---------------------------------------------------------------------------
assert.equal(m.PLAN_892_NO, '892');
assert.equal(m.PLAN_892_UIN, '512N398V01');
assert.equal(m.PLAN_892_MIN_ENTRY_AGE, 18);
assert.equal(m.PLAN_892_MIN_VESTING_AGE, 30);
assert.equal(m.PLAN_892_MIN_DP_REGULAR, 2);
assert.equal(m.PLAN_892_MIN_DP_SINGLE, 1);
assert.equal(m.PLAN_892_MAX_DP, 15);
assert.equal(m.PLAN_892_MIN_TOPUP, 50000);
assert.equal(m.DHARA_II_OPTIONS.length, 11);
assert.deepEqual(m.DHARA_II_REGULAR_OPTIONS, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
assert.deepEqual(m.DHARA_II_SINGLE_OPTIONS, [10, 11]);

for (const opt of [1, 2, 3, 4, 5, 6, 7, 8, 9]) assert.equal(m.DHARA_II_OPTION_META[opt].premiumType, 'regular');
for (const opt of [10, 11]) assert.equal(m.DHARA_II_OPTION_META[opt].premiumType, 'single');
for (const opt of [8, 9, 11]) assert.equal(m.isJointLifeOption(opt), true);
for (const opt of [1, 2, 3, 4, 5, 6, 7, 10]) assert.equal(m.isJointLifeOption(opt), false);

// Loan / liquidity / advanced annuity / post-deferment surrender flags
const loanOpts = [2, 3, 4, 5, 6, 7, 9, 10, 11];
const liquidityOpts = [2, 9, 10, 11];
const advancedOpts = [9, 11];
const surrenderAfterOpts = [2, 3, 4, 5, 6, 7, 9, 10, 11];
for (const opt of m.DHARA_II_OPTIONS) {
  assert.equal(m.DHARA_II_OPTION_META[opt].loanAvailable, loanOpts.includes(opt), `loan flag Option ${opt}`);
  assert.equal(m.DHARA_II_OPTION_META[opt].liquidityAvailable, liquidityOpts.includes(opt), `liquidity flag Option ${opt}`);
  assert.equal(m.DHARA_II_OPTION_META[opt].advancedAnnuityAvailable, advancedOpts.includes(opt), `advanced flag Option ${opt}`);
  assert.equal(m.DHARA_II_OPTION_META[opt].surrenderAfterDeferment, surrenderAfterOpts.includes(opt), `surrender flag Option ${opt}`);
}
assert.equal(m.getMaxVestingAge(1), 65);
assert.equal(m.getMaxVestingAge(8), 65);
assert.equal(m.getMaxVestingAge(2), 70);
assert.equal(m.getMaxVestingAge(10), 70);

// ---------------------------------------------------------------------------
// 2. Modal & conversion factors and minimum annuity limits
// ---------------------------------------------------------------------------
assert.deepEqual(m.PREMIUM_CONVERSION_FACTOR, { yearly: 1.0, 'half-yearly': 0.509, quarterly: 0.2568, monthly: 0.0861 });
assert.deepEqual(m.MODAL_ANNUITY_FACTOR, { yearly: 1.0, 'half-yearly': 0.98, quarterly: 0.97, monthly: 0.96 });
assert.deepEqual(m.PLAN_892_MIN_ANNUITY, { monthly: 1000, quarterly: 3000, 'half-yearly': 6000, yearly: 12000 });
assert.deepEqual(m.DEATH_INSTALMENT_MINIMUM, { monthly: 5000, quarterly: 15000, 'half-yearly': 25000, yearly: 50000 });

// ---------------------------------------------------------------------------
// 3. Minimum yearly premium tables (all 9 regular options × DP groups × age band)
// ---------------------------------------------------------------------------
const REG_BELOW = [
  [11000, 18000, 29000, 85000],
  [15000, 25000, 39000, 122000],
  [17000, 29000, 46000, 144000],
  [20000, 35000, 57000, 192000],
  [16000, 27000, 44000, 140000],
  [17000, 31000, 52000, 176000],
  [16000, 28000, 45000, 144000],
  [16000, 26000, 39000, 111000],
  [17000, 27000, 41000, 116000],
];
const REG_55 = [
  [16000, 25000, 38000, 107000],
  [17000, 27000, 41000, 115000],
  [17000, 28000, 43000, 126000],
  [19000, 32000, 49000, 140000],
  [17000, 27000, 41000, 120000],
  [17000, 28000, 43000, 126000],
  [17000, 27000, 42000, 121000],
  [17000, 27000, 40000, 112000],
  [17000, 27000, 41000, 115000],
];
const DP_BY_GROUP = [12, 8, 5, 3];
for (let opt = 1; opt <= 9; opt++) {
  for (let g = 0; g < 4; g++) {
    const dp = DP_BY_GROUP[g];
    assert.equal(m.getMinimumYearlyPremium(opt, dp, 45), REG_BELOW[opt - 1][g], `Option ${opt} DP ${dp} age 45`);
    assert.equal(m.getMinimumYearlyPremium(opt, dp, 55), REG_55[opt - 1][g], `Option ${opt} DP ${dp} age 55`);
  }
}
// Brochure example: minimum yearly ₹16,000 → half-yearly 8,144; quarterly 4,109; monthly 1,378
assert.equal(m.getMinimumRegularInstalmentPremium(1, 2, 45, 'yearly'), 85000);
assert.equal(m.getMinimumRegularInstalmentPremium(1, 10, 45, 'yearly'), 11000);
assert.equal(m.getMinimumRegularInstalmentPremium(1, 10, 45, 'half-yearly'), 5599);
assert.equal(m.getMinimumRegularInstalmentPremium(1, 10, 45, 'quarterly'), 2825);
assert.equal(m.getMinimumRegularInstalmentPremium(1, 10, 45, 'monthly'), 1000);
// For ₹16,000 yearly case (Option 1, age 55, DP 10 → 16,000)
assert.equal(m.getMinimumRegularInstalmentPremium(1, 10, 55, 'half-yearly'), 8144);
assert.equal(m.getMinimumRegularInstalmentPremium(1, 10, 55, 'quarterly'), 4109);
assert.equal(m.getMinimumRegularInstalmentPremium(1, 10, 55, 'monthly'), 1378);

// Single premium minimum purchase price matrix
const SINGLE_55 = { 10: [101000, 156000, 212000], 11: [127000, 171000, 216000] };
const SINGLE_BELOW = { 10: [127000, 170000, 216000], 11: [129000, 172000, 217000] };
const SINGLE_DP = [12, 7, 2];
for (const opt of [10, 11]) {
  for (let g = 0; g < 3; g++) {
    const dp = SINGLE_DP[g];
    assert.equal(m.getMinimumSinglePurchasePrice(opt, dp, 60), SINGLE_55[opt][g], `Option ${opt} DP ${dp} age 60`);
    assert.equal(m.getMinimumSinglePurchasePrice(opt, dp, 45), SINGLE_BELOW[opt][g], `Option ${opt} DP ${dp} age 45`);
  }
}
assert.equal(m.getMinimumSinglePurchasePrice(10, 5, 45, true), 50000);
assert.equal(m.getMinimumSinglePurchasePrice(10, 5, 45, false), 170000);
// Regular options return 0 single price, and vice versa
assert.equal(m.getMinimumSinglePurchasePrice(1, 5, 45), 0);
assert.equal(m.getMinimumYearlyPremium(10, 5, 45), 0);

// ---------------------------------------------------------------------------
// 4. High-premium & channel incentives
// ---------------------------------------------------------------------------
assert.equal(m.getHighPremiumIncentive('regular', 2, 49999), 0);
assert.equal(m.getHighPremiumIncentive('regular', 2, 50000), 8);
assert.equal(m.getHighPremiumIncentive('regular', 5, 50000), 19);
assert.equal(m.getHighPremiumIncentive('regular', 5, 75000), 28);
assert.equal(m.getHighPremiumIncentive('regular', 5, 100000), 33);
assert.equal(m.getHighPremiumIncentive('regular', 5, 200000), 40);
assert.equal(m.getHighPremiumIncentive('regular', 10, 50000), 46);
assert.equal(m.getHighPremiumIncentive('regular', 15, 200000), 129);
assert.equal(m.getHighPremiumIncentive('single', 5, 299999), 0);
assert.equal(m.getHighPremiumIncentive('single', 5, 300000), 3);
assert.equal(m.getHighPremiumIncentive('single', 5, 500000), 5);
assert.equal(m.getHighPremiumIncentive('single', 5, 1000000), 6);
assert.equal(m.getHighPremiumIncentive('single', 5, 2500000), 7);
assert.equal(m.getHighPremiumIncentive('single', 15, 2500000), 12);
assert.equal(m.getHighPremiumIncentive('single', 1, 300000), 1.5);

assert.equal(m.getOnlineIncentivePct('regular', 2), 2.0);
assert.equal(m.getOnlineIncentivePct('regular', 4), 2.0);
assert.equal(m.getOnlineIncentivePct('regular', 5), 4.0);
assert.equal(m.getOnlineIncentivePct('regular', 8), 3.5);
assert.equal(m.getOnlineIncentivePct('regular', 10), 3.5);
assert.equal(m.getOnlineIncentivePct('regular', 11), 3.0);
assert.equal(m.getOnlineIncentivePct('regular', 15), 3.0);
assert.equal(m.getOnlineIncentivePct('single', 1), 2.0);
assert.equal(m.getOnlineIncentivePct('single', 15), 2.0);
assert.equal(m.getExistingPolicyholderIncentivePct('regular'), 0.5);
assert.equal(m.getExistingPolicyholderIncentivePct('single'), 0.25);

// ---------------------------------------------------------------------------
// 5. Official Age-45 sample table — every row reproduced exactly
// ---------------------------------------------------------------------------
for (const row of m.OFFICIAL_SAMPLE_ANNUITY_ROWS) {
  const joint = [8, 9, 11].includes(row.option);
  for (const dp of [5, 10, 15]) {
    const expected = dp === 5 ? row.dp5 : dp === 10 ? row.dp10 : row.dp15;
    const r = m.calculateNewJeevanDharaII({
      ...baseInput,
      option: row.option,
      primaryAge: 45,
      secondaryAge: joint ? 40 : undefined,
      defermentYears: dp,
      premiumAmount: row.samplePremium,
    });
    // Some official sample rows (Option 4 DP 5, Option 6 DP 5) illustrate rates at
    // ₹50,000 AEP even though that is below the separately notified minimum yearly
    // premium. The engine still computes the sample annuity but must flag invalid
    // entry where the minimum premium is not met.
    const minReq = row.premiumType === 'regular'
      ? m.getMinimumRegularInstalmentPremium(row.option, dp, 45, 'yearly')
      : m.getMinimumSinglePurchasePrice(row.option, dp, 45, false);
    const meetsMin = row.samplePremium >= minReq;
    assert.equal(r.valid, meetsMin, `sample validity Option ${row.option} DP ${dp}: ${r.errors.join('; ')}`);
    if (!meetsMin) {
      assert.ok(r.errors.some((e) => /Minimum /.test(e)));
    }
    assert.equal(r.annualAnnuity, expected, `sample annuity Option ${row.option} DP ${dp}`);
    assert.equal(r.rateSource, 'official-sample');
    assert.equal(r.exactOfficialAnchor, true);
    assert.equal(r.baseRatePer1000, m.getOfficialSampleBaseRatePer1000(row.option, dp));
    assert.match(r.exactOfficialAnchorLabel, /official Age-45 sample/i);
  }
}

// Recovered derived base rates match LIC sample rows exactly
for (const opt of m.DHARA_II_OPTIONS) {
  for (const dp of [5, 10, 15]) {
    assert.equal(
      m.getOfficialSampleBaseRatePer1000(opt, dp),
      m.DHARA_II_SAMPLE_BASE_RATES_PER_1000[opt][`dp${dp}`],
      `base rate Option ${opt} DP ${dp}`
    );
  }
}
// Cross-check selected derived base rates noted in the official review
assert.equal(m.DHARA_II_SAMPLE_BASE_RATES_PER_1000[1].dp5, 380.0);
assert.equal(m.DHARA_II_SAMPLE_BASE_RATES_PER_1000[2].dp10, 817.2);
assert.equal(m.DHARA_II_SAMPLE_BASE_RATES_PER_1000[9].dp15, 1469.6);
assert.equal(m.DHARA_II_SAMPLE_BASE_RATES_PER_1000[10].dp5, 78.2);
assert.equal(m.DHARA_II_SAMPLE_BASE_RATES_PER_1000[11].dp15, 150.2);

// Default profile: Age 45, DP 10, Option 1, regular ₹50,000/year, offline new
const defaultRes = m.calculateNewJeevanDharaII({
  ...baseInput,
  option: 1,
  primaryAge: 45,
  defermentYears: 10,
  premiumAmount: 50000,
});
assert.equal(defaultRes.valid, true);
assert.equal(defaultRes.annualAnnuity, 51975);
assert.equal(defaultRes.modalAnnuity, 51975);
assert.equal(defaultRes.totalPremiumsPaid, 500000);
assert.equal(defaultRes.gsvAtVesting, 450000);
assert.equal(defaultRes.deathBenefitDuringDeferment, 525000);
assert.equal(defaultRes.deathBenefitAfterDeferment, 0);
assert.equal(defaultRes.loanAvailable, false);
assert.equal(defaultRes.maxLoanAtVesting, 0);
assert.equal(defaultRes.simplePaybackYears, 500000 / 51975);
assert.equal(defaultRes.warnings.length, 0);

// Online / existing / divyangjan combinations
const regOnline = m.calculateNewJeevanDharaII({
  ...baseInput, option: 1, primaryAge: 45, defermentYears: 10, premiumAmount: 50000, channel: 'online',
});
assert.equal(regOnline.onlineIncentivePct, 3.5);
assert.equal(regOnline.annualAnnuity, 53714); // 993.5×1.035×50 + 46×50 = 53713.625 → 53,714
assert.equal(regOnline.exactOfficialAnchor, false);
assert.equal(regOnline.rateSource, 'official-sample');
assert.ok(regOnline.warnings.length > 0);

const regExisting = m.calculateNewJeevanDharaII({
  ...baseInput, option: 1, primaryAge: 45, defermentYears: 10, premiumAmount: 50000, existingPolicyholder: true,
});
assert.equal(regExisting.existingIncentivePct, 0.5);
assert.equal(regExisting.annualAnnuity, 52223); // 993.5×1.005×50 + 46×50 = 52,223.375

const onlineExisting = m.calculateNewJeevanDharaII({
  ...baseInput, option: 1, primaryAge: 45, defermentYears: 10, premiumAmount: 50000, channel: 'online', existingPolicyholder: true,
});
assert.equal(onlineExisting.existingIncentivePct, 0);
assert.equal(onlineExisting.onlineIncentivePct, 3.5);
assert.ok(onlineExisting.warnings.some((w) => /not applied on the online channel/.test(w)));

const divRes = m.calculateNewJeevanDharaII({
  ...baseInput, option: 10, primaryAge: 45, defermentYears: 5, premiumAmount: 50000, divyangjan: true,
});
assert.equal(divRes.valid, true, divRes.errors.join('; '));
assert.equal(divRes.minRequiredPremium, 50000);
assert.equal(divRes.divyangjanIncentivePct, 2.0);
assert.equal(divRes.annualAnnuity, 3988); // 78.2×1.02×50 = 3988.2, no high-premium add-on at ₹50k
assert.equal(divRes.minAnnuityApplies, false);
assert.equal(divRes.exactOfficialAnchor, false);
const divOther = m.calculateNewJeevanDharaII({
  ...baseInput, option: 1, primaryAge: 45, defermentYears: 10, premiumAmount: 50000, divyangjan: true,
});
assert.equal(divOther.divyangjanIncentivePct, 0);
assert.ok(divOther.warnings.some((w) => /Option 10/.test(w)));

// ---------------------------------------------------------------------------
// 6. Official illustrations 1 & 2 (annual annuity, schedule, GSV, death benefit)
// ---------------------------------------------------------------------------
const ill1 = m.calculateNewJeevanDharaII({
  ...baseInput, option: 2, primaryAge: 60, defermentYears: 5, premiumAmount: 100000,
});
assert.equal(ill1.valid, true, ill1.errors.join('; '));
assert.equal(ill1.annualAnnuity, 36130);
assert.equal(ill1.rateSource, 'official-illustration');
assert.equal(ill1.exactOfficialAnchor, true);
assert.equal(ill1.baseRatePer1000, 328.3);
assert.equal(ill1.totalPremiumsPaid, 500000);
assert.equal(ill1.deathBenefitAfterDeferment, 500000);
assert.equal(ill1.maxLoanAtVesting, Math.min(Math.floor(0.8 * 450000), Math.floor((0.5 * 36130) / m.PLAN_892_LOAN_EFFECTIVE_ANNUAL_RATE)));
// Official Illustration 1 GSV column: Y1 0; Y2 60,000; Y3 1,05,000; Y4 3,60,000; Y5 4,50,000; Y6 4,50,000; Y7 4,13,870
assert.deepEqual(ill1.schedule.slice(0, 7).map((r) => r.gsv), [0, 60000, 105000, 360000, 450000, 450000, 413870]);
// Official death benefit column: Y1 1.05L ... Y5 5.25L, then 5L
assert.deepEqual(ill1.schedule.slice(0, 7).map((r) => r.deathBenefit), [105000, 210000, 315000, 420000, 525000, 500000, 500000]);
// Official survival annuity column: 0 during deferment, 36,130 from Y6
assert.deepEqual(ill1.schedule.slice(0, 7).map((r) => r.annualAnnuity), [0, 0, 0, 0, 0, 36130, 36130]);
// Further GSV decreases by 36,130 each year after Y7
assert.equal(ill1.schedule[7].gsv, 413870 - 36130);
assert.equal(ill1.schedule[8].gsv, 413870 - 2 * 36130);
assert.equal(ill1.gsvAtVesting, 450000);
assert.equal(ill1.gsvAfterFirstAnnuityYear, 450000);
assert.equal(ill1.schedule[0].loanEligible, false);

const ill2 = m.calculateNewJeevanDharaII({
  ...baseInput, option: 10, primaryAge: 60, defermentYears: 5, premiumAmount: 1000000,
});
assert.equal(ill2.valid, true, ill2.errors.join('; '));
assert.equal(ill2.annualAnnuity, 91100);
assert.equal(ill2.rateSource, 'official-illustration');
assert.equal(ill2.exactOfficialAnchor, true);
assert.equal(ill2.baseRatePer1000, 85.1);
assert.equal(ill2.deathBenefitAfterDeferment, 1000000);
// Official Illustration 2 GSV: Y1–3 7,50,000; Y4–6 9,00,000; Y7 8,08,900
assert.deepEqual(ill2.schedule.slice(0, 7).map((r) => r.gsv), [750000, 750000, 750000, 900000, 900000, 900000, 808900]);
assert.deepEqual(ill2.schedule.slice(0, 7).map((r) => r.deathBenefit), [1050000, 1050000, 1050000, 1050000, 1050000, 1000000, 1000000]);
assert.equal(ill2.schedule[7].gsv, 808900 - 91100);
assert.equal(ill2.schedule[0].loanEligible, true);
assert.equal(ill2.maxLoanAtVesting, Math.min(Math.floor(0.8 * 900000), Math.floor((0.5 * 91100) / m.PLAN_892_LOAN_EFFECTIVE_ANNUAL_RATE)));

// ---------------------------------------------------------------------------
// 7. GSV factors & rate-source resolution / planning reference
// ---------------------------------------------------------------------------
assert.equal(m.getRegularGsVFactorDuringDeferment(5, 1), 0);
assert.equal(m.getRegularGsVFactorDuringDeferment(5, 2), 0.3);
assert.equal(m.getRegularGsVFactorDuringDeferment(5, 3), 0.35);
assert.equal(m.getRegularGsVFactorDuringDeferment(5, 4), 0.9);
assert.equal(m.getRegularGsVFactorDuringDeferment(5, 5), 0.9);
assert.equal(m.getRegularGsVFactorDuringDeferment(2, 2), 0.9);
assert.equal(m.getRegularGsVFactorDuringDeferment(2, 3), 0); // after 2-year deferment ends
assert.equal(m.getRegularGsVFactorDuringDeferment(3, 3), 0.9);
assert.equal(m.getRegularGsVFactorDuringDeferment(4, 3), 0.9);
assert.equal(m.getRegularGsVFactorDuringDeferment(5, 3), 0.35);
assert.equal(m.getRegularGsVFactorDuringDeferment(6, 4), 0.5);
assert.equal(m.getRegularGsVFactorDuringDeferment(2, 8), 0);
assert.equal(m.getGsVFactorDuringDeferment(10, 5, 1), 0.75);
assert.equal(m.getGsVFactorDuringDeferment(10, 5, 3), 0.75);
assert.equal(m.getGsVFactorDuringDeferment(10, 5, 4), 0.9);
assert.equal(m.getGsVFactorDuringDeferment(11, 5, 5), 0.9);

assert.equal(m.getNearestOfficialSampleDp(2), 5);
assert.equal(m.getNearestOfficialSampleDp(7), 5);
assert.equal(m.getNearestOfficialSampleDp(8), 10);
assert.equal(m.getNearestOfficialSampleDp(12), 10);
assert.equal(m.getNearestOfficialSampleDp(13), 15);
assert.equal(m.getNearestOfficialSampleDp(15), 15);

const planning = m.calculateNewJeevanDharaII({
  ...baseInput, option: 2, primaryAge: 50, defermentYears: 8, premiumAmount: 100000,
});
assert.equal(planning.valid, true, planning.errors.join('; '));
assert.equal(planning.rateSource, 'planning-reference');
assert.equal(planning.baseRatePer1000, m.DHARA_II_SAMPLE_BASE_RATES_PER_1000[2].dp10);
assert.equal(planning.referenceDp, 10);
assert.equal(planning.exactOfficialAnchor, false);
assert.ok(planning.warnings.some((w) => /planning reference only/i.test(w)));
assert.ok(planning.warnings.some((w) => /NOT an Age 50 \/ DP 8 quote/i.test(w)));

// Joint sample with secondary age other than 40 → planning reference
const jointOffSample = m.calculateNewJeevanDharaII({
  ...baseInput, option: 9, primaryAge: 45, secondaryAge: 45, defermentYears: 10, premiumAmount: 50000,
});
assert.equal(jointOffSample.rateSource, 'planning-reference');
assert.equal(jointOffSample.baseRatePer1000, m.DHARA_II_SAMPLE_BASE_RATES_PER_1000[9].dp10);
assert.ok(jointOffSample.warnings.some((w) => /Secondary Annuitant age 40/.test(w)));

// Joint sample with secondary 40 → official sample
const jointSampleOk = m.calculateNewJeevanDharaII({
  ...baseInput, option: 9, primaryAge: 45, secondaryAge: 40, defermentYears: 10, premiumAmount: 50000,
});
assert.equal(jointSampleOk.rateSource, 'official-sample');
assert.equal(jointSampleOk.annualAnnuity, 41470);
assert.equal(jointSampleOk.exactOfficialAnchor, true);

// ---------------------------------------------------------------------------
// 8. Validation / eligibility errors
// ---------------------------------------------------------------------------
const tooYoungVesting = m.calculateNewJeevanDharaII({
  ...baseInput, option: 1, primaryAge: 18, defermentYears: 5, premiumAmount: 100000,
});
assert.equal(tooYoungVesting.valid, false);
assert.ok(tooYoungVesting.errors.some((e) => /Minimum vesting age is 30/.test(e)));

const tooOld = m.calculateNewJeevanDharaII({
  ...baseInput, option: 1, primaryAge: 60, defermentYears: 10, premiumAmount: 100000,
});
assert.equal(tooOld.valid, false);
assert.ok(tooOld.errors.some((e) => /Maximum vesting age for Option 1 is 65/.test(e)));

const badDpRegular = m.calculateNewJeevanDharaII({
  ...baseInput, option: 1, primaryAge: 45, defermentYears: 1, premiumAmount: 100000,
});
assert.equal(badDpRegular.valid, false);
assert.ok(badDpRegular.errors.some((e) => /Deferment period for regular premium must be 2 to 15 years/.test(e)));

const badDpSingle = m.calculateNewJeevanDharaII({
  ...baseInput, option: 10, primaryAge: 45, defermentYears: 0, premiumAmount: 500000,
});
assert.equal(badDpSingle.valid, false);
assert.ok(badDpSingle.errors.some((e) => /Deferment period for single premium must be 1 to 15 years/.test(e)));

const belowMinRegular = m.calculateNewJeevanDharaII({
  ...baseInput, option: 1, primaryAge: 45, defermentYears: 10, premiumAmount: 10500,
});
assert.equal(belowMinRegular.valid, false);
assert.ok(belowMinRegular.errors.some((e) => /Minimum yearly instalment premium/.test(e)));

const belowMinSingle = m.calculateNewJeevanDharaII({
  ...baseInput, option: 10, primaryAge: 45, defermentYears: 5, premiumAmount: 100000,
});
assert.equal(belowMinSingle.valid, false);
assert.ok(belowMinSingle.errors.some((e) => /Minimum purchase price/.test(e)));

const jointNoSecondary = m.calculateNewJeevanDharaII({
  ...baseInput, option: 9, primaryAge: 45, defermentYears: 10, premiumAmount: 50000,
});
assert.equal(jointNoSecondary.valid, false);
assert.ok(jointNoSecondary.errors.some((e) => /Secondary annuitant minimum entry age/.test(e)));

const jointOldSecondary = m.calculateNewJeevanDharaII({
  ...baseInput, option: 8, primaryAge: 45, secondaryAge: 65, defermentYears: 10, premiumAmount: 50000,
});
assert.equal(jointOldSecondary.valid, false);
assert.ok(jointOldSecondary.errors.some((e) => /Secondary annuitant maximum entry age/.test(e)));

// Min age at entry check (cannot be under 18 even if vesting passes)
const minor = m.calculateNewJeevanDharaII({
  ...baseInput, option: 10, primaryAge: 17, defermentYears: 15, premiumAmount: 500000,
});
assert.equal(minor.valid, false);
assert.ok(minor.errors.some((e) => /Minimum entry age is 18/.test(e)));

// QROPS validation
assert.equal(m.validateQropsEligibility(10, 55).eligible, true);
assert.equal(m.validateQropsEligibility(10, 54).eligible, false);
assert.equal(m.validateQropsEligibility(11, 55).eligible, true);
assert.equal(m.validateQropsEligibility(2, 55).eligible, false);
const qropsInvalid = m.calculateNewJeevanDharaII({
  ...baseInput, option: 10, primaryAge: 45, defermentYears: 5, premiumAmount: 1000000, qrops: true,
});
assert.equal(qropsInvalid.valid, false);
assert.ok(qropsInvalid.errors.some((e) => /QROPS minimum vesting age is 55/.test(e)));

// ---------------------------------------------------------------------------
// 9. Exact user quote override, modal annuity and minimum annuity check
// ---------------------------------------------------------------------------
const quoted = m.calculateNewJeevanDharaII({
  ...baseInput, option: 1, primaryAge: 50, defermentYears: 10, premiumAmount: 100000,
  annuityMode: 'monthly', exactAnnualAnnuityQuote: 80000,
});
assert.equal(quoted.valid, true, quoted.errors.join('; '));
assert.equal(quoted.rateSource, 'user-quote');
assert.equal(quoted.annualAnnuity, 80000);
assert.equal(quoted.modalAnnuity, 6400); // 80,000 × 0.96 / 12
assert.equal(quoted.annualPayoutAmount, 76800);
assert.equal(quoted.totalIncentivePct, 0);
assert.equal(quoted.highPremiumIncentivePer1000, 0);
assert.equal(quoted.yieldOnTotalPremiumsPct, 8); // 80k / 10L
assert.equal(quoted.maxLoanAtVesting, 0); // Option 1 has no loan

const quoteLowAnnuity = m.calculateNewJeevanDharaII({
  ...baseInput, option: 2, primaryAge: 45, defermentYears: 5, premiumAmount: 50000,
  exactAnnualAnnuityQuote: 11000, // yearly minimum is 12,000
});
assert.equal(quoteLowAnnuity.valid, false);
assert.equal(quoteLowAnnuity.minAnnuityMet, false);
assert.ok(quoteLowAnnuity.errors.some((e) => /below LIC's minimum annuity/.test(e)));

const quoteLowModal = m.calculateNewJeevanDharaII({
  ...baseInput, option: 2, primaryAge: 45, defermentYears: 5, premiumAmount: 50000,
  annuityMode: 'monthly', exactAnnualAnnuityQuote: 12000, // modal 960 < 1,000
});
assert.equal(quoteLowModal.valid, false);
assert.equal(quoteLowModal.modalAnnuity, 960);
assert.ok(quoteLowModal.errors.some((e) => /below LIC's minimum annuity/.test(e)));

// Divyangjan exempt from minimum annuity
const divLowQuote = m.calculateNewJeevanDharaII({
  ...baseInput, option: 10, primaryAge: 45, defermentYears: 5, premiumAmount: 50000,
  divyangjan: true, exactAnnualAnnuityQuote: 600,
});
assert.equal(divLowQuote.valid, true, divLowQuote.errors.join('; '));
assert.equal(divLowQuote.minAnnuityApplies, false);
assert.equal(divLowQuote.minAnnuityMet, true);

const negativeQuote = m.calculateNewJeevanDharaII({
  ...baseInput, option: 1, primaryAge: 45, defermentYears: 10, premiumAmount: 50000,
  exactAnnualAnnuityQuote: -500,
});
assert.equal(negativeQuote.valid, false);
assert.ok(negativeQuote.errors.some((e) => /cannot be negative/.test(e)));

// ---------------------------------------------------------------------------
// 10. Premium mode conversion (AEP vs actual premiums paid)
// ---------------------------------------------------------------------------
const halfYearly = m.calculateNewJeevanDharaII({
  ...baseInput, option: 1, primaryAge: 45, defermentYears: 10, premiumAmount: 25450, premiumMode: 'half-yearly',
});
assert.equal(halfYearly.valid, true, halfYearly.errors.join('; '));
assert.equal(halfYearly.annualEquivalentPremium, 50000); // 25,450 / 0.509
assert.equal(halfYearly.annualAnnuity, 51975); // same AEP and same DP rate
assert.equal(halfYearly.totalPremiumsPaid, 254500); // 25,450 × 10 instalments, NOT AEP × DP
assert.equal(halfYearly.exactOfficialAnchor, false);
assert.ok(halfYearly.warnings.some((w) => /estimate/.test(w)));

const quarterly = m.calculateNewJeevanDharaII({
  ...baseInput, option: 1, primaryAge: 45, defermentYears: 10, premiumAmount: 12840, premiumMode: 'quarterly',
});
assert.equal(quarterly.valid, true, quarterly.errors.join('; '));
assert.equal(quarterly.annualEquivalentPremium, 50000); // 12,840 / 0.2568
assert.equal(quarterly.totalPremiumsPaid, 128400);

const modalYearly = m.calculateNewJeevanDharaII({
  ...baseInput, option: 1, primaryAge: 45, defermentYears: 10, premiumAmount: 50000, annuityMode: 'monthly',
});
assert.equal(modalYearly.annualAnnuity, 51975);
assert.equal(modalYearly.modalAnnuity, 4158); // 51,975 × 0.96 / 12 = 4158
assert.equal(modalYearly.annualPayoutAmount, 49896);
assert.equal(modalYearly.minAnnuityMet, true);
assert.equal(modalYearly.exactOfficialAnchor, false);

// ---------------------------------------------------------------------------
// 11. Death / survival benefits and early Return of Premium schedule
// ---------------------------------------------------------------------------
const rop3 = m.calculateNewJeevanDharaII({
  ...baseInput, option: 3, primaryAge: 55, defermentYears: 5, premiumAmount: 100000,
});
assert.equal(rop3.valid, true, rop3.errors.join('; '));
assert.equal(rop3.earlyRopEvents.length, 1);
assert.equal(rop3.earlyRopEvents[0].age, 75);
assert.equal(rop3.earlyRopEvents[0].policyYear, 20);
assert.equal(rop3.earlyRopEvents[0].pctOfTotalPremiums, 0.5);
assert.equal(rop3.earlyRopEvents[0].amount, 250000); // 50% of ₹5L total premiums
assert.equal(rop3.totalEarlyRop, 250000);
assert.equal(rop3.deathBenefitAfterDeferment, 250000); // 100% - early ROP paid
assert.equal(rop3.schedule[19].earlyRopPaidThisYear, 250000);
assert.equal(rop3.schedule[19].cumulativeEarlyRopPaid, 250000);
assert.equal(rop3.schedule[19].deathBenefit, 250000);
// Loan unavailable on/after early ROP due date
assert.equal(rop3.schedule[18].loanEligible, m.DHARA_II_OPTION_META[3].loanAvailable && rop3.schedule[18].gsv > 0);
assert.equal(rop3.schedule[19].loanEligible, false);

const rop4 = m.calculateNewJeevanDharaII({ ...baseInput, option: 4, primaryAge: 55, defermentYears: 5, premiumAmount: 100000 });
assert.equal(rop4.earlyRopEvents.length, 1);
assert.equal(rop4.earlyRopEvents[0].amount, 500000);
assert.equal(rop4.deathBenefitAfterDeferment, 0);

const rop5 = m.calculateNewJeevanDharaII({ ...baseInput, option: 5, primaryAge: 55, defermentYears: 5, premiumAmount: 100000 });
assert.equal(rop5.earlyRopEvents[0].age, 80);
assert.equal(rop5.earlyRopEvents[0].amount, 250000);
const rop6 = m.calculateNewJeevanDharaII({ ...baseInput, option: 6, primaryAge: 55, defermentYears: 5, premiumAmount: 100000 });
assert.equal(rop6.earlyRopEvents[0].age, 80);
assert.equal(rop6.earlyRopEvents[0].amount, 500000);

const rop7 = m.calculateNewJeevanDharaII({ ...baseInput, option: 7, primaryAge: 55, defermentYears: 5, premiumAmount: 100000 });
assert.equal(rop7.earlyRopEvents.length, 20); // ages 76–95 inclusive
assert.equal(rop7.earlyRopEvents[0].age, 76);
assert.equal(rop7.earlyRopEvents[19].age, 95);
assert.ok(rop7.earlyRopEvents.every((e) => e.pctOfTotalPremiums === 0.05 && e.amount === 25000));
assert.equal(rop7.totalEarlyRop, 500000); // 20 × 5% = 100% of total premiums
assert.equal(rop7.deathBenefitAfterDeferment, 0); // after all early ROP paid
assert.equal(rop7.schedule[20].earlyRopPaidThisYear, 25000); // age 76 → policy year 21
assert.equal(rop7.schedule[20].cumulativeEarlyRopPaid, 25000);
assert.equal(rop7.schedule[20].loanEligible, false); // first tranche due date reached
assert.equal(rop7.schedule[19].loanEligible, rop7.schedule[19].gsv > 0);

const noRop2 = m.calculateNewJeevanDharaII({ ...baseInput, option: 2, primaryAge: 60, defermentYears: 5, premiumAmount: 100000 });
assert.equal(noRop2.earlyRopEvents.length, 0);
assert.equal(noRop2.deathBenefitAfterDeferment, 500000);
const opt1 = m.calculateNewJeevanDharaII({ ...baseInput, option: 1, primaryAge: 45, defermentYears: 5, premiumAmount: 100000 });
assert.equal(opt1.deathBenefitAfterDeferment, 0);
assert.equal(opt1.schedule.find((r) => r.policyYear === 6).gsv, 0);
assert.equal(opt1.schedule.find((r) => r.policyYear === 6).deathBenefit, 0);
const opt8 = m.calculateNewJeevanDharaII({ ...baseInput, option: 8, primaryAge: 45, secondaryAge: 40, defermentYears: 5, premiumAmount: 100000 });
assert.equal(opt8.deathBenefitAfterDeferment, 0);
assert.equal(opt8.schedule.find((r) => r.policyYear === 6).gsv, 0);
const opt9 = m.calculateNewJeevanDharaII({ ...baseInput, option: 9, primaryAge: 45, secondaryAge: 40, defermentYears: 5, premiumAmount: 100000 });
assert.equal(opt9.deathBenefitAfterDeferment, 500000);
const opt11 = m.calculateNewJeevanDharaII({ ...baseInput, option: 11, primaryAge: 45, secondaryAge: 40, defermentYears: 5, premiumAmount: 500000 });
assert.equal(opt11.deathBenefitAfterDeferment, 500000);
assert.equal(opt11.totalPremiumsPaid, 500000);

// ---------------------------------------------------------------------------
// 12. Surrender / GSV floor after deferment with early ROP deductions
// ---------------------------------------------------------------------------
// Option 3, age 60, DP 5, yearly ₹1,00,000: total premiums 5,00,000; annual annuity 32,040 (sample age 45? no age 60 = planning ref base 301.4)
const opt3After = m.calculateNewJeevanDharaII({ ...baseInput, option: 3, primaryAge: 60, defermentYears: 5, premiumAmount: 100000 });
assert.equal(opt3After.rateSource, 'planning-reference');
const ann3 = opt3After.annualPayoutAmount;
const y6 = opt3After.schedule.find((r) => r.policyYear === 6);
assert.equal(y6.gsv, Math.round(0.9 * 500000)); // first annuity year, no deduction yet
const y7 = opt3After.schedule.find((r) => r.policyYear === 7);
assert.equal(y7.gsv, Math.max(0, Math.round(0.9 * 500000 - 1 * ann3)));
// At early ROP age 75 (year 15) early ROP of 50% (₹2.5L) is deducted from post-deferment GSV
const y15 = opt3After.schedule.find((r) => r.policyYear === 15);
assert.equal(y15.earlyRopPaidThisYear, 250000);
assert.equal(y15.gsv, Math.max(0, Math.round(0.9 * 500000 - 9 * ann3 - 250000)));

// ---------------------------------------------------------------------------
// 13. Paid-up annuity / death benefit helpers
// ---------------------------------------------------------------------------
assert.equal(m.calculatePaidUpAnnuity(36130, 3, 5), 21678);
assert.equal(m.calculatePaidUpAnnuity(36130, 5, 5), 36130);
assert.equal(m.calculatePaidUpAnnuity(36130, 0, 5), 0);
assert.equal(m.calculatePaidUpAnnuity(36130, 2, 0), 0);
assert.equal(m.getPaidUpDeathBenefit(2, 500000, 0, true), 525000);
assert.equal(m.getPaidUpDeathBenefit(1, 500000, 0, false), 0);
assert.equal(m.getPaidUpDeathBenefit(8, 500000, 0, false), 0);
assert.equal(m.getPaidUpDeathBenefit(2, 500000, 0, false), 500000);
assert.equal(m.getPaidUpDeathBenefit(9, 500000, 0, false), 500000);
assert.equal(m.getPaidUpDeathBenefit(3, 500000, 250000, false), 250000);
assert.equal(m.getPaidUpDeathBenefit(7, 500000, 100000, false), 400000);
assert.equal(m.isPaidUpAnnuityBelowMinimum(12000, 'yearly'), false);
assert.equal(m.isPaidUpAnnuityBelowMinimum(11999, 'yearly'), true);
assert.equal(m.isPaidUpAnnuityBelowMinimum(12500, 'monthly'), false); // 1,000/month exactly
assert.equal(m.isPaidUpAnnuityBelowMinimum(12499, 'monthly'), true);
assert.equal(m.isPaidUpAnnuityBelowMinimum(1000, 'yearly', true), false); // Divyangjan exemption

// ---------------------------------------------------------------------------
// 14. Liquidity Option
// ---------------------------------------------------------------------------
const liqOk = m.calculateLiquidityWithdrawal({
  option: 2, yearsSinceFirstAnnuity: 5, timesUsed: 0, cumulativePctUsed: 0,
  requestedPctOfPremiums: 10, basePolicySurrenderValue: 400000, totalPremiumsPaid: 500000,
});
assert.equal(liqOk.eligible, true, liqOk.reasons.join('; '));
assert.equal(liqOk.computedLumpSum, 40000);
assert.equal(liqOk.cumulativePctAfter, 10);
assert.equal(liqOk.remainingBenefitsPct, 90);
assert.equal(liqOk.maxAdditionalPct, 60);

const liqTooEarly = m.calculateLiquidityWithdrawal({
  option: 2, yearsSinceFirstAnnuity: 4, timesUsed: 0, cumulativePctUsed: 0,
  requestedPctOfPremiums: 10, basePolicySurrenderValue: 400000, totalPremiumsPaid: 500000,
});
assert.equal(liqTooEarly.eligible, false);
assert.ok(liqTooEarly.reasons.some((r) => /5 years/.test(r)));
assert.equal(liqTooEarly.computedLumpSum, 0);

const liqWrongOption = m.calculateLiquidityWithdrawal({
  option: 1, yearsSinceFirstAnnuity: 6, timesUsed: 0, cumulativePctUsed: 0,
  requestedPctOfPremiums: 10, basePolicySurrenderValue: 400000, totalPremiumsPaid: 500000,
});
assert.equal(liqWrongOption.eligible, false);
assert.ok(liqWrongOption.reasons.some((r) => /Options 2, 9, 10 and 11/.test(r)));

const liqFourthTime = m.calculateLiquidityWithdrawal({
  option: 10, yearsSinceFirstAnnuity: 7, timesUsed: 3, cumulativePctUsed: 30,
  requestedPctOfPremiums: 10, basePolicySurrenderValue: 700000, totalPremiumsPaid: 1000000,
});
assert.equal(liqFourthTime.eligible, false);
assert.ok(liqFourthTime.reasons.some((r) => /Maximum 3/.test(r)));

const liqOver60 = m.calculateLiquidityWithdrawal({
  option: 9, yearsSinceFirstAnnuity: 6, timesUsed: 1, cumulativePctUsed: 50,
  requestedPctOfPremiums: 15, basePolicySurrenderValue: 500000, totalPremiumsPaid: 1000000,
});
assert.equal(liqOver60.eligible, false);
assert.ok(liqOver60.reasons.some((r) => /cannot exceed 60%/.test(r)));
assert.equal(liqOver60.maxAdditionalPct, 10);

// 60% total-premium cap including prior lump sum
const liqCap = m.calculateLiquidityWithdrawal({
  option: 11, yearsSinceFirstAnnuity: 6, timesUsed: 1, cumulativePctUsed: 0,
  requestedPctOfPremiums: 10, basePolicySurrenderValue: 1000000, totalPremiumsPaid: 5000000,
  priorLumpSumWithdrawn: 2995000,
});
assert.equal(liqCap.eligible, false);
assert.ok(liqCap.reasons.some((r) => /60% of total premiums paid/.test(r)));

// ---------------------------------------------------------------------------
// 15. Advanced Annuity Option (Options 9 & 11)
// ---------------------------------------------------------------------------
assert.equal(m.calculateAdvanceAnnuityAmount(2, 100000, 'yearly', 5), 0);
assert.equal(m.calculateAdvanceAnnuityAmount(10, 100000, 'yearly', 5), 0);
const expectedAdvance = (() => {
  let pv = 0;
  for (let t = 1; t <= 5; t++) pv += 100000 / Math.pow(1 + 0.0678 / 2, 2 * t);
  return Math.round(pv);
})();
assert.equal(m.calculateAdvanceAnnuityAmount(9, 100000, 'yearly', 5), expectedAdvance);
assert.equal(m.calculateAdvanceAnnuityAmount(11, 100000, 'yearly', 5), expectedAdvance);
assert.equal(m.calculateAdvanceAnnuityAmount(11, 100000, 'yearly', 5, 50), Math.round(expectedAdvance * 0.5));
assert.equal(m.calculateAdvanceAnnuityAmount(11, 100000, 'yearly', 10), expectedAdvance); // capped at 5 years
assert.equal(m.calculateAdvanceAnnuityAmount(11, 100000, 'yearly', 2), Math.round(
  100000 / Math.pow(1.0339, 2) + 100000 / Math.pow(1.0339, 4)
));
// Monthly mode uses modal annuity amount (annual × 0.96) per year
const expectedAdvMonthly = (() => {
  let pv = 0;
  for (let t = 1; t <= 5; t++) pv += (100000 * 0.96) / Math.pow(1 + 0.0678 / 2, 2 * t);
  return Math.round(pv);
})();
assert.equal(m.calculateAdvanceAnnuityAmount(9, 100000, 'monthly', 5), expectedAdvMonthly);
assert.equal(m.calculateAdvanceAnnuityAmount(9, 100000, 'yearly', 0), 0);
assert.equal(m.calculateAdvanceAnnuityAmount(9, 100000, 'yearly', 5, 0), 0);

assert.equal(m.getAdvancedAnnuityReduction(500000, 60, 0), 500000);
assert.equal(m.getAdvancedAnnuityReduction(500000, 60, 30), 250000);
assert.equal(m.getAdvancedAnnuityReduction(500000, 60, 60), 0);
assert.equal(m.getAdvancedAnnuityReduction(500000, 60, 90), 0);

// ---------------------------------------------------------------------------
// 16. Death benefit instalment calculator
// ---------------------------------------------------------------------------
const deathInst = m.calculateDeathBenefitInstalment(500000, 'yearly', 5);
assert.equal(deathInst.eligible, true);
assert.equal(deathInst.periodRatePct, 5.11);
assert.equal(deathInst.payments, 5);
assert.equal(deathInst.minimumInstalment, 50000);
assert.ok(deathInst.instalmentAmount >= 50000);
assert.equal(deathInst.totalPaid, deathInst.instalmentAmount * 5);
assert.equal(deathInst.lumpSumFallback, 0);
// Independently compute annuity-due instalment
const dRate = 0.0511;
const dFactor = ((1 - Math.pow(1 + dRate, -5)) / dRate) * (1 + dRate);
assert.equal(deathInst.instalmentAmount, Math.round(500000 / dFactor));

const deathInstLow = m.calculateDeathBenefitInstalment(100000, 'yearly', 5);
assert.equal(deathInstLow.eligible, false);
assert.equal(deathInstLow.instalmentAmount, 0);
assert.equal(deathInstLow.lumpSumFallback, 100000);

const deathInstMonthly = m.calculateDeathBenefitInstalment(600000, 'monthly', 10);
assert.equal(deathInstMonthly.eligible, true);
assert.equal(deathInstMonthly.payments, 120);
assert.equal(deathInstMonthly.minimumInstalment, 5000);
const mRate = Math.pow(1.0511, 1 / 12) - 1;
const mFactor = ((1 - Math.pow(1 + mRate, -120)) / mRate) * (1 + mRate);
assert.equal(deathInstMonthly.instalmentAmount, Math.round(600000 / mFactor));

const deathInstZero = m.calculateDeathBenefitInstalment(0, 'monthly', 5);
assert.equal(deathInstZero.eligible, false);
assert.equal(deathInstZero.lumpSumFallback, 0);
assert.deepEqual(m.PLAN_892_DEATH_INSTALMENT_LIMITS.yearsOptions, [5, 10, 15]);

// ---------------------------------------------------------------------------
// 17. Revival interest, loan cap & top-up validation
// ---------------------------------------------------------------------------
assert.equal(m.estimateRevivalInterest(100000, 0), 0);
assert.equal(m.estimateRevivalInterest(100000, 6), 4750);
assert.equal(m.estimateRevivalInterest(100000, 12), 9726); // 100000 × (1.0475² − 1) = 9725.625
assert.equal(m.estimateRevivalInterest(0, 12), 0);

const effectiveLoan = Math.pow(1 + 0.095 / 2, 2) - 1;
assert.ok(Math.abs(m.PLAN_892_LOAN_EFFECTIVE_ANNUAL_RATE - effectiveLoan) < 1e-12);
const loanCap = m.calculateMaxLoanFromGsV(900000, 91100);
assert.equal(loanCap.maxByGsV, 720000);
assert.equal(loanCap.maxByInterest, Math.floor((0.5 * 91100) / effectiveLoan));
assert.equal(loanCap.maxLoan, Math.min(loanCap.maxByGsV, loanCap.maxByInterest));
const loanCappedByGsV = m.calculateMaxLoanFromGsV(100000, 1000000);
assert.equal(loanCappedByGsV.maxLoan, 80000);
const loanNoGsV = m.calculateMaxLoanFromGsV(0, 1000000);
assert.equal(loanNoGsV.maxLoan, 0);

const topupOk = m.validateTopUpRequest({ additionalPremium: 50000, baseInForce: true, inDeferment: true, yearsRemainingInDeferment: 1 });
assert.equal(topupOk.eligible, true);
assert.equal(topupOk.minAdditionalPremium, 50000);
for (const bad of [
  { additionalPremium: 49999, baseInForce: true, inDeferment: true, yearsRemainingInDeferment: 5 },
  { additionalPremium: 100000, baseInForce: false, inDeferment: true, yearsRemainingInDeferment: 5 },
  { additionalPremium: 100000, baseInForce: true, inDeferment: false, yearsRemainingInDeferment: 5 },
  { additionalPremium: 100000, baseInForce: true, inDeferment: true, yearsRemainingInDeferment: 0.75 },
]) {
  assert.equal(m.validateTopUpRequest(bad).eligible, false);
}

// ---------------------------------------------------------------------------
// 18. Tax slab helper and official presets
// ---------------------------------------------------------------------------
assert.deepEqual(m.calculateAnnuityTax(120000, 20), {
  annualAnnuity: 120000, slabPct: 20, annualTax: 24000, postTaxAnnual: 96000, postTaxMonthly: 8000,
});
assert.equal(m.calculateAnnuityTax(120000, 0).postTaxAnnual, 120000);
assert.equal(m.calculateAnnuityTax(120000, 30).annualTax, 36000);
assert.equal(m.calculateAnnuityTax(-100, 10).annualAnnuity, 0);

// Presets reproduce official sample / illustration anchors
const presetById = Object.fromEntries(m.DHARA_II_OFFICIAL_PRESETS.map((p) => [p.id, p]));
assert.equal(m.DHARA_II_OFFICIAL_PRESETS.length, 5);
for (const preset of m.DHARA_II_OFFICIAL_PRESETS) {
  const r = m.calculateNewJeevanDharaII(preset.input);
  assert.equal(r.valid, true, `preset ${preset.id}: ${r.errors.join('; ')}`);
}
assert.equal(m.calculateNewJeevanDharaII(presetById['sample-option1-dp10'].input).annualAnnuity, 51975);
assert.equal(m.calculateNewJeevanDharaII(presetById['illustration-1'].input).annualAnnuity, 36130);
assert.equal(m.calculateNewJeevanDharaII(presetById['illustration-2'].input).annualAnnuity, 91100);
assert.equal(m.calculateNewJeevanDharaII(presetById['sample-option11-dp15'].input).annualAnnuity, 80100);
assert.equal(m.calculateNewJeevanDharaII(presetById['divyangjan-option10'].input).annualAnnuity, 3988);

// ---------------------------------------------------------------------------
// 19. Official sample CSV checks: every sample row also honours Age-45 anchor only at sample premium
// ---------------------------------------------------------------------------
const sampleModifiedPremium = m.calculateNewJeevanDharaII({
  ...baseInput, option: 2, primaryAge: 45, defermentYears: 10, premiumAmount: 75000,
});
assert.equal(sampleModifiedPremium.rateSource, 'official-sample');
assert.equal(sampleModifiedPremium.highPremiumIncentivePer1000, 61); // DP 10, AEP 75k–99,999
// 817.2 × 75 + 61 × 75 = 61,290 + 4,575 = 65,865
assert.equal(sampleModifiedPremium.annualAnnuity, 65865);
assert.equal(sampleModifiedPremium.exactOfficialAnchor, false);
assert.ok(sampleModifiedPremium.warnings.length > 0);

// Divyangjan at Age 60 / DP 5 Option 10 uses illustration base + 2% divyangjan incentive
const divIll2 = m.calculateNewJeevanDharaII({
  ...baseInput, option: 10, primaryAge: 60, defermentYears: 5, premiumAmount: 1000000, divyangjan: true,
});
assert.equal(divIll2.rateSource, 'official-illustration');
assert.equal(divIll2.exactOfficialAnchor, false);
// 85.1 × 1.02 × 1000 + 6 × 1000 = 86,802 + 6,000 = 92,802
assert.equal(divIll2.annualAnnuity, 92802);

console.log('ALL NEW JEEVAN DHARA-II (PLAN 892) ENGINE TESTS PASSED');
console.log(JSON.stringify({
  defaultAnnuity: defaultRes.annualAnnuity,
  ill1: { annual: ill1.annualAnnuity, gsvY2: ill1.schedule[1].gsv, gsvY7: ill1.schedule[6].gsv },
  ill2: { annual: ill2.annualAnnuity, gsvY7: ill2.schedule[6].gsv, maxLoanVesting: ill2.maxLoanAtVesting },
  sampleRowsVerified: m.OFFICIAL_SAMPLE_ANNUITY_ROWS.length * 3,
}));
