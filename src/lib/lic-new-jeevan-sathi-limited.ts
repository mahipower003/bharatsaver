/**
 * Pure TypeScript calculation engine for LIC's New Jeevan Sathi – Limited Premium
 * Plan No.: 889 | UIN: 512N394V01 | Circular: 22 May 2026 | Launched: 1 June 2026
 * Type: Non-linked, non-participating, individual savings, joint-life limited-premium endowment plan.
 *
 * ACCURACY & HONEST SCOPE NOTES:
 * - LIC's proprietary joint-life (Primary Age × Spouse Age × PT × PPT × Option) tabular Annual
 *   Premium matrix is NOT publicly itemized in full. This engine NEVER fabricates Green Book rates.
 * - Guaranteed Additions (7.00% of cumulative Total Tabular Annual Premiums paid, accruing at the
 *   end of every completed policy year throughout the Policy Term), Maturity Benefit (Basic SA +
 *   Accrued GA), Option I (7× AP) / Option II (10.5× AP) Death Benefit, First-Death Waiver Savings,
 *   Dual Section 10(10D) Tax Checks (10% SA + ₹5L FY cap), 0% GST savings (eff. 22 Sep 2025),
 *   and Cashflow IRR are mathematically exact given the user's official LIC quoted Annual Premium.
 */

export type JeevanSathiLimitedOption = 'I' | 'II';
export type JeevanSathiLimitedPpt = 5 | 10 | 15;
export type JeevanSathiLimitedMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';

export const PLAN_889_NO = '889';
export const PLAN_889_UIN = '512N394V01';
export const PLAN_889_MIN_SA = 300000;
export const PLAN_889_SA_STEP = 10000;
export const PLAN_889_GA_RATE_PCT = 7; // 7% of cumulative Total Tabular Annual Premiums paid
export const PLAN_889_MIN_ENTRY_AGE = 18;
export const PLAN_889_MAX_ENTRY_AGE = 50;
export const PLAN_889_MIN_MATURITY_AGE = 28;
export const PLAN_889_MIN_POLICY_TERM = 10;
export const PLAN_889_MAX_POLICY_TERM = 25;
export const PLAN_889_PPT_OPTIONS: JeevanSathiLimitedPpt[] = [5, 10, 15];
export const PLAN_889_FIVE_LAKH_CAP = 500000;

export const PLAN_889_OPTION_RULES: Record<
  JeevanSathiLimitedOption,
  {
    label: string;
    shortLabel: string;
    deathMultiple: number;
    maxMaturityAge: number;
  }
> = {
  I: {
    label: 'Option I — Higher of 7× Annual Premium or Basic SA',
    shortLabel: 'Option I (7× AP · Mat. ≤75)',
    deathMultiple: 7,
    maxMaturityAge: 75,
  },
  II: {
    label: 'Option II — Higher of 10.5× Annual Premium or Basic SA',
    shortLabel: 'Option II (10.5× AP · Mat. ≤60)',
    deathMultiple: 10.5,
    maxMaturityAge: 60,
  },
};

export interface JeevanSathiLimitedInput {
  option: JeevanSathiLimitedOption;
  primaryAge: number;
  spouseAge: number;
  ppt: JeevanSathiLimitedPpt;
  policyTerm: number; // 10–25 yrs, >= ppt
  sumAssured: number; // min ₹3,00,000, step ₹10,000
  mode?: JeevanSathiLimitedMode;
  /** Optional official LIC quoted Tabular Annual Premium (excl. GST). When omitted, uses transparent illustrative sample. */
  quotedAnnualPremium?: number | null;
  startYear?: number;
}

export interface JeevanSathiLimitedYearlyRow {
  policyYear: number;
  calendarYear: number;
  primaryAge: number;
  spouseAge: number;
  premiumPaid: number;
  cumulativePremium: number;
  gaAddedThisYear: number;
  accruedGa: number;
  waiverSavingsIfFirstDeathHere: number;
  firstDeathPayout: number;
  secondDeathTotal: number;
  simultaneousDeathTotal: number;
  maturityPayout: number;
}

export interface JeevanSathiLimitedResult {
  planNo: typeof PLAN_889_NO;
  uin: typeof PLAN_889_UIN;
  option: JeevanSathiLimitedOption;
  optionLabel: string;
  primaryAge: number;
  spouseAge: number;
  olderLifeAge: number;
  youngerLifeAge: number;
  ppt: JeevanSathiLimitedPpt;
  policyTerm: number;
  maturityAgePrimary: number;
  maturityAgeSpouse: number;
  maturityYear: number;
  sumAssured: number;
  mode: JeevanSathiLimitedMode;

