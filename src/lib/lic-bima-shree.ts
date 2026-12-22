/**
 * Pure TypeScript calculation engine for LIC's Bima Shree
 * - Active: Plan 748 (UIN: 512N316V03) — 1-yr SSV, 2-yr GSV, 30-day free-look
 * - Legacy: Plan 948 (UIN: 512N316V02, withdrawn 18 Nov 2024) — 2-yr SSV/GSV
 *
 * ACCURACY & SOURCE NOTES:
 * Tabular anchor rates (per ₹1,000 Basic SA, pre-2% yearly rebate) are reverse-derived
 * from the 21 official sample annual premiums published in LIC's Bima Shree brochure
 * (₹10,00,000 Basic SA, standard lives, excl. taxes).
 * Guaranteed Additions (₹50 Yrs 1–5, ₹55 Yrs 6–PPT), Survival/Maturity percentages,
 * High Basic Sum Assured rebates (₹0.40 for ₹20L–<₹50L; ₹0.70 for ₹50L+),
 * mode rebates (Yearly 2%, Half-Yearly 1%), and 0% GST (eff. 22 Sep 2025)
 * match official LIC / Government of India disclosures.
 * Loyalty Addition (non-guaranteed, eligible after 5 yrs) defaults to ₹0 — never invented.
 */

export type BimaShreePlanVersion = '748' | '948';
export type BimaShreePolicyTerm = 14 | 16 | 18 | 20 | 24 | 28;
export type BimaShreePaymentMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';

export interface TermConfig {
  term: BimaShreePolicyTerm;
  ppt: number;
  maxEntryAge: number;
  sbPctEach: number; // % of Basic SA on each of the two payout anniversaries
  sbYears: [number, number];
  maturitySaPct: number; // % of Basic SA remaining at maturity
  gaPer1000: number; // exact contractual Guaranteed Additions over PPT
}

export const BIMA_SHREE_TERMS: Record<BimaShreePolicyTerm, TermConfig> = {
  14: { term: 14, ppt: 10, maxEntryAge: 55, sbPctEach: 30, sbYears: [10, 12], maturitySaPct: 40, gaPer1000: 525 },
  16: { term: 16, ppt: 12, maxEntryAge: 53, sbPctEach: 35, sbYears: [12, 14], maturitySaPct: 30, gaPer1000: 635 },
  18: { term: 18, ppt: 14, maxEntryAge: 51, sbPctEach: 40, sbYears: [14, 16], maturitySaPct: 20, gaPer1000: 745 },
  20: { term: 20, ppt: 16, maxEntryAge: 49, sbPctEach: 45, sbYears: [16, 18], maturitySaPct: 10, gaPer1000: 855 },
  24: { term: 24, ppt: 20, maxEntryAge: 45, sbPctEach: 45, sbYears: [20, 22], maturitySaPct: 10, gaPer1000: 1075 },
  28: { term: 28, ppt: 24, maxEntryAge: 41, sbPctEach: 45, sbYears: [24, 26], maturitySaPct: 10, gaPer1000: 1295 },
};

export const BIMA_SHREE_TERM_LIST: BimaShreePolicyTerm[] = [14, 16, 18, 20, 24, 28];
export const MIN_ENTRY_AGE = 8;
export const MAX_MATURITY_AGE = 69;
export const MIN_SUM_ASSURED = 1000000;
export const SA_STEP = 50000;

