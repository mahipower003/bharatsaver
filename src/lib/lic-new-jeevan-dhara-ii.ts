/**
 * Pure TypeScript calculation engine for LIC's New Jeevan Dhara-II (Plan No. 892)
 * UIN: 512N398V01 — Non-par, non-linked, individual savings deferred annuity plan.
 *
 * Source of truth: LIC's official Sales Brochure (LIC/R1/2026-27/16/Eng/SB,
 * updated 21 Dec 2026), Customer Information Sheet and Policy Document on licindia.in.
 *
 * HONESTY / ACCURACY NOTES:
 * - LIC does NOT publish its full (Age x Option x Deferment Period) annuity rate book.
 *   We embed EVERY official sample annuity rate (Age 45 / Secondary 40 / DP 5, 10, 15,
 *   offline new customer) and both official worked illustrations (Option 2 & Option 10,
 *   Age 60 / DP 5). For other ages/DPs the engine uses the user's exact LIC quote if given,
 *   otherwise it returns a clearly flagged PLANNING REFERENCE based on the nearest official
 *   sample deferment row (Age 45), NOT an invented age-wise rate.
 * - High-premium incentives are additive rupees per ₹1,000 AEP/Purchase Price. Online and
 *   existing-policyholder incentives are percentage increases applied here to the base
 *   tabular rate (before the high-premium add-on), because LIC's brochure publishes the
 *   components but not a stacked worked example. Any online/existing quote can be overridden
 *   with the exact LIC annual annuity quote.
 * - Actual Surrender Value = higher of Guaranteed Surrender Value (GSV) and Special
 *   Surrender Value (SSV). SSV is non-guaranteed and insurer-declared, so this engine only
 *   models GSV and labels every surrender/loan figure as a GSV-based floor/cap.
 * - GST on individual life/pension policies is currently 0% (exempted w.e.f. 22 Sep 2025).
 * - Annuity income is taxable at the policyholder's slab rate; tax output is illustrative
 *   and excludes surcharge/cess.
 */

export type DharaIIPremiumType = 'regular' | 'single';
export type DharaIIOption = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
export type DharaIIMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';
export type DharaIIChannel = 'online' | 'offline';
export type DharaIIEarlyRopSchedule = 'none' | '50_at_75' | '100_at_75' | '50_at_80' | '100_at_80' | '5pct_76_95';

export const PLAN_892_NO = '892';
export const PLAN_892_UIN = '512N398V01';
export const PLAN_892_MIN_ENTRY_AGE = 18;
export const PLAN_892_MIN_VESTING_AGE = 30;
export const PLAN_892_MIN_DP_REGULAR = 2;
export const PLAN_892_MIN_DP_SINGLE = 1;
export const PLAN_892_MAX_DP = 15;
export const PLAN_892_MIN_AGE_55_THRESHOLD = 55;
export const PLAN_892_QROPS_MIN_VESTING_AGE = 55;
export const PLAN_892_MIN_TOPUP = 50000;
export const PLAN_892_MIN_INSTALMENT_FLOOR = 1000;
export const PLAN_892_MAX_LIQUIDITY_TIMES = 3;
export const PLAN_892_MAX_LIQUIDITY_PCT = 60;
export const PLAN_892_LIQUIDITY_MIN_YEARS_FROM_FIRST_ANNUITY = 5;
export const PLAN_892_LOAN_RATE_PCT = 9.5;
export const PLAN_892_REVIVAL_INTEREST_PCT = 9.5;
export const PLAN_892_ADVANCED_ANNUITY_DISCOUNT_PCT = 6.78;
export const PLAN_892_DEATH_INSTALMENT_DISCOUNT_PCT = 5.11;
export const PLAN_892_DEATH_ANNUTISATION_BOOST_PCT = 2.0;
export const PLAN_892_FREE_LOOK_DAYS = 30;
export const PLAN_892_SUICIDE_EXCLUSION_MONTHS = 12;

export const PLAN_892_MIN_ANNUITY: Record<DharaIIMode, number> = {
  monthly: 1000,
  quarterly: 3000,
  'half-yearly': 6000,
  yearly: 12000,
};

export const MODE_FREQUENCY: Record<DharaIIMode, number> = {
  yearly: 1,
  'half-yearly': 2,
  quarterly: 4,
  monthly: 12,
};

/** Premium Conversion Factor: Annual Equivalent Premium = Instalment Premium / factor. */
export const PREMIUM_CONVERSION_FACTOR: Record<DharaIIMode, number> = {
  yearly: 1.0,
  'half-yearly': 0.509,
  quarterly: 0.2568,
  monthly: 0.0861,
};

/** Modal Annuity Conversion Factor: modal annuity = Annual annuity × factor / frequency. */
export const MODAL_ANNUITY_FACTOR: Record<DharaIIMode, number> = {
  yearly: 1.0,
  'half-yearly': 0.98,
  quarterly: 0.97,
  monthly: 0.96,
};