  tabularAnnualPremium: number;
  isIllustrativePremium: boolean;
  modeRebatePct: number;
  installmentPremium: number;
  installmentsPerYear: number;
  effectiveAnnualOutlay: number;
  totalPremiumsPaid: number;
  gstAmount: number;
  oldGstFirstYearSavings: number; // Pre-22 Sep 2025 4.5%
  oldGstRenewalSavingsTotal: number; // Pre-22 Sep 2025 2.25% × (PPT - 1)
  oldGstTotalSavings: number;

  gaMultiplier: number; // exact sum of cumulative year weights × 0.07
  totalGuaranteedAdditions: number;
  maturityBenefit: number;
  netGainOnMaturity: number;
  guaranteedIrrPct: number | null;

  deathMultipleUsed: number;
  deathSumAssured: number;
  minDeathFloorFullTerm: number;
  firstDeathPayout: number;
  secondDeathMidYear: number;
  secondDeathMidTotal: number;
  simultaneousMidTotal: number;
  waiverMaxSavingsYear1: number;

  annualPremiumToSaPct: number;
  passesTenPercentRule: boolean;
  passesFiveLakhCap: boolean;
  likely1010DExempt: boolean;
  estimatedTdsIfTaxable: number; // 2% u/s 194DA if payout >= ₹1L and taxable

  isEligible: boolean;
  eligibilityIssues: string[];
  yearlySchedule: JeevanSathiLimitedYearlyRow[];
}

const MODE_CONFIG: Record<
  JeevanSathiLimitedMode,
  { perYear: number; rebatePct: number }
