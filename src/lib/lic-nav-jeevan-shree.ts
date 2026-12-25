/**
 * Pure TypeScript calculation engine for LIC's Nav Jeevan Shree (Plan No. 912)
 * Active UIN: 512N387V02 (updated from 512N387V01 launched 4 July 2025 — added PPT 15 yrs).
 * Type: Non-linked, non-participating, individual limited-premium endowment savings plan.
 * (Note: Plan 911 — Nav Jeevan Shree Single Premium — was withdrawn from new sales in FY 2026-27.)
 *
 * ACCURACY & HONEST SCOPE NOTES:
 * - LIC's proprietary (Age × PT × PPT × Option) tabular Annual Premium matrix and exact
 *   online/high-SA/existing-policyholder GA enhancement slabs are NOT fully itemized publicly.
 * - Base Guaranteed Additions (8.50% PT 10–13 | 9.00% PT 14–17 | 9.50% PT 18–20 of cumulative
 *   Total Tabular Annual Premiums paid), exact PPT→PT matrix, Option I (7×) / Option II (10×)
 *   Death Sum Assured, 105% floor, dual Section 10(10D) checks (10% SA + ₹5L FY cap), 194DA
 *   2% TDS, 0% GST (eff. 22 Sep 2025), and Cashflow IRR are 100% exact given the user's
 *   official LIC quoted Tabular Annual Premium.
 */

export type NavJeevanShreeOption = 'I' | 'II';
export type NavJeevanShreePpt = 6 | 8 | 10 | 12 | 15;
export type NavJeevanShreeMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';

export const PLAN_912_NO = '912';
export const PLAN_912_UIN = '512N387V02';
export const PLAN_912_LEGACY_UIN = '512N387V01';
export const PLAN_912_MIN_SA = 500000;
export const PLAN_912_SA_STEP = 10000;
export const PLAN_912_MAX_MATURITY_AGE = 75;
export const PLAN_912_FIVE_LAKH_CAP = 500000;

export interface Plan912PptConfig {
  ppt: NavJeevanShreePpt;
  minTerm: number;
  maxTerm: number;
  maxEntryAge: number;
}

export const PLAN_912_PPT_CONFIG: Record<NavJeevanShreePpt, Plan912PptConfig> = {
  6: { ppt: 6, minTerm: 10, maxTerm: 20, maxEntryAge: 60 },
  8: { ppt: 8, minTerm: 15, maxTerm: 20, maxEntryAge: 60 },
  10: { ppt: 10, minTerm: 15, maxTerm: 20, maxEntryAge: 60 },
  12: { ppt: 12, minTerm: 16, maxTerm: 20, maxEntryAge: 59 },
  15: { ppt: 15, minTerm: 18, maxTerm: 20, maxEntryAge: 57 },
};

export const PLAN_912_PPT_LIST: NavJeevanShreePpt[] = [6, 8, 10, 12, 15];

export function getBaseGaRatePct(policyTerm: number): number {
  if (policyTerm <= 13) return 8.5;
  if (policyTerm <= 17) return 9.0;
  return 9.5;
}

export function computePlan912GaMultiplier(
  ppt: number,
  policyTerm: number,
  gaRatePct: number
): number {
  const p = Math.min(ppt, policyTerm);
  const duringPpt = (p * (p + 1)) / 2;
  const postPpt = p * Math.max(0, policyTerm - p);
  return Number((((duringPpt + postPpt) * gaRatePct) / 100).toFixed(4));
}

export interface NavJeevanShreeInput {
  option: NavJeevanShreeOption;
  entryAge: number; // 0 (30 days completed) to maxEntryAge for PPT
  ppt: NavJeevanShreePpt;
  policyTerm: number;
  sumAssured: number; // min ₹5,00,000, step ₹10,000
  mode?: NavJeevanShreeMode;
  extraGaBoostPct?: number; // Optional user-verified online/high-SA/existing enhancement (defaults 0%)
  quotedAnnualPremium?: number | null;
  startYear?: number;
}

export interface NavJeevanShreeYearlyRow {
  policyYear: number;
  calendarYear: number;
  age: number;
  premiumPaid: number;
  cumulativePremium: number;
  gaAddedThisYear: number;
  accruedGa: number;
  deathBenefitIfClaimHere: number;
  maturityPayout: number;
}

export interface NavJeevanShreeResult {
  planNo: typeof PLAN_912_NO;
  uin: typeof PLAN_912_UIN;
  option: NavJeevanShreeOption;
  entryAge: number;
  maturityAge: number;
  ppt: NavJeevanShreePpt;
  policyTerm: number;
  maturityYear: number;
  sumAssured: number;
  mode: NavJeevanShreeMode;

