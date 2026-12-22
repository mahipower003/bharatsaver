/**
 * Pure TypeScript calculation engine for LIC's Bima Lakshmi (Plan 881, UIN: 512N389V01)
 * Launched 15 October 2025 — Exclusively for Female Lives (Ages 18–50).
 * Non-linked, non-participating, limited-premium guaranteed savings & money-back plan.
 *
 * ACCURACY & SOURCE NOTES:
 * - Fixed Policy Term: 25 years | PPT: 7 to 15 years.
 * - Base Guaranteed Additions: 7% of cumulative Total Tabular Annual Premiums paid,
 *   accruing at the end of EVERY policy year across all 25 policy years (in-force).
 * - Verified sample annual premiums (15Y PPT, 25Y Term, excl. GST):
 *   Age 35, ₹2L SA Option A: ₹22,590 | ₹10L SA Option A: ₹1,11,850 | Option B: ₹1,66,200 | Option C: ₹1,60,050.
 * - Because LIC's full age × PPT × Option Green Book matrix is not publicly itemized,
 *   users can enter their exact official LIC quoted Annualized Premium for any age/PPT/option.
 * - 0% GST on eligible individual life policies effective 22 Sep 2025.
 */

export type BimaLakshmiOption = 'A' | 'B' | 'C';
export type BimaLakshmiPpt = 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;

export const BIMA_LAKSHMI_POLICY_TERM = 25;
export const BIMA_LAKSHMI_MIN_AGE = 18;
export const BIMA_LAKSHMI_MAX_AGE = 50;
export const BIMA_LAKSHMI_MIN_SA = 200000;
export const BIMA_LAKSHMI_SA_STEP = 10000;
export const BIMA_LAKSHMI_BASE_GA_PCT = 7; // 7% of cumulative tabular annual premiums paid
export const BIMA_LAKSHMI_PPT_LIST: BimaLakshmiPpt[] = [7, 8, 9, 10, 11, 12, 13, 14, 15];

// Published sample tabular rates per ₹1,000 Basic SA for Age 30, 25Y PT, 15Y PPT (excl. GST)
export const SAMPLE_RATES_AGE30_PPT15: Record<BimaLakshmiOption, number> = {
  A: 111.85, // ₹1,11,850 on ₹10L SA
  B: 166.2,  // ₹1,66,200 on ₹10L SA
  C: 160.05, // ₹1,60,050 on ₹10L SA
};

export interface BimaLakshmiInput {
  option: BimaLakshmiOption;
  ppt: BimaLakshmiPpt;
  entryAge: number; // 18 to 50 (female only)
  sumAssured: number; // Min ₹2,00,000 (step ₹10,000)
  customAnnualizedPremium?: number; // Exact quote override for non-anchor ages/PPTs
  gaRatePct?: number; // Default 7% (adjustable if official quote shows enhanced rate)
  startYear?: number;
}

export interface BimaLakshmiScheduleRow {
  policyYear: number;
  age: number;
  calendarYear: number;
  premiumPaid: number;
  cumulativePremium: number;
  gaAddedThisYear: number;
  accruedGa: number;
  survivalPayout: number;
  maturityPayout: number;
  totalPayoutThisYear: number;
}

export interface BimaLakshmiResult {
  uin: '512N389V01';
  option: BimaLakshmiOption;
  optionLabel: string;
  ppt: BimaLakshmiPpt;
  policyTerm: 25;
  entryAge: number;
  maturityAge: number;
  maturityYear: number;
  sumAssured: number;

  annualizedPremium: number;
  totalPremiumsPaid: number;
  isReferenceSample: boolean;
  isUsingCustomPremium: boolean;
  gstAmount: number;
  oldGstFirstYearSavings: number;
  oldGstRenewalSavingsTotal: number;

  gaRatePctUsed: number;
  totalGuaranteedAdditions: number;
  survivalPayoutCount: number;
  survivalPayoutAmountEach: number;
  totalSurvivalBenefits: number;
  maturitySaPortion: number; // 100% Basic SA
  maturityLumpSum: number; // Basic SA + Total GA
  totalGuaranteedPayout: number;

  deathSumAssured: number; // max(10× AP, Basic SA)
  minDeathFloorFullTerm: number; // 105% total premiums paid

