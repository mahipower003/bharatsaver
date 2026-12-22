/**
 * Pure TypeScript calculation engine for LIC's New Jeevan Sathi – Single Premium
 * Plan No.: 888 | UIN: 512N393V01 | Launched: 1 June 2026
 * Type: Non-linked, non-participating, individual savings, joint-life single-premium endowment plan.
 *
 * ACCURACY & HONEST SCOPE NOTES:
 * - LIC's proprietary joint-life (Primary Age × Spouse Age × Term × Option) tabular Single Premium
 *   matrix is NOT publicly itemized in full. This engine NEVER fabricates Green Book premium rates.
 * - Guaranteed Additions (₹70 per ₹1,000 Basic SA per completed policy year), Maturity Benefit,
 *   Option I / II Death Sum Assured formulas, GSV base floors (75% Yrs 1–3, 90% Yr 4+),
 *   Section 10(10D) checks, 0% GST (eff. 22 Sep 2025), and Single-Premium IRR are 100% exact
 *   given the user's official LIC quoted Single Premium (or clearly flagged illustrative sample).
 */

export type JeevanSathiOption = 'I' | 'II';
export type JeevanSathiTermOptionI = 10 | 15 | 20 | 25;
export type JeevanSathiTermOptionII = 10 | 15;
export type JeevanSathiTerm = JeevanSathiTermOptionI;

export const JEEVAN_SATHI_PLAN_NO = '888';
export const JEEVAN_SATHI_UIN = '512N393V01';
export const JEEVAN_SATHI_MIN_SA = 300000;
export const JEEVAN_SATHI_SA_STEP = 25000;
export const JEEVAN_SATHI_GA_PER_1000 = 70; // ₹70 per ₹1,000 Basic SA per completed year
export const JEEVAN_SATHI_MIN_ENTRY_AGE = 18;
export const JEEVAN_SATHI_MIN_MATURITY_AGE = 28;
export const JEEVAN_SATHI_FIVE_LAKH_CAP = 500000;

export const JEEVAN_SATHI_OPTION_RULES: Record<
  JeevanSathiOption,
  {
    label: string;
    shortLabel: string;
    maxEntryAge: number;
    maxMaturityAge: number;
    allowedTerms: JeevanSathiTerm[];
    deathRuleSummary: string;
  }
> = {
  I: {
    label: 'Option I — Higher of 1.25× Single Premium or Basic SA',
    shortLabel: 'Option I (1.25× / Ages 18–60)',
    maxEntryAge: 60,
    maxMaturityAge: 75,
    allowedTerms: [10, 15, 20, 25],
    deathRuleSummary: 'Higher of 1.25× Tabular Single Premium or Basic Sum Assured (min 105% paid)',
  },
  II: {
    label: 'Option II — 10× Tabular Single Premium (10(10D) Cover Test)',
    shortLabel: 'Option II (10× / Ages 18–35)',
    maxEntryAge: 35,
    maxMaturityAge: 50,
    allowedTerms: [10, 15],
    deathRuleSummary: '10× Tabular Single Premium (min 105% paid)',
  },
};

export interface JeevanSathiInput {
  option: JeevanSathiOption;
  primaryAge: number;
  spouseAge: number;
  policyTerm: number;
  sumAssured: number;
  /** Optional official LIC quoted Single Premium (excl. GST). When omitted, uses illustrative 100% of Basic SA. */
  quotedSinglePremium?: number | null;
  startYear?: number;
}

export interface JeevanSathiYearlyRow {
  policyYear: number;
  calendarYear: number;
  primaryAge: number;
  spouseAge: number;
  gaAddedThisYear: number;
  accruedGa: number;
  maturityValueAtEnd: number;
  gsvBasePct: number;
  gsvFloorExclGa: number;
  firstDeathPayout: number;
  secondDeathTotal: number;
  simultaneousDeathTotal: number;
}

export interface JeevanSathiResult {
  planNo: typeof JEEVAN_SATHI_PLAN_NO;
  uin: typeof JEEVAN_SATHI_UIN;
  option: JeevanSathiOption;
  optionLabel: string;
  primaryAge: number;
  spouseAge: number;
  olderLifeAge: number;
  youngerLifeAge: number;
  policyTerm: JeevanSathiTerm;
  maturityAgePrimary: number;
  maturityAgeSpouse: number;
  maturityYear: number;
  sumAssured: number;

  quotedSinglePremium: number;
  isIllustrativePremium: boolean;
  gstAmount: number;
  historicalRule324cGstSavings: number; // Pre-22 Sep 2025 4.5% (25% × 18%) reference only

  gaPerYear: number;
  totalGuaranteedAdditions: number;
  maturityBenefit: number;
  netGainOnMaturity: number;
  guaranteedIrrPct: number | null;

  deathSumAssured: number;
  minDeathFloor105: number;
  firstDeathPayout: number;
  secondDeathBasePayout: number;
  secondDeathMidTermExampleYear: number;
  secondDeathMidTermTotal: number;
  simultaneousMidTermTotal: number;

