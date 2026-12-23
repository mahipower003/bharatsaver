/**
 * Pure TypeScript calculation engine for LIC's Micro Bachat (Plan No. 751 / legacy 951)
 * Active UIN: 512N329V03 (Plan 951 UIN 512N329V02 withdrawn Oct 2024).
 *
 * OFFICIAL BROCHURE CONSTANTS (licindia.in):
 * - Non-Linked, Participating, Individual Life Micro-Insurance Endowment Plan.
 * - Entry Age: 18-55 yrs | Policy Term / PPT: 10-15 yrs | Max Maturity Age: 70 yrs.
 * - Basic Sum Assured: ₹1,00,000 to ₹2,00,000 (in multiples of ₹5,000).
 * - Official Brochure Sample Annual Premium (Age 30, Term 15, BSA ₹1,00,000): ₹5,385/yr.
 * - Death Benefit: Higher of (7x Annualized Premium or Basic Sum Assured) + Loyalty Additions (after 5 yrs).
 * - Maturity Benefit: Basic Sum Assured (guaranteed) + Loyalty Additions (non-guaranteed, after 5 yrs).
 * - Auto Cover: After 3+ full years' premiums paid.
 * - Loan: Available after 1 full year's premium paid (Plan 751).
 * - GST: 0% effective 22 Sep 2025 (previously 4.5% Y1 / 2.25% renewal).
 */

export type MicroBachatMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';

export const PLAN_751_NO = '751';
export const PLAN_751_LEGACY_NO = '951';
export const PLAN_751_UIN = '512N329V03';
export const PLAN_751_MIN_AGE = 18;
export const PLAN_751_MAX_AGE = 55;
export const PLAN_751_MAX_MATURITY_AGE = 70;
export const PLAN_751_MIN_TERM = 10;
export const PLAN_751_MAX_TERM = 15;
export const PLAN_751_MIN_SA = 100000;
export const PLAN_751_MAX_SA = 200000;
export const OFFICIAL_SAMPLE_AGE30_15Y_1L = 5385;

export const MICRO_BACHAT_DIVISOR: Record<MicroBachatMode, number> = {
  yearly: 1,
  'half-yearly': 2,
  quarterly: 4,
  monthly: 12,
};

export interface MicroBachatInput {
  entryAge: number;
  policyTerm: number;
  basicSumAssured: number;
  mode: MicroBachatMode;
  quotedAnnualPremium?: number | null;
  illustrativeLoyaltyPer1000?: number; // Non-guaranteed illustrative LA per ₹1,000 SA at maturity
}

export interface MicroBachatResult {
  planNo: typeof PLAN_751_NO;
  legacyPlanNo: typeof PLAN_751_LEGACY_NO;
  uin: typeof PLAN_751_UIN;
  entryAge: number;
  maturityAge: number;
  policyTerm: number;
  basicSumAssured: number;
  mode: MicroBachatMode;

  annualPremium: number;
  periodicApproxPremium: number;
  totalPremiumPaid: number;
  isOfficialSample: boolean;
  isUserQuote: boolean;

  gstAmount: 0;
  oldGstSavedTotal: number;

  guaranteedMaturityBenefit: number;
  illustrativeLoyaltyAddition: number;
  totalIllustrativeMaturity: number;
  guaranteedDeathBenefit: number;

  isTaxFree1010D: boolean;
  guaranteedIrrPct: number;
}

function computeIrr(annualOutflow: number, years: number, maturityValue: number): number {
  if (annualOutflow <= 0 || maturityValue <= 0) return 0;
  const npv = (r: number) => {
    let v = 0;
    for (let y = 0; y < years; y++) v -= annualOutflow / Math.pow(1 + r, y);
    v += maturityValue / Math.pow(1 + r, years);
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

export function calculateMicroBachat(input: MicroBachatInput): MicroBachatResult {
  const entryAge = Math.min(PLAN_751_MAX_AGE, Math.max(PLAN_751_MIN_AGE, Math.round(input.entryAge)));
  const maxTerm = Math.min(PLAN_751_MAX_TERM, PLAN_751_MAX_MATURITY_AGE - entryAge);
  const policyTerm = Math.min(maxTerm, Math.max(PLAN_751_MIN_TERM, Math.round(input.policyTerm)));
  const maturityAge = entryAge + policyTerm;

  const rawSa = Math.min(PLAN_751_MAX_SA, Math.max(PLAN_751_MIN_SA, Math.round(input.basicSumAssured)));
  const basicSumAssured = Math.round(rawSa / 5000) * 5000;
  const mode: MicroBachatMode = input.mode;

  const isUserQuote =
    typeof input.quotedAnnualPremium === 'number' &&
    Number.isFinite(input.quotedAnnualPremium) &&
    input.quotedAnnualPremium > 0;
  const isOfficialSample =
    !isUserQuote && entryAge === 30 && policyTerm === 15 && basicSumAssured === 100000;

  const annualPremium = isUserQuote
    ? Math.round(input.quotedAnnualPremium as number)
    : isOfficialSample
      ? OFFICIAL_SAMPLE_AGE30_15Y_1L
      : Math.round((OFFICIAL_SAMPLE_AGE30_15Y_1L / 100000) * basicSumAssured);

  const periodicApproxPremium = Math.round(annualPremium / MICRO_BACHAT_DIVISOR[mode]);
  const totalPremiumPaid = annualPremium * policyTerm;

  // Old GST: 4.5% Year 1 + 2.25% Years 2..term
  const oldGstSavedTotal = Math.round(
    annualPremium * 0.045 + annualPremium * 0.0225 * Math.max(0, policyTerm - 1)
  );

  const loyaltyPer1000 = Math.max(0, Math.min(500, input.illustrativeLoyaltyPer1000 ?? 0));
  const illustrativeLoyaltyAddition = Math.round((basicSumAssured / 1000) * loyaltyPer1000);
  const guaranteedMaturityBenefit = basicSumAssured;
  const totalIllustrativeMaturity = guaranteedMaturityBenefit + illustrativeLoyaltyAddition;
  const guaranteedDeathBenefit = Math.max(basicSumAssured, annualPremium * 7);

  const isTaxFree1010D = annualPremium <= basicSumAssured * 0.1;
  const guaranteedIrrPct = computeIrr(annualPremium, policyTerm, guaranteedMaturityBenefit);

  return {
    planNo: PLAN_751_NO,
    legacyPlanNo: PLAN_751_LEGACY_NO,
    uin: PLAN_751_UIN,
    entryAge,
    maturityAge,
    policyTerm,
    basicSumAssured,
    mode,
    annualPremium,
    periodicApproxPremium,
    totalPremiumPaid,
    isOfficialSample,
    isUserQuote,
    gstAmount: 0,
    oldGstSavedTotal,
    guaranteedMaturityBenefit,
    illustrativeLoyaltyAddition,
    totalIllustrativeMaturity,
    guaranteedDeathBenefit,
    isTaxFree1010D,
    guaranteedIrrPct,
  };
}