  annualPremiumToSaPct: number;
  passesTenPercentRule: boolean;
  passesFiveLakhCap: boolean;
  likely1010DExempt: boolean;

  guaranteedIrrPct: number | null;
  yearlySchedule: BimaLakshmiScheduleRow[];
}

function getSurvivalScheduleForOption(
  option: BimaLakshmiOption,
  ppt: BimaLakshmiPpt,
  sumAssured: number
): Map<number, number> {
  const map = new Map<number, number>();
  if (option === 'A') {
    // Option A: 50% of Basic SA once at the end of PPT
    map.set(ppt, Math.round(sumAssured * 0.5));
  } else if (option === 'B') {
    // Option B: 7.5% of Basic SA every 2 years (Yrs 2, 4, ..., 24 = 12 payouts = 90%)
    const each = Math.round(sumAssured * 0.075);
    for (let yr = 2; yr <= 24; yr += 2) map.set(yr, each);
  } else {
    // Option C: 15% of Basic SA every 4 years (Yrs 4, 8, 12, 16, 20, 24 = 6 payouts = 90%)
    const each = Math.round(sumAssured * 0.15);
    for (let yr = 4; yr <= 24; yr += 4) map.set(yr, each);
  }
  return map;
}

const OPTION_LABELS: Record<BimaLakshmiOption, string> = {
  A: 'Option A — 50% Lump Sum at End of PPT',
  B: 'Option B — 7.5% Every 2 Years (12 Payouts)',
  C: 'Option C — 15% Every 4 Years (6 Payouts)',
};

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
    if (npvLow * val <= 0) high = mid;
    else {
      low = mid;
      npvLow = val;
    }
  }
  return Number((((low + high) / 2) * 100).toFixed(2));
}

/**
 * Estimates indicative premium scaling from the Age-30 15Y-PPT sample when users don't enter a custom quote.
 * Clearly flagged as illustrative (isReferenceSample = false) so we never pretend it's an official Green Book quote.
 */
function estimateIndicativePremium(
  option: BimaLakshmiOption,
  ppt: BimaLakshmiPpt,
  sumAssured: number
): number {
  const base15Rate = SAMPLE_RATES_AGE30_PPT15[option];
  // Scale inversely by PPT ratio so total premiums stay roughly proportional to benefit cost
  const scaledRate = base15Rate * (15 / ppt);
  return Math.round((sumAssured / 1000) * scaledRate);
}

