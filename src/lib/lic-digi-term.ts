/**
 * Pure TypeScript calculation engine for LIC's Digi Term (Plan No. 876)
 * Active UIN: 512N356V02 (launched 6 Aug 2024 as 512N356V01; updated to V02).
 * Type: Non-linked, non-participating, individual, pure-risk online term insurance plan.
 * Offline twin: LIC's Yuva Term (Plan No. 875, UIN: 512N355V02).
 *
 * ACCURACY & HONESTY NOTES:
 * - LIC does NOT publish the full proprietary (Age x PT x PPT x Option x Gender x Smoker x SA)
 *   tabular rate book or exact High-Sum-Assured rebate percentages publicly.
 * - We embed ONLY the 24 exact official LIC sales brochure sample annual/single premiums
 *   (₹50,00,000 Basic SA, 20Y PT, Male, Non-Smoker, Standard Life, Ages 20/30/40, excl. taxes).
 * - For any non-brochure combination, users can either inspect the nearest official brochure
 *   anchor OR enter their exact quote from licindia.in to compute:
 *   • Exact Half-Yearly modal loading (+2% conversion rate, /2 => x0.51)
 *   • Exact pre-22 Sep 2025 18% GST vs 0% GST savings (annual & full PPT)
 *   • Exact Option I (Level) vs Option II (Increasing: +10% BSA/yr Y6-Y15 => 2x) death cover curve
 *   • Exact Sum Assured on Death floors (7x AP / 105% total premiums paid / 125% Single Premium)
 *   • Exact Death Benefit Installment minimum thresholds (₹5k M / ₹15k Q / ₹25k HY / ₹50k Y)
 *   • Exact SA multiple validation and URPV eligibility (0 Regular / Anytime Single / 3Y Limited)
 */

export type DigiTermOption = 'level' | 'increasing';
export type DigiTermPptType = 'regular' | 'limited10' | 'limited15' | 'single';
export type DigiTermMode = 'yearly' | 'half-yearly';
export type InstallmentYears = 5 | 10 | 15;
export type InstallmentFrequency = 'monthly' | 'quarterly' | 'half-yearly' | 'yearly';

export const PLAN_876_NO = '876';
export const PLAN_876_UIN = '512N356V02';
export const PLAN_876_LEGACY_UIN = '512N356V01';
export const PLAN_876_LAUNCH_DATE = '2024-08-06';
export const PLAN_876_OFFLINE_TWIN_NO = '875';
export const PLAN_876_OFFLINE_TWIN_UIN = '512N355V02';
export const PLAN_876_RIDER_UIN = '512B203V03';
export const PLAN_876_MIN_ENTRY_AGE = 18;
export const PLAN_876_MAX_ENTRY_AGE = 45;
export const PLAN_876_MIN_MATURITY_AGE = 33;
export const PLAN_876_MAX_MATURITY_AGE = 75;
export const PLAN_876_MIN_SA = 5000000; // ₹50,00,000
export const PLAN_876_STANDARD_MAX_SA = 50000000; // ₹5,00,00,000
export const PLAN_876_OLD_GST_RATE = 0.18; // Pre-22 Sep 2025 GST on pure term insurance
export const PLAN_876_HALF_YEARLY_LOADING = 0.02; // Exact 2% conversion rate
export const PLAN_876_RIDER_MAX_AGE = 70;
export const PLAN_876_RIDER_MAX_SA = 10000000; // ₹1 Cr aggregate across standard LIC policies

export interface PptConfig {
  id: DigiTermPptType;
  label: string;
  minTerm: number;
  maxTerm: number;
  urpvRule: string;
}