// Official brochure tabular rates per ₹1,000 Basic SA (pre-2% yearly mode rebate)
// Verified against LIC Plan 748 brochure ₹10,00,000 SA sample annual premiums (21 cells).
const TABULAR_ANCHORS: Record<BimaShreePolicyTerm, ReadonlyArray<[number, number]>> = {
  14: [
    [20, 111.0],
    [30, 111.5],
    [40, 113.9],
    [50, 121.0],
  ],
  16: [
    [20, 93.35],
    [30, 93.95],
    [40, 96.65],
    [50, 104.05],
  ],
  18: [
    [20, 80.5],
    [30, 81.2],
    [40, 84.2],
    [50, 91.95],
  ],
  20: [
    [20, 71.6],
    [30, 72.5],
    [40, 75.9],
  ],
  24: [
    [20, 56.25],
    [30, 57.45],
    [40, 61.4],
  ],
  28: [
    [20, 45.9],
    [30, 47.45],
    [40, 52.05],
  ],
};

const MODE_CONFIG: Record<BimaShreePaymentMode, { rebatePct: number; perYear: number }> = {
  yearly: { rebatePct: 2, perYear: 1 },
  'half-yearly': { rebatePct: 1, perYear: 2 },
  quarterly: { rebatePct: 0, perYear: 4 },
  monthly: { rebatePct: 0, perYear: 12 },
};

export interface BimaShreeInput {
  planVersion: BimaShreePlanVersion;
  entryAge: number;
  policyTerm: BimaShreePolicyTerm;
  sumAssured: number;
  paymentMode: BimaShreePaymentMode;
  loyaltyAdditionPer1000?: number; // Non-guaranteed LA per ₹1,000 SA (defaults to 0)
  startYear?: number;
}

export interface BimaShreeMilestone {
  label: string;
  policyYear: number;
  age: number;
  calendarYear: number;
  guaranteedAmount: number;
  nonGuaranteedLa: number;
  totalAmount: number;
  isFinalMaturity: boolean;
}

export interface BimaShreeScheduleRow {
  policyYear: number;
  age: number;
  calendarYear: number;
  premiumPaid: number;
  gaAddedThisYear: number;
  accruedGa: number;
  survivalPayout: number;
  maturityPayout: number;
  cumulativePremium: number;
  cumulativePayout: number;
}

export interface BimaShreeResult {
  planVersion: BimaShreePlanVersion;
  uin: string;
  entryAge: number;
  policyTerm: BimaShreePolicyTerm;
  ppt: number;
  maxEntryAgeForTerm: number;
  maturityAge: number;
  maturityYear: number;
  sumAssured: number;
  paymentMode: BimaShreePaymentMode;

  // Rate & Premium (0% GST eff. 22 Sep 2025)
  tabularRatePer1000: number;
  isBrochureAnchorAge: boolean;
  hsaRebatePer1000: number;
  hsaRebateAnnual: number;
  modeRebatePct: number;
  annualBaseBeforeModeRebate: number;
  annualBaseAfterRebate: number;
  installmentPayable: number;
  installmentsPerYear: number;
  gstAmount: number;
  totalPremiumsPaid: number;
  oldGstFirstYearSavings: number;
  oldGstRenewalSavingsTotal: number;

  // Guaranteed Benefits (contractual)
  sbPctEach: number;
  sbYears: [number, number];
  survivalBenefitEach: number;
  totalSurvivalBenefits: number;
  maturitySaPct: number;
  guaranteedMaturitySaPortion: number;
  gaFirst5YearsTotal: number;
  gaRemainingPptTotal: number;
  totalGuaranteedAdditions: number;
  guaranteedFinalMaturity: number; // Maturity SA + GA
  totalGuaranteedPayout: number; // Total SB + Maturity SA + GA

  // Non-guaranteed Loyalty Addition (user input, defaults to 0)
  laRateUsed: number;
  estimatedLoyaltyAddition: number;
  estimatedFinalMaturity: number; // guaranteedFinalMaturity + LA
  estimatedTotalCashflow: number; // totalGuaranteedPayout + LA

  // Death Cover
  deathSumAssuredAtStart: number; // max(125% Basic SA, 7× annualized premium)
  minDeathFloorFullTerm: number; // 105% of total premiums paid

