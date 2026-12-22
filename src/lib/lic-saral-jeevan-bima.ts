/**
 * Pure TypeScript calculation engine for LIC's Saral Jeevan Bima (Plan No. 859)
 * UIN: 512N341V01 | Launch Date: 16 April 2021
 * Type: IRDAI-standardized non-linked, non-participating, individual pure-risk term plan.
 *
 * ACCURACY & HONESTY NOTES:
 * - LIC does NOT publish the full proprietary (Age x PT x PPT x Smoker x Channel) rate book.
 * - We embed ONLY the 4 exact verified official LIC brochure sample premiums:
 *   Age 30, ₹5,00,000 Basic SA, 20Y PT, Standard Life, Offline channel, excl. taxes:
 *   Regular ₹2,095/yr | Limited 10Y ₹3,010/yr | Limited 5Y ₹4,955/yr | Single ₹20,310.
 * - For all other profiles, users enter their exact licindia.in / agent quote to calculate:
 *   • Exact modal loadings (Yearly 0%, Half-Yearly +2% / 2, Monthly NACH +3% / 12; NO Quarterly)
 *   • Exact pre-22 Sep 2025 18% GST vs 0% GST savings (annual & full PPT)
 *   • Exact Policy Cancellation Value (70% x Total Premiums Paid x Unexpired / Original Term)
 *   • Exact Sum Assured on Death floors (10x AP / 105% paid / 125% Single — note 10x, NOT 7x!)
 *   • Exact 45-day waiting period refund vs accidental death Day-1 cover
 *   • Exact 12-month suicide payout (80% Regular/Limited, 90% Single)
 */

export type SaralPptType = 'regular' | 'limited10' | 'limited5' | 'single';
export type SaralMode = 'yearly' | 'half-yearly' | 'monthly';

export const PLAN_859_NO = '859';
export const PLAN_859_UIN = '512N341V01';
export const PLAN_859_LAUNCH_DATE = '2021-04-16';
export const PLAN_859_MIN_ENTRY_AGE = 18;
export const PLAN_859_MAX_ENTRY_AGE = 65;
export const PLAN_859_MAX_MATURITY_AGE = 70;
export const PLAN_859_MIN_TERM = 5;
export const PLAN_859_MAX_TERM = 40;
export const PLAN_859_MIN_SA = 500000; // ₹5,00,000
export const PLAN_859_MAX_SA = 2500000; // ₹25,00,000
export const PLAN_859_SA_STEP = 50000; // ₹50,000 multiples
export const PLAN_859_WAITING_PERIOD_DAYS = 45;
export const PLAN_859_OLD_GST_RATE = 0.18; // Pre-22 Sep 2025 pure term GST
export const PLAN_859_PCV_FACTOR = 0.7; // 70% standardized cancellation factor

export const PLAN_859_MODAL_LOADING: Record<SaralMode, { pct: number; perYear: number; graceDays: number }> = {
  yearly: { pct: 0, perYear: 1, graceDays: 30 },
  'half-yearly': { pct: 2, perYear: 2, graceDays: 30 },
  monthly: { pct: 3, perYear: 12, graceDays: 15 },
};

export interface SaralPptConfig {
  id: SaralPptType;
  label: string;
  minTerm: number;
  maxTerm: number;
  pcvMinYearsPaid: number | null; // null = never (regular), 0 = anytime (single), 2 = limited
  suicideRefundPct: number; // 80% Regular/Limited, 90% Single
}

export const PLAN_859_PPT_CONFIG: Record<SaralPptType, SaralPptConfig> = {
  regular: {
    id: 'regular',
    label: 'Regular Pay',
    minTerm: 5,
    maxTerm: 40,
    pcvMinYearsPaid: null,
    suicideRefundPct: 80,
  },
  limited10: {
    id: 'limited10',
    label: 'Limited Pay (10 yrs)',
    minTerm: 11,
    maxTerm: 40,
    pcvMinYearsPaid: 2,
    suicideRefundPct: 80,
  },
  limited5: {
    id: 'limited5',
    label: 'Limited Pay (5 yrs)',
    minTerm: 6,
    maxTerm: 40,
    pcvMinYearsPaid: 2,
    suicideRefundPct: 80,
  },
  single: {
    id: 'single',
    label: 'Single Premium',
    minTerm: 5,
    maxTerm: 40,
    pcvMinYearsPaid: 0,
    suicideRefundPct: 90,
  },
};

export const PLAN_859_PPT_LIST: SaralPptType[] = ['regular', 'limited10', 'limited5', 'single'];

/**
 * Exact 4 verified official LIC brochure sample premiums:
 * Age 30, ₹5,00,000 Basic SA, 20-Year Policy Term, Standard Life, Offline channel, excl. taxes.
 */
export const OFFICIAL_BROCHURE_SAMPLES_AGE30_5L_20Y: Record<SaralPptType, number> = {
  regular: 2095,
  limited10: 3010,
  limited5: 4955,
  single: 20310,
};

export function isValidSaralSa(sumAssured: number): boolean {
  if (sumAssured < PLAN_859_MIN_SA || sumAssured > PLAN_859_MAX_SA) return false;
  return sumAssured % PLAN_859_SA_STEP === 0;
}