export const PLAN_876_PPT_CONFIG: Record<DigiTermPptType, PptConfig> = {
  regular: {
    id: 'regular',
    label: 'Regular Pay',
    minTerm: 15,
    maxTerm: 40,
    urpvRule: 'None (₹0 payable on surrender or lapse)',
  },
  limited15: {
    id: 'limited15',
    label: 'Limited Pay (15 yrs)',
    minTerm: 20,
    maxTerm: 40,
    urpvRule: 'Unexpired Risk Premium Value after 3 consecutive full years paid',
  },
  limited10: {
    id: 'limited10',
    label: 'Limited Pay (10 yrs)',
    minTerm: 15,
    maxTerm: 40,
    urpvRule: 'Unexpired Risk Premium Value after 3 consecutive full years paid',
  },
  single: {
    id: 'single',
    label: 'Single Premium',
    minTerm: 15,
    maxTerm: 40,
    urpvRule: 'Unexpired Risk Premium Value payable anytime during policy term',
  },
};

export const PLAN_876_PPT_LIST: DigiTermPptType[] = ['regular', 'limited15', 'limited10', 'single'];

/**
 * Exact 24 official LIC sales brochure sample premiums (₹50,00,000 Basic SA, 20Y PT,
 * Male, Non-Smoker, Standard Life, Yearly/Single, excl. taxes).
 * Source: LIC's Digi Term (Plan No. 876, UIN: 512N356V02) Official Sales Brochure.
 */
export const BROCHURE_SAMPLE_AGES = [20, 30, 40] as const;
export type BrochureSampleAge = (typeof BROCHURE_SAMPLE_AGES)[number];

export const OFFICIAL_BROCHURE_SAMPLES_50L_20Y: Record<
  DigiTermOption,
  Record<BrochureSampleAge, Record<DigiTermPptType, number>>
> = {
  level: {
    20: { regular: 3600, limited15: 4100, limited10: 5200, single: 37750 },
    30: { regular: 4700, limited15: 5400, limited10: 6950, single: 50850 },
    40: { regular: 9400, limited15: 10850, limited10: 14050, single: 104900 },
  },
  increasing: {
    20: { regular: 4650, limited15: 5350, limited10: 6850, single: 50100 },
    30: { regular: 6600, limited15: 7650, limited10: 9850, single: 72950 },
    40: { regular: 14400, limited15: 16750, limited10: 21700, single: 163250 },
  },
};

export const INSTALLMENT_MIN_THRESHOLD: Record<InstallmentFrequency, number> = {
  monthly: 5000,
  quarterly: 15000,
  'half-yearly': 25000,
  yearly: 50000,
};

export const INSTALLMENT_PER_YEAR: Record<InstallmentFrequency, number> = {
  monthly: 12,
  quarterly: 4,
  'half-yearly': 2,
  yearly: 1,
};

/**
 * Exact Sum Assured multiples per LIC Digi Term brochure:
 * - ₹50L to ₹75L: ₹1L steps
 * - > ₹75L to ₹1.5 Cr: ₹25L steps
 * - > ₹1.5 Cr to ₹4 Cr: ₹50L steps
 * - > ₹4 Cr: ₹1 Cr steps
 */
export function getValidSaStep(sumAssured: number): number {
  if (sumAssured <= 7500000) return 100000;
  if (sumAssured <= 15000000) return 2500000;
  if (sumAssured <= 40000000) return 5000000;
  return 10000000;
}

export function isValidDigiTermSa(sumAssured: number): boolean {
  if (sumAssured < PLAN_876_MIN_SA) return false;
  const step = getValidSaStep(sumAssured);
  return sumAssured % step === 0;
}

export function snapDigiTermSa(raw: number): number {
  const clamped = Math.max(PLAN_876_MIN_SA, Math.round(raw));
  const step = getValidSaStep(clamped);
  return Math.max(PLAN_876_MIN_SA, Math.round(clamped / step) * step);
}

/**
 * Exact Option I / Option II Absolute Amount Assured on Death for a given policy year (1-indexed).
 * Option I (Level): 100% of BSA every year.
 * Option II (Increasing): 100% for Y1-Y5, +10% of BSA each year Y6-Y15 (reaching 200% at Y15),
 * then 200% constant from Y16 onwards.
 */
export function getCoverAtPolicyYear(
  basicSa: number,
  option: DigiTermOption,
  policyYear: number
): number {
  if (option === 'level' || policyYear <= 5) {
    return basicSa;
  }
  const extraSteps = Math.min(10, policyYear - 5); // Y6 -> +1 (110%), ..., Y15+ -> +10 (200%)
  return Math.round(basicSa * (1 + extraSteps * 0.1));
}