  tabularAnnualPremium: number;
  isIllustrativePremium: boolean;
  modeRebatePct: number;
  installmentPremium: number;
  installmentsPerYear: number;
  effectiveAnnualOutlay: number;
  totalPremiumsPaid: number;
  gstAmount: number;
  oldGstTotalSavings: number;

  baseGaRatePct: number;
  extraGaBoostPct: number;
  effectiveGaRatePct: number;
  gaMultiplier: number;
  totalGuaranteedAdditions: number;
  maturityBenefit: number;
  netGainOnMaturity: number;
  guaranteedIrrPct: number | null;

  deathMultiple: number;
  deathSumAssured: number;
  minDeathFloorFullTerm: number;

  annualPremiumToSaPct: number;
  passesTenPercentRule: boolean;
  passesFiveLakhCap: boolean;
  likely1010DExempt: boolean;
  estimatedTdsIfTaxable: number;

  isEligible: boolean;
  eligibilityIssues: string[];
  yearlySchedule: NavJeevanShreeYearlyRow[];
}

const MODE_CONFIG: Record<NavJeevanShreeMode, { perYear: number; rebatePct: number }> = {
  yearly: { perYear: 1, rebatePct: 2 },
  'half-yearly': { perYear: 2, rebatePct: 1 },
  quarterly: { perYear: 4, rebatePct: 0 },
  monthly: { perYear: 12, rebatePct: 0 },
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

export function calculateNavJeevanShree(input: NavJeevanShreeInput): NavJeevanShreeResult {
  const option: NavJeevanShreeOption = input.option === 'I' ? 'I' : 'II';
  const ppt: NavJeevanShreePpt = PLAN_912_PPT_LIST.includes(input.ppt) ? input.ppt : 10;
  const cfg = PLAN_912_PPT_CONFIG[ppt];

  const ageRaw = Math.floor(Number.isFinite(input.entryAge) ? input.entryAge : 30);
  const entryAge = Math.max(0, Math.min(60, ageRaw));

  const ptRaw = Math.floor(Number.isFinite(input.policyTerm) ? input.policyTerm : cfg.minTerm);
  const policyTerm = Math.max(cfg.minTerm, Math.min(cfg.maxTerm, ptRaw));

  const saRaw = Number.isFinite(input.sumAssured) ? input.sumAssured : 1000000;
  const sumAssured = Math.max(
    PLAN_912_MIN_SA,
    Math.round(saRaw / PLAN_912_SA_STEP) * PLAN_912_SA_STEP
  );

  const mode: NavJeevanShreeMode =
    input.mode && input.mode in MODE_CONFIG ? input.mode : 'yearly';
  const modeCfg = MODE_CONFIG[mode];

  const hasQuote =
    typeof input.quotedAnnualPremium === 'number' &&
    Number.isFinite(input.quotedAnnualPremium) &&
    input.quotedAnnualPremium > 0;
  const isIllustrativePremium = !hasQuote;

  // Transparently round illustrative placeholder scaled by PPT (~100% / PPT of Basic SA, rounded)
  // Always flagged clearly as placeholder so users substitute their official LIC quote.
  const placeholderAnnual = Math.round((sumAssured / ppt) / 1000) * 1000;
  const tabularAnnualPremium = hasQuote
    ? Math.round(input.quotedAnnualPremium as number)
    : placeholderAnnual;

  const extraGaBoostPct = Math.max(
    0,
    Math.min(3, Number.isFinite(input.extraGaBoostPct) ? Number(input.extraGaBoostPct) : 0)
  );
  const baseGaRatePct = getBaseGaRatePct(policyTerm);
  const effectiveGaRatePct = Number((baseGaRatePct + extraGaBoostPct).toFixed(2));

  const startYear = input.startYear ?? 2026;
  const maturityAge = entryAge + policyTerm;
  const maturityYear = startYear + policyTerm;

  const eligibilityIssues: string[] = [];
  if (ageRaw < 0 || ageRaw > cfg.maxEntryAge) {
    eligibilityIssues.push(
      `Entry age (${ageRaw}) exceeds Plan 912 PPT ${ppt}-yr max entry age of ${cfg.maxEntryAge} yrs.`
    );
  }
  if (ptRaw < cfg.minTerm || ptRaw > cfg.maxTerm) {
    eligibilityIssues.push(
      `Policy Term ${ptRaw} yrs is outside allowed range ${cfg.minTerm}–${cfg.maxTerm} yrs for PPT ${ppt}.`
    );
  }
  if (maturityAge > PLAN_912_MAX_MATURITY_AGE) {
    eligibilityIssues.push(
      `Maturity age (${maturityAge}) exceeds the ${PLAN_912_MAX_MATURITY_AGE}-year ceiling.`
    );
  }
  const isEligible = eligibilityIssues.length === 0;

  const effectiveAnnualOutlay = Math.round(tabularAnnualPremium * (1 - modeCfg.rebatePct / 100));
  const installmentPremium = Math.round(effectiveAnnualOutlay / modeCfg.perYear);
  const totalPremiumsPaid = effectiveAnnualOutlay * ppt;

  const gstAmount = 0; // 0% GST effective 22 Sep 2025
  const oldGstFirstYearSavings = Math.round(effectiveAnnualOutlay * 0.045);
  const oldGstRenewalSavingsTotal = Math.round(
    effectiveAnnualOutlay * 0.0225 * Math.max(0, ppt - 1)
  );
  const oldGstTotalSavings = oldGstFirstYearSavings + oldGstRenewalSavingsTotal;

  const deathMultiple = option === 'I' ? 7 : 10;
  const rawDeathSa = Math.max(Math.round(tabularAnnualPremium * deathMultiple), sumAssured);
  const minDeathFloorFullTerm = Math.round(totalPremiumsPaid * 1.05);
  const deathSumAssured = Math.max(rawDeathSa, minDeathFloorFullTerm);

  const yearlySchedule: NavJeevanShreeYearlyRow[] = [];
  const irrFlows = new Array<number>(policyTerm + 1).fill(0);
  let cumulativeTabular = 0;
  let cumulativeActual = 0;
  let accruedGa = 0;

  for (let yr = 1; yr <= policyTerm; yr++) {
    const tabThisYr = yr <= ppt ? tabularAnnualPremium : 0;
    const actThisYr = yr <= ppt ? effectiveAnnualOutlay : 0;
    cumulativeTabular += tabThisYr;
    cumulativeActual += actThisYr;
    if (actThisYr > 0) irrFlows[yr - 1] -= actThisYr;

    const gaAddedThisYear = Math.round((cumulativeTabular * effectiveGaRatePct) / 100);
    accruedGa += gaAddedThisYear;

    const maturityPayout = yr === policyTerm ? sumAssured + accruedGa : 0;
    irrFlows[yr] += maturityPayout;

    yearlySchedule.push({
      policyYear: yr,
      calendarYear: startYear + yr,
      age: entryAge + yr,
      premiumPaid: actThisYr,
      cumulativePremium: cumulativeActual,
      gaAddedThisYear,
      accruedGa,
      deathBenefitIfClaimHere: Math.max(rawDeathSa, Math.round(cumulativeActual * 1.05)) + accruedGa,
      maturityPayout,
    });
  }

  const gaMultiplier = computePlan912GaMultiplier(ppt, policyTerm, effectiveGaRatePct);
  const totalGuaranteedAdditions = accruedGa;
  const maturityBenefit = sumAssured + totalGuaranteedAdditions;
  const netGainOnMaturity = maturityBenefit - totalPremiumsPaid;
  const guaranteedIrrPct = computeCashflowIrr(irrFlows);

  const annualPremiumToSaPct = Number(((tabularAnnualPremium / sumAssured) * 100).toFixed(2));
  const passesTenPercentRule = tabularAnnualPremium <= sumAssured * 0.1;
  const passesFiveLakhCap = tabularAnnualPremium <= PLAN_912_FIVE_LAKH_CAP;
  const likely1010DExempt = passesTenPercentRule && passesFiveLakhCap;
  const estimatedTdsIfTaxable =
    !likely1010DExempt && maturityBenefit >= 100000 && netGainOnMaturity > 0
      ? Math.round(netGainOnMaturity * 0.02)
      : 0;

  return {
    planNo: PLAN_912_NO,
    uin: PLAN_912_UIN,
    option,
    entryAge,
    maturityAge,
    ppt,
    policyTerm,
    maturityYear,
    sumAssured,
    mode,
    tabularAnnualPremium,
    isIllustrativePremium,
    modeRebatePct: modeCfg.rebatePct,
    installmentPremium,
    installmentsPerYear: modeCfg.perYear,
    effectiveAnnualOutlay,
    totalPremiumsPaid,
    gstAmount,
    oldGstTotalSavings,
    baseGaRatePct,
    extraGaBoostPct,
    effectiveGaRatePct,
    gaMultiplier,
    totalGuaranteedAdditions,
    maturityBenefit,
    netGainOnMaturity,
    guaranteedIrrPct,
    deathMultiple,
    deathSumAssured,
    minDeathFloorFullTerm,
    annualPremiumToSaPct,
    passesTenPercentRule,
    passesFiveLakhCap,
    likely1010DExempt,
    estimatedTdsIfTaxable,
    isEligible,
    eligibilityIssues,
    yearlySchedule,
  };
}
