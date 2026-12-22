/**
 * Pure TypeScript calculation engine for LIC's Bima Jyoti family:
 * - Plan 890 (New Bima Jyoti, UIN: 512N395V01) — Active (launched 10 August 2026)
 *   GA = 6.00% of cumulative Total Annualized Premiums paid at the end of each policy year.
 * - Plan 760 (Bima Jyoti, UIN: 512N339V03) — Legacy / Superseded (Oct 2024 IRDAI update)
 *   GA = ₹50 per ₹1,000 Basic Sum Assured per completed policy year.
 * - Plan 860 (Bima Jyoti, UIN: 512N339V02) — Withdrawn (14 Oct 2024; launched Feb 2021)
 *   GA = ₹50 per ₹1,000 Basic Sum Assured per completed policy year; Min SA ₹1,00,000.
 *
 * HONEST SCOPE:
 * - Full proprietary LIC Green Book tabular rate matrices across every age/term/SA slab
 *   are NOT publicly itemized. Users should enter their exact official LIC quoted Annualized
 *   Premium for precise Plan 890 GA and IRR calculations.
 * - 0% GST on eligible individual life policies effective 22 September 2025.
 */

export type BimaJyotiVersion = '890' | '760' | '860';
export type BimaJyotiTerm = 15 | 16 | 17 | 18 | 19 | 20;
export type BimaJyotiMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';

export interface BimaJyotiVersionConfig {
  version: BimaJyotiVersion;
  label: string;
  shortLabel: string;
  uin: string;
  status: string;
  minEntryAgeLabel: string;
  minSa: number;
  gaModel: 'pct_cum_ap' | 'per_1000_sa';
  surrenderNote: string;
}

export const BIMA_JYOTI_VERSIONS: Record<BimaJyotiVersion, BimaJyotiVersionConfig> = {
  '890': {
    version: '890',
    label: "New Bima Jyoti (Plan 890 — Active, Launched 10 Aug 2026)",
    shortLabel: 'Plan 890 (Active)',
    uin: '512N395V01',
    status: 'Active',
    minEntryAgeLabel: '30 days',
    minSa: 125000,
    gaModel: 'pct_cum_ap',
    surrenderNote: 'SSV after 1 full policy year · GSV after 2 full years',
  },
  '760': {
    version: '760',
    label: 'Bima Jyoti (Plan 760 — Legacy, Oct 2024)',
    shortLabel: 'Plan 760 (Legacy)',
    uin: '512N339V03',
    status: 'Superseded (existing bonds serviced)',
    minEntryAgeLabel: '30 days',
    minSa: 125000,
    gaModel: 'per_1000_sa',
    surrenderNote: 'SSV after 1 full policy year · GSV after 2 full years',
  },
  '860': {
    version: '860',
    label: 'Bima Jyoti (Plan 860 — Withdrawn 14 Oct 2024)',
    shortLabel: 'Plan 860 (Legacy)',
    uin: '512N339V02',
    status: 'Withdrawn (existing bonds serviced)',
    minEntryAgeLabel: '90 days',
    minSa: 100000,
    gaModel: 'per_1000_sa',
    surrenderNote: '2 full policy years required',
  },
};

export const BIMA_JYOTI_TERMS: BimaJyotiTerm[] = [15, 16, 17, 18, 19, 20];
export const PLAN_890_GA_PCT = 6; // 6.00% of cumulative Total Annualized Premiums paid
export const LEGACY_GA_PER_1000 = 50; // ₹50 per ₹1,000 Basic SA/yr for Plans 760 & 860
export const FIVE_LAKH_CAP = 500000;

export interface BimaJyotiInput {
  version: BimaJyotiVersion;
  entryAge: number; // 0 (infant) to 60
  policyTerm: BimaJyotiTerm; // 15..20 (PPT = PT - 5)
  sumAssured: number;
  mode?: BimaJyotiMode;
  /** Optional official LIC quoted Annualized Premium (excl. GST). */
  quotedAnnualPremium?: number | null;
  startYear?: number;
}

export interface BimaJyotiYearlyRow {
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

export interface BimaJyotiResult {
  version: BimaJyotiVersion;
  uin: string;
  status: string;
  entryAge: number;
  maturityAge: number;
  policyTerm: BimaJyotiTerm;
  ppt: number;
  maturityYear: number;
  sumAssured: number;
  mode: BimaJyotiMode;