export function snapSaralSa(raw: number): number {
  const clamped = Math.min(PLAN_859_MAX_SA, Math.max(PLAN_859_MIN_SA, Math.round(raw)));
  return Math.min(PLAN_859_MAX_SA, Math.max(PLAN_859_MIN_SA, Math.round(clamped / PLAN_859_SA_STEP) * PLAN_859_SA_STEP));
}

export function getSaralTermBounds(
  entryAge: number,
  pptType: SaralPptType
): { minTerm: number; maxTerm: number; valid: boolean } {
  const cfg = PLAN_859_PPT_CONFIG[pptType];
  const minTerm = cfg.minTerm;
  const maxTerm = Math.min(cfg.maxTerm, PLAN_859_MAX_MATURITY_AGE - entryAge);
  return { minTerm, maxTerm, valid: minTerm <= maxTerm };
}

export function getSaralPptYears(pptType: SaralPptType, policyTerm: number): number {
  if (pptType === 'single') return 1;
  if (pptType === 'limited5') return 5;
  if (pptType === 'limited10') return 10;
  return policyTerm;
}

/**
 * Policy Cancellation Value (Unexpired Risk Premium Value):
 * - Regular Pay: ₹0
 * - Single Premium: 70% x Single Premium Paid x (Unexpired Term / Original Term) anytime
 * - Limited Pay (5/10Y): same 70% formula after at least 2 consecutive full years paid
 */
export function computePolicyCancellationValue(
  pptType: SaralPptType,
  totalBasePremiumsPaid: number,
  policyTerm: number,
  completedYears: number
): number {
  if (completedYears <= 0 || completedYears >= policyTerm) return 0;
  const minReq = PLAN_859_PPT_CONFIG[pptType].pcvMinYearsPaid;
  if (minReq === null) return 0; // Regular pay: nil
  if (minReq === 2 && completedYears < 2) return 0; // Limited pay needs >= 2 consecutive full yrs
  const unexpiredRatio = (policyTerm - completedYears) / policyTerm;
  return Math.round(PLAN_859_PCV_FACTOR * totalBasePremiumsPaid * unexpiredRatio);
}

export interface SaralInput {
  entryAge: number; // 18-65
  pptType: SaralPptType;
  policyTerm: number; // 5-40 (entry+term <= 70)
  sumAssured: number; // ₹5L-₹25L in ₹50k steps
  mode?: SaralMode; // yearly / half-yearly / monthly (coerced to yearly for Single)
  quotedAnnualPremium?: number | null; // user's exact licindia.in / agent quote
  startYear?: number;
}

export interface SaralYearlyRow {
  policyYear: number;
  calendarYear: number;
  age: number;
  premiumPaid: number;
  cumulativePaid: number;
  deathBenefit: number;
  cancellationValueEndOfYear: number;
}

export interface SaralResult {
  planNo: typeof PLAN_859_NO;
  uin: typeof PLAN_859_UIN;
  entryAge: number;
  policyTerm: number;
  maturityAge: number;
  pptType: SaralPptType;
  pptYears: number;
  sumAssured: number;
  saValid: boolean;
  termConfigValid: boolean;
  mode: SaralMode;
  graceDays: number;

  baseAnnualOrSinglePremium: number;
  isExactBrochureSample: boolean;
  isUserQuote: boolean;
  brochureAnchorPremium: number;

  modalLoadingPct: number;
  installmentPremium: number;
  installmentsPerYear: number;
  effectiveAnnualOutlay: number;
  totalPremiumsPaid: number;

  gstAmount: number;
  oldGstPerPayment: number;
  oldGstTotalSavings: number;

  deathMultipleFloor: number; // 10x AP (Reg/Ltd) or 1.25x Single
  effectiveDay1AccidentalDeath: number;
  waitingPeriodNaturalDeathRefund: number;
  suicidePayoutWithin12m: number;
  suicideRefundPct: number;
  maturityBenefit: 0;
  ridersAvailable: false;
  loanAvailable: false;
  installmentDeathPayoutAvailable: false;

  pcvMinYearsPaid: number | null;
  peakCancellationValue: number;
  yearlySchedule: SaralYearlyRow[];
}

