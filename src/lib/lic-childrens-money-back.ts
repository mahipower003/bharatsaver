/**
 * Pure TypeScript calculation logic for LIC's New Children's Money Back Plan
 * - Active: Plan 732 (UIN: 512N296V03) — Min Basic SA: ₹2,00,000
 * - Legacy (withdrawn 1 Jan 2025): Plan 932 (UIN: 512N296V02) — Min Basic SA: ₹1,00,000
 *
 * IMPORTANT ACCURACY NOTE:
 * Standalone Green Book tabular rates are proprietary to LIC of India.
 * Anchor rates for Ages 0, 5, and 10 are reverse-derived from official LIC Plan 732 brochure
 * sample annual premiums for ₹2,00,000 Basic SA (₹9,006 / ₹11,682 / ₹16,395, excl. GST, after 2% yearly rebate).
 * High Sum Assured rebates (₹2.50 for ₹5L–<₹10L; ₹4.00 for ₹10L+), mode rebates (Yearly 2%, Half-Yearly 1%),
 * Survival Benefit schedule (20% at 18/20/22 + 40% at 25), Risk Commencement rule,
 * and 0% GST (effective 22 Sep 2025) follow official LIC/Govt disclosures.
 */

export type ChildrensPlanVersion = '732' | '932';
export type PremiumPaymentMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';

export interface ChildrensMoneyBackInput {
  planVersion: ChildrensPlanVersion;
  childAge: number; // 0 to 12 years (last birthday)
  sumAssured: number; // INR
  paymentMode: PremiumPaymentMode;
  includePwbRider: boolean; // Optional indicative Premium Waiver Benefit rider on proposer
  bonusRatePer1000?: number; // Non-guaranteed SRB per ₹1,000 SA (defaults to LIC valuation bracket)
  fabRatePer1000?: number; // Optional non-guaranteed FAB per ₹1,000 SA (defaults to 0 — never invented)
  startYear?: number; // Calendar year of policy start (defaults to current year)
}

export interface PayoutMilestone {
  label: string;
  childAge: number;
  policyYear: number;
  calendarYear: number;
  guaranteedAmount: number;
  nonGuaranteedBonus: number;
  totalAmount: number;
  isFinalMaturity: boolean;
}

export interface CashflowYearRow {
  policyYear: number;
  childAge: number;
  calendarYear: number;
  premiumPaid: number;
  survivalPayout: number;
  maturityPayout: number;
  accruedBonus: number;
  cumulativePremium: number;
  cumulativePayout: number;
}

export interface ChildrensMoneyBackResult {
  planVersion: ChildrensPlanVersion;
  uin: string;
  childAge: number;
  policyTerm: number;
  ppt: number;
  maturityAge: number;
  maturityYear: number;
  minSumAssured: number;
  sumAssured: number;
  paymentMode: PremiumPaymentMode;
  riskCommencementYears: number;
  riskCommencementAge: number;
  isRiskImmediate: boolean;

  // Indicative premium figures (0% GST effective 22 Sep 2025)
  indicativeTabularRatePer1000: number;
  hsaRebatePer1000: number;
  hsaRebateAnnual: number;
  modeRebatePct: number;
  annualBaseBeforeRebate: number;
  annualBaseAfterRebate: number;
  installmentBasePremium: number;
  pwbRiderAnnualEstimate: number;
  gstAmount: number;
  totalAnnualPayable: number;
  totalInstallmentPayable: number;
  installmentsPerYear: number;
  totalPremiumsPaid: number;
  oldGstFirstYearSavings: number;
  oldGstRenewalSavingsTotal: number;
  isPremiumIllustrative: true;
  isBrochureAnchorAge: boolean;

  // Guaranteed vs Non-Guaranteed benefit split
  survivalBenefitEach: number; // 20% of Basic SA (ages 18, 20, 22)
  totalSurvivalBenefits: number; // 60% of Basic SA
  guaranteedMaturityPortion: number; // 40% of Basic SA
  totalGuaranteedPayout: number; // 100% of Basic SA
  bonusRateUsed: number;
  fabRateUsed: number;
  estimatedVestedSrb: number; // Non-guaranteed
  estimatedFab: number; // Non-guaranteed (user input, defaults to 0)
  estimatedFinalMaturityPayout: number; // 40% SA + SRB + FAB
  estimatedTotalCashflow: number; // 60% SB + 40% SA + SRB + FAB

