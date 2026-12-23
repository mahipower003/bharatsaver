/**
 * Pure TypeScript calculation logic for LIC's New Money Back Plan – 25 Years
 * - Active: Plan 721 (UIN: 512N278V03) — Min Basic SA ₹2,00,000 (multiples of ₹25,000), no maximum
 * - Legacy: Plan 921 / 821 (same benefit design, older UIN versions)
 *
 * VERIFIED PRODUCT RULES (LIC product page / brochure, researched December 2026):
 *   - Policy term 25 years, premium paying term 20 years
 *   - Entry age 13 (completed) to 45 (nearer birthday), max maturity age 70
 *   - Survival Benefit: 15% of Basic SA at the end of policy years 5, 10, 15 and 20
 *   - Maturity: 40% of Basic SA + vested Simple Reversionary Bonus + Final Additional Bonus (if any)
 *   - Sum Assured on Death: higher of 125% of Basic SA or 7 × annualised premium,
 *     never less than 105% of total premiums paid; survival benefits already paid are NOT deducted
 *   - Mode rebates: Yearly 2%, Half-yearly 1%, Quarterly/Monthly nil
 *   - GST: 0% on individual life insurance from 22 September 2025 (Govt. of India)
 *
 * IMPORTANT ACCURACY NOTE:
 * LIC's tabular premium rates for Plan 721 are not published in a verifiable public table.
 * The default rates below are BharatSaver approximations, NOT official LIC rates. They exclude
 * High Sum Assured rebates (which LIC applies in a real quote). Users can paste the premium
 * from their own LIC quote, and the benefit / IRR projections then use that exact figure.
 * Bonus rates are non-guaranteed. Default SRB = ₹40 per ₹1,000 (₹41 for ₹5L+) as reported for
 * the most recent declaration; FAB defaults to 0 because LIC does not publish a fixed FAB chart.
 */

export type MoneyBack25Mode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';

export const PLAN_721_UIN = '512N278V03';
export const PLAN_721_TERM = 25;
export const PLAN_721_PPT = 20;
export const PLAN_721_MIN_AGE = 13;
export const PLAN_721_MAX_AGE = 45;
export const PLAN_721_MAX_MATURITY_AGE = 70;
export const PLAN_721_MIN_SA = 200000;
export const PLAN_721_SA_STEP = 25000;
export const PLAN_721_SB_YEARS: ReadonlyArray<number> = [5, 10, 15, 20];
export const PLAN_721_SB_PCT = 15;
export const PLAN_721_MATURITY_PCT = 40;

export interface MoneyBack25Input {
  entryAge: number;
  sumAssured: number;
  paymentMode: MoneyBack25Mode;
  /** Annual premium from the user's own LIC quote (optional). Overrides the indicative estimate. */
  quotedAnnualPremium?: number | null;
  /** Non-guaranteed Simple Reversionary Bonus per ₹1,000 Basic SA per year. */
  srbRatePer1000?: number;
  /** Non-guaranteed Final Additional Bonus per ₹1,000 Basic SA (defaults to 0 — never invented). */
  fabRatePer1000?: number;
  startYear?: number;
}

export interface MoneyBack25YearRow {
  policyYear: number;
  age: number;
  calendarYear: number;
  premiumPaid: number;
  survivalBenefit: number;
  maturityBenefit: number;
  accruedSrb: number;
  deathBenefit: number;
  cumulativePremium: number;
  cumulativePayout: number;
}

export interface MoneyBack25Result {
  uin: string;
  entryAge: number;
  maturityAge: number;
  maturityYear: number;
  policyTerm: number;
  ppt: number;
  sumAssured: number;
  paymentMode: MoneyBack25Mode;

  // Premium
  usesQuotedPremium: boolean;
  indicativeRatePer1000: number;
  modeRebatePct: number;
  annualPremium: number;
  installmentPremium: number;
  installmentsPerYear: number;
  gstAmount: number;
  totalPremiumsPaid: number;

  // Guaranteed (subject to all premiums being paid)
  survivalBenefitEach: number;
  totalSurvivalBenefits: number;
  guaranteedMaturityPortion: number;
  totalGuaranteedPayout: number;
  sumAssuredOnDeath: number;

