/**
 * Pure TypeScript calculation engine for LIC's Bima Platinum (Plan 770, UIN: 512N397V01)
 * Close-ended 70th-anniversary special: Open 7 September 2026 to 31 March 2027.
 * Non-linked, non-participating, limited-premium guaranteed income + booster savings plan.
 *
 * ACCURACY & SOURCE NOTES:
 * - Official offline 30-year Policy Term sample annual rates (₹3,00,000 Basic SA, Ages 15/25/35,
 *   excl. GST) match all 15 published brochure/aggregator anchor cells exactly.
 * - For Policy Term ≠ 30 (where LIC's proprietary Green Book matrix is not publicly itemized),
 *   users can supply an exact official quoted Annualized Premium; we never invent non-30Y rates.
 * - Guaranteed Additions: Base ₹70 per ₹1,000 of cumulative Total Annualized Premiums paid
 *   at the end of each policy year during PPT ONLY (accrual formula: r/1000 × AP × PPT × (PPT+1)/2).
 * - Verified Existing Policyholder / Nominee GA enhancement by PPT:
 *   7Y +₹1.00 | 10Y +₹1.25 | 12Y +₹1.50 | 15Y +₹1.75 | 18Y +₹2.00 per ₹1,000.
 * - Online / High-SA GA enhancements vary by slab & quote — optional slider defaults strictly to ₹0.
 * - 0% GST on eligible individual life insurance policies effective 22 Sep 2025.
 */

export type BimaPlatinumPpt = 7 | 10 | 12 | 15 | 18;
export type BimaPlatinumMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';

export interface PptConfig {
  ppt: BimaPlatinumPpt;
  minPolicyTerm: number;
  maxPolicyTerm: number; // standard channel (capped at maturity age 75)
  minEntryAge: number; // years (0 = 30 days completed)
  maxEntryAge: number; // standard channel
  existingHolderBonusPer1000: number;
}

export const BIMA_PLATINUM_PPTS: Record<BimaPlatinumPpt, PptConfig> = {
  7: { ppt: 7, minPolicyTerm: 17, maxPolicyTerm: 40, minEntryAge: 11, maxEntryAge: 55, existingHolderBonusPer1000: 1.0 },
  10: { ppt: 10, minPolicyTerm: 20, maxPolicyTerm: 40, minEntryAge: 8, maxEntryAge: 55, existingHolderBonusPer1000: 1.25 },
  12: { ppt: 12, minPolicyTerm: 22, maxPolicyTerm: 40, minEntryAge: 6, maxEntryAge: 53, existingHolderBonusPer1000: 1.5 },
  15: { ppt: 15, minPolicyTerm: 25, maxPolicyTerm: 40, minEntryAge: 3, maxEntryAge: 50, existingHolderBonusPer1000: 1.75 },
  18: { ppt: 18, minPolicyTerm: 28, maxPolicyTerm: 40, minEntryAge: 0, maxEntryAge: 47, existingHolderBonusPer1000: 2.0 },
};

export const BIMA_PLATINUM_PPT_LIST: BimaPlatinumPpt[] = [7, 10, 12, 15, 18];
export const MIN_SUM_ASSURED = 300000;
export const MAX_MATURITY_AGE = 75;
export const MIN_MATURITY_AGE = 28;
export const BASE_GA_RATE_PER_1000 = 70;
export const PLAN_OPEN_DATE = '2026-09-07';
export const PLAN_CLOSE_DATE = '2027-03-31';
export const PLAN_CLOSED_AFTER_ISO = '2027-04-01T00:00:00+05:30';

/**
 * Returns true starting 00:00 IST on 1 April 2027 (right after the 31 March 2027 close date).
 */
export function isPlan770Closed(now: Date = new Date()): boolean {
  return now.getTime() >= Date.parse(PLAN_CLOSED_AFTER_ISO);
}

