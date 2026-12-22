/**
 * Pure TypeScript calculation engine for LIC's Jeevan Raksha (Plan No. 894)
 * UIN: 512N368V01 | Launch Date: 7 September 2026
 * Type: Non-linked, non-participating, individual pure-risk term insurance plan.
 * (NOT the older withdrawn participating endowment LIC's Jeevan Rakshak, Plan 827.)
 *
 * ACCURACY & HONESTY NOTES:
 * - LIC does NOT publish the full proprietary (Age x PT x PPT x Gender x Smoker) rate manual.
 * - Users enter their exact offline agent or online licindia.in tabular quote to compute:
 *   • Exact Online Sale Rebate: 7.50% (Regular / Limited) or 3.00% (Single)
 *   • Exact Half-Yearly modal loading (+2% conversion rate, /2 => x0.51)
 *   • Exact 0% GST (Day 1 since Sep 2026 launch) vs pre-Sep 2025 18% term GST benchmark
 *   • Exact SA multiple validation (₹5L–₹7L: ₹50k steps | >₹7L–₹24L: ₹1L steps)
 *   • Exact Accident Benefit Rider (512B203V03) caps (<=3x SA, <=30% base prem, Reg/Ltd only)
 *   • Exact 5/10/15-yr Death Benefit installment gates (₹5k M / ₹15k Q / ₹25k HY / ₹50k Y)
 *   • Exact URPV eligibility (₹0 Reg / 3 full yrs Ltd / Anytime Single) & 80% 12m suicide rule
 */

export type JeevanRakshaPptType = 'regular' | 'limited10' | 'limited15' | 'single';
export type JeevanRakshaChannel = 'online' | 'offline';
export type JeevanRakshaMode = 'yearly' | 'half-yearly';
export type JrInstallmentYears = 5 | 10 | 15;
export type JrInstallmentFreq = 'monthly' | 'quarterly' | 'half-yearly' | 'yearly';

export const PLAN_894_NO = '894';
export const PLAN_894_UIN = '512N368V01';
export const PLAN_894_LAUNCH_DATE = '2026-09-07';
export const PLAN_894_RIDER_UIN = '512B203V03';
export const PLAN_894_MIN_ENTRY_AGE = 18;
export const PLAN_894_MAX_ENTRY_AGE = 45;
export const PLAN_894_MIN_MATURITY_AGE = 33;
export const PLAN_894_MAX_MATURITY_AGE = 60;
export const PLAN_894_MIN_SA = 500000; // ₹5,00,000
export const PLAN_894_MAX_SA = 2400000; // ₹24,00,000 aggregate per life
export const PLAN_894_ONLINE_REBATE_REG_LTD = 0.075; // 7.50%
export const PLAN_894_ONLINE_REBATE_SINGLE = 0.03; // 3.00%
export const PLAN_894_HALF_YEARLY_LOADING = 0.02; // +2%
export const PLAN_894_OLD_GST_RATE = 0.18; // Pre-22 Sep 2025 pure term benchmark
export const PLAN_894_SUICIDE_REFUND_PCT = 80;

export interface JrPptConfig {
  id: JeevanRakshaPptType;
  label: string;
  minTerm: number;
  maxTerm: number;
  onlineRebatePct: number;
  urpvMinYearsPaid: number | null; // null = never, 0 = anytime, 3 = limited
  riderAllowed: boolean;
}

export const PLAN_894_PPT_CONFIG: Record<JeevanRakshaPptType, JrPptConfig> = {
  regular: {
    id: 'regular',
    label: 'Regular Pay',
    minTerm: 15,
    maxTerm: 42,
    onlineRebatePct: 7.5,
    urpvMinYearsPaid: null,
    riderAllowed: true,
  },
  limited10: {
    id: 'limited10',
    label: 'Limited Pay (10 yrs)',
    minTerm: 15,
    maxTerm: 42,
    onlineRebatePct: 7.5,
    urpvMinYearsPaid: 3,
    riderAllowed: true,
  },
  limited15: {
    id: 'limited15',
    label: 'Limited Pay (15 yrs)',
    minTerm: 20,
    maxTerm: 42,
    onlineRebatePct: 7.5,
    urpvMinYearsPaid: 3,
    riderAllowed: true,
  },
  single: {
    id: 'single',
    label: 'Single Premium',
    minTerm: 15,
    maxTerm: 42,
    onlineRebatePct: 3.0,
    urpvMinYearsPaid: 0,
    riderAllowed: false,
  },
};

export const PLAN_894_PPT_LIST: JeevanRakshaPptType[] = ['regular', 'limited15', 'limited10', 'single'];

export const JR_INSTALLMENT_MIN: Record<JrInstallmentFreq, number> = {
  monthly: 5000,
  quarterly: 15000,
  'half-yearly': 25000,
  yearly: 50000,
};

