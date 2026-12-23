/**
 * Pure TypeScript calculation engine for LIC's Jan Suraksha (Plan No. 880)
 * Active UIN: 512N388V01 | Non-Linked, Non-Participating, Individual Life Micro-Insurance Plan.
 *
 * OFFICIAL BROCHURE CONSTANTS (licindia.in):
 * - Entry Age: 18-55 yrs | Policy Term: 12-20 yrs | PPT: Policy Term - 5 yrs | Max Maturity: 65 yrs.
 * - Basic Sum Assured: ₹1,00,000 to ₹2,00,000 (in multiples of ₹5,000).
 * - Guaranteed Additions: 4% of Annualized Premium at the end of EVERY policy year throughout the Policy Term.
 * - Death Benefit: Higher of (7x Annualized Premium or Basic Sum Assured, min 105% of total premiums paid) + accrued GA.
 * - Maturity Benefit: Basic Sum Assured + accrued Guaranteed Additions (100% guaranteed if in-force).
 * - Auto Cover: After 3+ full years' premiums paid.
 * - Loan: Available after 1 full year's premium paid.
 * - GST: 0% effective 22 Sep 2025.
 */

export type JanSurakshaMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';

export const PLAN_880_NO = '880';
export const PLAN_880_UIN = '512N388V01';
export const PLAN_880_MIN_AGE = 18;
export const PLAN_880_MAX_AGE = 55;
export const PLAN_880_MAX_MATURITY_AGE = 65;
export const PLAN_880_MIN_TERM = 12;
export const PLAN_880_MAX_TERM = 20;
export const PLAN_880_MIN_SA = 100000;
export const PLAN_880_MAX_SA = 200000;
export const PLAN_880_GA_RATE = 0.04; // 4% of Annualized Premium per policy year

export const JAN_SURAKSHA_DIVISOR: Record<JanSurakshaMode, number> = {
  yearly: 1,
  'half-yearly': 2,
  quarterly: 4,
  monthly: 12,
};

export interface JanSurakshaInput {
  entryAge: number;
  policyTerm: number; // 12-20
  basicSumAssured: number; // ₹1,00,000 - ₹2,00,000
  annualPremium: number; // User's quoted annual premium from licindia.in (default ₹9,500 illustrative)
  mode: JanSurakshaMode;
}

export interface JanSurakshaResult {
  planNo: typeof PLAN_880_NO;
  uin: typeof PLAN_880_UIN;
  entryAge: number;
  maturityAge: number;
  policyTerm: number;
  ppt: number;
  basicSumAssured: number;
  mode: JanSurakshaMode;

  annualPremium: number;
  periodicApproxPremium: number;
  totalPremiumPaid: number;

  annualGuaranteedAddition: number;
  totalGuaranteedAdditions: number;
  guaranteedMaturityBenefit: number;
  guaranteedDeathBenefit: number;

  gstAmount: 0;
  oldGstSavedTotal: number;
  guaranteedIrrPct: number;
  isTaxFree1010D: boolean;
}

function computeIrr(annualOutflow: number, ppt: number, term: number, maturityValue: number): number {
  if (annualOutflow <= 0 || maturityValue <= 0) return 0;
  const npv = (r: number) => {
    let v = 0;
    for (let y = 0; y < ppt; y++) v -= annualOutflow / Math.pow(1 + r, y);
    v += maturityValue / Math.pow(1 + r, term);
    return v;
  };
  let lo = -0.3;
  let hi = 0.3;
  if (npv(lo) < 0 || npv(hi) > 0) return 0;
  for (let i = 0; i < 70; i++) {
    const mid = (lo + hi) / 2;
    if (npv(mid) > 0) lo = mid;
    else hi = mid;
  }
  return Number((((lo + hi) / 2) * 100).toFixed(2));
}

export function calculateJanSuraksha(input: JanSurakshaInput): JanSurakshaResult {
  const entryAge = Math.min(PLAN_880_MAX_AGE, Math.max(PLAN_880_MIN_AGE, Math.round(input.entryAge)));
  const maxTerm = Math.min(PLAN_880_MAX_TERM, PLAN_880_MAX_MATURITY_AGE - entryAge);
  const policyTerm = Math.min(Math.max(PLAN_880_MIN_TERM, maxTerm), Math.max(PLAN_880_MIN_TERM, Math.round(input.policyTerm)));
  const ppt = policyTerm - 5;
  const maturityAge = entryAge + policyTerm;

  const rawSa = Math.min(PLAN_880_MAX_SA, Math.max(PLAN_880_MIN_SA, Math.round(input.basicSumAssured)));
  const basicSumAssured = Math.round(rawSa / 5000) * 5000;
  const mode: JanSurakshaMode = input.mode;

  const annualPremium = Math.max(1000, Math.round(input.annualPremium));
  const periodicApproxPremium = Math.round(annualPremium / JAN_SURAKSHA_DIVISOR[mode]);
  const totalPremiumPaid = annualPremium * ppt;

  const annualGuaranteedAddition = Math.round(annualPremium * PLAN_880_GA_RATE);
  const totalGuaranteedAdditions = annualGuaranteedAddition * policyTerm;
  const guaranteedMaturityBenefit = basicSumAssured + totalGuaranteedAdditions;
  const guaranteedDeathBenefit = Math.max(
    basicSumAssured,
    annualPremium * 7,
    Math.round(totalPremiumPaid * 1.05)
  );

  const oldGstSavedTotal = Math.round(
    annualPremium * 0.045 + annualPremium * 0.0225 * Math.max(0, ppt - 1)
  );
  const guaranteedIrrPct = computeIrr(annualPremium, ppt, policyTerm, guaranteedMaturityBenefit);
  const isTaxFree1010D = annualPremium <= basicSumAssured * 0.1;

  return {
    planNo: PLAN_880_NO,
    uin: PLAN_880_UIN,
    entryAge,
    maturityAge,
    policyTerm,
    ppt,
    basicSumAssured,
    mode,
    annualPremium,
    periodicApproxPremium,
    totalPremiumPaid,
    annualGuaranteedAddition,
    totalGuaranteedAdditions,
    guaranteedMaturityBenefit,
    guaranteedDeathBenefit,
    gstAmount: 0,
    oldGstSavedTotal,
    guaranteedIrrPct,
    isTaxFree1010D,
  };
}
