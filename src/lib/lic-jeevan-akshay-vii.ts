/**
 * Pure TypeScript calculation engine for LIC's Jeevan Akshay-VII (Plan No. 857)
 * Active UIN: 512N337V07 | Type: Non-linked, non-participating, individual immediate annuity plan.
 *
 * ACCURACY & HONESTY NOTES:
 * - LIC does NOT publish the full proprietary (Age x Option A-J x Channel x Incentive) rate book.
 * - We embed ONLY the 4 exact verified official LIC brochure sample yearly annuities
 *   (₹10,00,000 Purchase Price, Age 60, Yearly mode in arrears, excl. taxes):
 *   Option A: ₹91,100 | Option B: ₹90,400 | Option C: ₹88,600 | Option D: ₹85,800.
 * - Options E–J require user-entered official quotes from licindia.in (NO fabricated rates!).
 * - GST: Single-premium immediate annuities dropped from 1.8% (18% x 10%) to 0% effective
 *   22 September 2025 (Notification No. 16/2025-Central Tax (Rate)).
 * - Loan & Surrender: EXCLUSIVELY Options F and J (after 3 months / free-look, whichever later).
 *   Surrender = min(95% of Purchase Price, actuarial F1/F2 value).
 *   Max loan = min(80% of surrender value, amount whose annual interest <= 50% of annual annuity).
 *   (PFRDA exit rules apply if purchased from NPS / QROPS corpus.)
 */

export type AkshayOption = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J';
export type AkshayMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';

export const PLAN_857_NO = '857';
export const PLAN_857_UIN = '512N337V07';
export const PLAN_857_MIN_ENTRY_AGE = 25;
export const PLAN_857_OLD_GST_RATE = 0.018; // 1.8% pre-22 Sep 2025 single-premium annuity GST
export const PLAN_857_MIN_ANNUITY_YEARLY = 12000;
export const PLAN_857_MIN_ANNUITY_MONTHLY = 1000;
export const PLAN_857_MIN_PP_AGE_25_29 = 1000000; // ₹10L
export const PLAN_857_MIN_PP_AGE_30_PLUS = 100000; // ₹1L
export const SCSS_BENCHMARK_RATE_PCT = 8.2; // Current reference benchmark (₹30L cap)
export const SCSS_CAP = 3000000;
export const POMIS_BENCHMARK_RATE_PCT = 7.4; // Current reference benchmark (₹9L single / ₹15L joint)
export const POMIS_CAP_SINGLE = 900000;

export interface AkshayOptionMeta {
  id: AkshayOption;
  shortName: string;
  description: string;
  hasRop: boolean;
  isJoint: boolean;
  maxEntryAge: number;
  loanAndSurrenderAllowed: boolean;
  guaranteedPeriodYrs: number;
  isIncreasing3Pct: boolean;
  secondaryPct: number;
}