export const JR_INSTALLMENT_PER_YEAR: Record<JrInstallmentFreq, number> = {
  monthly: 12,
  quarterly: 4,
  'half-yearly': 2,
  yearly: 1,
};

/**
 * Exact SA multiples per LIC Jeevan Raksha (512N368V01):
 * - ₹5L to ₹7L: ₹50,000 steps
 * - >₹7L to ₹24L: ₹1,00,000 steps
 */
export function getJrSaStep(sumAssured: number): number {
  return sumAssured <= 700000 ? 50000 : 100000;
}

export function isValidJrSa(sumAssured: number): boolean {
  if (sumAssured < PLAN_894_MIN_SA || sumAssured > PLAN_894_MAX_SA) return false;
  return sumAssured % getJrSaStep(sumAssured) === 0;
}

export function snapJrSa(raw: number): number {
  const clamped = Math.min(PLAN_894_MAX_SA, Math.max(PLAN_894_MIN_SA, Math.round(raw)));
  const step = getJrSaStep(clamped);
  return Math.min(PLAN_894_MAX_SA, Math.max(PLAN_894_MIN_SA, Math.round(clamped / step) * step));
}

export function getJrTermBounds(
  entryAge: number,
  pptType: JeevanRakshaPptType
): { minTerm: number; maxTerm: number; valid: boolean } {
  const cfg = PLAN_894_PPT_CONFIG[pptType];
  const minTerm = Math.max(cfg.minTerm, PLAN_894_MIN_MATURITY_AGE - entryAge);
  const maxTerm = Math.min(cfg.maxTerm, PLAN_894_MAX_MATURITY_AGE - entryAge);
  return { minTerm, maxTerm, valid: minTerm <= maxTerm };
}

export function getJrPptYears(pptType: JeevanRakshaPptType, policyTerm: number): number {
  if (pptType === 'single') return 1;
  if (pptType === 'limited10') return 10;
  if (pptType === 'limited15') return 15;
  return policyTerm;
}

export interface JeevanRakshaInput {
  entryAge: number; // 18-45
  pptType: JeevanRakshaPptType;
  policyTerm: number; // 15-42 (max maturity 60)
  sumAssured: number; // ₹5L-₹24L
  channel: JeevanRakshaChannel; // online applies 7.5% (Reg/Ltd) or 3.0% (Single) rebate
  mode?: JeevanRakshaMode; // yearly / half-yearly (coerced to yearly for Single)
  offlineTabularPremium: number; // user-entered quoted base premium BEFORE online rebate
  installmentYears?: JrInstallmentYears;
  installmentFreq?: JrInstallmentFreq;
  startYear?: number;
}

export interface JrInstallmentResult {
  years: JrInstallmentYears;
  frequency: JrInstallmentFreq;
  totalInstallments: number;
  minRequired: number;
  principalPerInstallment: number;
  eligible: boolean;
}

export interface JeevanRakshaResult {
  planNo: typeof PLAN_894_NO;
  uin: typeof PLAN_894_UIN;
  entryAge: number;
  policyTerm: number;
  maturityAge: number;
  pptType: JeevanRakshaPptType;
  pptYears: number;
  termConfigValid: boolean;
  sumAssured: number;
  saValid: boolean;
  requiredSaStep: number;
  channel: JeevanRakshaChannel;
  mode: JeevanRakshaMode;

  offlineTabularPremium: number;
  onlineRebatePct: number;
  onlineRebateSavingsPerYr: number;
  onlineRebateSavingsTotal: number;
  annualBaseAfterRebate: number;

  modalLoadingPct: number;
  installmentPremium: number;
  installmentsPerYear: number;
  effectiveAnnualOutlay: number;
  totalPremiumsPaid: number;

  gstAmount: 0;
  old18GstSavedTotal: number;

  deathMultipleFloor: number; // 7x AP or 1.25x Single
  effectiveDay1DeathBenefit: number;
  maturityBenefit: 0;
  suicidePayoutWithin12m: number;
  urpvMinYearsPaid: number | null;

  riderAllowed: boolean;
  riderMaxSaBy3xRule: number; // 3x basic SA capped at ₹1 Cr LIC limit
  riderMaxAnnualPremium: number; // <= 30% of base premium

  installmentResult: JrInstallmentResult;
}