  // Death cover after risk commencement
  deathSumAssured: number; // max(Basic SA, 7 × annualized premium)
  minDeathFloor: number; // 105% of total premiums paid (at full term)

  // Tax & return indicators
  annualPremiumToSaPct: number;
  passesTenPercent1010DRule: boolean;
  estimatedIrrPct: number | null;

  // Timelines
  milestones: PayoutMilestone[];
  yearlySchedule: CashflowYearRow[];
}

// Calibrated from official LIC Plan 732 brochure sample annual premiums for ₹2,00,000 Basic SA (pre-2% yearly rebate):
// Age 0 (25Y): ₹9,006 -> 45.95 | Age 5 (20Y): ₹11,682 -> 59.60 | Age 10 (15Y): ₹16,395 -> 83.65
// Age 12 (13Y): extrapolated estimate (~98.50) as the official brochure table lists ages 0, 5, and 10.
const INDICATIVE_RATE_ANCHORS: ReadonlyArray<[number, number]> = [
  [0, 45.95],
  [5, 59.6],
  [10, 83.65],
  [12, 98.5],
];

const BROCHURE_ANCHOR_AGES = new Set([0, 5, 10]);

export function getHighSumAssuredRebate(sumAssured: number): number {
  if (sumAssured >= 1000000) return 4.0;
  if (sumAssured >= 500000) return 2.5;
  return 0;
}

const MODE_CONFIG: Record<
  PremiumPaymentMode,
  { rebatePct: number; loadingMultiplier: number; perYear: number }
> = {
  yearly: { rebatePct: 2, loadingMultiplier: 1.0, perYear: 1 },
  'half-yearly': { rebatePct: 1, loadingMultiplier: 1.0, perYear: 2 },
  quarterly: { rebatePct: 0, loadingMultiplier: 1.0, perYear: 4 },
  monthly: { rebatePct: 0, loadingMultiplier: 1.0, perYear: 12 },
};

export function getDefaultSrbRate(policyTerm: number, sumAssured: number): number {
  const highSaBonus = sumAssured >= 500000 ? 1 : 0;
  if (policyTerm >= 21) return 45 + highSaBonus;
  if (policyTerm >= 16) return 39 + highSaBonus;
  return 35 + highSaBonus;
}

export function interpolateIndicativeRate(childAge: number): number {
  const clamped = Math.max(0, Math.min(12, childAge));
  for (let i = 0; i < INDICATIVE_RATE_ANCHORS.length - 1; i++) {
    const [a0, r0] = INDICATIVE_RATE_ANCHORS[i];
    const [a1, r1] = INDICATIVE_RATE_ANCHORS[i + 1];
    if (clamped >= a0 && clamped <= a1) {
      const t = (clamped - a0) / (a1 - a0);
      return Number((r0 + (r1 - r0) * t).toFixed(2));
    }
  }
  return INDICATIVE_RATE_ANCHORS[INDICATIVE_RATE_ANCHORS.length - 1][1];
}

export function getMinSumAssured(planVersion: ChildrensPlanVersion): number {
  return planVersion === '732' ? 200000 : 100000;
}

export function getRiskCommencementDelay(childAge: number): number {
  if (childAge >= 8) return 0;
  return Math.min(2, 8 - childAge);
}

/**
 * Solves annualised IRR (%) for yearly cashflows via bisection (always converges stably).
 */
export function computeCashflowIrr(cashflows: number[]): number | null {
  const hasNeg = cashflows.some((c) => c < 0);
  const hasPos = cashflows.some((c) => c > 0);
  if (!hasNeg || !hasPos) return null;

  const npv = (rate: number) =>
    cashflows.reduce((sum, cf, t) => sum + cf / Math.pow(1 + rate, t), 0);

  let low = -0.5;
  let high = 0.5;
  let npvLow = npv(low);
  let npvHigh = npv(high);
  if (npvLow * npvHigh > 0) return null;

  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    const val = npv(mid);
    if (Math.abs(val) < 1e-4) return Number((mid * 100).toFixed(2));
    if (npvLow * val <= 0) {
      high = mid;
      npvHigh = val;
    } else {
      low = mid;
      npvLow = val;
    }
  }
  return Number((((low + high) / 2) * 100).toFixed(2));
}