  // Non-guaranteed
  srbRateUsed: number;
  fabRateUsed: number;
  estimatedVestedSrb: number;
  estimatedFab: number;
  estimatedMaturityPayout: number;
  estimatedTotalPayout: number;
  estimatedIrrPct: number | null;
  guaranteedOnlyIrrPct: number | null;

  // Tax indicators
  premiumToSaPct: number;
  withinTenPercentRule: boolean;

  schedule: MoneyBack25YearRow[];
}

/**
 * BharatSaver approximate annual rate per ₹1,000 Basic SA (before mode rebate, no HSA rebate).
 * NOT an official LIC rate — see accuracy note above.
 */
const INDICATIVE_RATE_ANCHORS: ReadonlyArray<[number, number]> = [
  [13, 60.5],
  [20, 61.0],
  [25, 62.0],
  [30, 63.75],
  [35, 66.0],
  [40, 70.0],
  [45, 76.0],
];

const MODE_CONFIG: Record<MoneyBack25Mode, { rebatePct: number; perYear: number }> = {
  yearly: { rebatePct: 2, perYear: 1 },
  'half-yearly': { rebatePct: 1, perYear: 2 },
  quarterly: { rebatePct: 0, perYear: 4 },
  monthly: { rebatePct: 0, perYear: 12 },
};

export function getModeRebatePct(mode: MoneyBack25Mode): number {
  return (MODE_CONFIG[mode] ?? MODE_CONFIG.yearly).rebatePct;
}

export function getIndicativeRate(age: number): number {
  const clamped = Math.max(PLAN_721_MIN_AGE, Math.min(PLAN_721_MAX_AGE, age));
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

export function getDefaultSrbRate(sumAssured: number): number {
  return sumAssured >= 500000 ? 41 : 40;
}

export function normaliseSumAssured(value: number): number {
  const v = Number.isFinite(value) ? value : 500000;
  const stepped = Math.round(v / PLAN_721_SA_STEP) * PLAN_721_SA_STEP;
  return Math.max(PLAN_721_MIN_SA, stepped);
}

export function computeIrr(cashflows: number[]): number | null {
  const hasNeg = cashflows.some((c) => c < 0);
  const hasPos = cashflows.some((c) => c > 0);
  if (!hasNeg || !hasPos) return null;
  const npv = (rate: number) =>
    cashflows.reduce((sum, cf, t) => sum + cf / Math.pow(1 + rate, t), 0);
  let low = -0.5;
  let high = 0.5;
  let npvLow = npv(low);
  if (npvLow * npv(high) > 0) return null;
  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    const val = npv(mid);
    if (Math.abs(val) < 1e-6) return Number((mid * 100).toFixed(2));
    if (npvLow * val <= 0) {
      high = mid;
    } else {
      low = mid;
      npvLow = val;
    }
  }
  return Number((((low + high) / 2) * 100).toFixed(2));
}