export function calculateJeevanRaksha(input: JeevanRakshaInput): JeevanRakshaResult {
  const pptType = input.pptType;
  const cfg = PLAN_894_PPT_CONFIG[pptType];
  const entryAge = Math.min(PLAN_894_MAX_ENTRY_AGE, Math.max(PLAN_894_MIN_ENTRY_AGE, Math.round(input.entryAge)));
  const bounds = getJrTermBounds(entryAge, pptType);
  const termConfigValid = bounds.valid;
  const safeMin = Math.max(15, Math.min(bounds.minTerm, PLAN_894_MAX_MATURITY_AGE - entryAge));
  const safeMax = Math.max(safeMin, bounds.maxTerm);
  const policyTerm = Math.min(safeMax, Math.max(safeMin, Math.round(input.policyTerm)));
  const maturityAge = entryAge + policyTerm;
  const pptYears = Math.min(policyTerm, getJrPptYears(pptType, policyTerm));

  const sumAssured = Math.round(input.sumAssured);
  const requiredSaStep = getJrSaStep(sumAssured);
  const saValid = isValidJrSa(sumAssured);
  const clampedSa = Math.min(PLAN_894_MAX_SA, Math.max(PLAN_894_MIN_SA, sumAssured));

  const mode: JeevanRakshaMode = pptType === 'single' ? 'yearly' : input.mode ?? 'yearly';
  const offlineTabularPremium = Math.max(500, Math.round(input.offlineTabularPremium));

  const onlineRebateRate =
    input.channel === 'online'
      ? pptType === 'single'
        ? PLAN_894_ONLINE_REBATE_SINGLE
        : PLAN_894_ONLINE_REBATE_REG_LTD
      : 0;
  const onlineRebateSavingsPerYr = Math.round(offlineTabularPremium * onlineRebateRate);
  const annualBaseAfterRebate = offlineTabularPremium - onlineRebateSavingsPerYr;
  const onlineRebateSavingsTotal = onlineRebateSavingsPerYr * (pptType === 'single' ? 1 : pptYears);

  const modalLoadingPct = mode === 'half-yearly' ? 2 : 0;
  const installmentsPerYear = mode === 'half-yearly' ? 2 : 1;
  const installmentPremium =
    mode === 'half-yearly'
      ? Math.round((annualBaseAfterRebate * (1 + PLAN_894_HALF_YEARLY_LOADING)) / 2)
      : annualBaseAfterRebate;

  const effectiveAnnualOutlay = installmentPremium * installmentsPerYear;
  const totalPremiumsPaid =
    pptType === 'single' ? annualBaseAfterRebate : effectiveAnnualOutlay * pptYears;

  const old18GstSavedTotal = Math.round(totalPremiumsPaid * PLAN_894_OLD_GST_RATE);

  const deathMultipleFloor =
    pptType === 'single'
      ? Math.round(annualBaseAfterRebate * 1.25)
      : Math.round(annualBaseAfterRebate * 7);
  const effectiveDay1DeathBenefit = Math.max(clampedSa, deathMultipleFloor);
  const suicidePayoutWithin12m = Math.round((effectiveAnnualOutlay * PLAN_894_SUICIDE_REFUND_PCT) / 100);

  const riderMaxSaBy3xRule = cfg.riderAllowed ? Math.min(clampedSa * 3, 10000000) : 0;
  const riderMaxAnnualPremium = cfg.riderAllowed ? Math.round(annualBaseAfterRebate * 0.3) : 0;

  const years = input.installmentYears ?? 5;
  const frequency = input.installmentFreq ?? 'monthly';
  const totalInstallments = years * JR_INSTALLMENT_PER_YEAR[frequency];
  const minRequired = JR_INSTALLMENT_MIN[frequency];
  const principalPerInstallment = Math.round(effectiveDay1DeathBenefit / totalInstallments);

  return {
    planNo: PLAN_894_NO,
    uin: PLAN_894_UIN,
    entryAge,
    policyTerm,
    maturityAge,
    pptType,
    pptYears,
    termConfigValid,
    sumAssured: clampedSa,
    saValid,
    requiredSaStep,
    channel: input.channel,
    mode,
    offlineTabularPremium,
    onlineRebatePct: onlineRebateRate * 100,
    onlineRebateSavingsPerYr,
    onlineRebateSavingsTotal,
    annualBaseAfterRebate,
    modalLoadingPct,
    installmentPremium,
    installmentsPerYear,
    effectiveAnnualOutlay,
    totalPremiumsPaid,
    gstAmount: 0,
    old18GstSavedTotal,
    deathMultipleFloor,
    effectiveDay1DeathBenefit,
    maturityBenefit: 0,
    suicidePayoutWithin12m,
    urpvMinYearsPaid: cfg.urpvMinYearsPaid,
    riderAllowed: cfg.riderAllowed,
    riderMaxSaBy3xRule,
    riderMaxAnnualPremium,
    installmentResult: {
      years,
      frequency,
      totalInstallments,
      minRequired,
      principalPerInstallment,
      eligible: principalPerInstallment >= minRequired,
    },
  };
}