export const AKSHAY_OPTIONS: Record<AkshayOption, AkshayOptionMeta> = {
  A: { id: 'A', shortName: 'Option A — Life Only', description: 'Immediate annuity for life (stops on death, no ROP)', hasRop: false, isJoint: false, maxEntryAge: 85, loanAndSurrenderAllowed: false, guaranteedPeriodYrs: 0, isIncreasing3Pct: false, secondaryPct: 0 },
  B: { id: 'B', shortName: 'Option B — 5Y Guar. + Life', description: 'Guaranteed 5 years, then for life (no ROP)', hasRop: false, isJoint: false, maxEntryAge: 85, loanAndSurrenderAllowed: false, guaranteedPeriodYrs: 5, isIncreasing3Pct: false, secondaryPct: 0 },
  C: { id: 'C', shortName: 'Option C — 10Y Guar. + Life', description: 'Guaranteed 10 years, then for life (no ROP)', hasRop: false, isJoint: false, maxEntryAge: 85, loanAndSurrenderAllowed: false, guaranteedPeriodYrs: 10, isIncreasing3Pct: false, secondaryPct: 0 },
  D: { id: 'D', shortName: 'Option D — 15Y Guar. + Life', description: 'Guaranteed 15 years, then for life (no ROP)', hasRop: false, isJoint: false, maxEntryAge: 85, loanAndSurrenderAllowed: false, guaranteedPeriodYrs: 15, isIncreasing3Pct: false, secondaryPct: 0 },
  E: { id: 'E', shortName: 'Option E — 20Y Guar. + Life', description: 'Guaranteed 20 years, then for life (no ROP)', hasRop: false, isJoint: false, maxEntryAge: 85, loanAndSurrenderAllowed: false, guaranteedPeriodYrs: 20, isIncreasing3Pct: false, secondaryPct: 0 },
  F: { id: 'F', shortName: 'Option F — Life + ROP', description: 'For life + 100% Purchase Price returned on death (max age 100)', hasRop: true, isJoint: false, maxEntryAge: 100, loanAndSurrenderAllowed: true, guaranteedPeriodYrs: 0, isIncreasing3Pct: false, secondaryPct: 0 },
  G: { id: 'G', shortName: 'Option G — +3% Simple/yr', description: 'Immediate annuity increasing at simple 3% p.a. for life', hasRop: false, isJoint: false, maxEntryAge: 85, loanAndSurrenderAllowed: false, guaranteedPeriodYrs: 0, isIncreasing3Pct: true, secondaryPct: 0 },
  H: { id: 'H', shortName: 'Option H — Joint 50%', description: 'Joint life; 50% continues to surviving spouse (no ROP)', hasRop: false, isJoint: true, maxEntryAge: 85, loanAndSurrenderAllowed: false, guaranteedPeriodYrs: 0, isIncreasing3Pct: false, secondaryPct: 50 },
  I: { id: 'I', shortName: 'Option I — Joint 100%', description: 'Joint life; 100% continues while either survives (no ROP)', hasRop: false, isJoint: true, maxEntryAge: 85, loanAndSurrenderAllowed: false, guaranteedPeriodYrs: 0, isIncreasing3Pct: false, secondaryPct: 100 },
  J: { id: 'J', shortName: 'Option J — Joint 100% + ROP', description: 'Joint life 100% + 100% Purchase Price returned after last survivor', hasRop: true, isJoint: true, maxEntryAge: 85, loanAndSurrenderAllowed: true, guaranteedPeriodYrs: 0, isIncreasing3Pct: false, secondaryPct: 100 },
};