export function calculateMoneyBack25(input: MoneyBack25Input): MoneyBack25Result {
  const entryAge = Math.max(
    PLAN_721_MIN_AGE,
    Math.min(PLAN_721_MAX_AGE, Math.floor(Number.isFinite(input.entryAge) ? input.entryAge : 30))
  );
  const sumAssured = normaliseSumAssured(input.sumAssured);
  const paymentMode: MoneyBack25Mode = MODE_CONFIG[input.paymentMode] ? input.paymentMode : 'yearly';
  const modeCfg = MODE_CONFIG[paymentMode];
  const startYear = input.startYear ?? new Date().getFullYear();
  const policyTerm = PLAN_721_TERM;
  const ppt = PLAN_721_PPT;
  const maturityAge = entryAge + policyTerm;
  const units = sumAssured / 1000;

  const indicativeRatePer1000 = getIndicativeRate(entryAge);
  const quoted =
    typeof input.quotedAnnualPremium === 'number' &&
    Number.isFinite(input.quotedAnnualPremium) &&
    input.quotedAnnualPremium > 0
      ? Math.round(input.quotedAnnualPremium)
      : null;
  const usesQuotedPremium = quoted !== null;
  const annualPremium =
    quoted ?? Math.round(units * indicativeRatePer1000 * (1 - modeCfg.rebatePct / 100));
  const installmentPremium = Math.round(annualPremium / modeCfg.perYear);
  const gstAmount = 0;
  const totalPremiumsPaid = annualPremium * ppt;

  const survivalBenefitEach = Math.round((sumAssured * PLAN_721_SB_PCT) / 100);
  const totalSurvivalBenefits = survivalBenefitEach * PLAN_721_SB_YEARS.length;
  const guaranteedMaturityPortion = sumAssured - totalSurvivalBenefits; // exactly 40%
  const totalGuaranteedPayout = sumAssured;
  const sumAssuredOnDeath = Math.max(Math.round(sumAssured * 1.25), annualPremium * 7);

  const srbRateUsed =
    typeof input.srbRatePer1000 === 'number' && Number.isFinite(input.srbRatePer1000)
      ? Math.max(0, Math.min(100, input.srbRatePer1000))
      : getDefaultSrbRate(sumAssured);
  const fabRateUsed =
    typeof input.fabRatePer1000 === 'number' && Number.isFinite(input.fabRatePer1000)
      ? Math.max(0, Math.min(1000, input.fabRatePer1000))
      : 0;

  const estimatedVestedSrb = Math.round(units * srbRateUsed * policyTerm);
  const estimatedFab = Math.round(units * fabRateUsed);
  const estimatedMaturityPayout = guaranteedMaturityPortion + estimatedVestedSrb + estimatedFab;
  const estimatedTotalPayout = totalSurvivalBenefits + estimatedMaturityPayout;

  const schedule: MoneyBack25YearRow[] = [];
  const flows = new Array<number>(policyTerm + 1).fill(0);
  const guaranteedFlows = new Array<number>(policyTerm + 1).fill(0);
  let cumulativePremium = 0;
  let cumulativePayout = 0;

  for (let yr = 1; yr <= policyTerm; yr++) {
    const premiumPaid = yr <= ppt ? annualPremium : 0;
    cumulativePremium += premiumPaid;
    flows[yr - 1] -= premiumPaid;
    guaranteedFlows[yr - 1] -= premiumPaid;

    const survivalBenefit = PLAN_721_SB_YEARS.includes(yr) ? survivalBenefitEach : 0;
    const maturityBenefit = yr === policyTerm ? estimatedMaturityPayout : 0;
    const payout = survivalBenefit + maturityBenefit;
    cumulativePayout += payout;
    flows[yr] += payout;
    guaranteedFlows[yr] += survivalBenefit + (yr === policyTerm ? guaranteedMaturityPortion : 0);

    const accruedSrb = Math.round(units * srbRateUsed * yr);
    const deathBenefit =
      Math.max(sumAssuredOnDeath, Math.round(cumulativePremium * 1.05)) + accruedSrb;

    schedule.push({
      policyYear: yr,
      age: entryAge + yr,
      calendarYear: startYear + yr,
      premiumPaid,
      survivalBenefit,
      maturityBenefit,
      accruedSrb,
      deathBenefit,
      cumulativePremium,
      cumulativePayout,
    });
  }

  const premiumToSaPct = Number(((annualPremium / sumAssured) * 100).toFixed(2));

  return {
    uin: PLAN_721_UIN,
    entryAge,
    maturityAge,
    maturityYear: startYear + policyTerm,
    policyTerm,
    ppt,
    sumAssured,
    paymentMode,
    usesQuotedPremium,
    indicativeRatePer1000,
    modeRebatePct: modeCfg.rebatePct,
    annualPremium,
    installmentPremium,
    installmentsPerYear: modeCfg.perYear,
    gstAmount,
    totalPremiumsPaid,
    survivalBenefitEach,
    totalSurvivalBenefits,
    guaranteedMaturityPortion,
    totalGuaranteedPayout,
    sumAssuredOnDeath,
    srbRateUsed,
    fabRateUsed,
    estimatedVestedSrb,
    estimatedFab,
    estimatedMaturityPayout,
    estimatedTotalPayout,
    estimatedIrrPct: computeIrr(flows),
    guaranteedOnlyIrrPct: computeIrr(guaranteedFlows),
    premiumToSaPct,
    withinTenPercentRule: annualPremium <= sumAssured * 0.1,
    schedule,
  };
}