export function getNearestBrochureAge(entryAge: number): BrochureSampleAge {
  if (entryAge <= 25) return 20;
  if (entryAge <= 35) return 30;
  return 40;
}

export function getAllowedTermBounds(
  entryAge: number,
  pptType: DigiTermPptType
): { minTerm: number; maxTerm: number; valid: boolean } {
  const cfg = PLAN_876_PPT_CONFIG[pptType];
  const minByMaturity = Math.max(cfg.minTerm, PLAN_876_MIN_MATURITY_AGE - entryAge);
  const maxByMaturity = Math.min(cfg.maxTerm, PLAN_876_MAX_MATURITY_AGE - entryAge);
  return {
    minTerm: minByMaturity,
    maxTerm: maxByMaturity,
    valid: minByMaturity <= maxByMaturity,
  };
}

export function getPptYears(pptType: DigiTermPptType, policyTerm: number): number {
  if (pptType === 'single') return 1;
  if (pptType === 'limited10') return 10;
  if (pptType === 'limited15') return 15;
  return policyTerm;
}

export interface DigiTermInput {
  option: DigiTermOption;
  entryAge: number; // 18-45
  pptType: DigiTermPptType;
  policyTerm: number;
  sumAssured: number; // min ₹50L
  mode?: DigiTermMode;
  quotedAnnualPremium?: number | null; // user's exact licindia.in quote (annual or single)
  installmentYears?: InstallmentYears;
  installmentFrequency?: InstallmentFrequency;
  illustrativeInstallmentRatePct?: number; // optional user-entered interest rate (LIC declares annually)
  startYear?: number;
}

export interface DigiTermYearlyRow {
  policyYear: number;
  calendarYear: number;
  age: number;
  levelCover: number;
  increasingCover: number;
  activeCover: number;
  premiumPaid: number;
  cumulativePaid: number;
  deathBenefitFloor: number;
  effectiveDeathBenefit: number;
}

export interface InstallmentCheck {
  years: InstallmentYears;
  frequency: InstallmentFrequency;
  totalInstallments: number;
  minRequiredPerInstallment: number;
  principalOnlyInstallment: number;
  estimatedInstallmentWithRate: number;
  rateUsedPct: number;
  eligibleForInstallments: boolean;
}

export interface DigiTermResult {
  planNo: typeof PLAN_876_NO;
  uin: typeof PLAN_876_UIN;
  option: DigiTermOption;
  entryAge: number;
  policyTerm: number;
  maturityAge: number;
  pptType: DigiTermPptType;
  pptYears: number;
  sumAssured: number;
  saMultipleValid: boolean;
  requiredSaStep: number;
  aboveStandard5CrCap: boolean;
  mode: DigiTermMode;

  baseAnnualOrSinglePremium: number;
  isExactBrochureSample: boolean;
  isUserQuote: boolean;
  nearestBrochureAge: BrochureSampleAge;
  nearestBrochurePremium50L20Y: number;

  modalLoadingPct: number;
  installmentPremium: number;
  installmentsPerYear: number;
  effectiveAnnualOutlay: number;
  totalPremiumsPaid: number;

  gstAmount: number;
  oldGstPerPayment: number;
  oldGstTotalSavings: number;

  costPerCrorePerMonth: number;
  initialDeathBenefit: number;
  peakDeathBenefit: number;
  leverageMultiplePeak: number;
  deathMultipleFloor: number; // 7x AP or 1.25x Single
  maturityBenefit: 0;
  urpvEligibleFromYear: number | null; // null = never (regular), 1 = anytime (single), 3 = limited
  urpvNote: string;

  accidentRiderMaxSa: number;
  accidentRiderCeaseAge: number;

  installmentCheck: InstallmentCheck;
  yearlySchedule: DigiTermYearlyRow[];
}