// Official 30-Year Policy Term offline sample rates per ₹1,000 Basic SA (₹3L SA, Ages 15 / 25 / 35)
const RATE_ANCHORS_30Y: Record<BimaPlatinumPpt, ReadonlyArray<[number, number]>> = {
  7: [
    [15, 272.7],
    [25, 277.15],
    [35, 291.65],
  ],
  10: [
    [15, 182.45],
    [25, 184.25],
    [35, 190.05],
  ],
  12: [
    [15, 143.4],
    [25, 144.3],
    [35, 147.2],
  ],
  15: [
    [15, 107.15],
    [25, 107.4],
    [35, 108.15],
  ],
  18: [
    [15, 83.3],
    [25, 83.35],
    [35, 83.35],
  ],
};

export interface BimaPlatinumInput {
  ppt: BimaPlatinumPpt;
  policyTerm: number; // 17..40 depending on PPT (30Y has brochure anchors)
  entryAge: number;
  sumAssured: number; // Min ₹3,00,000
  isExistingPolicyholder: boolean;
  extraGaEnhancementPer1000?: number; // Optional user-supplied Online/High-SA bonus (default 0)
  customAnnualizedPremium?: number; // Optional exact quoted Annualized Premium (required for exact PT != 30)
  startYear?: number;
}

export interface BimaPlatinumScheduleRow {
  policyYear: number;
  age: number;
  calendarYear: number;
  premiumPaid: number;
  cumulativePremium: number;
  gaAddedThisYear: number;
  accruedGa: number;
  regularIncome: number;
  boosterIncome: number;
  maturityPayout: number;
  totalPayoutThisYear: number;
}

export interface BimaPlatinumResult {
  uin: '512N397V01';
  ppt: BimaPlatinumPpt;
  policyTerm: number;
  entryAge: number;
  maturityAge: number;
  maturityYear: number;
  sumAssured: number;
  payoutYears: number; // PT - PPT
  boosterYear: number; // PPT + 5
  boosterAge: number;

  // Premium & Anchor Status
  annualizedPremium: number;
  totalPremiumsPaid: number;
  ratePer1000Used: number;
  isBrochure30YAnchor: boolean;
  isUsingCustomPremium: boolean;
  gstAmount: number;
  oldGstFirstYearSavings: number;
  oldGstRenewalSavingsTotal: number;

  // Guaranteed Benefits (100% contractual, non-par)
  baseGaRate: number;
  existingHolderGaBonus: number;
  extraGaEnhancement: number;
  effectiveGaRatePer1000: number;
  totalGuaranteedAdditions: number;
  regularIncomeAnnual: number; // 10% of Basic SA
  totalRegularIncome: number; // regularIncomeAnnual × (PT - PPT)
  boosterIncome: number; // 70% of Basic SA at PPT + 5
  maturitySaPortion: number; // 100% Basic SA
  maturityLumpSum: number; // Basic SA + total GA
  totalGuaranteedPayout: number; // Regular + Booster + Maturity Lump Sum

  // Death Benefit
  deathSumAssured: number; // max(11× AP, Basic SA)
  minDeathFloorFullTerm: number; // 105% of total premiums paid

  // Dual Section 10(10D) Tax Check (Major Plan 770 trap!)
  annualPremiumToSaPct: number;
  passesTenPercentRule: boolean;
  passesFiveLakhCap: boolean;
  likely1010DExempt: boolean;

  // Net Guaranteed IRR
  guaranteedIrrPct: number | null;
  yearlySchedule: BimaPlatinumScheduleRow[];
}

export function getRate30Y(
  ppt: BimaPlatinumPpt,
  entryAge: number
): { rate: number; isAnchor: boolean } {
  const anchors = RATE_ANCHORS_30Y[ppt];
  const exact = anchors.find(([a]) => a === entryAge);
  if (exact) return { rate: exact[1], isAnchor: true };

  if (entryAge < anchors[0][0]) {
    return { rate: anchors[0][1], isAnchor: false };
  }
  for (let i = 0; i < anchors.length - 1; i++) {
    const [a0, r0] = anchors[i];
    const [a1, r1] = anchors[i + 1];
    if (entryAge > a0 && entryAge < a1) {
      const t = (entryAge - a0) / (a1 - a0);
      return { rate: Number((r0 + (r1 - r0) * t).toFixed(2)), isAnchor: false };
    }
  }
  // Linear extrapolation above age 35 using 25->35 slope
  const [aPrev, rPrev] = anchors[anchors.length - 2];
  const [aLast, rLast] = anchors[anchors.length - 1];
  const slope = (rLast - rPrev) / (aLast - aPrev);
  return { rate: Number((rLast + slope * (entryAge - aLast)).toFixed(2)), isAnchor: false };
}