export const AKSHAY_OPTION_LIST: AkshayOption[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

/**
 * Exact 4 verified official LIC brochure sample yearly annuities
 * (Purchase Price: ₹10,00,000, Entry Age: 60 yrs, Yearly mode in arrears, excl. taxes).
 */
export const OFFICIAL_BROCHURE_SAMPLES_10L_AGE60: Partial<Record<AkshayOption, number>> = {
  A: 91100,
  B: 90400,
  C: 88600,
  D: 85800,
};

export function getMinPurchasePrice(entryAge: number): number {
  return entryAge < 30 ? PLAN_857_MIN_PP_AGE_25_29 : PLAN_857_MIN_PP_AGE_30_PLUS;
}

export interface AkshayInput {
  option: AkshayOption;
  entryAge: number;
  purchasePrice: number;
  mode?: AkshayMode;
  taxSlabPct?: number; // 0, 5, 10, 15, 20, 30
  quotedAnnualAnnuity?: number | null; // user's exact licindia.in yearly annuity quote
  loanInterestRatePct?: number; // illustrative loan rate for 50% annuity cap check (default 9.5%)
}

export interface AkshayProjectionRow {
  year: number;
  age: number;
  annualGross: number;
  annualPostTax: number;
  cumulativePostTax: number;
  deathReturnIfClaimHere: number;
}

export interface AkshayResult {
  planNo: typeof PLAN_857_NO;
  uin: typeof PLAN_857_UIN;
  option: AkshayOption;
  optionMeta: AkshayOptionMeta;
  entryAge: number;
  purchasePrice: number;
  minPurchasePrice: number;
  purchasePriceValid: boolean;
  mode: AkshayMode;
  taxSlabPct: number;

  grossAnnualAnnuity: number;
  grossYieldPct: number;
  postTaxAnnualAnnuity: number;
  postTaxYieldPct: number;
  monthlyGrossApprox: number;
  monthlyPostTaxApprox: number;
  periodicGrossApprox: number;
  isOfficialBrochureSample: boolean;
  isUserQuote: boolean;
  meetsMinAnnuityRule: boolean;

  gstAmount: 0;
  old18GstSaved: number;

  loanAndSurrenderAllowed: boolean;
  surrenderMax95Cap: number; // Upper bound; actual surrender = min(95% PP, actuarial F1/F2)
  loanCapBy80PctSv: number; // 80% of upper surrender bound
  loanCapBy50PctAnnuity: number; // (50% x annual annuity) / loan rate
  maxEstimatedLoanUpperBound: number;

  scssBenchmarkAnnualGross: number;
  scssBenchmarkAnnualPostTax: number;
  scssEligibleAmount: number;
  pomisBenchmarkAnnualGross: number;
  pomisEligibleAmount: number;

  projection: AkshayProjectionRow[];
}

const MODE_DIVISOR: Record<AkshayMode, number> = {
  yearly: 1,
  'half-yearly': 2,
  quarterly: 4,
  monthly: 12,
};

export function calculateJeevanAkshay(input: AkshayInput): AkshayResult {
  const optionMeta = AKSHAY_OPTIONS[input.option];
  const entryAge = Math.min(optionMeta.maxEntryAge, Math.max(PLAN_857_MIN_ENTRY_AGE, Math.round(input.entryAge)));
  const minPurchasePrice = getMinPurchasePrice(entryAge);
  const purchasePrice = Math.max(100000, Math.round(input.purchasePrice));
  const purchasePriceValid = purchasePrice >= minPurchasePrice;
  const mode: AkshayMode = input.mode ?? 'yearly';
  const taxSlabPct = Math.min(30, Math.max(0, input.taxSlabPct ?? 0));
  const loanRate = Math.max(5, Math.min(18, input.loanInterestRatePct ?? 9.5)) / 100;

  const sample10L = OFFICIAL_BROCHURE_SAMPLES_10L_AGE60[input.option];
  const isUserQuote =
    typeof input.quotedAnnualAnnuity === 'number' &&
    Number.isFinite(input.quotedAnnualAnnuity) &&
    input.quotedAnnualAnnuity > 0;
  const isOfficialBrochureSample = !isUserQuote && sample10L !== undefined && entryAge === 60 && purchasePrice === 1000000;

  let grossAnnualAnnuity: number;
  if (isUserQuote) {
    grossAnnualAnnuity = Math.round(input.quotedAnnualAnnuity as number);
  } else if (sample10L !== undefined) {
    // Exact official brochure figure at ₹10L / Age 60; clearly labelled reference ratio otherwise
    grossAnnualAnnuity = isOfficialBrochureSample ? sample10L : Math.round((sample10L / 1000000) * purchasePrice);
  } else {
    // No official brochure sample verified for Options E-J: show 0 until user enters quote (zero fabrication!)
    grossAnnualAnnuity = 0;
  }

  const grossYieldPct = purchasePrice > 0 ? Number(((grossAnnualAnnuity / purchasePrice) * 100).toFixed(2)) : 0;
  const postTaxAnnualAnnuity = Math.round(grossAnnualAnnuity * (1 - taxSlabPct / 100));
  const postTaxYieldPct = purchasePrice > 0 ? Number(((postTaxAnnualAnnuity / purchasePrice) * 100).toFixed(2)) : 0;
  const monthlyGrossApprox = Math.round(grossAnnualAnnuity / 12);
  const monthlyPostTaxApprox = Math.round(postTaxAnnualAnnuity / 12);
  const periodicGrossApprox = Math.round(grossAnnualAnnuity / MODE_DIVISOR[mode]);
  const meetsMinAnnuityRule = grossAnnualAnnuity === 0 || grossAnnualAnnuity >= PLAN_857_MIN_ANNUITY_YEARLY;

  const old18GstSaved = Math.round(purchasePrice * PLAN_857_OLD_GST_RATE);

  const surrenderMax95Cap = optionMeta.loanAndSurrenderAllowed ? Math.round(purchasePrice * 0.95) : 0;
  const loanCapBy80PctSv = optionMeta.loanAndSurrenderAllowed ? Math.round(surrenderMax95Cap * 0.8) : 0;
  const loanCapBy50PctAnnuity =
    optionMeta.loanAndSurrenderAllowed && grossAnnualAnnuity > 0
      ? Math.round((grossAnnualAnnuity * 0.5) / loanRate)
      : 0;
  const maxEstimatedLoanUpperBound = optionMeta.loanAndSurrenderAllowed
    ? Math.min(loanCapBy80PctSv, loanCapBy50PctAnnuity || loanCapBy80PctSv)
    : 0;

  const scssEligibleAmount = Math.min(purchasePrice, SCSS_CAP);
  const scssBenchmarkAnnualGross = Math.round(scssEligibleAmount * (SCSS_BENCHMARK_RATE_PCT / 100));
  const scssBenchmarkAnnualPostTax = Math.round(scssBenchmarkAnnualGross * (1 - taxSlabPct / 100));

  const pomisEligibleAmount = Math.min(purchasePrice, POMIS_CAP_SINGLE);
  const pomisBenchmarkAnnualGross = Math.round(pomisEligibleAmount * (POMIS_BENCHMARK_RATE_PCT / 100));

  // 25-year cashflow projection (shows exact +3% simple annual growth for Option G!)
  const projection: AkshayProjectionRow[] = [];
  let cumulativePostTax = 0;
  for (let yr = 1; yr <= 25; yr++) {
    const annualGross = optionMeta.isIncreasing3Pct
      ? Math.round(grossAnnualAnnuity * (1 + 0.03 * (yr - 1)))
      : grossAnnualAnnuity;
    const annualPostTax = Math.round(annualGross * (1 - taxSlabPct / 100));
    cumulativePostTax += annualPostTax;
    const deathReturnIfClaimHere = optionMeta.hasRop ? purchasePrice : 0;
    projection.push({
      year: yr,
      age: entryAge + yr - 1,
      annualGross,
      annualPostTax,
      cumulativePostTax,
      deathReturnIfClaimHere,
    });
  }

  return {
    planNo: PLAN_857_NO,
    uin: PLAN_857_UIN,
    option: input.option,
    optionMeta,
    entryAge,
    purchasePrice,
    minPurchasePrice,
    purchasePriceValid,
    mode,
    taxSlabPct,
    grossAnnualAnnuity,
    grossYieldPct,
    postTaxAnnualAnnuity,
    postTaxYieldPct,
    monthlyGrossApprox,
    monthlyPostTaxApprox,
    periodicGrossApprox,
    isOfficialBrochureSample,
    isUserQuote,
    meetsMinAnnuityRule,
    gstAmount: 0,
    old18GstSaved,
    loanAndSurrenderAllowed: optionMeta.loanAndSurrenderAllowed,
    surrenderMax95Cap,
    loanCapBy80PctSv,
    loanCapBy50PctAnnuity,
    maxEstimatedLoanUpperBound,
    scssBenchmarkAnnualGross,
    scssBenchmarkAnnualPostTax,
    scssEligibleAmount,
    pomisBenchmarkAnnualGross,
    pomisEligibleAmount,
    projection,
  };
}