  annualizedPremium: number;
  isIllustrativePremium: boolean;
  installmentPremium: number;
  installmentsPerYear: number;
  totalPremiumsPaid: number;
  gstAmount: number;
  oldGstFirstYearSavings: number;
  oldGstRenewalSavingsTotal: number;
  oldGstTotalSavings: number;

  gaModel: 'pct_cum_ap' | 'per_1000_sa';
  gaMultiplier890: number | null; // exact cumulative AP multiplier for Plan 890
  totalGuaranteedAdditions: number;
  maturityBenefit: number;
  netGainOnMaturity: number;
  guaranteedIrrPct: number | null;

  sumAssuredOnDeath: number;
  minDeathFloorFullTerm: number;

  annualPremiumToSaPct: number;
  passesTenPercentRule: boolean;
  passesFiveLakhCap: boolean;
  likely1010DExempt: boolean;
  estimatedTdsIfTaxable: number;

  isEligible: boolean;
  eligibilityIssues: string[];
  yearlySchedule: BimaJyotiYearlyRow[];
}

const MODE_FACTORS: Record<BimaJyotiMode, { perYear: number; factor: number }> = {
  yearly: { perYear: 1, factor: 1.0 },
  'half-yearly': { perYear: 2, factor: 1.018 },
  quarterly: { perYear: 4, factor: 1.032 },
  monthly: { perYear: 12, factor: 1.045 },
};

export function computePlan890GaMultiplier(policyTerm: BimaJyotiTerm): number {
  const ppt = policyTerm - 5;
  const duringPpt = (ppt * (ppt + 1)) / 2;
  const postPpt = ppt * 5;
  return Number((((duringPpt + postPpt) * PLAN_890_GA_PCT) / 100).toFixed(4));
}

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

export function calculateBimaJyoti(input: BimaJyotiInput): BimaJyotiResult {
  const version: BimaJyotiVersion =
    input.version === '760' || input.version === '860' ? input.version : '890';
  const cfg = BIMA_JYOTI_VERSIONS[version];

  const ageRaw = Math.floor(Number.isFinite(input.entryAge) ? input.entryAge : 30);
  const entryAge = Math.max(0, Math.min(60, ageRaw));
  const policyTerm: BimaJyotiTerm = BIMA_JYOTI_TERMS.includes(input.policyTerm)
    ? input.policyTerm
    : 20;
  const ppt = policyTerm - 5;
  const startYear = input.startYear ?? 2026;
  const maturityAge = entryAge + policyTerm;
  const maturityYear = startYear + policyTerm;

  const saRaw = Number.isFinite(input.sumAssured) ? input.sumAssured : 1000000;
  const sumAssured = Math.max(cfg.minSa, Math.round(saRaw / 25000) * 25000);
  const mode: BimaJyotiMode = input.mode && input.mode in MODE_FACTORS ? input.mode : 'yearly';
  const modeCfg = MODE_FACTORS[mode];

  const hasQuote =
    typeof input.quotedAnnualPremium === 'number' &&
    Number.isFinite(input.quotedAnnualPremium) &&
    input.quotedAnnualPremium > 0;

  const isIllustrativePremium = !hasQuote;
  let annualizedPremium: number;
  if (hasQuote) {
    annualizedPremium = Math.round(input.quotedAnnualPremium as number);
  } else if (version === '890') {
    // Transparent placeholder anchored around ₹83,400 for ₹10L SA at 20Y PT / 15Y PPT (Age 30 sample),
    // scaled inversely by PPT ratio for non-20Y terms. Always flagged as illustrative.
    const rate20Y = 83.4;
    const approxRate = rate20Y * (15 / ppt);
    annualizedPremium = Math.round((sumAssured / 1000) * approxRate);
  } else {
    // Legacy 760/860 indicative tabular rate per ₹1,000 SA (preserved from prior BharatSaver model)
    const baseRate =
      policyTerm === 15 ? 81.5 : policyTerm === 16 ? 78.2 : policyTerm === 17 ? 75.4 : policyTerm === 18 ? 72.9 : policyTerm === 19 ? 70.7 : 68.8;
    const ageFactor = 1 + Math.max(0, entryAge - 25) * 0.0045;
    const saRebate = sumAssured >= 1000000 ? 0.96 : sumAssured >= 500000 ? 0.98 : 1.0;
    annualizedPremium = Math.round((sumAssured / 1000) * baseRate * ageFactor * saRebate);
  }

  const installmentPremium = Math.round((annualizedPremium * modeCfg.factor) / modeCfg.perYear);
  const totalPremiumsPaid = annualizedPremium * ppt;

  // 0% GST effective 22 Sep 2025; pre-Sep 2025 reference: 4.5% Yr 1 / 2.25% renewals
  const gstAmount = 0;
  const oldGstFirstYearSavings = Math.round(annualizedPremium * 0.045);
  const oldGstRenewalSavingsTotal = Math.round(annualizedPremium * 0.0225 * Math.max(0, ppt - 1));
  const oldGstTotalSavings = oldGstFirstYearSavings + oldGstRenewalSavingsTotal;

  // Eligibility checks
  const eligibilityIssues: string[] = [];
  if (ageRaw < 0 || ageRaw > 60) {
    eligibilityIssues.push('Entry age must be between 30 days (90 days for Plan 860) and 60 years.');
  }
  if (maturityAge > 75) {
    eligibilityIssues.push(
      `Maturity age (${maturityAge}) exceeds the standard 75-year ceiling (verify exact POSP-LI/channel cap).`
    );
  }
  const isEligible = eligibilityIssues.length === 0;

  // Death Cover: higher of 125% Basic SA or 7× Annualized Premium (+ accrued GA; floor 105% premiums paid)
  const sumAssuredOnDeath = Math.max(Math.round(sumAssured * 1.25), annualizedPremium * 7);
  const minDeathFloorFullTerm = Math.round(totalPremiumsPaid * 1.05);

  const yearlySchedule: BimaJyotiYearlyRow[] = [];
  const irrFlows = new Array<number>(policyTerm + 1).fill(0);
  let cumulativePremium = 0;
  let accruedGa = 0;

  for (let yr = 1; yr <= policyTerm; yr++) {
    const premiumPaid = yr <= ppt ? annualizedPremium : 0;
    cumulativePremium += premiumPaid;
    if (premiumPaid > 0) irrFlows[yr - 1] -= premiumPaid;

    const gaAddedThisYear =
      cfg.gaModel === 'pct_cum_ap'
        ? Math.round((cumulativePremium * PLAN_890_GA_PCT) / 100)
        : Math.round((sumAssured / 1000) * LEGACY_GA_PER_1000);

    accruedGa += gaAddedThisYear;

    const maturityPayout = yr === policyTerm ? sumAssured + accruedGa : 0;
    irrFlows[yr] += maturityPayout;

    yearlySchedule.push({
      policyYear: yr,
      calendarYear: startYear + yr,
      age: entryAge + yr,
      premiumPaid,
      cumulativePremium,
      gaAddedThisYear,
      accruedGa,
      deathBenefitIfClaimHere: Math.max(sumAssuredOnDeath, Math.round(cumulativePremium * 1.05)) + accruedGa,
      maturityPayout,
    });
  }

  const totalGuaranteedAdditions = accruedGa;
  const maturityBenefit = sumAssured + totalGuaranteedAdditions;
  const netGainOnMaturity = maturityBenefit - totalPremiumsPaid;
  const guaranteedIrrPct = computeCashflowIrr(irrFlows);

  const annualPremiumToSaPct = Number(((annualizedPremium / sumAssured) * 100).toFixed(2));
  const passesTenPercentRule = annualizedPremium <= sumAssured * 0.1;
  const passesFiveLakhCap = annualizedPremium <= FIVE_LAKH_CAP;
  const likely1010DExempt = passesTenPercentRule && passesFiveLakhCap;
  const estimatedTdsIfTaxable =
    !likely1010DExempt && maturityBenefit >= 100000 && netGainOnMaturity > 0
      ? Math.round(netGainOnMaturity * 0.02)
      : 0;

  return {
    version,
    uin: cfg.uin,
    status: cfg.status,
    entryAge,
    maturityAge,
    policyTerm,
    ppt,
    maturityYear,
    sumAssured,
    mode,
    annualizedPremium,
    isIllustrativePremium,
    installmentPremium,
    installmentsPerYear: modeCfg.perYear,
    totalPremiumsPaid,
    gstAmount,
    oldGstFirstYearSavings,
    oldGstRenewalSavingsTotal,
    oldGstTotalSavings,
    gaModel: cfg.gaModel,
    gaMultiplier890: cfg.gaModel === 'pct_cum_ap' ? computePlan890GaMultiplier(policyTerm) : null,
    totalGuaranteedAdditions,
    maturityBenefit,
    netGainOnMaturity,
    guaranteedIrrPct,
    sumAssuredOnDeath,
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