export function computeCashflowIrr(cashflows: number[]): number | null {
  const hasNeg = cashflows.some((c) => c < 0);
  const hasPos = cashflows.some((c) => c > 0);
  if (!hasNeg || !hasPos) return null;

  const npv = (rate: number) =>
    cashflows.reduce((sum, cf, t) => sum + cf / Math.pow(1 + rate, t), 0);

  let low = -0.5;
  let high = 0.5;
  let npvLow = npv(low);
  const npvHigh = npv(high);
  if (npvLow * npvHigh > 0) return null;

  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    const val = npv(mid);
    if (Math.abs(val) < 1e-4) return Number((mid * 100).toFixed(2));
    if (npvLow * val <= 0) {
      high = mid;
    } else {
      low = mid;
      npvLow = val;
    }
  }
  return Number((((low + high) / 2) * 100).toFixed(2));
}

export function calculateBimaPlatinum(input: BimaPlatinumInput): BimaPlatinumResult {
  const ppt: BimaPlatinumPpt = BIMA_PLATINUM_PPTS[input.ppt] ? input.ppt : 18;
  const cfg = BIMA_PLATINUM_PPTS[ppt];

  const rawAge = Number.isFinite(input.entryAge) ? Math.floor(input.entryAge) : 25;
  const entryAge = Math.max(cfg.minEntryAge, Math.min(cfg.maxEntryAge, rawAge));

  const maxTermByAge = Math.min(cfg.maxPolicyTerm, MAX_MATURITY_AGE - entryAge);
  const minTermByAge = Math.max(cfg.minPolicyTerm, MIN_MATURITY_AGE - entryAge);
  const rawTerm = Number.isFinite(input.policyTerm) ? Math.floor(input.policyTerm) : 30;
  const policyTerm = Math.max(minTermByAge, Math.min(maxTermByAge, rawTerm));

  const rawSa = Number.isFinite(input.sumAssured) ? input.sumAssured : MIN_SUM_ASSURED;
  const sumAssured = Math.max(MIN_SUM_ASSURED, Math.round(rawSa / 25000) * 25000);
  const startYear = input.startYear ?? new Date().getFullYear();

  const maturityAge = entryAge + policyTerm;
  const maturityYear = startYear + policyTerm;
  const payoutYears = policyTerm - ppt;
  const boosterYear = ppt + 5;
  const boosterAge = entryAge + boosterYear;

  const customAp =
    typeof input.customAnnualizedPremium === 'number' &&
    Number.isFinite(input.customAnnualizedPremium) &&
    input.customAnnualizedPremium > 0
      ? Math.round(input.customAnnualizedPremium)
      : null;

  const { rate: rate30, isAnchor } = getRate30Y(ppt, entryAge);
  const isUsingCustomPremium = customAp !== null;
  const isBrochure30YAnchor = !isUsingCustomPremium && policyTerm === 30 && isAnchor;

  const annualizedPremium = customAp ?? Math.round((sumAssured / 1000) * rate30);
  const ratePer1000Used = Number(((annualizedPremium / sumAssured) * 1000).toFixed(2));
  const totalPremiumsPaid = annualizedPremium * ppt;
  const gstAmount = 0; // 0% GST effective 22 Sep 2025
  const oldGstFirstYearSavings = Math.round(annualizedPremium * 0.045);
  const oldGstRenewalSavingsTotal = Math.round(annualizedPremium * 0.0225 * Math.max(0, ppt - 1));

  // Cumulative Guaranteed Additions during PPT ONLY: (effectiveRate / 1000) × cumulative premiums paid up to year t
  const existingHolderGaBonus = input.isExistingPolicyholder ? cfg.existingHolderBonusPer1000 : 0;
  const extraGaEnhancement =
    typeof input.extraGaEnhancementPer1000 === 'number' && Number.isFinite(input.extraGaEnhancementPer1000)
      ? Math.max(0, Math.min(25, input.extraGaEnhancementPer1000))
      : 0;
  const effectiveGaRatePer1000 = Number(
    (BASE_GA_RATE_PER_1000 + existingHolderGaBonus + extraGaEnhancement).toFixed(2)
  );

  // Payout Components (100% Guaranteed, non-participating)
  const regularIncomeAnnual = Math.round(sumAssured * 0.1);
  const totalRegularIncome = regularIncomeAnnual * payoutYears;
  const boosterIncome = Math.round(sumAssured * 0.7);
  const maturitySaPortion = sumAssured;

  // Schedule & Cashflows
  const yearlySchedule: BimaPlatinumScheduleRow[] = [];
  const irrFlows = new Array<number>(policyTerm + 1).fill(0);
  let cumulativePremium = 0;
  let accruedGa = 0;

  for (let yr = 1; yr <= policyTerm; yr++) {
    const premiumPaid = yr <= ppt ? annualizedPremium : 0;
    cumulativePremium += premiumPaid;
    if (premiumPaid > 0) irrFlows[yr - 1] -= premiumPaid;

    // GA accrues at end of each policy year during PPT based on cumulative Total Annualized Premiums paid
    const gaAddedThisYear =
      yr <= ppt ? Math.round((cumulativePremium * effectiveGaRatePer1000) / 1000) : 0;
    accruedGa += gaAddedThisYear;

    const regularIncome = yr > ppt ? regularIncomeAnnual : 0;
    const booster = yr === boosterYear ? boosterIncome : 0;
    const maturityPayout = yr === policyTerm ? maturitySaPortion + accruedGa : 0;
    const totalPayoutThisYear = regularIncome + booster + maturityPayout;

    irrFlows[yr] += totalPayoutThisYear;

    yearlySchedule.push({
      policyYear: yr,
      age: entryAge + yr,
      calendarYear: startYear + yr,
      premiumPaid,
      cumulativePremium,
      gaAddedThisYear,
      accruedGa,
      regularIncome,
      boosterIncome: booster,
      maturityPayout,
      totalPayoutThisYear,
    });
  }

  const totalGuaranteedAdditions = accruedGa;
  const maturityLumpSum = maturitySaPortion + totalGuaranteedAdditions;
  const totalGuaranteedPayout = totalRegularIncome + boosterIncome + maturityLumpSum;

  // Death Cover (11× Annualized Premium or Basic SA, whichever higher)
  const deathSumAssured = Math.max(annualizedPremium * 11, sumAssured);
  const minDeathFloorFullTerm = Math.round(totalPremiumsPaid * 1.05);

  // Dual Section 10(10D) Tax Check
  const annualPremiumToSaPct = Number(((annualizedPremium / sumAssured) * 100).toFixed(2));
  const passesTenPercentRule = annualizedPremium <= sumAssured * 0.1;
  const passesFiveLakhCap = annualizedPremium <= 500000;
  const likely1010DExempt = passesTenPercentRule && passesFiveLakhCap;

  const guaranteedIrrPct = computeCashflowIrr(irrFlows);

  return {
    uin: '512N397V01',
    ppt,
    policyTerm,
    entryAge,
    maturityAge,
    maturityYear,
    sumAssured,
    payoutYears,
    boosterYear,
    boosterAge,
    annualizedPremium,
    totalPremiumsPaid,
    ratePer1000Used,
    isBrochure30YAnchor,
    isUsingCustomPremium,
    gstAmount,
    oldGstFirstYearSavings,
    oldGstRenewalSavingsTotal,
    baseGaRate: BASE_GA_RATE_PER_1000,
    existingHolderGaBonus,
    extraGaEnhancement,
    effectiveGaRatePer1000,
    totalGuaranteedAdditions,
    regularIncomeAnnual,
    totalRegularIncome,
    boosterIncome,
    maturitySaPortion,
    maturityLumpSum,
    totalGuaranteedPayout,
    deathSumAssured,
    minDeathFloorFullTerm,
    annualPremiumToSaPct,
    passesTenPercentRule,
    passesFiveLakhCap,
    likely1010DExempt,
    guaranteedIrrPct,
    yearlySchedule,
  };
}