export function calculateChildrensMoneyBack(
  input: ChildrensMoneyBackInput
): ChildrensMoneyBackResult {
  const planVersion: ChildrensPlanVersion = input.planVersion === '932' ? '932' : '732';
  const uin = planVersion === '732' ? '512N296V03' : '512N296V02';
  const minSumAssured = getMinSumAssured(planVersion);

  const childAge = Math.max(0, Math.min(12, Math.floor(Number.isFinite(input.childAge) ? input.childAge : 5)));
  const sumAssured = Math.max(
    minSumAssured,
    Math.round((Number.isFinite(input.sumAssured) ? input.sumAssured : 500000) / 10000) * 10000
  );
  const paymentMode: PremiumPaymentMode = MODE_CONFIG[input.paymentMode] ? input.paymentMode : 'yearly';
  const startYear = input.startYear ?? new Date().getFullYear();

  const maturityAge = 25;
  const policyTerm = maturityAge - childAge;
  const ppt = policyTerm;
  const maturityYear = startYear + policyTerm;

  const riskCommencementYears = getRiskCommencementDelay(childAge);
  const riskCommencementAge = childAge + riskCommencementYears;
  const isRiskImmediate = riskCommencementYears === 0;

  const indicativeTabularRatePer1000 = interpolateIndicativeRate(childAge);
  const hsaRebatePer1000 = getHighSumAssuredRebate(sumAssured);
  const isBrochureAnchorAge = BROCHURE_ANCHOR_AGES.has(childAge);
  const units = sumAssured / 1000;
  const modeCfg = MODE_CONFIG[paymentMode];

  const netTabularRate = Math.max(0, indicativeTabularRatePer1000 - hsaRebatePer1000);
  const hsaRebateAnnual = Math.round(units * hsaRebatePer1000);
  const annualBaseBeforeRebate = Math.round(units * netTabularRate);
  const annualBaseAfterRebate = Math.round(annualBaseBeforeRebate * (1 - modeCfg.rebatePct / 100));
  const installmentBasePremium = Math.round(annualBaseAfterRebate / modeCfg.perYear);

  // Indicative PWB rider estimate (~2.2 per ₹1,000 SA — varies heavily by proposer age & health)
  const pwbRiderAnnualEstimate = input.includePwbRider ? Math.round(units * 2.2) : 0;
  const gstAmount = 0; // 0% GST on eligible individual life insurance policies effective 22 Sep 2025

  const totalAnnualPayable = annualBaseAfterRebate + pwbRiderAnnualEstimate;
  const totalInstallmentPayable = Math.round(totalAnnualPayable / modeCfg.perYear);
  const totalPremiumsPaid = totalAnnualPayable * ppt;

  // Historical GST savings illustration (pre-Sep 2025: 4.5% Yr 1, 2.25% renewal)
  const oldGstFirstYearSavings = Math.round(totalAnnualPayable * 0.045);
  const oldGstRenewalSavingsTotal = Math.round(totalAnnualPayable * 0.0225 * Math.max(0, ppt - 1));

  // Survival Benefits: 20% at ages 18, 20, 22; Maturity: 40% at age 25
  const survivalBenefitEach = Math.round(sumAssured * 0.2);
  const totalSurvivalBenefits = survivalBenefitEach * 3;
  const guaranteedMaturityPortion = sumAssured - totalSurvivalBenefits; // exact 40%
  const totalGuaranteedPayout = sumAssured;

  const defaultSrb = getDefaultSrbRate(policyTerm, sumAssured);
  const bonusRateUsed =
    typeof input.bonusRatePer1000 === 'number' && Number.isFinite(input.bonusRatePer1000)
      ? Math.max(0, Math.min(80, input.bonusRatePer1000))
      : defaultSrb;
  const fabRateUsed =
    typeof input.fabRatePer1000 === 'number' && Number.isFinite(input.fabRatePer1000)
      ? Math.max(0, Math.min(500, input.fabRatePer1000))
      : 0;

  const estimatedVestedSrb = Math.round(units * bonusRateUsed * policyTerm);
  const estimatedFab = Math.round(units * fabRateUsed);
  const estimatedFinalMaturityPayout = guaranteedMaturityPortion + estimatedVestedSrb + estimatedFab;
  const estimatedTotalCashflow = totalSurvivalBenefits + estimatedFinalMaturityPayout;

  const deathSumAssured = Math.max(sumAssured, totalAnnualPayable * 7);
  const minDeathFloor = Math.round(totalPremiumsPaid * 1.05);

  const annualPremiumToSaPct = Number(((annualBaseAfterRebate / sumAssured) * 100).toFixed(2));
  const passesTenPercent1010DRule = annualBaseAfterRebate <= sumAssured * 0.1;

  const milestones: PayoutMilestone[] = [
    {
      label: 'Survival Benefit 1 (20% SA)',
      childAge: 18,
      policyYear: 18 - childAge,
      calendarYear: startYear + (18 - childAge),
      guaranteedAmount: survivalBenefitEach,
      nonGuaranteedBonus: 0,
      totalAmount: survivalBenefitEach,
      isFinalMaturity: false,
    },
    {
      label: 'Survival Benefit 2 (20% SA)',
      childAge: 20,
      policyYear: 20 - childAge,
      calendarYear: startYear + (20 - childAge),
      guaranteedAmount: survivalBenefitEach,
      nonGuaranteedBonus: 0,
      totalAmount: survivalBenefitEach,
      isFinalMaturity: false,
    },
    {
      label: 'Survival Benefit 3 (20% SA)',
      childAge: 22,
      policyYear: 22 - childAge,
      calendarYear: startYear + (22 - childAge),
      guaranteedAmount: survivalBenefitEach,
      nonGuaranteedBonus: 0,
      totalAmount: survivalBenefitEach,
      isFinalMaturity: false,
    },
    {
      label: 'Final Maturity (40% SA + Bonuses)',
      childAge: 25,
      policyYear: policyTerm,
      calendarYear: maturityYear,
      guaranteedAmount: guaranteedMaturityPortion,
      nonGuaranteedBonus: estimatedVestedSrb + estimatedFab,
      totalAmount: estimatedFinalMaturityPayout,
      isFinalMaturity: true,
    },
  ];

  // Yearly cashflow table & IRR vector (premiums paid at start of years 0..ppt-1; payouts at end of year t)
  const yearlySchedule: CashflowYearRow[] = [];
  const irrFlows = new Array<number>(policyTerm + 1).fill(0);
  let cumulativePremium = 0;
  let cumulativePayout = 0;

  for (let yr = 1; yr <= policyTerm; yr++) {
    const ageAtEnd = childAge + yr;
    const premiumPaid = totalAnnualPayable;
    cumulativePremium += premiumPaid;
    irrFlows[yr - 1] -= premiumPaid;

    let survivalPayout = 0;
    let maturityPayout = 0;
    if (ageAtEnd === 18 || ageAtEnd === 20 || ageAtEnd === 22) {
      survivalPayout = survivalBenefitEach;
    }
    if (ageAtEnd === 25) {
      maturityPayout = estimatedFinalMaturityPayout;
    }

    const totalPayoutThisYear = survivalPayout + maturityPayout;
    cumulativePayout += totalPayoutThisYear;
    irrFlows[yr] += totalPayoutThisYear;

    yearlySchedule.push({
      policyYear: yr,
      childAge: ageAtEnd,
      calendarYear: startYear + yr,
      premiumPaid,
      survivalPayout,
      maturityPayout,
      accruedBonus: Math.round(units * bonusRateUsed * yr),
      cumulativePremium,
      cumulativePayout,
    });
  }

  const estimatedIrrPct = computeCashflowIrr(irrFlows);

  return {
    planVersion,
    uin,
    childAge,
    policyTerm,
    ppt,
    maturityAge,
    maturityYear,
    minSumAssured,
    sumAssured,
    paymentMode,
    riskCommencementYears,
    riskCommencementAge,
    isRiskImmediate,
    indicativeTabularRatePer1000,
    hsaRebatePer1000,
    hsaRebateAnnual,
    modeRebatePct: modeCfg.rebatePct,
    annualBaseBeforeRebate,
    annualBaseAfterRebate,
    installmentBasePremium,
    pwbRiderAnnualEstimate,
    gstAmount,
    totalAnnualPayable,
    totalInstallmentPayable,
    installmentsPerYear: modeCfg.perYear,
    totalPremiumsPaid,
    oldGstFirstYearSavings,
    oldGstRenewalSavingsTotal,
    isPremiumIllustrative: true,
    isBrochureAnchorAge,
    survivalBenefitEach,
    totalSurvivalBenefits,
    guaranteedMaturityPortion,
    totalGuaranteedPayout,
    bonusRateUsed,
    fabRateUsed,
    estimatedVestedSrb,
    estimatedFab,
    estimatedFinalMaturityPayout,
    estimatedTotalCashflow,
    deathSumAssured,
    minDeathFloor,
    annualPremiumToSaPct,
    passesTenPercent1010DRule,
    estimatedIrrPct,
    milestones,
    yearlySchedule,
  };
}