export function calculateSaralJeevanBima(input: SaralInput): SaralResult {
  const startYear = input.startYear ?? 2026;
  const pptType: SaralPptType = input.pptType;
  const entryAge = Math.min(PLAN_859_MAX_ENTRY_AGE, Math.max(PLAN_859_MIN_ENTRY_AGE, Math.round(input.entryAge)));
  const bounds = getSaralTermBounds(entryAge, pptType);
  const termConfigValid = bounds.valid;
  const safeMin = Math.max(PLAN_859_MIN_TERM, Math.min(bounds.minTerm, PLAN_859_MAX_MATURITY_AGE - entryAge));
  const safeMax = Math.max(safeMin, bounds.maxTerm);
  const policyTerm = Math.min(safeMax, Math.max(safeMin, Math.round(input.policyTerm)));
  const maturityAge = entryAge + policyTerm;
  const pptYears = Math.min(policyTerm, getSaralPptYears(pptType, policyTerm));

  const sumAssured = Math.round(input.sumAssured);
  const saValid = isValidSaralSa(sumAssured);
  const clampedSa = Math.min(PLAN_859_MAX_SA, Math.max(PLAN_859_MIN_SA, sumAssured));

  const mode: SaralMode = pptType === 'single' ? 'yearly' : input.mode ?? 'yearly';
  const modalMeta = PLAN_859_MODAL_LOADING[mode];

  const brochureAnchorPremium = OFFICIAL_BROCHURE_SAMPLES_AGE30_5L_20Y[pptType];
  const isUserQuote =
    typeof input.quotedAnnualPremium === 'number' &&
    Number.isFinite(input.quotedAnnualPremium) &&
    input.quotedAnnualPremium > 0;
  const isExactBrochureSample =
    !isUserQuote && entryAge === 30 && policyTerm === 20 && clampedSa === PLAN_859_MIN_SA;

  const baseAnnualOrSinglePremium = isUserQuote
    ? Math.round(input.quotedAnnualPremium as number)
    : brochureAnchorPremium;

  const installmentPremium =
    pptType === 'single'
      ? baseAnnualOrSinglePremium
      : Math.round((baseAnnualOrSinglePremium * (1 + modalMeta.pct / 100)) / modalMeta.perYear);

  const effectiveAnnualOutlay =
    pptType === 'single' ? baseAnnualOrSinglePremium : installmentPremium * modalMeta.perYear;
  const totalPremiumsPaid =
    pptType === 'single' ? baseAnnualOrSinglePremium : effectiveAnnualOutlay * pptYears;

  const gstAmount = 0; // 0% GST effective 22 Sep 2025
  const oldGstPerPayment = Math.round(installmentPremium * PLAN_859_OLD_GST_RATE);
  const oldGstTotalSavings = Math.round(totalPremiumsPaid * PLAN_859_OLD_GST_RATE);

  const deathMultipleFloor =
    pptType === 'single'
      ? Math.round(baseAnnualOrSinglePremium * 1.25)
      : Math.round(baseAnnualOrSinglePremium * 10);

  const suicideRefundPct = PLAN_859_PPT_CONFIG[pptType].suicideRefundPct;
  const firstYearTotalBase =
    pptType === 'single' ? baseAnnualOrSinglePremium : effectiveAnnualOutlay;
  const suicidePayoutWithin12m = Math.round((firstYearTotalBase * suicideRefundPct) / 100);
  const waitingPeriodNaturalDeathRefund = installmentPremium; // 100% of premiums received excl. taxes

  const yearlySchedule: SaralYearlyRow[] = [];
  let cumulativePaid = 0;
  let peakCancellationValue = 0;
  for (let yr = 1; yr <= policyTerm; yr++) {
    const premiumPaid =
      pptType === 'single'
        ? yr === 1
          ? baseAnnualOrSinglePremium
          : 0
        : yr <= pptYears
          ? effectiveAnnualOutlay
          : 0;
    cumulativePaid += premiumPaid;

    const pct105Floor = Math.round(cumulativePaid * 1.05);
    const deathBenefit =
      pptType === 'single'
        ? Math.max(clampedSa, deathMultipleFloor)
        : Math.max(clampedSa, deathMultipleFloor, pct105Floor);

    const cancellationValueEndOfYear = computePolicyCancellationValue(
      pptType,
      cumulativePaid,
      policyTerm,
      yr
    );
    if (cancellationValueEndOfYear > peakCancellationValue) {
      peakCancellationValue = cancellationValueEndOfYear;
    }

    yearlySchedule.push({
      policyYear: yr,
      calendarYear: startYear + yr - 1,
      age: entryAge + yr - 1,
      premiumPaid,
      cumulativePaid,
      deathBenefit,
      cancellationValueEndOfYear,
    });
  }

  return {
    planNo: PLAN_859_NO,
    uin: PLAN_859_UIN,
    entryAge,
    policyTerm,
    maturityAge,
    pptType,
    pptYears,
    sumAssured: clampedSa,
    saValid,
    termConfigValid,
    mode,
    graceDays: modalMeta.graceDays,
    baseAnnualOrSinglePremium,
    isExactBrochureSample,
    isUserQuote,
    brochureAnchorPremium,
    modalLoadingPct: modalMeta.pct,
    installmentPremium,
    installmentsPerYear: modalMeta.perYear,
    effectiveAnnualOutlay,
    totalPremiumsPaid,
    gstAmount,
    oldGstPerPayment,
    oldGstTotalSavings,
    deathMultipleFloor,
    effectiveDay1AccidentalDeath: Math.max(clampedSa, deathMultipleFloor),
    waitingPeriodNaturalDeathRefund,
    suicidePayoutWithin12m,
    suicideRefundPct,
    maturityBenefit: 0,
    ridersAvailable: false,
    loanAvailable: false,
    installmentDeathPayoutAvailable: false,
    pcvMinYearsPaid: PLAN_859_PPT_CONFIG[pptType].pcvMinYearsPaid,
    peakCancellationValue,
    yearlySchedule,
  };
}