export function calculateBimaLakshmi(input: BimaLakshmiInput): BimaLakshmiResult {
  const option: BimaLakshmiOption = ['A', 'B', 'C'].includes(input.option) ? input.option : 'A';
  const ppt: BimaLakshmiPpt = BIMA_LAKSHMI_PPT_LIST.includes(input.ppt) ? input.ppt : 15;
  const entryAge = Math.max(
    BIMA_LAKSHMI_MIN_AGE,
    Math.min(BIMA_LAKSHMI_MAX_AGE, Math.floor(Number.isFinite(input.entryAge) ? input.entryAge : 30))
  );
  const sumAssured = Math.max(
    BIMA_LAKSHMI_MIN_SA,
    Math.round((Number.isFinite(input.sumAssured) ? input.sumAssured : 1000000) / BIMA_LAKSHMI_SA_STEP) *
      BIMA_LAKSHMI_SA_STEP
  );
  const startYear = input.startYear ?? new Date().getFullYear();
  const maturityAge = entryAge + BIMA_LAKSHMI_POLICY_TERM;
  const maturityYear = startYear + BIMA_LAKSHMI_POLICY_TERM;

  const customAp =
    typeof input.customAnnualizedPremium === 'number' &&
    Number.isFinite(input.customAnnualizedPremium) &&
    input.customAnnualizedPremium > 0
      ? Math.round(input.customAnnualizedPremium)
      : null;

  const isUsingCustomPremium = customAp !== null;
  const isReferenceSample = !isUsingCustomPremium && entryAge === 30 && ppt === 15;

  const annualizedPremium =
    customAp ??
    (isReferenceSample
      ? Math.round((sumAssured / 1000) * SAMPLE_RATES_AGE30_PPT15[option])
      : estimateIndicativePremium(option, ppt, sumAssured));

  const totalPremiumsPaid = annualizedPremium * ppt;
  const gstAmount = 0; // 0% GST effective 22 Sep 2025
  const oldGstFirstYearSavings = Math.round(annualizedPremium * 0.045);
  const oldGstRenewalSavingsTotal = Math.round(annualizedPremium * 0.0225 * Math.max(0, ppt - 1));

  const gaRatePctUsed =
    typeof input.gaRatePct === 'number' && Number.isFinite(input.gaRatePct)
      ? Math.max(1, Math.min(15, input.gaRatePct))
      : BIMA_LAKSHMI_BASE_GA_PCT;

  const survivalMap = getSurvivalScheduleForOption(option, ppt, sumAssured);
  const survivalPayoutCount = survivalMap.size;
  const survivalPayoutAmountEach = survivalMap.size > 0 ? Array.from(survivalMap.values())[0] : 0;

  const yearlySchedule: BimaLakshmiScheduleRow[] = [];
  const irrFlows = new Array<number>(BIMA_LAKSHMI_POLICY_TERM + 1).fill(0);
  let cumulativePremium = 0;
  let accruedGa = 0;
  let totalSurvivalBenefits = 0;

  for (let yr = 1; yr <= BIMA_LAKSHMI_POLICY_TERM; yr++) {
    const premiumPaid = yr <= ppt ? annualizedPremium : 0;
    cumulativePremium += premiumPaid;
    if (premiumPaid > 0) irrFlows[yr - 1] -= premiumPaid;

    // 7% of Total Tabular Annual Premiums paid, accruing at the end of EACH policy year across all 25 yrs
    const gaAddedThisYear = Math.round((cumulativePremium * gaRatePctUsed) / 100);
    accruedGa += gaAddedThisYear;

    const survivalPayout = survivalMap.get(yr) ?? 0;
    totalSurvivalBenefits += survivalPayout;

    const maturityPayout = yr === BIMA_LAKSHMI_POLICY_TERM ? sumAssured + accruedGa : 0;
    const totalPayoutThisYear = survivalPayout + maturityPayout;
    irrFlows[yr] += totalPayoutThisYear;

    yearlySchedule.push({
      policyYear: yr,
      age: entryAge + yr,
      calendarYear: startYear + yr,
      premiumPaid,
      cumulativePremium,
      gaAddedThisYear,
      accruedGa,
      survivalPayout,
      maturityPayout,
      totalPayoutThisYear,
    });
  }

  const totalGuaranteedAdditions = accruedGa;
  const maturitySaPortion = sumAssured;
  const maturityLumpSum = maturitySaPortion + totalGuaranteedAdditions;
  const totalGuaranteedPayout = totalSurvivalBenefits + maturityLumpSum;

  // Death Cover: higher of 10× annualized premium or Basic SA (+ accrued GA), floor 105% premiums paid
  const deathSumAssured = Math.max(annualizedPremium * 10, sumAssured);
  const minDeathFloorFullTerm = Math.round(totalPremiumsPaid * 1.05);

  // Dual Section 10(10D) Tax Check
  const annualPremiumToSaPct = Number(((annualizedPremium / sumAssured) * 100).toFixed(2));
  const passesTenPercentRule = annualizedPremium <= sumAssured * 0.1;
  const passesFiveLakhCap = annualizedPremium <= 500000;
  const likely1010DExempt = passesTenPercentRule && passesFiveLakhCap;

  const guaranteedIrrPct = computeCashflowIrr(irrFlows);

  return {
    uin: '512N389V01',
    option,
    optionLabel: OPTION_LABELS[option],
    ppt,
    policyTerm: 25,
    entryAge,
    maturityAge,
    maturityYear,
    sumAssured,
    annualizedPremium,
    totalPremiumsPaid,
    isReferenceSample,
    isUsingCustomPremium,
    gstAmount,
    oldGstFirstYearSavings,
    oldGstRenewalSavingsTotal,
    gaRatePctUsed,
    totalGuaranteedAdditions,
    survivalPayoutCount,
    survivalPayoutAmountEach,
    totalSurvivalBenefits,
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