export function computeInstallmentPayout(
  claimAmount: number,
  years: InstallmentYears,
  frequency: InstallmentFrequency,
  annualRatePct = 0
): InstallmentCheck {
  const perYear = INSTALLMENT_PER_YEAR[frequency];
  const totalInstallments = years * perYear;
  const minRequiredPerInstallment = INSTALLMENT_MIN_THRESHOLD[frequency];
  const principalOnlyInstallment = Math.round(claimAmount / totalInstallments);

  let estimatedInstallmentWithRate = principalOnlyInstallment;
  if (annualRatePct > 0) {
    // Advance annuity (instalments paid in advance per LIC policy rules)
    const r = Math.pow(1 + annualRatePct / 100, 1 / perYear) - 1;
    const annuityFactor = ((1 - Math.pow(1 + r, -totalInstallments)) / r) * (1 + r);
    estimatedInstallmentWithRate = Math.round(claimAmount / annuityFactor);
  }

  return {
    years,
    frequency,
    totalInstallments,
    minRequiredPerInstallment,
    principalOnlyInstallment,
    estimatedInstallmentWithRate,
    rateUsedPct: annualRatePct,
    eligibleForInstallments: principalOnlyInstallment >= minRequiredPerInstallment,
  };
}

export function calculateDigiTerm(input: DigiTermInput): DigiTermResult {
  const startYear = input.startYear ?? 2026;
  const option: DigiTermOption = input.option;
  const pptType: DigiTermPptType = input.pptType;
  const entryAge = Math.min(PLAN_876_MAX_ENTRY_AGE, Math.max(PLAN_876_MIN_ENTRY_AGE, Math.round(input.entryAge)));
  const bounds = getAllowedTermBounds(entryAge, pptType);
  const policyTerm = Math.min(bounds.maxTerm, Math.max(bounds.minTerm, Math.round(input.policyTerm)));
  const maturityAge = entryAge + policyTerm;
  const pptYears = getPptYears(pptType, policyTerm);

  const rawSa = Math.max(PLAN_876_MIN_SA, Math.round(input.sumAssured));
  const requiredSaStep = getValidSaStep(rawSa);
  const saMultipleValid = isValidDigiTermSa(rawSa);
  const aboveStandard5CrCap = rawSa > PLAN_876_STANDARD_MAX_SA;

  // Single premium allows only one lump-sum payment (no half-yearly mode)
  const mode: DigiTermMode = pptType === 'single' ? 'yearly' : input.mode ?? 'yearly';

  const nearestBrochureAge = getNearestBrochureAge(entryAge);
  const nearestBrochurePremium50L20Y =
    OFFICIAL_BROCHURE_SAMPLES_50L_20Y[option][nearestBrochureAge][pptType];

  const isUserQuote =
    typeof input.quotedAnnualPremium === 'number' &&
    Number.isFinite(input.quotedAnnualPremium) &&
    input.quotedAnnualPremium > 0;

  const isExactBrochureSample =
    !isUserQuote &&
    rawSa === PLAN_876_MIN_SA &&
    policyTerm === 20 &&
    (entryAge === 20 || entryAge === 30 || entryAge === 40);

  // If user didn't enter a custom licindia.in quote, use the exact published ₹50L/20Y brochure
  // anchor (NO fabricated Green Book extrapolation!). For exact brochure cells it matches verbatim;
  // for non-brochure cells the UI explicitly labels it "₹50L/20Y Reference Anchor — enter licindia.in quote".
  const baseAnnualOrSinglePremium = isUserQuote
    ? Math.round(input.quotedAnnualPremium as number)
    : nearestBrochurePremium50L20Y;

  const modalLoadingPct = mode === 'half-yearly' ? PLAN_876_HALF_YEARLY_LOADING * 100 : 0;
  const installmentsPerYear = mode === 'half-yearly' ? 2 : 1;
  const installmentPremium =
    mode === 'half-yearly'
      ? Math.round((baseAnnualOrSinglePremium * (1 + PLAN_876_HALF_YEARLY_LOADING)) / 2)
      : baseAnnualOrSinglePremium;

  const effectiveAnnualOutlay = installmentPremium * installmentsPerYear;
  const totalPremiumsPaid = pptType === 'single' ? baseAnnualOrSinglePremium : effectiveAnnualOutlay * pptYears;

  const gstAmount = 0; // 0% GST effective 22 Sep 2025 (Notification No. 16/2025-Central Tax (Rate))
  const oldGstPerPayment = Math.round(installmentPremium * PLAN_876_OLD_GST_RATE);
  const oldGstTotalSavings = Math.round(totalPremiumsPaid * PLAN_876_OLD_GST_RATE);

  const deathMultipleFloor =
    pptType === 'single'
      ? Math.round(baseAnnualOrSinglePremium * 1.25)
      : Math.round(baseAnnualOrSinglePremium * 7);

  const yearlySchedule: DigiTermYearlyRow[] = [];
  let cumulativePaid = 0;
  for (let yr = 1; yr <= policyTerm; yr++) {
    const levelCover = getCoverAtPolicyYear(rawSa, 'level', yr);
    const increasingCover = getCoverAtPolicyYear(rawSa, 'increasing', yr);
    const activeCover = option === 'increasing' ? increasingCover : levelCover;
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
    const deathBenefitFloor =
      pptType === 'single' ? deathMultipleFloor : Math.max(deathMultipleFloor, pct105Floor);
    const effectiveDeathBenefit = Math.max(activeCover, deathBenefitFloor);

    yearlySchedule.push({
      policyYear: yr,
      calendarYear: startYear + yr - 1,
      age: entryAge + yr - 1,
      levelCover,
      increasingCover,
      activeCover,
      premiumPaid,
      cumulativePaid,
      deathBenefitFloor,
      effectiveDeathBenefit,
    });
  }

  const initialDeathBenefit = yearlySchedule[0]?.effectiveDeathBenefit ?? rawSa;
  const peakDeathBenefit = yearlySchedule[yearlySchedule.length - 1]?.effectiveDeathBenefit ?? rawSa;
  const annualizedCostRef =
    pptType === 'single' ? baseAnnualOrSinglePremium / policyTerm : effectiveAnnualOutlay;
  const costPerCrorePerMonth = Math.round(((annualizedCostRef / (rawSa / 10000000)) / 12));
  const leverageMultiplePeak = totalPremiumsPaid > 0 ? Number((peakDeathBenefit / totalPremiumsPaid).toFixed(1)) : 0;

  let urpvEligibleFromYear: number | null = null;
  if (pptType === 'single') urpvEligibleFromYear = 1;
  else if (pptType === 'limited10' || pptType === 'limited15') urpvEligibleFromYear = 3;

  const accidentRiderMaxSa = Math.min(rawSa, PLAN_876_RIDER_MAX_SA);
  const accidentRiderCeaseAge = Math.min(maturityAge, PLAN_876_RIDER_MAX_AGE);

  const installmentCheck = computeInstallmentPayout(
    peakDeathBenefit,
    input.installmentYears ?? 10,
    input.installmentFrequency ?? 'monthly',
    input.illustrativeInstallmentRatePct ?? 0
  );

  return {
    planNo: PLAN_876_NO,
    uin: PLAN_876_UIN,
    option,
    entryAge,
    policyTerm,
    maturityAge,
    pptType,
    pptYears,
    sumAssured: rawSa,
    saMultipleValid,
    requiredSaStep,
    aboveStandard5CrCap,
    mode,
    baseAnnualOrSinglePremium,
    isExactBrochureSample,
    isUserQuote,
    nearestBrochureAge,
    nearestBrochurePremium50L20Y,
    modalLoadingPct,
    installmentPremium,
    installmentsPerYear,
    effectiveAnnualOutlay,
    totalPremiumsPaid,
    gstAmount,
    oldGstPerPayment,
    oldGstTotalSavings,
    costPerCrorePerMonth,
    initialDeathBenefit,
    peakDeathBenefit,
    leverageMultiplePeak,
    deathMultipleFloor,
    maturityBenefit: 0,
    urpvEligibleFromYear,
    urpvNote: PLAN_876_PPT_CONFIG[pptType].urpvRule,
    accidentRiderMaxSa,
    accidentRiderCeaseAge,
    installmentCheck,
    yearlySchedule,
  };
}