export const DHARA_II_MODES: DharaIIMode[] = ['yearly', 'half-yearly', 'quarterly', 'monthly'];
export const DHARA_II_OPTIONS: DharaIIOption[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
export const DHARA_II_REGULAR_OPTIONS: DharaIIOption[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const DHARA_II_SINGLE_OPTIONS: DharaIIOption[] = [10, 11];

export interface DharaIIOptionMeta {
  option: DharaIIOption;
  premiumType: DharaIIPremiumType;
  name: string;
  shortName: string;
  lifeType: 'single' | 'joint';
  hasReturnOfPremium: boolean;
  earlyRopSchedule: DharaIIEarlyRopSchedule;
  loanAvailable: boolean;
  liquidityAvailable: boolean;
  advancedAnnuityAvailable: boolean;
  surrenderAfterDeferment: boolean;
  maxVestingAge: 65 | 70;
}

export const DHARA_II_OPTION_META: Record<DharaIIOption, DharaIIOptionMeta> = {
  1: {
    option: 1, premiumType: 'regular', name: 'Life Annuity (Single Life)', shortName: 'Single Life',
    lifeType: 'single', hasReturnOfPremium: false, earlyRopSchedule: 'none',
    loanAvailable: false, liquidityAvailable: false, advancedAnnuityAvailable: false,
    surrenderAfterDeferment: false, maxVestingAge: 65,
  },
  2: {
    option: 2, premiumType: 'regular', name: 'Life Annuity with Return of Premium (Single Life)', shortName: 'Single Life + 100% ROP',
    lifeType: 'single', hasReturnOfPremium: true, earlyRopSchedule: 'none',
    loanAvailable: true, liquidityAvailable: true, advancedAnnuityAvailable: false,
    surrenderAfterDeferment: true, maxVestingAge: 70,
  },
  3: {
    option: 3, premiumType: 'regular', name: 'Life Annuity with 50% Return of Premium after age 75 (Single Life)', shortName: 'Single Life + 50% ROP @75',
    lifeType: 'single', hasReturnOfPremium: true, earlyRopSchedule: '50_at_75',
    loanAvailable: true, liquidityAvailable: false, advancedAnnuityAvailable: false,
    surrenderAfterDeferment: true, maxVestingAge: 65,
  },
  4: {
    option: 4, premiumType: 'regular', name: 'Life Annuity with 100% Return of Premium after age 75 (Single Life)', shortName: 'Single Life + 100% ROP @75',
    lifeType: 'single', hasReturnOfPremium: true, earlyRopSchedule: '100_at_75',
    loanAvailable: true, liquidityAvailable: false, advancedAnnuityAvailable: false,
    surrenderAfterDeferment: true, maxVestingAge: 65,
  },
  5: {
    option: 5, premiumType: 'regular', name: 'Life Annuity with 50% Return of Premium after age 80 (Single Life)', shortName: 'Single Life + 50% ROP @80',
    lifeType: 'single', hasReturnOfPremium: true, earlyRopSchedule: '50_at_80',
    loanAvailable: true, liquidityAvailable: false, advancedAnnuityAvailable: false,
    surrenderAfterDeferment: true, maxVestingAge: 70,
  },
  6: {
    option: 6, premiumType: 'regular', name: 'Life Annuity with 100% Return of Premium after age 80 (Single Life)', shortName: 'Single Life + 100% ROP @80',
    lifeType: 'single', hasReturnOfPremium: true, earlyRopSchedule: '100_at_80',
    loanAvailable: true, liquidityAvailable: false, advancedAnnuityAvailable: false,
    surrenderAfterDeferment: true, maxVestingAge: 70,
  },
  7: {
    option: 7, premiumType: 'regular', name: 'Life Annuity with 5% Return of Premium each year ages 76–95 (Single Life)', shortName: 'Single Life + 5% ROP 76–95',
    lifeType: 'single', hasReturnOfPremium: true, earlyRopSchedule: '5pct_76_95',
    loanAvailable: true, liquidityAvailable: false, advancedAnnuityAvailable: false,
    surrenderAfterDeferment: true, maxVestingAge: 70,
  },
  8: {
    option: 8, premiumType: 'regular', name: 'Life Annuity (Joint Life)', shortName: 'Joint Life',
    lifeType: 'joint', hasReturnOfPremium: false, earlyRopSchedule: 'none',
    loanAvailable: false, liquidityAvailable: false, advancedAnnuityAvailable: false,
    surrenderAfterDeferment: false, maxVestingAge: 65,
  },
  9: {
    option: 9, premiumType: 'regular', name: 'Life Annuity with Return of Premium (Joint Life)', shortName: 'Joint Life + 100% ROP',
    lifeType: 'joint', hasReturnOfPremium: true, earlyRopSchedule: 'none',
    loanAvailable: true, liquidityAvailable: true, advancedAnnuityAvailable: true,
    surrenderAfterDeferment: true, maxVestingAge: 70,
  },
  10: {
    option: 10, premiumType: 'single', name: 'Life Annuity with Return of Purchase Price (Single Life, Single Premium)', shortName: 'Single Life + ROP (Single Premium)',
    lifeType: 'single', hasReturnOfPremium: true, earlyRopSchedule: 'none',
    loanAvailable: true, liquidityAvailable: true, advancedAnnuityAvailable: false,
    surrenderAfterDeferment: true, maxVestingAge: 70,
  },
  11: {
    option: 11, premiumType: 'single', name: 'Life Annuity with Return of Purchase Price (Joint Life, Single Premium)', shortName: 'Joint Life + ROP (Single Premium)',
    lifeType: 'joint', hasReturnOfPremium: true, earlyRopSchedule: 'none',
    loanAvailable: true, liquidityAvailable: true, advancedAnnuityAvailable: true,
    surrenderAfterDeferment: true, maxVestingAge: 70,
  },
};

export function isJointLifeOption(option: DharaIIOption): boolean {
  return DHARA_II_OPTION_META[option].lifeType === 'joint';
}

export function getMinDefermentYears(premiumType: DharaIIPremiumType): number {
  return premiumType === 'single' ? PLAN_892_MIN_DP_SINGLE : PLAN_892_MIN_DP_REGULAR;
}

export function getMaxVestingAge(option: DharaIIOption): number {
  return DHARA_II_OPTION_META[option].maxVestingAge;
}

/** Minimum yearly premium / purchase price tables — LIC brochure pages 4–6. */
type FourBands = readonly [number, number, number, number]; // DP 10–15, 7–9, 5–6, 2–4
const REGULAR_MIN_YEARLY_BELOW_55: Record<number, FourBands> = {
  1: [11000, 18000, 29000, 85000],
  2: [15000, 25000, 39000, 122000],
  3: [17000, 29000, 46000, 144000],
  4: [20000, 35000, 57000, 192000],
  5: [16000, 27000, 44000, 140000],
  6: [17000, 31000, 52000, 176000],
  7: [16000, 28000, 45000, 144000],
  8: [16000, 26000, 39000, 111000],
  9: [17000, 27000, 41000, 116000],
};
const REGULAR_MIN_YEARLY_55_PLUS: Record<number, FourBands> = {
  1: [16000, 25000, 38000, 107000],
  2: [17000, 27000, 41000, 115000],
  3: [17000, 28000, 43000, 126000],
  4: [19000, 32000, 49000, 140000],
  5: [17000, 27000, 41000, 120000],
  6: [17000, 28000, 43000, 126000],
  7: [17000, 27000, 42000, 121000],
  8: [17000, 27000, 40000, 112000],
  9: [17000, 27000, 41000, 115000],
};

function regularDpGroupIndex(dp: number): number {
  if (dp >= 10) return 0;
  if (dp >= 7) return 1;
  if (dp >= 5) return 2;
  return 3;
}

/** Official minimum yearly premium for Regular Premium Options 1–9. */
export function getMinimumYearlyPremium(option: DharaIIOption, dp: number, primaryAge: number): number {
  const meta = DHARA_II_OPTION_META[option];
  if (meta.premiumType !== 'regular') return 0;
  const clampedDp = Math.min(PLAN_892_MAX_DP, Math.max(PLAN_892_MIN_DP_REGULAR, Math.round(dp)));
  const table = primaryAge >= PLAN_892_MIN_AGE_55_THRESHOLD ? REGULAR_MIN_YEARLY_55_PLUS : REGULAR_MIN_YEARLY_BELOW_55;
  return table[option][regularDpGroupIndex(clampedDp)];
}

/** Minimum instalment premium for any mode (rounded to rupee, floor ₹1,000). */
export function getMinimumRegularInstalmentPremium(
  option: DharaIIOption,
  dp: number,
  primaryAge: number,
  mode: DharaIIMode
): number {
  const yearly = getMinimumYearlyPremium(option, dp, primaryAge);
  if (yearly <= 0) return 0;
  return Math.max(PLAN_892_MIN_INSTALMENT_FLOOR, Math.round(yearly * PREMIUM_CONVERSION_FACTOR[mode]));
}

const SINGLE_MIN_PURCHASE_55_PLUS: Record<number, readonly [number, number, number]> = {
  10: [101000, 156000, 212000], // DP 10–15, 5–9, 1–4
  11: [127000, 171000, 216000],
};
const SINGLE_MIN_PURCHASE_BELOW_55: Record<number, readonly [number, number, number]> = {
  10: [127000, 170000, 216000],
  11: [129000, 172000, 217000],
};

export function getMinimumSinglePurchasePrice(
  option: DharaIIOption,
  dp: number,
  primaryAge: number,
  divyangjan = false
): number {
  const meta = DHARA_II_OPTION_META[option];
  if (meta.premiumType !== 'single') return 0;
  if (option === 10 && divyangjan) return 50000; // Divyangjan exception, Option 10 only
  const clampedDp = Math.min(PLAN_892_MAX_DP, Math.max(PLAN_892_MIN_DP_SINGLE, Math.round(dp)));
  const table = primaryAge >= PLAN_892_MIN_AGE_55_THRESHOLD ? SINGLE_MIN_PURCHASE_55_PLUS : SINGLE_MIN_PURCHASE_BELOW_55;
  const idx = clampedDp >= 10 ? 0 : clampedDp >= 5 ? 1 : 2;
  return table[option][idx];
}

/** High-premium incentives in ₹ per ₹1,000 AEP/PP. Bands: [0–49,999, 50k–74,999, 75k–99,999, 1L–1.99L, ≥2L]. */
const REGULAR_HIGH_PREMIUM_INCENTIVE: Record<number, readonly [number, number, number, number, number]> = {
  2: [0, 8, 11, 13, 18], 3: [0, 10, 15, 19, 25], 4: [0, 14, 22, 26, 32], 5: [0, 19, 28, 33, 40],
  6: [0, 26, 36, 41, 49], 7: [0, 33, 45, 50, 59], 8: [0, 38, 50, 57, 66], 9: [0, 42, 56, 63, 73],
  10: [0, 46, 61, 69, 81], 11: [0, 51, 68, 76, 89], 12: [0, 56, 74, 84, 98], 13: [0, 61, 82, 92, 107],
  14: [0, 67, 90, 101, 118], 15: [0, 73, 98, 110, 129],
};

/** Single-premium bands: [≤2.99L, 3L–4.99L, 5L–9.99L, 10L–24.99L, ≥25L]. */
const SINGLE_HIGH_PREMIUM_INCENTIVE: Record<number, readonly [number, number, number, number, number]> = {
  1: [0, 1.5, 3, 4, 4.5], 2: [0, 1.5, 3.5, 4.5, 5], 3: [0, 2, 4, 5, 5.5], 4: [0, 2.5, 4.5, 5.5, 6],
  5: [0, 3, 5, 6, 7], 6: [0, 3.5, 5.5, 6.5, 7.5], 7: [0, 4, 6, 7, 8], 8: [0, 4.5, 6.5, 7.5, 8.5],
  9: [0, 5, 7, 8, 9], 10: [0, 5.5, 7.5, 8.5, 9.5], 11: [0, 6, 8, 9, 10], 12: [0, 6.5, 8.5, 9.5, 10.5],
  13: [0, 7, 9, 10, 11], 14: [0, 7.5, 9.5, 10.5, 11.5], 15: [0, 8, 10, 11, 12],
};

export function getHighPremiumIncentive(
  premiumType: DharaIIPremiumType,
  dp: number,
  annualEquivalentOrPurchasePrice: number
): number {
  if (premiumType === 'regular') {
    const clampedDp = Math.min(PLAN_892_MAX_DP, Math.max(PLAN_892_MIN_DP_REGULAR, Math.round(dp)));
    const band = annualEquivalentOrPurchasePrice < 50000 ? 0
      : annualEquivalentOrPurchasePrice < 75000 ? 1
      : annualEquivalentOrPurchasePrice < 100000 ? 2
      : annualEquivalentOrPurchasePrice < 200000 ? 3 : 4;
    return REGULAR_HIGH_PREMIUM_INCENTIVE[clampedDp][band];
  }
  const clampedDp = Math.min(PLAN_892_MAX_DP, Math.max(PLAN_892_MIN_DP_SINGLE, Math.round(dp)));
  const band = annualEquivalentOrPurchasePrice < 300000 ? 0
    : annualEquivalentOrPurchasePrice < 500000 ? 1
    : annualEquivalentOrPurchasePrice < 1000000 ? 2
    : annualEquivalentOrPurchasePrice < 2500000 ? 3 : 4;
  return SINGLE_HIGH_PREMIUM_INCENTIVE[clampedDp][band];
}

/** Online sale incentive (% increase in tabular rate). */
export function getOnlineIncentivePct(premiumType: DharaIIPremiumType, dp: number): number {
  if (premiumType === 'single') return 2.0;
  if (dp <= 4) return 2.0;
  if (dp === 5) return 4.0;
  if (dp <= 10) return 3.5;
  return 3.0;
}

/** Existing policyholder / nominee / beneficiary incentive (%); agent/intermediary channel only. */
export function getExistingPolicyholderIncentivePct(premiumType: DharaIIPremiumType): number {
  return premiumType === 'regular' ? 0.5 : 0.25;
}

/** Official sample annuity table (Age 45, secondary 40 where joint, offline new customer, yearly). */
export interface OfficalSampleAnnuityRow {
  option: DharaIIOption;
  premiumType: DharaIIPremiumType;
  samplePremium: number;
  dp5: number;
  dp10: number;
  dp15: number;
}

export const OFFICIAL_SAMPLE_ANNUITY_ROWS: OfficalSampleAnnuityRow[] = [
  { option: 1, premiumType: 'regular', samplePremium: 50000, dp5: 19950, dp10: 51975, dp15: 101215 },
  { option: 2, premiumType: 'regular', samplePremium: 50000, dp5: 16805, dp10: 43160, dp15: 83100 },
  { option: 3, premiumType: 'regular', samplePremium: 50000, dp5: 16020, dp10: 40790, dp15: 77880 },
  { option: 4, premiumType: 'regular', samplePremium: 50000, dp5: 15240, dp10: 38415, dp15: 72630 },
  { option: 5, premiumType: 'regular', samplePremium: 50000, dp5: 16400, dp10: 41940, dp15: 80410 },
  { option: 6, premiumType: 'regular', samplePremium: 50000, dp5: 16000, dp10: 40715, dp15: 77715 },
  { option: 7, premiumType: 'regular', samplePremium: 50000, dp5: 16345, dp10: 41770, dp15: 80030 },
  { option: 8, premiumType: 'regular', samplePremium: 50000, dp5: 18125, dp10: 45990, dp15: 86840 },
  { option: 9, premiumType: 'regular', samplePremium: 50000, dp5: 16590, dp10: 41470, dp15: 77130 },
  { option: 10, premiumType: 'single', samplePremium: 500000, dp5: 41600, dp10: 60300, dp15: 89450 },
  { option: 11, premiumType: 'single', samplePremium: 500000, dp5: 40400, dp10: 56400, dp15: 80100 },
];

export const OFFICIAL_ILLUSTRATION_1 = {
  option: 2 as DharaIIOption, premiumType: 'regular' as DharaIIPremiumType, primaryAge: 60,
  defermentYears: 5, annualPremium: 100000, annualAnnuity: 36130,
};
export const OFFICIAL_ILLUSTRATION_2 = {
  option: 10 as DharaIIOption, premiumType: 'single' as DharaIIPremiumType, primaryAge: 60,
  defermentYears: 5, purchasePrice: 1000000, annualAnnuity: 91100,
};
export const OFFICIAL_SAMPLE_AGES = { primary: 45, secondary: 40 } as const;
export const OFFICIAL_SAMPLE_DPS = [5, 10, 15] as const;

export function getOfficialSampleRow(option: DharaIIOption): OfficalSampleAnnuityRow {
  return OFFICIAL_SAMPLE_ANNUITY_ROWS.find((r) => r.option === option)!;
}

export function getOfficialSampleAnnualAnnuity(option: DharaIIOption, dp: number): number | null {
  if (dp !== 5 && dp !== 10 && dp !== 15) return null;
  const row = getOfficialSampleRow(option);
  return dp === 5 ? row.dp5 : dp === 10 ? row.dp10 : row.dp15;
}

/**
 * The official sample rates already include the high-premium ₹ add-on for the sample band.
 * Back it out to recover the sample base tabular rate per ₹1,000 (used only for same option/DP/age).
 */
export function getOfficialSampleBaseRatePer1000(option: DharaIIOption, dp: 5 | 10 | 15): number {
  const row = getOfficialSampleRow(option);
  const sampleAnnual = dp === 5 ? row.dp5 : dp === 10 ? row.dp10 : row.dp15;
  const highIncentive = getHighPremiumIncentive(row.premiumType, dp, row.samplePremium);
  return sampleAnnual / (row.samplePremium / 1000) - highIncentive;
}

/** Guaranteed Surrender Value factor DURING deferment only (Options 1–9 regular). */
export function getRegularGsVFactorDuringDeferment(dp: number, policyYear: number): number {
  const y = Math.round(policyYear);
  const d = Math.round(dp);
  if (y < 1 || y > d) return 0;
  if (y === 1) return 0;
  if (y >= 8) return 0.9;
  if (d <= y + 1) return 0.9;
  if (y === 2) return 0.3;
  if (y === 3) return 0.35;
  return 0.5;
}

/** GSV factor during deferment for any option; single 10/11: 75% Y1–3, 90% Y4+. */
export function getGsVFactorDuringDeferment(option: DharaIIOption, dp: number, policyYear: number): number {
  const y = Math.round(policyYear);
  if (y < 1 || y > dp) return 0;
  const meta = DHARA_II_OPTION_META[option];
  if (meta.premiumType === 'single') return y <= 3 ? 0.75 : 0.9;
  return getRegularGsVFactorDuringDeferment(dp, y);
}

export function effectiveAnnualRateFromHalfYearlyNominal(ratePct: number): number {
  return Math.pow(1 + ratePct / 200, 2) - 1;
}

export const PLAN_892_LOAN_EFFECTIVE_ANNUAL_RATE = effectiveAnnualRateFromHalfYearlyNominal(PLAN_892_LOAN_RATE_PCT);

export interface DharaIIEarlyRopEvent {
  age: number;
  policyYear: number;
  pctOfTotalPremiums: number;
  amount: number;
}

export function buildEarlyRopEvents(
  option: DharaIIOption,
  primaryAge: number,
  totalPremiumsPaid: number
): DharaIIEarlyRopEvent[] {
  const schedule = DHARA_II_OPTION_META[option].earlyRopSchedule;
  if (schedule === 'none') return [];
  const ages: { age: number; pct: number }[] = [];
  if (schedule === '50_at_75') ages.push({ age: 75, pct: 0.5 });
  else if (schedule === '100_at_75') ages.push({ age: 75, pct: 1 });
  else if (schedule === '50_at_80') ages.push({ age: 80, pct: 0.5 });
  else if (schedule === '100_at_80') ages.push({ age: 80, pct: 1 });
  else if (schedule === '5pct_76_95') {
    for (let age = 76; age <= 95; age++) ages.push({ age, pct: 0.05 });
  }
  return ages.map(({ age, pct }) => ({
    age,
    policyYear: age - primaryAge,
    pctOfTotalPremiums: pct,
    amount: Math.round(totalPremiumsPaid * pct),
  }));
}

/** Paid-up annual annuity = original annuity × paid years / original PPT. */
export function calculatePaidUpAnnuity(originalAnnualAnnuity: number, paidYears: number, pptYears: number): number {
  if (originalAnnualAnnuity <= 0 || paidYears <= 0 || pptYears <= 0) return 0;
  return Math.round(originalAnnualAnnuity * Math.min(paidYears, pptYears) / pptYears);
}

/** Paid-up death benefit as per Option and phase (regular policies). */
export function getPaidUpDeathBenefit(
  option: DharaIIOption,
  totalPremiumsPaid: number,
  cumulativeEarlyRopPaid: number,
  duringDeferment: boolean
): number {
  if (duringDeferment) return Math.round(totalPremiumsPaid * 1.05);
  if (option === 1 || option === 8) return 0;
  if (option === 2 || option === 9) return Math.round(totalPremiumsPaid);
  if (option >= 3 && option <= 7) return Math.max(0, Math.round(totalPremiumsPaid - cumulativeEarlyRopPaid));
  return Math.round(totalPremiumsPaid); // single options not relevant for paid-up
}

/** Liquidity Option — only Options 2, 9, 10, 11; after 5 yrs from first annuity; max 3 times; ≤60%. */
export interface LiquidityWithdrawalInput {
  option: DharaIIOption;
  yearsSinceFirstAnnuity: number;
  timesUsed: number;
  cumulativePctUsed: number;
  requestedPctOfPremiums: number;
  basePolicySurrenderValue: number;
  totalPremiumsPaid: number;
  priorLumpSumWithdrawn?: number;
}

export interface LiquidityWithdrawalResult {
  eligible: boolean;
  reasons: string[];
  computedLumpSum: number;
  cumulativePctAfter: number;
  remainingBenefitsPct: number;
  maxAdditionalPct: number;
}

export function calculateLiquidityWithdrawal(input: LiquidityWithdrawalInput): LiquidityWithdrawalResult {
  const meta = DHARA_II_OPTION_META[input.option];
  const cumulativeAfter = Math.round((input.cumulativePctUsed + Math.max(0, input.requestedPctOfPremiums)) * 100) / 100;
  const computedLumpSum = Math.round((Math.max(0, input.basePolicySurrenderValue) * Math.max(0, input.requestedPctOfPremiums)) / 100);
  const maxLumpSumBySixtyPct = Math.max(0, 0.6 * input.totalPremiumsPaid - (input.priorLumpSumWithdrawn ?? 0));
  const reasons: string[] = [];
  if (!meta.liquidityAvailable) reasons.push('Liquidity Option is available only under Options 2, 9, 10 and 11.');
  if (input.yearsSinceFirstAnnuity < PLAN_892_LIQUIDITY_MIN_YEARS_FROM_FIRST_ANNUITY) reasons.push('Not available until 5 years after the first annuity payment.');
  if (input.timesUsed >= PLAN_892_MAX_LIQUIDITY_TIMES) reasons.push('Maximum 3 liquidity withdrawals allowed.');
  if (input.requestedPctOfPremiums <= 0) reasons.push('Requested percentage must be greater than 0.');
  if (cumulativeAfter > PLAN_892_MAX_LIQUIDITY_PCT) reasons.push('Cumulative percentage cannot exceed 60% of total premiums paid.');
  if (computedLumpSum > maxLumpSumBySixtyPct + 0.01) reasons.push('Cumulative lump sum cannot exceed 60% of total premiums paid (excluding Top-up premiums).');
  return {
    eligible: reasons.length === 0,
    reasons,
    computedLumpSum: reasons.length === 0 ? computedLumpSum : 0,
    cumulativePctAfter: cumulativeAfter,
    remainingBenefitsPct: Math.max(0, 100 - cumulativeAfter),
    maxAdditionalPct: Math.max(0, PLAN_892_MAX_LIQUIDITY_PCT - input.cumulativePctUsed),
  };
}

/**
 * Advanced Annuity Option (Options 9 & 11 only): discounted value of up to 5 years of
 * annuities after first death post-deferment, using the 2026–27 cap of 6.78% p.a.
 * compounding half-yearly. Uses annualized payout for the selected annuity mode.
 */
export function calculateAdvanceAnnuityAmount(
  option: DharaIIOption,
  annualAnnuity: number,
  mode: DharaIIMode,
  years: number,
  proportionPct = 100,
  discountPct = PLAN_892_ADVANCED_ANNUITY_DISCOUNT_PCT
): number {
  if (!DHARA_II_OPTION_META[option].advancedAnnuityAvailable) return 0;
  const n = Math.min(5, Math.max(0, Math.floor(years)));
  const proportion = Math.min(100, Math.max(0, proportionPct));
  if (n <= 0 || proportion <= 0 || annualAnnuity <= 0 || discountPct < 0) return 0;
  const payout = annualAnnuity * MODAL_ANNUITY_FACTOR[mode];
  const halfYearRate = discountPct / 200;
  let pv = 0;
  for (let t = 1; t <= n; t++) pv += payout / Math.pow(1 + halfYearRate, 2 * t);
  return Math.round(pv * proportion / 100);
}

export const DEATH_INSTALMENT_MINIMUM: Record<DharaIIMode, number> = {
  monthly: 5000,
  quarterly: 15000,
  'half-yearly': 25000,
  yearly: 50000,
};

export interface DeathInstalmentResult {
  eligible: boolean;
  mode: DharaIIMode;
  years: number;
  payments: number;
  periodRatePct: number;
  instalmentAmount: number;
  totalPaid: number;
  minimumInstalment: number;
  lumpSumFallback: number;
}

/**
 * Death benefit in instalments: paid in advance over 5/10/15 years; discount rate
 * 5.11% p.a. effective (2026–27). If the computed instalment is below the mode minimum,
 * the claim is paid as a lump sum instead.
 */
export function calculateDeathBenefitInstalment(
  netClaimAmount: number,
  mode: DharaIIMode,
  years: 5 | 10 | 15,
  discountPct = PLAN_892_DEATH_INSTALMENT_DISCOUNT_PCT
): DeathInstalmentResult {
  const freq = MODE_FREQUENCY[mode];
  const n = years * freq;
  const periodRate = Math.pow(1 + discountPct / 100, 1 / freq) - 1;
  const annuityDueFactor = periodRate === 0
    ? n
    : ((1 - Math.pow(1 + periodRate, -n)) / periodRate) * (1 + periodRate);
  const rawInstalment = netClaimAmount > 0 ? netClaimAmount / annuityDueFactor : 0;
  const roundedInstalment = Math.round(rawInstalment);
  const minimumInstalment = DEATH_INSTALMENT_MINIMUM[mode];
  const eligible = netClaimAmount > 0 && roundedInstalment >= minimumInstalment;
  return {
    eligible,
    mode,
    years,
    payments: n,
    periodRatePct: Math.round(periodRate * 100 * 10000) / 10000,
    instalmentAmount: eligible ? roundedInstalment : 0,
    totalPaid: eligible ? roundedInstalment * n : 0,
    minimumInstalment,
    lumpSumFallback: eligible ? 0 : Math.round(Math.max(0, netClaimAmount)),
  };
}

export const PLAN_892_DEATH_INSTALMENT_LIMITS = {
  yearsOptions: [5, 10, 15] as const,
  minInstalment: DEATH_INSTALMENT_MINIMUM,
  discountRatePct: PLAN_892_DEATH_INSTALMENT_DISCOUNT_PCT,
} as const;

export const PLAN_892_ADVANCED_ANNUITY_LIMITS = {
  maxYears: 5,
  maxProportionPct: 100,
  minProportionPct: 1,
  discountRatePct: PLAN_892_ADVANCED_ANNUITY_DISCOUNT_PCT,
  claimWindowMonths: 6,
} as const;

/** Discounted-value reduction on a later surrender/death after an advanced annuity was paid. */
export function getAdvancedAnnuityReduction(
  advancedAnnuityAmount: number,
  advancePeriodMonths: number,
  elapsedMonths = 0
): number {
  if (advancedAnnuityAmount <= 0 || advancePeriodMonths <= 0) return 0;
  if (elapsedMonths <= 0) return Math.round(advancedAnnuityAmount);
  if (elapsedMonths >= advancePeriodMonths) return 0;
  return Math.round(advancedAnnuityAmount * (advancePeriodMonths - elapsedMonths) / advancePeriodMonths);
}

/** Top-up Annuity eligibility checker (pure validation; actual rate is then-prevailing Option 10/11 rate). */
export interface TopUpValidationInput {
  additionalPremium: number;
  baseInForce: boolean;
  inDeferment: boolean;
  yearsRemainingInDeferment: number;
}
export interface TopUpValidationResult {
  eligible: boolean;
  reasons: string[];
  minAdditionalPremium: number;
}
export function validateTopUpRequest(input: TopUpValidationInput): TopUpValidationResult {
  const reasons: string[] = [];
  if (!input.baseInForce) reasons.push('Base policy must be in-force.');
  if (!input.inDeferment) reasons.push('Top-up Annuity is allowed only during the deferment period.');
  if (input.yearsRemainingInDeferment < 1) reasons.push('At least one full year of deferment must remain on the Base policy.');
  if (!Number.isFinite(input.additionalPremium) || input.additionalPremium < PLAN_892_MIN_TOPUP) {
    reasons.push(`Minimum additional premium for each Top-up tranche is ₹${PLAN_892_MIN_TOPUP.toLocaleString('en-IN')}.`);
  }
  return { eligible: reasons.length === 0, reasons, minAdditionalPremium: PLAN_892_MIN_TOPUP };
}

/** Revival interest estimate: 9.50% p.a. compounding half-yearly (1 May 2026 – 30 Apr 2027). */
export function estimateRevivalInterest(
  arrearsAmount: number,
  monthsOverdue: number,
  ratePct = PLAN_892_REVIVAL_INTEREST_PCT
): number {
  if (arrearsAmount <= 0 || monthsOverdue <= 0 || ratePct <= 0) return 0;
  const halfYears = monthsOverdue / 6;
  return Math.round(arrearsAmount * (Math.pow(1 + ratePct / 200, halfYears) - 1));
}

/** Check whether a paid-up annuity (plus top-up) falls below the product minimum instalment. */
export function isPaidUpAnnuityBelowMinimum(
  annualAnnuity: number,
  mode: DharaIIMode,
  divyangjanExemption = false
): boolean {
  if (divyangjanExemption) return false;
  const modal = (annualAnnuity * MODAL_ANNUITY_FACTOR[mode]) / MODE_FREQUENCY[mode];
  return modal + 0.001 < PLAN_892_MIN_ANNUITY[mode];
}

/** Maximum policy loan based on the GSV floor and effective annual interest cap. */
export function calculateMaxLoanFromGsV(gsvFloor: number, annualAnnuityPayable: number): {
  maxLoan: number;
  maxByInterest: number;
  maxByGsV: number;
} {
  const effectiveRate = PLAN_892_LOAN_EFFECTIVE_ANNUAL_RATE;
  const maxByInterest = annualAnnuityPayable > 0 && effectiveRate > 0
    ? Math.floor((0.5 * annualAnnuityPayable) / effectiveRate)
    : 0;
  const maxByGsV = gsvFloor > 0 ? Math.floor(0.8 * gsvFloor) : 0;
  return { maxLoan: Math.min(maxByInterest, maxByGsV), maxByInterest, maxByGsV };
}

/** QROPS wrapper: Options 10 & 11 only, vesting age at least 55, UK transfer conditions apply. */
export function validateQropsEligibility(option: DharaIIOption, vestingAge: number): { eligible: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (option !== 10 && option !== 11) reasons.push('QROPS is available only under Option 10 and Option 11.');
  if (vestingAge < PLAN_892_QROPS_MIN_VESTING_AGE) {
    reasons.push(`QROPS minimum vesting age is ${PLAN_892_QROPS_MIN_VESTING_AGE} years.`);
  }
  return { eligible: reasons.length === 0, reasons };
}

/**
 * Base tabular rates per ₹1,000 AEP / Purchase Price, recovered by backing the published
 * high-premium incentive out of EVERY row of LIC's official Age-45 sample table
 * (brochure page 27: Primary 45 / Secondary 40, offline new customer, yearly annuity).
 * Official illustrations supply two additional Age-60 / DP-5 base anchors (Options 2 & 10).
 */
export const DHARA_II_SAMPLE_BASE_RATES_PER_1000: Record<DharaIIOption, { dp5: number; dp10: number; dp15: number }> = {
  1: { dp5: 380.0, dp10: 993.5, dp15: 1951.3 },
  2: { dp5: 317.1, dp10: 817.2, dp15: 1589.0 },
  3: { dp5: 301.4, dp10: 769.8, dp15: 1484.6 },
  4: { dp5: 285.8, dp10: 722.3, dp15: 1379.6 },
  5: { dp5: 309.0, dp10: 792.8, dp15: 1535.2 },
  6: { dp5: 301.0, dp10: 768.3, dp15: 1481.3 },
  7: { dp5: 307.9, dp10: 789.4, dp15: 1527.6 },
  8: { dp5: 343.5, dp10: 873.8, dp15: 1663.8 },
  9: { dp5: 312.8, dp10: 783.4, dp15: 1469.6 },
  10: { dp5: 78.2, dp10: 113.1, dp15: 168.9 },
  11: { dp5: 75.8, dp10: 105.3, dp15: 150.2 },
};

export const DHARA_II_ILLUSTRATION_BASE_RATES = {
  option2_age60_dp5: 328.3,
  option10_age60_dp5: 85.1,
} as const;

export const DHARA_II_TAX_SLAB_PRESETS = [0, 5, 10, 20, 30] as const;

export function calculateAnnuityTax(annualAnnuity: number, slabPct: number): {
  annualAnnuity: number;
  slabPct: number;
  annualTax: number;
  postTaxAnnual: number;
  postTaxMonthly: number;
} {
  const safeAnnuity = Math.max(0, annualAnnuity);
  const safeSlab = Math.min(100, Math.max(0, slabPct));
  const annualTax = Math.round((safeAnnuity * safeSlab) / 100);
  const postTaxAnnual = safeAnnuity - annualTax;
  return {
    annualAnnuity: safeAnnuity,
    slabPct: safeSlab,
    annualTax,
    postTaxAnnual,
    postTaxMonthly: Math.round(postTaxAnnual / 12),
  };
}

export function getNearestOfficialSampleDp(dp: number): 5 | 10 | 15 {
  const d = Math.max(1, Math.round(dp));
  if (d <= 7) return 5;
  if (d <= 12) return 10;
  return 15;
}

export type DharaIIRateSource = 'official-sample' | 'official-illustration' | 'planning-reference' | 'user-quote';

export interface DharaIIBaseRateResolution {
  baseRatePer1000: number;
  source: Exclude<DharaIIRateSource, 'user-quote'>;
  referenceDp: 5 | 10 | 15;
  referenceAge: number;
  referenceLabel: string;
  note: string;
}

export function resolveBaseRate(
  option: DharaIIOption,
  primaryAge: number,
  secondaryAge: number | undefined,
  dp: number
): DharaIIBaseRateResolution {
  const meta = DHARA_II_OPTION_META[option];
  const joint = meta.lifeType === 'joint';
  const age = Math.round(primaryAge);
  const d = Math.round(dp);
  const sampleDp = d === 5 || d === 10 || d === 15 ? (d as 5 | 10 | 15) : null;
  if (age === OFFICIAL_SAMPLE_AGES.primary && sampleDp && (!joint || Math.round(secondaryAge ?? 0) === OFFICIAL_SAMPLE_AGES.secondary)) {
    return {
      baseRatePer1000: DHARA_II_SAMPLE_BASE_RATES_PER_1000[option][`dp${sampleDp}`],
      source: 'official-sample',
      referenceDp: sampleDp,
      referenceAge: OFFICIAL_SAMPLE_AGES.primary,
      referenceLabel: `Official sample table (Age ${OFFICIAL_SAMPLE_AGES.primary}${joint ? ' / Secondary 40' : ''}, DP ${sampleDp})`,
      note: `Base tabular rate derived from LIC's official Age-45 sample table for ${meta.name} with ${sampleDp}-year deferment (offline new customer). Published incentives are applied separately.`,
    };
  }
  if (age === OFFICIAL_ILLUSTRATION_1.primaryAge && d === OFFICIAL_ILLUSTRATION_1.defermentYears && option === 2) {
    return {
      baseRatePer1000: DHARA_II_ILLUSTRATION_BASE_RATES.option2_age60_dp5,
      source: 'official-illustration',
      referenceDp: 5,
      referenceAge: 60,
      referenceLabel: 'Official Illustration 1 (Option 2, Age 60, DP 5)',
      note: "Base tabular rate recovered from LIC's official Illustration 1 (Option 2, Age 60, DP 5, annual premium ₹1,00,000 → annual annuity ₹36,130, offline new customer).",
    };
  }
  if (age === OFFICIAL_ILLUSTRATION_2.primaryAge && d === OFFICIAL_ILLUSTRATION_2.defermentYears && option === 10) {
    return {
      baseRatePer1000: DHARA_II_ILLUSTRATION_BASE_RATES.option10_age60_dp5,
      source: 'official-illustration',
      referenceDp: 5,
      referenceAge: 60,
      referenceLabel: 'Official Illustration 2 (Option 10, Age 60, DP 5)',
      note: "Base tabular rate recovered from LIC's official Illustration 2 (Option 10, Age 60, DP 5, purchase price ₹10,00,000 → annual annuity ₹91,100, offline new customer).",
    };
  }
  const refDp = getNearestOfficialSampleDp(d);
  return {
    baseRatePer1000: DHARA_II_SAMPLE_BASE_RATES_PER_1000[option][`dp${refDp}`],
    source: 'planning-reference',
    referenceDp: refDp,
    referenceAge: OFFICIAL_SAMPLE_AGES.primary,
    referenceLabel: `Planning reference: Age 45 official sample table, nearest DP ${refDp}`,
    note: `LIC's brochure does not publish a full Age × Option × Deferment rate book. This uses the nearest official Age-45 sample row (DP ${refDp}) for ${meta.name} as a transparent planning reference only — it is NOT an Age ${age} / DP ${d} quote. Enter your exact LIC annual annuity quote for a reliable result.`,
  };
}

export interface DharaIIInput {
  option: DharaIIOption;
  primaryAge: number;
  secondaryAge?: number;
  defermentYears: number;
  premiumMode: DharaIIMode;
  annuityMode: DharaIIMode;
  premiumAmount: number;
  channel: DharaIIChannel;
  existingPolicyholder?: boolean;
  divyangjan?: boolean;
  exactAnnualAnnuityQuote?: number | null;
  qrops?: boolean;
}

export interface DharaIIScheduleRow {
  policyYear: number;
  primaryAge: number;
  secondaryAge: number | null;
  phase: 'deferment' | 'annuity';
  premiumPaidThisYear: number;
  annualEquivalentPremium: number;
  totalPremiumsPaid: number;
  annualAnnuity: number;
  modalAnnuity: number;
  annualPayout: number;
  cumulativeAnnuityPaid: number;
  earlyRopPaidThisYear: number;
  cumulativeEarlyRopPaid: number;
  deathBenefit: number;
  gsv: number;
  surrenderAllowed: boolean;
  loanEligible: boolean;
  maxLoanGsVFloor: number;
}

export interface DharaIIResult {
  valid: boolean;
  errors: string[];
  warnings: string[];

  option: DharaIIOption;
  optionName: string;
  optionShortName: string;
  premiumType: DharaIIPremiumType;
  isJointLife: boolean;
  loanAvailable: boolean;
  liquidityAvailable: boolean;
  advancedAnnuityAvailable: boolean;
  surrenderAfterDeferment: boolean;

  primaryAge: number;
  secondaryAge: number | null;
  defermentYears: number;
  pptYears: number;
  vestingAge: number;
  secondaryVestingAge: number | null;
  firstAnnuityYear: number;
  maxEntryAge: number;

  premiumMode: DharaIIMode;
  annuityMode: DharaIIMode;
  annuityFrequency: number;
  modalAnnuityFactor: number;
  premiumAmount: number;
  annualEquivalentPremium: number;
  totalPremiumsPaid: number;

  minRequiredPremium: number;
  minYearlyPremium: number | null;
  minSinglePurchasePrice: number | null;

  channel: DharaIIChannel;
  existingPolicyholder: boolean;
  divyangjan: boolean;
  qrops: boolean;
  onlineIncentivePct: number;
  existingIncentivePct: number;
  divyangjanIncentivePct: number;
  totalIncentivePct: number;
  highPremiumIncentivePer1000: number;
  baseRatePer1000: number | null;
  appliedRatePer1000: number | null;
  effectiveRatePer1000: number | null;
  rateSource: DharaIIRateSource;
  rateSourceLabel: string;
  rateBasisNote: string;
  referenceDp: number | null;
  referenceAge: number | null;
  exactAnnualAnnuityQuote: number | null;
  exactOfficialAnchor: boolean;
  exactOfficialAnchorLabel: string | null;

  annualAnnuity: number;
  modalAnnuity: number;
  annualPayoutAmount: number;
  minAnnuityApplies: boolean;
  minRequiredModalAnnuity: number;
  minAnnuityMet: boolean;
  simplePaybackYears: number | null;
  yieldOnTotalPremiumsPct: number;

  deathBenefitDuringDeferment: number;
  deathBenefitAfterDeferment: number;
  earlyRopEvents: DharaIIEarlyRopEvent[];
  totalEarlyRop: number;
  gsvAtVesting: number;
  gsvAfterFirstAnnuityYear: number;
  maxLoanAtVesting: number;
  maxLoanAfterFirstAnnuityYear: number;
  loanEffectiveAnnualRatePct: number;

  schedule: DharaIIScheduleRow[];
}

function clampInt(value: number, min: number, max: number): number {
  const n = Number.isFinite(value) ? Math.round(value) : min;
  return Math.min(max, Math.max(min, n));
}

function getEarlyRopFirstAge(option: DharaIIOption): number | null {
  const s = DHARA_II_OPTION_META[option].earlyRopSchedule;
  if (s === 'none') return null;
  if (s === '50_at_75' || s === '100_at_75') return 75;
  if (s === '50_at_80' || s === '100_at_80') return 80;
  return 76;
}

function getSecondaryMaxEntryAge(option: DharaIIOption, dp: number): number | null {
  if (option === 8) return 65 - dp;
  if (option === 9 || option === 11) return 70 - dp;
  return null;
}

function computeGsVAtEndOfYear(
  option: DharaIIOption,
  dp: number,
  policyYear: number,
  totalPremiumsPaidToDate: number,
  totalPremiumsPaidFullTerm: number,
  annualPayoutAmount: number,
  cumulativeEarlyRopPaid: number
): number {
  if (policyYear < 1) return 0;
  if (policyYear <= dp) {
    const factor = getGsVFactorDuringDeferment(option, dp, policyYear);
    return Math.round(totalPremiumsPaidToDate * factor);
  }
  const meta = DHARA_II_OPTION_META[option];
  if (!meta.surrenderAfterDeferment) return 0;
  const paidAnnuityYears = Math.max(0, policyYear - dp - 1);
  const value = 0.9 * totalPremiumsPaidFullTerm - paidAnnuityYears * annualPayoutAmount - cumulativeEarlyRopPaid;
  return Math.max(0, Math.round(value));
}

export function calculateNewJeevanDharaII(input: DharaIIInput): DharaIIResult {
  const option = (Number(input.option) as DharaIIOption);
  const meta = DHARA_II_OPTION_META[option] ?? DHARA_II_OPTION_META[1];
  const premiumType = meta.premiumType;
  const isJointLife = meta.lifeType === 'joint';
  const errors: string[] = [];
  const warnings: string[] = [];

  const primaryAge = clampInt(input.primaryAge, 1, 120);
  const rawSecondaryAge = input.secondaryAge;
  const secondaryAge = isJointLife ? clampInt(rawSecondaryAge ?? 0, 0, 120) : null;
  const dp = clampInt(input.defermentYears, 0, 30);
  const premiumMode = DHARA_II_MODES.includes(input.premiumMode) ? input.premiumMode : 'yearly';
  const annuityMode = DHARA_II_MODES.includes(input.annuityMode) ? input.annuityMode : 'yearly';
  const annuityFrequency = MODE_FREQUENCY[annuityMode];
  const modalAnnuityFactor = MODAL_ANNUITY_FACTOR[annuityMode];
  const premiumAmount = Math.max(0, Number.isFinite(input.premiumAmount) ? input.premiumAmount : 0);
  const channel: DharaIIChannel = input.channel === 'online' ? 'online' : 'offline';
  const existingPolicyholder = Boolean(input.existingPolicyholder);
  const divyangjan = Boolean(input.divyangjan) && option === 10;
  if (input.divyangjan && option !== 10) {
    warnings.push('The Divyangjan provision (minimum ₹50,000 purchase price and 2.00% tabular-rate incentive) is available only under Option 10. It was ignored for this option.');
  }
  const qrops = Boolean(input.qrops);
  const quoteInput = input.exactAnnualAnnuityQuote;
  const exactAnnualAnnuityQuote = typeof quoteInput === 'number' && Number.isFinite(quoteInput) && quoteInput > 0
    ? Math.round(quoteInput)
    : null;

  const maxEntryAge = meta.maxVestingAge - dp;
  const vestingAge = primaryAge + dp;
  if (primaryAge < PLAN_892_MIN_ENTRY_AGE) errors.push(`Minimum entry age is ${PLAN_892_MIN_ENTRY_AGE} years.`);
  if (dp < (premiumType === 'single' ? PLAN_892_MIN_DP_SINGLE : PLAN_892_MIN_DP_REGULAR) || dp > PLAN_892_MAX_DP) {
    errors.push(premiumType === 'single' ? 'Deferment period for single premium must be 1 to 15 years.' : 'Deferment period for regular premium must be 2 to 15 years.');
  }
  if (primaryAge + dp < PLAN_892_MIN_VESTING_AGE) {
    errors.push(`Minimum vesting age is ${PLAN_892_MIN_VESTING_AGE} years (entry age + deferment period must be at least ${PLAN_892_MIN_VESTING_AGE}).`);
  }
  if (primaryAge + dp > meta.maxVestingAge) {
    errors.push(`Maximum vesting age for Option ${option} is ${meta.maxVestingAge} years (max entry age at DP ${dp} is ${Math.max(0, maxEntryAge)}).`);
  }
  if (premiumType === 'single' && primaryAge > 70) {
    errors.push('Maximum entry age is 70 years for single premium options.');
  }
  if (isJointLife) {
    if (secondaryAge === null || secondaryAge < PLAN_892_MIN_ENTRY_AGE) {
      errors.push(`Secondary annuitant minimum entry age is ${PLAN_892_MIN_ENTRY_AGE} years.`);
    }
    const secondaryMax = getSecondaryMaxEntryAge(option, dp);
    if (secondaryAge !== null && secondaryMax !== null && secondaryAge > secondaryMax) {
      errors.push(`Secondary annuitant maximum entry age for Option ${option} at DP ${dp} is ${Math.max(0, secondaryMax)} years.`);
    }
    warnings.push('Joint life annuity requires the two annuitants to be spouse, siblings, parent-in-law, or lineal descendant/ascendant (grandparent, parent, child, grandchild) of the same family.');
  }
  if (qrops) {
    const q = validateQropsEligibility(option, vestingAge);
    if (!q.eligible) q.reasons.forEach((r) => errors.push(r));
  }
  if (exactAnnualAnnuityQuote === null && typeof quoteInput === 'number' && quoteInput < 0) {
    errors.push('Exact LIC annual annuity quote cannot be negative.');
  }

  const minYearlyPremium = premiumType === 'regular' ? getMinimumYearlyPremium(option, dp, primaryAge) : null;
  const minSinglePurchasePrice = premiumType === 'single' ? getMinimumSinglePurchasePrice(option, dp, primaryAge, divyangjan) : null;
  const minRequiredPremium = premiumType === 'regular'
    ? getMinimumRegularInstalmentPremium(option, dp, primaryAge, premiumMode)
    : (minSinglePurchasePrice ?? 0);

  if (premiumAmount <= 0) {
    errors.push('Enter a premium or purchase price greater than zero.');
  } else if (premiumAmount + 0.001 < minRequiredPremium) {
    errors.push(premiumType === 'regular'
      ? `Minimum ${premiumMode} instalment premium for Option ${option}, DP ${dp}, age ${primaryAge} is ₹${minRequiredPremium.toLocaleString('en-IN')} (minimum yearly premium ₹${(minYearlyPremium ?? 0).toLocaleString('en-IN')}).`
      : `Minimum purchase price for Option ${option}, DP ${dp}, age ${primaryAge} is ₹${minRequiredPremium.toLocaleString('en-IN')}.`);
  }

  const annualEquivalentPremium = premiumType === 'regular'
    ? premiumAmount / PREMIUM_CONVERSION_FACTOR[premiumMode]
    : premiumAmount;
  const pptYears = premiumType === 'regular' ? dp : 1;
  const totalPremiumsPaid = premiumType === 'regular'
    ? Math.round(premiumAmount * dp)
    : Math.round(premiumAmount);

  const baseResolution = resolveBaseRate(option, primaryAge, secondaryAge ?? undefined, dp);
  const onlineIncentivePct = exactAnnualAnnuityQuote === null && channel === 'online' ? getOnlineIncentivePct(premiumType, dp) : 0;
  let existingIncentivePct = 0;
  if (existingPolicyholder) {
    if (channel === 'online') {
      warnings.push('Existing policyholder/nominee incentive (0.50% regular / 0.25% single) is available only when the plan is purchased through an Agent, Corporate Agent, Broker or Insurance Marketing Firm. It is not applied on the online channel.');
    } else {
      existingIncentivePct = exactAnnualAnnuityQuote === null ? getExistingPolicyholderIncentivePct(premiumType) : 0;
      warnings.push('Existing policyholder incentive assumes you meet LIC\'s conditions (existing in-force policy, policy matured within 1 year, or death claim paid within 1 year, for you or an eligible family member) and purchase through an agent/intermediary.');
    }
  }
  const divyangjanIncentivePct = exactAnnualAnnuityQuote === null && divyangjan ? 2.0 : 0;
  const totalIncentivePct = onlineIncentivePct + existingIncentivePct + divyangjanIncentivePct;
  const highPremiumIncentivePer1000 = exactAnnualAnnuityQuote === null
    ? getHighPremiumIncentive(premiumType, dp, annualEquivalentPremium)
    : 0;

  let annualAnnuity: number;
  let rateSource: DharaIIRateSource;
  let baseRatePer1000: number | null;
  let appliedRatePer1000: number | null;
  let rateSourceLabel: string;
  let rateBasisNote: string;

  if (exactAnnualAnnuityQuote !== null) {
    annualAnnuity = exactAnnualAnnuityQuote;
    rateSource = 'user-quote';
    baseRatePer1000 = null;
    appliedRatePer1000 = null;
    rateSourceLabel = 'Your exact LIC annual annuity quote';
    rateBasisNote = 'Your entered annual annuity quote overrides all table, illustration and incentive estimates. Modal annuity is derived using LIC\'s modal conversion factor.';
  } else {
    const per1000Units = annualEquivalentPremium / 1000;
    const tabularWithPct = baseResolution.baseRatePer1000 * (1 + totalIncentivePct / 100);
    const rawAnnual = tabularWithPct * per1000Units + highPremiumIncentivePer1000 * per1000Units;
    annualAnnuity = Math.max(0, Math.round(rawAnnual));
    rateSource = baseResolution.source;
    baseRatePer1000 = baseResolution.baseRatePer1000;
    appliedRatePer1000 = Math.round(tabularWithPct * 10000) / 10000;
    rateSourceLabel = baseResolution.referenceLabel;
    rateBasisNote = baseResolution.note;
  }

  const effectiveRatePer1000 = annualEquivalentPremium > 0 && annualAnnuity > 0
    ? Math.round((annualAnnuity / (annualEquivalentPremium / 1000)) * 10000) / 10000
    : null;

  const rawModal = (annualAnnuity * modalAnnuityFactor) / annuityFrequency;
  const modalAnnuity = Math.round(rawModal);
  const annualPayoutAmount = modalAnnuity * annuityFrequency;

  // Determine exact official anchor match (before incentive/quote modifications)
  const samplePremium = premiumType === 'regular' ? 50000 : 500000;
  const jointSampleAgeOk = !isJointLife || secondaryAge === OFFICIAL_SAMPLE_AGES.secondary;
  const exactSampleAnchor = exactAnnualAnnuityQuote === null
    && baseResolution.source === 'official-sample'
    && primaryAge === OFFICIAL_SAMPLE_AGES.primary
    && (dp === 5 || dp === 10 || dp === 15)
    && jointSampleAgeOk
    && channel === 'offline'
    && !existingPolicyholder
    && !divyangjan
    && premiumMode === 'yearly'
    && annuityMode === 'yearly'
    && premiumAmount === samplePremium;
  const exactIllustration1Anchor = exactAnnualAnnuityQuote === null
    && option === 2
    && primaryAge === 60
    && dp === 5
    && premiumAmount === 100000
    && premiumMode === 'yearly'
    && annuityMode === 'yearly'
    && channel === 'offline'
    && !existingPolicyholder
    && !divyangjan;
  const exactIllustration2Anchor = exactAnnualAnnuityQuote === null
    && option === 10
    && primaryAge === 60
    && dp === 5
    && premiumAmount === 1000000
    && annuityMode === 'yearly'
    && channel === 'offline'
    && !existingPolicyholder
    && !divyangjan;
  const exactOfficialAnchor = exactSampleAnchor || exactIllustration1Anchor || exactIllustration2Anchor;
  const exactOfficialAnchorLabel = exactSampleAnchor
    ? `Matches LIC official Age-45 sample table (Option ${option}, DP ${dp}, ${premiumType === 'single' ? 'purchase price ₹5,00,000' : 'annual premium ₹50,000'})`
    : exactIllustration1Anchor
      ? 'Matches LIC official Illustration 1 (Option 2, Age 60, DP 5, annual premium ₹1,00,000 → ₹36,130/year)'
      : exactIllustration2Anchor
        ? 'Matches LIC official Illustration 2 (Option 10, Age 60, DP 5, purchase price ₹10,00,000 → ₹91,100/year)'
        : null;

  if (exactAnnualAnnuityQuote === null) {
    if (baseResolution.source === 'planning-reference') {
      warnings.push(baseResolution.note);
    } else if (!exactOfficialAnchor) {
      warnings.push('This result is derived from an official LIC base rate plus published incentive rules (or a premium/channel/mode different from the official worked example). It is an estimate, not a binding LIC quote — confirm with LIC or enter your exact annual annuity quote.');
    }
    if (isJointLife && [5, 10, 15].includes(dp) && primaryAge === OFFICIAL_SAMPLE_AGES.primary && secondaryAge !== OFFICIAL_SAMPLE_AGES.secondary) {
      warnings.push('The official joint-life sample assumes Secondary Annuitant age 40. A different secondary age changes the actual annuity; this result is a planning reference only.');
    }
  }

  const minAnnuityApplies = !(divyangjan && option === 10);
  const minRequiredModalAnnuity = PLAN_892_MIN_ANNUITY[annuityMode];
  const minAnnuityMet = !minAnnuityApplies || rawModal + 0.001 >= minRequiredModalAnnuity;
  if (!minAnnuityMet) {
    const message = `Modal annuity (₹${modalAnnuity.toLocaleString('en-IN')} ${annuityMode}) is below LIC's minimum annuity of ₹${minRequiredModalAnnuity.toLocaleString('en-IN')} ${annuityMode}.`;
    if (exactAnnualAnnuityQuote !== null) errors.push(message);
    else warnings.push(`${message} Because this rate is an estimate, LIC's actual quoted rate may clear the minimum; verify before applying.`);
  }

  const earlyRopEvents = premiumType === 'regular' ? buildEarlyRopEvents(option, primaryAge, totalPremiumsPaid) : [];
  const totalEarlyRop = earlyRopEvents.reduce((sum, e) => sum + e.amount, 0);

  const deathBenefitDuringDeferment = Math.round(totalPremiumsPaid * 1.05);
  let deathBenefitAfterDeferment: number;
  if (option === 1 || option === 8) deathBenefitAfterDeferment = 0;
  else if (option === 2 || option === 9) deathBenefitAfterDeferment = totalPremiumsPaid;
  else if (option >= 3 && option <= 7) deathBenefitAfterDeferment = Math.max(0, totalPremiumsPaid - totalEarlyRop);
  else deathBenefitAfterDeferment = totalPremiumsPaid;

  const gsvAtVesting = computeGsVAtEndOfYear(
    option, dp, dp, totalPremiumsPaid, totalPremiumsPaid, annualPayoutAmount, 0
  );
  // First annuity year is DP+1; GSV convention deducts annuities only from the year after first payment.
  const firstRopAge = getEarlyRopFirstAge(option);
  const ropCumulativeAtFirstAnnuityYear = earlyRopEvents
    .filter((e) => e.policyYear <= dp + 1)
    .reduce((s, e) => s + e.amount, 0);
  const gsvAfterFirstAnnuityYear = computeGsVAtEndOfYear(
    option, dp, dp + 1, totalPremiumsPaid, totalPremiumsPaid, annualPayoutAmount, ropCumulativeAtFirstAnnuityYear
  );
  const maxLoanAtVesting = meta.loanAvailable
    ? calculateMaxLoanFromGsV(gsvAtVesting, annualPayoutAmount).maxLoan
    : 0;
  const maxLoanAfterFirstAnnuityYear = meta.loanAvailable && (firstRopAge === null || primaryAge + dp + 1 < firstRopAge)
    ? calculateMaxLoanFromGsV(gsvAfterFirstAnnuityYear, annualPayoutAmount).maxLoan
    : 0;

  const simplePaybackYears = annualAnnuity > 0 ? totalPremiumsPaid / annualAnnuity : null;
  const yieldOnTotalPremiumsPct = totalPremiumsPaid > 0 && annualAnnuity > 0
    ? Math.round((annualAnnuity / totalPremiumsPaid) * 10000) / 100
    : 0;

  const maxPolicyYear = Math.min(90, Math.max(dp + 5, 100 - primaryAge));
  const schedule: DharaIIScheduleRow[] = [];
  for (let y = 1; y <= maxPolicyYear; y++) {
    const phase: 'deferment' | 'annuity' = y <= dp ? 'deferment' : 'annuity';
    const premiumPaidThisYear = premiumType === 'regular'
      ? (y <= dp ? premiumAmount : 0)
      : (y === 1 ? premiumAmount : 0);
    const totalPremiumsPaidToDate = premiumType === 'regular'
      ? Math.round(premiumAmount * Math.min(y, dp))
      : Math.round(premiumAmount);
    const ropThisYear = earlyRopEvents
      .filter((e) => e.policyYear === y)
      .reduce((s, e) => s + e.amount, 0);
    const cumulativeEarlyRop = earlyRopEvents
      .filter((e) => e.policyYear <= y)
      .reduce((s, e) => s + e.amount, 0);
    const inAnnuity = y > dp;
    const rowAnnualAnnuity = inAnnuity ? annualAnnuity : 0;
    const rowModalAnnuity = inAnnuity ? modalAnnuity : 0;
    const rowAnnualPayout = inAnnuity ? annualPayoutAmount : 0;
    const paidAnnuityYears = inAnnuity ? Math.max(0, y - dp - 1) : 0;
    const cumulativeAnnuityPaid = paidAnnuityYears * annualPayoutAmount;

    let deathBenefit: number;
    if (phase === 'deferment') {
      deathBenefit = Math.round(totalPremiumsPaidToDate * 1.05);
    } else if (option === 1 || option === 8) {
      deathBenefit = 0;
    } else if (option === 2 || option === 9) {
      deathBenefit = totalPremiumsPaid;
    } else if (option >= 3 && option <= 7) {
      deathBenefit = Math.max(0, totalPremiumsPaid - cumulativeEarlyRop);
    } else {
      deathBenefit = totalPremiumsPaid;
    }

    const gsv = computeGsVAtEndOfYear(
      option, dp, y, totalPremiumsPaidToDate, totalPremiumsPaid, annualPayoutAmount, cumulativeEarlyRop
    );
    const surrenderAllowed = premiumType === 'single'
      ? true
      : (phase === 'deferment' ? true : meta.surrenderAfterDeferment);
    const loanEligible = meta.loanAvailable
      && gsv > 0
      && (firstRopAge === null || primaryAge + y < firstRopAge);
    const maxLoanGsVFloor = loanEligible
      ? calculateMaxLoanFromGsV(gsv, rowAnnualPayout).maxLoan
      : 0;

    schedule.push({
      policyYear: y,
      primaryAge: primaryAge + y,
      secondaryAge: secondaryAge !== null ? secondaryAge + y : null,
      phase,
      premiumPaidThisYear: Math.round(premiumPaidThisYear),
      annualEquivalentPremium: Math.round(annualEquivalentPremium),
      totalPremiumsPaid: totalPremiumsPaidToDate,
      annualAnnuity: rowAnnualAnnuity,
      modalAnnuity: rowModalAnnuity,
      annualPayout: rowAnnualPayout,
      cumulativeAnnuityPaid,
      earlyRopPaidThisYear: ropThisYear,
      cumulativeEarlyRopPaid: cumulativeEarlyRop,
      deathBenefit,
      gsv,
      surrenderAllowed,
      loanEligible,
      maxLoanGsVFloor,
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,

    option,
    optionName: meta.name,
    optionShortName: meta.shortName,
    premiumType,
    isJointLife,
    loanAvailable: meta.loanAvailable,
    liquidityAvailable: meta.liquidityAvailable,
    advancedAnnuityAvailable: meta.advancedAnnuityAvailable,
    surrenderAfterDeferment: meta.surrenderAfterDeferment,

    primaryAge,
    secondaryAge,
    defermentYears: dp,
    pptYears,
    vestingAge,
    secondaryVestingAge: secondaryAge !== null ? secondaryAge + dp : null,
    firstAnnuityYear: dp + 1,
    maxEntryAge,

    premiumMode,
    annuityMode,
    annuityFrequency,
    modalAnnuityFactor,
    premiumAmount,
    annualEquivalentPremium: Math.round(annualEquivalentPremium),
    totalPremiumsPaid,

    minRequiredPremium,
    minYearlyPremium,
    minSinglePurchasePrice,

    channel,
    existingPolicyholder,
    divyangjan,
    qrops,
    onlineIncentivePct,
    existingIncentivePct,
    divyangjanIncentivePct,
    totalIncentivePct,
    highPremiumIncentivePer1000,
    baseRatePer1000,
    appliedRatePer1000,
    effectiveRatePer1000,
    rateSource,
    rateSourceLabel,
    rateBasisNote,
    referenceDp: rateSource === 'user-quote' ? null : baseResolution.referenceDp,
    referenceAge: rateSource === 'user-quote' ? null : baseResolution.referenceAge,
    exactAnnualAnnuityQuote,
    exactOfficialAnchor,
    exactOfficialAnchorLabel,

    annualAnnuity,
    modalAnnuity,
    annualPayoutAmount,
    minAnnuityApplies,
    minRequiredModalAnnuity,
    minAnnuityMet,
    simplePaybackYears,
    yieldOnTotalPremiumsPct,

    deathBenefitDuringDeferment,
    deathBenefitAfterDeferment,
    earlyRopEvents,
    totalEarlyRop,
    gsvAtVesting,
    gsvAfterFirstAnnuityYear,
    maxLoanAtVesting,
    maxLoanAfterFirstAnnuityYear,
    loanEffectiveAnnualRatePct: Math.round(PLAN_892_LOAN_EFFECTIVE_ANNUAL_RATE * 100 * 10000) / 10000,

    schedule,
  };
}

/** Convenience preset objects matching LIC's official worked illustrations. */
export const DHARA_II_OFFICIAL_PRESETS: {
  id: string;
  label: string;
  description: string;
  input: DharaIIInput;
}[] = [
  {
    id: 'sample-option1-dp10',
    label: 'Official sample · Option 1 · Age 45 · DP 10',
    description: 'Regular yearly ₹50,000 (AEP ₹50,000), offline new customer → ₹51,975/year official sample annuity.',
    input: {
      option: 1, primaryAge: 45, defermentYears: 10, premiumMode: 'yearly', annuityMode: 'yearly',
      premiumAmount: 50000, channel: 'offline', existingPolicyholder: false, divyangjan: false,
      exactAnnualAnnuityQuote: null,
    },
  },
  {
    id: 'illustration-1',
    label: 'Official Illustration 1 · Option 2 · Age 60 · DP 5',
    description: 'Regular yearly ₹1,00,000 for 5 years, offline new customer → ₹36,130/year annuity; 100% ROP after deferment.',
    input: {
      option: 2, primaryAge: 60, defermentYears: 5, premiumMode: 'yearly', annuityMode: 'yearly',
      premiumAmount: 100000, channel: 'offline', existingPolicyholder: false, divyangjan: false,
      exactAnnualAnnuityQuote: null,
    },
  },
  {
    id: 'illustration-2',
    label: 'Official Illustration 2 · Option 10 · Age 60 · DP 5',
    description: 'Single premium ₹10,00,000, offline new customer → ₹91,100/year annuity; return of purchase price.',
    input: {
      option: 10, primaryAge: 60, defermentYears: 5, premiumMode: 'yearly', annuityMode: 'yearly',
      premiumAmount: 1000000, channel: 'offline', existingPolicyholder: false, divyangjan: false,
      exactAnnualAnnuityQuote: null,
    },
  },
  {
    id: 'sample-option11-dp15',
    label: 'Official sample · Option 11 (Joint) · Age 45 / 40 · DP 15',
    description: 'Single premium ₹5,00,000, offline new customer → ₹80,100/year joint-life annuity sample.',
    input: {
      option: 11, primaryAge: 45, secondaryAge: 40, defermentYears: 15, premiumMode: 'yearly', annuityMode: 'yearly',
      premiumAmount: 500000, channel: 'offline', existingPolicyholder: false, divyangjan: false,
      exactAnnualAnnuityQuote: null,
    },
  },
  {
    id: 'divyangjan-option10',
    label: 'Divyangjan · Option 10 · Age 45 · DP 5',
    description: 'Single premium ₹50,000 (special minimum), offline new customer; 2% tabular-rate incentive applied (estimate).',
    input: {
      option: 10, primaryAge: 45, defermentYears: 5, premiumMode: 'yearly', annuityMode: 'yearly',
      premiumAmount: 50000, channel: 'offline', existingPolicyholder: false, divyangjan: true,
      exactAnnualAnnuityQuote: null,
    },
  },
];