  // Dual Section 10(10D) Tax Check (HNI traps)
  annualPremiumToSaPct: number;
  passesTenPercentRule: boolean;
  passesFiveLakhCap: boolean;
  likely1010DExempt: boolean;

  // IRR (Guaranteed baseline vs incl. optional LA)
  guaranteedIrrPct: number | null;
  estimatedIrrWithLaPct: number | null;

  milestones: BimaShreeMilestone[];
  yearlySchedule: BimaShreeScheduleRow[];
}

export function getBimaShreeHsaRebate(sumAssured: number): number {
  if (sumAssured >= 5000000) return 0.7;
  if (sumAssured >= 2000000) return 0.4;
  return 0;
}

export function getBimaShreeTabularRate(
  term: BimaShreePolicyTerm,
  entryAge: number
): { rate: number; isAnchor: boolean } {
  const anchors = TABULAR_ANCHORS[term];
  const exact = anchors.find(([a]) => a === entryAge);
  if (exact) return { rate: exact[1], isAnchor: true };

  if (entryAge <= anchors[0][0]) {
    // Clamp gently below age 20 (mortality is nearly flat in ages 8–20 for endowment/money-back)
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

  // Linear extrapolation above highest brochure anchor using last segment slope
  const [aPrev, rPrev] = anchors[anchors.length - 2];
  const [aLast, rLast] = anchors[anchors.length - 1];
  const slope = (rLast - rPrev) / (aLast - aPrev);
  const extrapolated = rLast + slope * (entryAge - aLast);
  return { rate: Number(extrapolated.toFixed(2)), isAnchor: false };
}

export function computeBimaShreeGa(sumAssured: number, ppt: number): {
  first5Total: number;
  remainingTotal: number;
  total: number;
} {
  const units = sumAssured / 1000;
  const yr1to5 = Math.min(5, ppt);
  const yr6plus = Math.max(0, ppt - 5);
  const first5Total = Math.round(units * 50 * yr1to5);
  const remainingTotal = Math.round(units * 55 * yr6plus);
  return { first5Total, remainingTotal, total: first5Total + remainingTotal };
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

export function calculateBimaShree(input: BimaShreeInput): BimaShreeResult {
  const planVersion: BimaShreePlanVersion = input.planVersion === '948' ? '948' : '748';
  const uin = planVersion === '748' ? '512N316V03' : '512N316V02';

  const policyTerm: BimaShreePolicyTerm = BIMA_SHREE_TERMS[input.policyTerm] ? input.policyTerm : 16;
  const termCfg = BIMA_SHREE_TERMS[policyTerm];
  const ppt = termCfg.ppt;

  const rawAge = Number.isFinite(input.entryAge) ? Math.floor(input.entryAge) : 30;
  const entryAge = Math.max(MIN_ENTRY_AGE, Math.min(termCfg.maxEntryAge, rawAge));
  const maturityAge = entryAge + policyTerm;

  const rawSa = Number.isFinite(input.sumAssured) ? input.sumAssured : MIN_SUM_ASSURED;
  const sumAssured = Math.max(MIN_SUM_ASSURED, Math.round(rawSa / SA_STEP) * SA_STEP);

  const paymentMode: BimaShreePaymentMode = MODE_CONFIG[input.paymentMode] ? input.paymentMode : 'yearly';
  const modeCfg = MODE_CONFIG[paymentMode];
  const startYear = input.startYear ?? new Date().getFullYear();
  const maturityYear = startYear + policyTerm;

  const { rate: tabularRatePer1000, isAnchor: isBrochureAnchorAge } = getBimaShreeTabularRate(policyTerm, entryAge);
  const hsaRebatePer1000 = getBimaShreeHsaRebate(sumAssured);
  const units = sumAssured / 1000;

  const hsaRebateAnnual = Math.round(units * hsaRebatePer1000);
  const netTabularRate = Math.max(0, tabularRatePer1000 - hsaRebatePer1000);
  const annualBaseBeforeModeRebate = Math.round(units * netTabularRate);
  const annualBaseAfterRebate = Math.round(annualBaseBeforeModeRebate * (1 - modeCfg.rebatePct / 100));
  const installmentPayable = Math.round(annualBaseAfterRebate / modeCfg.perYear);
  const gstAmount = 0; // 0% GST on eligible individual life policies effective 22 Sep 2025

  const totalPremiumsPaid = annualBaseAfterRebate * ppt;
  const oldGstFirstYearSavings = Math.round(annualBaseAfterRebate * 0.045);
  const oldGstRenewalSavingsTotal = Math.round(annualBaseAfterRebate * 0.0225 * Math.max(0, ppt - 1));

  // Guaranteed Benefits
  const survivalBenefitEach = Math.round((sumAssured * termCfg.sbPctEach) / 100);
  const totalSurvivalBenefits = survivalBenefitEach * 2;
  const guaranteedMaturitySaPortion = sumAssured - totalSurvivalBenefits; // exact remaining % (40/30/20/10)
  const ga = computeBimaShreeGa(sumAssured, ppt);
  const guaranteedFinalMaturity = guaranteedMaturitySaPortion + ga.total;
  const totalGuaranteedPayout = totalSurvivalBenefits + guaranteedFinalMaturity;

  // Non-guaranteed Loyalty Addition (eligible after 5 years; default ₹0)
  const laRateUsed =
    typeof input.loyaltyAdditionPer1000 === 'number' && Number.isFinite(input.loyaltyAdditionPer1000)
      ? Math.max(0, Math.min(500, input.loyaltyAdditionPer1000))
      : 0;
  const estimatedLoyaltyAddition = Math.round(units * laRateUsed);
  const estimatedFinalMaturity = guaranteedFinalMaturity + estimatedLoyaltyAddition;
  const estimatedTotalCashflow = totalGuaranteedPayout + estimatedLoyaltyAddition;

  // Death Cover (after commencement — min entry age is 8, so risk cover is immediate)
  const deathSumAssuredAtStart = Math.max(Math.round(sumAssured * 1.25), annualBaseAfterRebate * 7);
  const minDeathFloorFullTerm = Math.round(totalPremiumsPaid * 1.05);

  // Dual Section 10(10D) Tax Check
  const annualPremiumToSaPct = Number(((annualBaseAfterRebate / sumAssured) * 100).toFixed(2));
  const passesTenPercentRule = annualBaseAfterRebate <= sumAssured * 0.1;
  const passesFiveLakhCap = annualBaseAfterRebate <= 500000;
  const likely1010DExempt = passesTenPercentRule && passesFiveLakhCap;

  // Schedule & Cashflows
  const yearlySchedule: BimaShreeScheduleRow[] = [];
  const gtdFlows = new Array<number>(policyTerm + 1).fill(0);
  const laFlows = new Array<number>(policyTerm + 1).fill(0);
  let accruedGa = 0;
  let cumulativePremium = 0;
  let cumulativePayout = 0;

  for (let yr = 1; yr <= policyTerm; yr++) {
    const premiumPaid = yr <= ppt ? annualBaseAfterRebate : 0;
    const gaAddedThisYear = yr <= ppt ? Math.round(units * (yr <= 5 ? 50 : 55)) : 0;
    accruedGa += gaAddedThisYear;
    cumulativePremium += premiumPaid;

    if (premiumPaid > 0) {
      gtdFlows[yr - 1] -= premiumPaid;
      laFlows[yr - 1] -= premiumPaid;
    }

    const isSbYear = yr === termCfg.sbYears[0] || yr === termCfg.sbYears[1];
    const survivalPayout = isSbYear ? survivalBenefitEach : 0;
    const gtdMaturityPayout = yr === policyTerm ? guaranteedFinalMaturity : 0;
    const maturityPayoutWithLa = yr === policyTerm ? estimatedFinalMaturity : 0;

    gtdFlows[yr] += survivalPayout + gtdMaturityPayout;
    laFlows[yr] += survivalPayout + maturityPayoutWithLa;

    cumulativePayout += survivalPayout + maturityPayoutWithLa;

    yearlySchedule.push({
      policyYear: yr,
      age: entryAge + yr,
      calendarYear: startYear + yr,
      premiumPaid,
      gaAddedThisYear,
      accruedGa,
      survivalPayout,
      maturityPayout: maturityPayoutWithLa,
      cumulativePremium,
      cumulativePayout,
    });
  }

  const guaranteedIrrPct = computeCashflowIrr(gtdFlows);
  const estimatedIrrWithLaPct = laRateUsed > 0 ? computeCashflowIrr(laFlows) : guaranteedIrrPct;

  const milestones: BimaShreeMilestone[] = [
    {
      label: `Survival Benefit 1 (${termCfg.sbPctEach}% SA)`,
      policyYear: termCfg.sbYears[0],
      age: entryAge + termCfg.sbYears[0],
      calendarYear: startYear + termCfg.sbYears[0],
      guaranteedAmount: survivalBenefitEach,
      nonGuaranteedLa: 0,
      totalAmount: survivalBenefitEach,
      isFinalMaturity: false,
    },
    {
      label: `Survival Benefit 2 (${termCfg.sbPctEach}% SA)`,
      policyYear: termCfg.sbYears[1],
      age: entryAge + termCfg.sbYears[1],
      calendarYear: startYear + termCfg.sbYears[1],
      guaranteedAmount: survivalBenefitEach,
      nonGuaranteedLa: 0,
      totalAmount: survivalBenefitEach,
      isFinalMaturity: false,
    },
    {
      label: `Final Maturity (${termCfg.maturitySaPct}% SA + GA${laRateUsed > 0 ? ' + LA' : ''})`,
      policyYear: policyTerm,
      age: maturityAge,
      calendarYear: maturityYear,
      guaranteedAmount: guaranteedFinalMaturity,
      nonGuaranteedLa: estimatedLoyaltyAddition,
      totalAmount: estimatedFinalMaturity,
      isFinalMaturity: true,
    },
  ];

  return {
    planVersion,
    uin,
    entryAge,
    policyTerm,
    ppt,
    maxEntryAgeForTerm: termCfg.maxEntryAge,
    maturityAge,
    maturityYear,
    sumAssured,
    paymentMode,
    tabularRatePer1000,
    isBrochureAnchorAge,
    hsaRebatePer1000,
    hsaRebateAnnual,
    modeRebatePct: modeCfg.rebatePct,
    annualBaseBeforeModeRebate,
    annualBaseAfterRebate,
    installmentPayable,
    installmentsPerYear: modeCfg.perYear,
    gstAmount,
    totalPremiumsPaid,
    oldGstFirstYearSavings,
    oldGstRenewalSavingsTotal,
    sbPctEach: termCfg.sbPctEach,
    sbYears: termCfg.sbYears,
    survivalBenefitEach,
    totalSurvivalBenefits,
    maturitySaPct: termCfg.maturitySaPct,
    guaranteedMaturitySaPortion,
    gaFirst5YearsTotal: ga.first5Total,
    gaRemainingPptTotal: ga.remainingTotal,
    totalGuaranteedAdditions: ga.total,
    guaranteedFinalMaturity,
    totalGuaranteedPayout,
    laRateUsed,
    estimatedLoyaltyAddition,
    estimatedFinalMaturity,
    estimatedTotalCashflow,
    deathSumAssuredAtStart,
    minDeathFloorFullTerm,
    annualPremiumToSaPct,
    passesTenPercentRule,
    passesFiveLakhCap,
    likely1010DExempt,
    guaranteedIrrPct,
    estimatedIrrWithLaPct,
    milestones,
    yearlySchedule,
  };
}