  coverToPremiumMultiple: number;
  passesTenTimesCoverRule: boolean;
  passesFiveLakhCap: boolean;
  likely1010DExempt: boolean;
  estimatedTdsIfTaxable: number; // 2% u/s 194DA if payout >= ₹1,00,000 and non-exempt

  gsvYears1to3Floor: number;
  gsvYear4PlusFloor: number;

  isEligible: boolean;
  eligibilityIssues: string[];
  yearlySchedule: JeevanSathiYearlyRow[];
}

export function getAllowedTermsForOption(option: JeevanSathiOption): JeevanSathiTerm[] {
  return JEEVAN_SATHI_OPTION_RULES[option].allowedTerms;
}

export function calculateNewJeevanSathi(input: JeevanSathiInput): JeevanSathiResult {
  const option: JeevanSathiOption = input.option === 'II' ? 'II' : 'I';
  const rules = JEEVAN_SATHI_OPTION_RULES[option];

  const primaryAgeRaw = Math.floor(Number.isFinite(input.primaryAge) ? input.primaryAge : 30);
  const spouseAgeRaw = Math.floor(Number.isFinite(input.spouseAge) ? input.spouseAge : 28);
  const primaryAge = Math.max(JEEVAN_SATHI_MIN_ENTRY_AGE, Math.min(60, primaryAgeRaw));
  const spouseAge = Math.max(JEEVAN_SATHI_MIN_ENTRY_AGE, Math.min(60, spouseAgeRaw));

  const requestedTerm = Math.floor(Number.isFinite(input.policyTerm) ? input.policyTerm : 15);
  const policyTerm: JeevanSathiTerm = rules.allowedTerms.includes(requestedTerm as JeevanSathiTerm)
    ? (requestedTerm as JeevanSathiTerm)
    : rules.allowedTerms[0];

  const rawSa = Number.isFinite(input.sumAssured) ? input.sumAssured : 1000000;
  const sumAssured = Math.max(
    JEEVAN_SATHI_MIN_SA,
    Math.round(rawSa / JEEVAN_SATHI_SA_STEP) * JEEVAN_SATHI_SA_STEP
  );

  const hasValidQuote =
    typeof input.quotedSinglePremium === 'number' &&
    Number.isFinite(input.quotedSinglePremium) &&
    input.quotedSinglePremium > 0;

  const isIllustrativePremium = !hasValidQuote;
  // Transparently round illustrative placeholder = 100% of Basic SA (never disguises itself as a Green Book rate)
  const quotedSinglePremium = hasValidQuote
    ? Math.round(input.quotedSinglePremium as number)
    : sumAssured;

  const startYear = input.startYear ?? 2026;
  const olderLifeAge = Math.max(primaryAge, spouseAge);
  const youngerLifeAge = Math.min(primaryAge, spouseAge);
  const maturityAgePrimary = primaryAge + policyTerm;
  const maturityAgeSpouse = spouseAge + policyTerm;
  const maturityYear = startYear + policyTerm;

  // Validate official eligibility for BOTH lives assured
  const eligibilityIssues: string[] = [];
  if (primaryAgeRaw < JEEVAN_SATHI_MIN_ENTRY_AGE || spouseAgeRaw < JEEVAN_SATHI_MIN_ENTRY_AGE) {
    eligibilityIssues.push('Both Primary and Secondary (Spouse) lives must be at least 18 years old.');
  }
  if (primaryAge > rules.maxEntryAge) {
    eligibilityIssues.push(
      `Primary Life Assured age (${primaryAge}) exceeds Option ${option} max entry age of ${rules.maxEntryAge} yrs.`
    );
  }
  if (spouseAge > rules.maxEntryAge) {
    eligibilityIssues.push(
      `Spouse age (${spouseAge}) exceeds Option ${option} max entry age of ${rules.maxEntryAge} yrs.`
    );
  }
  if (rules.allowedTerms.indexOf(requestedTerm as JeevanSathiTerm) === -1) {
    eligibilityIssues.push(
      `Policy term ${requestedTerm} yrs is not offered under Option ${option}. Valid terms: ${rules.allowedTerms.join(', ')} yrs.`
    );
  }
  if (youngerLifeAge + policyTerm < JEEVAN_SATHI_MIN_MATURITY_AGE) {
    eligibilityIssues.push(
      `Minimum maturity age is ${JEEVAN_SATHI_MIN_MATURITY_AGE} yrs (younger spouse reaches ${youngerLifeAge + policyTerm}).`
    );
  }
  if (olderLifeAge + policyTerm > rules.maxMaturityAge) {
    eligibilityIssues.push(
      `Older life matures at age ${olderLifeAge + policyTerm}, exceeding Option ${option} max maturity age of ${rules.maxMaturityAge} yrs.`
    );
  }
  const isEligible = eligibilityIssues.length === 0;

  // 0% GST effective 22 Sep 2025; historical Rule 32(4)(c) = 25% × 18% = 4.5% shown strictly for savings context
  const gstAmount = 0;
  const historicalRule324cGstSavings = Math.round(quotedSinglePremium * 0.045);

  // Guaranteed Additions: ₹70 per ₹1,000 Basic Sum Assured per completed policy year (exact contractual math)
  const gaPerYear = Math.round((sumAssured / 1000) * JEEVAN_SATHI_GA_PER_1000);
  const totalGuaranteedAdditions = gaPerYear * policyTerm;
  const maturityBenefit = sumAssured + totalGuaranteedAdditions;
  const netGainOnMaturity = maturityBenefit - quotedSinglePremium;

  // Exact single-premium annualized return (IRR)
  const guaranteedIrrPct =
    quotedSinglePremium > 0 && policyTerm > 0 && maturityBenefit > 0
      ? Number(((Math.pow(maturityBenefit / quotedSinglePremium, 1 / policyTerm) - 1) * 100).toFixed(2))
      : null;

  // Death Benefit calculations (both Option I and Option II)
  const rawDeathSa =
    option === 'II'
      ? Math.round(quotedSinglePremium * 10)
      : Math.max(Math.round(quotedSinglePremium * 1.25), sumAssured);
  const minDeathFloor105 = Math.round(quotedSinglePremium * 1.05);
  const deathSumAssured = Math.max(rawDeathSa, minDeathFloor105);

  const firstDeathPayout = deathSumAssured;
  const secondDeathBasePayout = deathSumAssured;

  const secondDeathMidTermExampleYear = Math.max(1, Math.floor(policyTerm / 2));
  const secondDeathMidTermTotal =
    secondDeathBasePayout + gaPerYear * secondDeathMidTermExampleYear;
  const simultaneousMidTermTotal = firstDeathPayout + secondDeathMidTermTotal;

  // Dual Section 10(10D) Tax Check for Single-Premium Non-ULIP Policies
  const coverToPremiumMultiple = Number((deathSumAssured / quotedSinglePremium).toFixed(2));
  const passesTenTimesCoverRule = deathSumAssured >= quotedSinglePremium * 10;
  const passesFiveLakhCap = quotedSinglePremium <= JEEVAN_SATHI_FIVE_LAKH_CAP;
  const likely1010DExempt = passesTenTimesCoverRule && passesFiveLakhCap;

  // Section 194DA: 2% TDS on net income component if payout >= ₹1,00,000 and not exempt u/s 10(10D)
  const estimatedTdsIfTaxable =
    !likely1010DExempt && maturityBenefit >= 100000 && netGainOnMaturity > 0
      ? Math.round(netGainOnMaturity * 0.02)
      : 0;

  // Guaranteed Surrender Value (GSV) base floor on Single Premium paid (before GA surrender factor)
  const gsvYears1to3Floor = Math.round(quotedSinglePremium * 0.75);
  const gsvYear4PlusFloor = Math.round(quotedSinglePremium * 0.9);

  const yearlySchedule: JeevanSathiYearlyRow[] = [];
  for (let yr = 1; yr <= policyTerm; yr++) {
    const accruedGa = gaPerYear * yr;
    const gsvBasePct = yr <= 3 ? 75 : 90;
    const gsvFloorExclGa = Math.round((quotedSinglePremium * gsvBasePct) / 100);
    const secondDeathTotal = secondDeathBasePayout + accruedGa;
    yearlySchedule.push({
      policyYear: yr,
      calendarYear: startYear + yr,
      primaryAge: primaryAge + yr,
      spouseAge: spouseAge + yr,
      gaAddedThisYear: gaPerYear,
      accruedGa,
      maturityValueAtEnd: yr === policyTerm ? maturityBenefit : 0,
      gsvBasePct,
      gsvFloorExclGa,
      firstDeathPayout,
      secondDeathTotal,
      simultaneousDeathTotal: firstDeathPayout + secondDeathTotal,
    });
  }

  return {
    planNo: JEEVAN_SATHI_PLAN_NO,
    uin: JEEVAN_SATHI_UIN,
    option,
    optionLabel: rules.label,
    primaryAge,
    spouseAge,
    olderLifeAge,
    youngerLifeAge,
    policyTerm,
    maturityAgePrimary,
    maturityAgeSpouse,
    maturityYear,
    sumAssured,
    quotedSinglePremium,
    isIllustrativePremium,
    gstAmount,
    historicalRule324cGstSavings,
    gaPerYear,
    totalGuaranteedAdditions,
    maturityBenefit,
    netGainOnMaturity,
    guaranteedIrrPct,
    deathSumAssured,
    minDeathFloor105,
    firstDeathPayout,
    secondDeathBasePayout,
    secondDeathMidTermExampleYear,
    secondDeathMidTermTotal,
    simultaneousMidTermTotal,
    coverToPremiumMultiple,
    passesTenTimesCoverRule,
    passesFiveLakhCap,
    likely1010DExempt,
    estimatedTdsIfTaxable,
    gsvYears1to3Floor,
    gsvYear4PlusFloor,
    isEligible,
    eligibilityIssues,
    yearlySchedule,
  };
}