> = {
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

/**
 * Exact contractual multiplier for cumulative 7% GA on Total Tabular Annual Premiums paid:
 * Years 1..PPT contribute 1, 2, ..., PPT; Years (PPT+1)..PT contribute PPT each.
 * Example: PPT=15, PT=25 -> (120 + 150) * 0.07 = 18.90× annual tabular premium.
 */
export function computeGaMultiplier(ppt: number, policyTerm: number): number {
  const p = Math.min(ppt, policyTerm);
  const duringPptSum = (p * (p + 1)) / 2;
  const postPptSum = p * Math.max(0, policyTerm - p);
  return Number((((duringPptSum + postPptSum) * PLAN_889_GA_RATE_PCT) / 100).toFixed(4));
}

export function calculateNewJeevanSathiLimited(
  input: JeevanSathiLimitedInput
): JeevanSathiLimitedResult {
  const option: JeevanSathiLimitedOption = input.option === 'II' ? 'II' : 'I';
  const rules = PLAN_889_OPTION_RULES[option];
  const ppt: JeevanSathiLimitedPpt = PLAN_889_PPT_OPTIONS.includes(input.ppt) ? input.ppt : 15;

  const primaryRaw = Math.floor(Number.isFinite(input.primaryAge) ? input.primaryAge : 32);
  const spouseRaw = Math.floor(Number.isFinite(input.spouseAge) ? input.spouseAge : 30);
  const primaryAge = Math.max(PLAN_889_MIN_ENTRY_AGE, Math.min(PLAN_889_MAX_ENTRY_AGE, primaryRaw));
  const spouseAge = Math.max(PLAN_889_MIN_ENTRY_AGE, Math.min(PLAN_889_MAX_ENTRY_AGE, spouseRaw));

  const ptRaw = Math.floor(Number.isFinite(input.policyTerm) ? input.policyTerm : 20);
  const policyTerm = Math.max(PLAN_889_MIN_POLICY_TERM, Math.min(PLAN_889_MAX_POLICY_TERM, Math.max(ptRaw, ppt)));

  const saRaw = Number.isFinite(input.sumAssured) ? input.sumAssured : 1000000;
  const sumAssured = Math.max(
    PLAN_889_MIN_SA,
    Math.round(saRaw / PLAN_889_SA_STEP) * PLAN_889_SA_STEP
  );

  const mode: JeevanSathiLimitedMode =
    input.mode && input.mode in MODE_CONFIG ? input.mode : 'yearly';
  const modeCfg = MODE_CONFIG[mode];

  const hasValidQuote =
    typeof input.quotedAnnualPremium === 'number' &&
    Number.isFinite(input.quotedAnnualPremium) &&
    input.quotedAnnualPremium > 0;

  const isIllustrativePremium = !hasValidQuote;
  // Transparently round illustrative placeholder scaled to PPT (~10% / PPT * 1.15? Better: clear round rule!)
  // PPT=15 -> 7.5% of SA (₹75,000 on ₹10L); PPT=10 -> 11% of SA; PPT=5 -> 20% of SA (flagged clearly as placeholder!)
  const placeholderPctByPpt: Record<JeevanSathiLimitedPpt, number> = {
    15: 0.075,
    10: 0.11,
    5: 0.2,
  };
  const tabularAnnualPremium = hasValidQuote
    ? Math.round(input.quotedAnnualPremium as number)
    : Math.round(sumAssured * placeholderPctByPpt[ppt]);

  const startYear = input.startYear ?? 2026;
  const olderLifeAge = Math.max(primaryAge, spouseAge);
  const youngerLifeAge = Math.min(primaryAge, spouseAge);
  const maturityAgePrimary = primaryAge + policyTerm;
  const maturityAgeSpouse = spouseAge + policyTerm;
  const maturityYear = startYear + policyTerm;

  // Validate official eligibility for BOTH lives + term combo
  const eligibilityIssues: string[] = [];
  if (primaryRaw < PLAN_889_MIN_ENTRY_AGE || spouseRaw < PLAN_889_MIN_ENTRY_AGE) {
    eligibilityIssues.push('Both Primary and Secondary (Spouse) lives must be at least 18 years old.');
  }
  if (primaryRaw > PLAN_889_MAX_ENTRY_AGE) {
    eligibilityIssues.push(
      `Primary Life Assured age (${primaryRaw}) exceeds Plan 889 typical max entry age of ${PLAN_889_MAX_ENTRY_AGE} yrs (verify exact PPT/term grid with LIC).`
    );
  }
  if (spouseRaw > PLAN_889_MAX_ENTRY_AGE) {
    eligibilityIssues.push(
      `Spouse age (${spouseRaw}) exceeds Plan 889 typical max entry age of ${PLAN_889_MAX_ENTRY_AGE} yrs (verify exact PPT/term grid with LIC).`
    );
  }
  if (ptRaw < ppt) {
    eligibilityIssues.push(`Policy Term (${ptRaw} yrs) must be at least equal to PPT (${ppt} yrs).`);
  }
  if (ptRaw < PLAN_889_MIN_POLICY_TERM || ptRaw > PLAN_889_MAX_POLICY_TERM) {
    eligibilityIssues.push(
      `Policy Term (${ptRaw} yrs) must be between ${PLAN_889_MIN_POLICY_TERM} and ${PLAN_889_MAX_POLICY_TERM} years.`
    );
  }
  if (youngerLifeAge + policyTerm < PLAN_889_MIN_MATURITY_AGE) {
    eligibilityIssues.push(
      `Minimum maturity age is ${PLAN_889_MIN_MATURITY_AGE} yrs (younger life reaches ${youngerLifeAge + policyTerm}).`
    );
  }
  if (olderLifeAge + policyTerm > rules.maxMaturityAge) {
    eligibilityIssues.push(
      `Older life matures at age ${olderLifeAge + policyTerm}, exceeding Option ${option} max maturity age of ${rules.maxMaturityAge} yrs.`
    );
  }
  const isEligible = eligibilityIssues.length === 0;

  // Mode rebate & installment outlay (illustrative standard 2% yearly / 1% half-yearly)
  const effectiveAnnualOutlay = Math.round(tabularAnnualPremium * (1 - modeCfg.rebatePct / 100));
  const installmentPremium = Math.round(effectiveAnnualOutlay / modeCfg.perYear);
  const totalPremiumsPaid = effectiveAnnualOutlay * ppt;

  // 0% GST effective 22 Sep 2025; pre-Sep 2025 endowment reference: 4.5% Yr 1 / 2.25% renewals
  const gstAmount = 0;
  const oldGstFirstYearSavings = Math.round(effectiveAnnualOutlay * 0.045);
  const oldGstRenewalSavingsTotal = Math.round(effectiveAnnualOutlay * 0.0225 * Math.max(0, ppt - 1));
  const oldGstTotalSavings = oldGstFirstYearSavings + oldGstRenewalSavingsTotal;

  // Exact cumulative 7% GA schedule across the entire Policy Term
  const yearlySchedule: JeevanSathiLimitedYearlyRow[] = [];
  const irrFlows = new Array<number>(policyTerm + 1).fill(0);
  let cumulativeTabular = 0;
  let accruedGa = 0;

  const deathMultipleUsed = rules.deathMultiple;
  const rawDeathSa = Math.max(Math.round(tabularAnnualPremium * deathMultipleUsed), sumAssured);
  const minDeathFloorFullTerm = Math.round(totalPremiumsPaid * 1.05);

  for (let yr = 1; yr <= policyTerm; yr++) {
    const paidTabularThisYr = yr <= ppt ? tabularAnnualPremium : 0;
    const paidActualThisYr = yr <= ppt ? effectiveAnnualOutlay : 0;
    cumulativeTabular += paidTabularThisYr;
    if (paidActualThisYr > 0) irrFlows[yr - 1] -= paidActualThisYr;

    // 7% of cumulative Total Tabular Annual Premiums paid (waived premiums after first death keep policy accruing)
    const gaAddedThisYear = Math.round((cumulativeTabular * PLAN_889_GA_RATE_PCT) / 100);
    accruedGa += gaAddedThisYear;

    const premiumsPaidSoFarActual = Math.min(yr, ppt) * effectiveAnnualOutlay;
    const firstDeathPayout = Math.max(rawDeathSa, Math.round(premiumsPaidSoFarActual * 1.05));
    const secondDeathTotal = firstDeathPayout + accruedGa;
    const maturityPayout = yr === policyTerm ? sumAssured + accruedGa : 0;
    irrFlows[yr] += maturityPayout;

    // Future base premiums waived if first death happens in this policy year (remaining PPT years after yr)
    const remainingPremiumYears = Math.max(0, ppt - yr);
    const waiverSavingsIfFirstDeathHere = remainingPremiumYears * effectiveAnnualOutlay;

    yearlySchedule.push({
      policyYear: yr,
      calendarYear: startYear + yr,
      primaryAge: primaryAge + yr,
      spouseAge: spouseAge + yr,
      premiumPaid: paidActualThisYr,
      cumulativePremium: premiumsPaidSoFarActual,
      gaAddedThisYear,
      accruedGa,
      waiverSavingsIfFirstDeathHere,
      firstDeathPayout,
      secondDeathTotal,
      simultaneousDeathTotal: firstDeathPayout + secondDeathTotal,
      maturityPayout,
    });
  }

  const gaMultiplier = computeGaMultiplier(ppt, policyTerm);
  const totalGuaranteedAdditions = accruedGa;
  const maturityBenefit = sumAssured + totalGuaranteedAdditions;
  const netGainOnMaturity = maturityBenefit - totalPremiumsPaid;
  const guaranteedIrrPct = computeCashflowIrr(irrFlows);

  const deathSumAssured = Math.max(rawDeathSa, minDeathFloorFullTerm);
  const firstDeathPayout = Math.max(rawDeathSa, Math.round(effectiveAnnualOutlay * 1.05));
  const secondDeathMidYear = Math.max(1, Math.floor(policyTerm / 2));
  const midRow = yearlySchedule[secondDeathMidYear - 1];
  const secondDeathMidTotal = midRow.secondDeathTotal;
  const simultaneousMidTotal = midRow.simultaneousDeathTotal;
  const waiverMaxSavingsYear1 = Math.max(0, ppt - 1) * effectiveAnnualOutlay;

  // Dual Section 10(10D) Tax Check for non-ULIP limited-pay policies (post-1 Apr 2023)
  const annualPremiumToSaPct = Number(((tabularAnnualPremium / sumAssured) * 100).toFixed(2));
  const passesTenPercentRule = tabularAnnualPremium <= sumAssured * 0.1;
  const passesFiveLakhCap = tabularAnnualPremium <= PLAN_889_FIVE_LAKH_CAP;
  const likely1010DExempt = passesTenPercentRule && passesFiveLakhCap;

  // Section 194DA: 2% TDS on net income component if payout >= ₹1,00,000 and non-exempt
  const estimatedTdsIfTaxable =
    !likely1010DExempt && maturityBenefit >= 100000 && netGainOnMaturity > 0
      ? Math.round(netGainOnMaturity * 0.02)
      : 0;

  return {
    planNo: PLAN_889_NO,
    uin: PLAN_889_UIN,
    option,
    optionLabel: rules.label,
    primaryAge,
    spouseAge,
    olderLifeAge,
    youngerLifeAge,
    ppt,
    policyTerm,
    maturityAgePrimary,
    maturityAgeSpouse,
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
    oldGstFirstYearSavings,
    oldGstRenewalSavingsTotal,
    oldGstTotalSavings,
    gaMultiplier,
    totalGuaranteedAdditions,
    maturityBenefit,
    netGainOnMaturity,
    guaranteedIrrPct,
    deathMultipleUsed,
    deathSumAssured,
    minDeathFloorFullTerm,
    firstDeathPayout,
    secondDeathMidYear,
    secondDeathMidTotal,
    simultaneousMidTotal,
    waiverMaxSavingsYear1,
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
