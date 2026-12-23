/**
 * Pure TypeScript calculation engine for LIC's New Pension Plus (Plan No. 867)
 * Active UIN: 512L347V01 (launched 5 Sep 2022; modified w.e.f. 1 Oct 2024 under IRDAI 2024 regs).
 * Note: Do NOT confuse Plan 867 with Plan 873 (LIC's Index Plus, UIN 512L354V01).
 *
 * OFFICIAL BROCHURE CONSTANTS (licindia.in):
 * - Non-Participating, Unit-Linked, Individual Pension Plan (no mortality charge).
 * - Entry Age: 25-75 yrs | Vesting Age: 35-85 yrs | Policy Term: 10-42 yrs (Entry + Term <= 85).
 * - Min Premium: Regular Y ₹30,000 / HY ₹16,000 / Q ₹9,000 / M ₹3,000; Single ₹1,00,000; No max.
 * - FMC: 1.35% p.a. (active funds); 0.50% p.a. (Pension Discontinued Fund).
 * - Premium Allocation Charges:
 *   Regular Offline (AP < ₹50k):  Y1 7.00% | Y2-5 4.50% | Y6+ 3.50%
 *   Regular Offline (AP >= ₹50k): Y1 7.00% | Y2-5 4.00% | Y6+ 3.00%
 *   Regular Online (all AP):      Y1 2.50% | Y2-5 1.50% | Y6+ 1.00%
 *   Single Offline: 3.30% Y1 (Nil Y2+) | Single Online: 1.50% Y1 (Nil Y2+)
 * - Policy Admin Charges (Y1-Y5 monthly, Y6+ Nil):
 *   Regular: min(rate * InstPrem * k, cap) — Y1 0.190%/₹57, Y2 0.184%/₹55, Y3 0.177%/₹53,
 *            Y4 0.170%/₹51, Y5 0.164%/₹49; k = Y:1.00, HY:1.44, Q:2.35, M:5.95.
 *   Single:  Y1 ₹80/mo, Y2 ₹76/mo, Y3 ₹73/mo, Y4 ₹70/mo, Y5 ₹67/mo.
 * - Guaranteed Additions (% of one Annual Premium / Single Premium, if in-force, converted to units):
 *   Y6: 5%/4% | Y10: 10%/5% | Y11-15: 4%/1.25% | Y16-20: 5.5%/1.5% | Y21-25: 7%/2% |
 *   Y26-30: 8.75%/2.5% | Y31-35: 10.75%/3% | Y36-40: 13%/3.75% | Y41-42: 15.5%/4.5%.
 * - GST on ULIP charges: 18% pre-22 Sep 2025 -> 0% effective 22 Sep 2025
 *   (Notification No. 16/2025-Central Tax (Rate)).
 * - Projections (4% / 8% / custom gross return) are ILLUSTRATIVE and NOT GUARANTEED.
 */

export type PensionPlusPremiumType = 'regular' | 'single';
export type PensionPlusMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';
export type PensionPlusChannel = 'online' | 'offline';
export type PensionPlusFundId = 'bond' | 'secured' | 'balanced' | 'growth';

export const PLAN_867_NO = '867';
export const PLAN_867_UIN = '512L347V01';
export const PLAN_867_MIN_ENTRY_AGE = 25;
export const PLAN_867_MAX_ENTRY_AGE = 75;
export const PLAN_867_MIN_VESTING_AGE = 35;
export const PLAN_867_MAX_VESTING_AGE = 85;
export const PLAN_867_MIN_TERM = 10;
export const PLAN_867_MAX_TERM = 42;
export const PLAN_867_FMC_ANNUAL = 0.0135; // 1.35% p.a.
export const PLAN_867_DISCONTINUED_FMC_ANNUAL = 0.005; // 0.50% p.a.
export const PLAN_867_OLD_GST_RATE = 0.18; // 18% on ULIP charges prior to 22 Sep 2025
export const PLAN_867_MAX_COMMUTATION_PCT = 60;
export const PLAN_867_FREE_SWITCHES_PER_YEAR = 4;
export const PLAN_867_EXTRA_SWITCH_FEE = 100;
export const PLAN_867_PARTIAL_WITHDRAWAL_FEE = 100;
export const PLAN_867_LOCK_IN_YEARS = 5;
export const PLAN_867_MAX_PARTIAL_WITHDRAWALS = 3;
export const PLAN_867_MIN_ANNUAL_ANNUITY = 12000; // ₹1,000/month minimum annuity threshold

// Verified benchmark rate from LIC Saral Pension (Plan 862) Option I Age 60 brochure (₹62,300 / ₹10L)
export const SARAL_PENSION_AGE60_RATE_PCT = 6.23;

export const MIN_PREMIUM_REGULAR: Record<PensionPlusMode, number> = {
  yearly: 30000,
  'half-yearly': 16000,
  quarterly: 9000,
  monthly: 3000,
};
export const MIN_PREMIUM_SINGLE = 100000;

export const INSTALLMENTS_PER_YEAR: Record<PensionPlusMode, number> = {
  yearly: 1,
  'half-yearly': 2,
  quarterly: 4,
  monthly: 12,
};

export const ADMIN_MODE_FACTOR_K: Record<PensionPlusMode, number> = {
  yearly: 1.0,
  'half-yearly': 1.44,
  quarterly: 2.35,
  monthly: 5.95,
};

export const REGULAR_ADMIN_SCHEDULE: { year: number; rate: number; cap: number }[] = [
  { year: 1, rate: 0.0019, cap: 57 },
  { year: 2, rate: 0.00184, cap: 55 },
  { year: 3, rate: 0.00177, cap: 53 },
  { year: 4, rate: 0.0017, cap: 51 },
  { year: 5, rate: 0.00164, cap: 49 },
];

export const SINGLE_ADMIN_SCHEDULE: number[] = [80, 76, 73, 70, 67]; // Y1..Y5 ₹/month, Y6+ Nil

export interface PensionPlusFund {
  id: PensionPlusFundId;
  name: string;
  risk: string;
  equityRange: string;
  debtRange: string;
  moneyMarketRange: string;
  defaultGrossReturnPct: number;
}

export const PENSION_PLUS_FUNDS: PensionPlusFund[] = [
  {
    id: 'bond',
    name: 'Pension Bond Fund',
    risk: 'Low',
    equityRange: '0%',
    debtRange: '60%–100%',
    moneyMarketRange: '0%–40%',
    defaultGrossReturnPct: 6.5,
  },
  {
    id: 'secured',
    name: 'Pension Secured Fund',
    risk: 'Lower–Medium',
    equityRange: '10%–50%',
    debtRange: '50%–90%',
    moneyMarketRange: '0%–40%',
    defaultGrossReturnPct: 7.5,
  },
  {
    id: 'balanced',
    name: 'Pension Balanced Fund',
    risk: 'Medium',
    equityRange: '30%–70%',
    debtRange: '30%–70%',
    moneyMarketRange: '0%–40%',
    defaultGrossReturnPct: 8.0,
  },
  {
    id: 'growth',
    name: 'Pension Growth Fund',
    risk: 'High',
    equityRange: '40%–100%',
    debtRange: '0%–60%',
    moneyMarketRange: '0%–40%',
    defaultGrossReturnPct: 10.0,
  },
];

export function getAllocationChargeRate(
  premiumType: PensionPlusPremiumType,
  channel: PensionPlusChannel,
  policyYear: number,
  annualizedPremium: number
): number {
  if (premiumType === 'single') {
    if (policyYear !== 1) return 0;
    return channel === 'online' ? 0.015 : 0.033;
  }
  if (channel === 'online') {
    if (policyYear === 1) return 0.025;
    if (policyYear <= 5) return 0.015;
    return 0.01;
  }
  // Offline Regular
  if (policyYear === 1) return 0.07;
  if (policyYear <= 5) return annualizedPremium < 50000 ? 0.045 : 0.04;
  return annualizedPremium < 50000 ? 0.035 : 0.03;
}

export function getMonthlyPolicyAdminCharge(
  premiumType: PensionPlusPremiumType,
  policyYear: number,
  installmentPremium: number,
  mode: PensionPlusMode
): number {
  if (policyYear < 1 || policyYear > 5) return 0;
  if (premiumType === 'single') {
    return SINGLE_ADMIN_SCHEDULE[policyYear - 1] ?? 0;
  }
  const entry = REGULAR_ADMIN_SCHEDULE[policyYear - 1];
  if (!entry) return 0;
  const computed = entry.rate * installmentPremium * ADMIN_MODE_FACTOR_K[mode];
  return Math.min(computed, entry.cap);
}

export function getGuaranteedAdditionRate(
  premiumType: PensionPlusPremiumType,
  policyYear: number
): number {
  if (premiumType === 'regular') {
    if (policyYear === 6) return 0.05;
    if (policyYear === 10) return 0.1;
    if (policyYear >= 11 && policyYear <= 15) return 0.04;
    if (policyYear >= 16 && policyYear <= 20) return 0.055;
    if (policyYear >= 21 && policyYear <= 25) return 0.07;
    if (policyYear >= 26 && policyYear <= 30) return 0.0875;
    if (policyYear >= 31 && policyYear <= 35) return 0.1075;
    if (policyYear >= 36 && policyYear <= 40) return 0.13;
    if (policyYear >= 41 && policyYear <= 42) return 0.155;
    return 0;
  }
  // Single Premium
  if (policyYear === 6) return 0.04;
  if (policyYear === 10) return 0.05;
  if (policyYear >= 11 && policyYear <= 15) return 0.0125;
  if (policyYear >= 16 && policyYear <= 20) return 0.015;
  if (policyYear >= 21 && policyYear <= 25) return 0.02;
  if (policyYear >= 26 && policyYear <= 30) return 0.025;
  if (policyYear >= 31 && policyYear <= 35) return 0.03;
  if (policyYear >= 36 && policyYear <= 40) return 0.0375;
  if (policyYear >= 41 && policyYear <= 42) return 0.045;
  return 0;
}

export function getPartialWithdrawalCapPct(
  premiumType: PensionPlusPremiumType,
  annualOrSinglePremium: number
): number {
  if (premiumType === 'regular') {
    if (annualOrSinglePremium >= 100000) return 25;
    if (annualOrSinglePremium >= 50000) return 15;
    return 10;
  }
  if (annualOrSinglePremium >= 500000) return 25;
  if (annualOrSinglePremium >= 200000) return 15;
  return 10;
}

export function getDiscontinuanceCharge(
  policyYear: number,
  annualizedPremium: number,
  fundValue: number
): number {
  if (policyYear < 1 || policyYear > 4) return 0;
  const base = Math.min(annualizedPremium, fundValue);
  if (annualizedPremium <= 50000) {
    const pcts = [0.2, 0.15, 0.1, 0.05];
    const caps = [3000, 2000, 1500, 1000];
    return Math.round(Math.min(base * pcts[policyYear - 1], caps[policyYear - 1]));
  }
  const pcts = [0.06, 0.04, 0.03, 0.02];
  const caps = [6000, 5000, 4000, 2000];
  return Math.round(Math.min(base * pcts[policyYear - 1], caps[policyYear - 1]));
}

export interface PensionPlusInput {
  entryAge: number; // 25-75
  policyTerm: number; // 10-42 (clamped so vesting <= 85 and >= 35)
  premiumType: PensionPlusPremiumType;
  mode?: PensionPlusMode;
  channel: PensionPlusChannel;
  installmentPremium: number; // Annualized or per-mode for regular; lump sum for single
  grossReturnPct: number; // 0-15, illustrative non-guaranteed
  fundId?: PensionPlusFundId;
  commutationPct?: number; // 0-60
  annuityRatePct?: number; // illustrative immediate annuity rate, defaults to 6.23%
  chargeGstRate?: number; // defaults to 0 (effective 22 Sep 2025)
}

export interface PensionPlusYearRow {
  year: number;
  age: number;
  totalPremiumPaid: number;
  annualGuaranteedAddition: number;
  cumulativeGuaranteedAdditions: number;
  cumulativeAllocationCharge: number;
  cumulativeAdminCharge: number;
  cumulativeFmcCharge: number;
  fundValue: number;
  deathBenefitFloor: number;
  netGain: number;
}

export interface PensionPlusResult {
  planNo: typeof PLAN_867_NO;
  uin: typeof PLAN_867_UIN;
  entryAge: number;
  vestingAge: number;
  policyTerm: number;
  premiumType: PensionPlusPremiumType;
  mode: PensionPlusMode;
  channel: PensionPlusChannel;
  fundId: PensionPlusFundId;
  installmentPremium: number;
  annualizedPremium: number;
  grossReturnPct: number;

  totalPremiumPaid: number;
  totalGuaranteedAdditions: number;
  totalAllocationCharge: number;
  totalAdminCharge: number;
  totalFmcCharge: number;
  totalGstOnCharges: number;
  totalChargesPaid: number;
  finalFundValue: number;
  netInvestmentGain: number;
  netYieldPct: number; // annualized IRR / XIRR on gross cashflows

  old18GstFinalFundValue: number;
  gstZeroReformBoost: number; // exact ₹ gained vs old 18% GST on ULIP charges

  commutationPct: number;
  commutedLumpSum: number;
  oneThirdStatutoryNoteAmount: number;
  annuityCorpus: number;
  annuityRatePct: number;
  estimatedAnnualAnnuity: number;
  estimatedMonthlyAnnuity: number;
  eligibleForSmallCorpusLumpSum: boolean;

  partialWithdrawalCapPct: number;
  deathBenefitFloorAtVesting: number;
  maxAllowedTermForAge: number;

  yearlyBreakdown: PensionPlusYearRow[];
}

function isPremiumDueMonth(
  premiumType: PensionPlusPremiumType,
  mode: PensionPlusMode,
  year: number,
  month: number
): boolean {
  if (premiumType === 'single') return year === 1 && month === 1;
  if (mode === 'yearly') return month === 1;
  if (mode === 'half-yearly') return month === 1 || month === 7;
  if (mode === 'quarterly') return month === 1 || month === 4 || month === 7 || month === 10;
  return true; // monthly
}

function simulateFund(
  entryAge: number,
  policyTerm: number,
  premiumType: PensionPlusPremiumType,
  mode: PensionPlusMode,
  channel: PensionPlusChannel,
  installmentPremium: number,
  annualizedPremium: number,
  grossReturnPct: number,
  chargeGstRate: number
) {
  const grossRate = Math.max(0, grossReturnPct) / 100;
  const grossMonthly = Math.pow(1 + grossRate, 1 / 12) - 1;
  const fmcEffectiveMonthly = (PLAN_867_FMC_ANNUAL * (1 + chargeGstRate)) / 12;

  let fundValue = 0;
  let totalPremiumPaid = 0;
  let totalGuaranteedAdditions = 0;
  let totalAllocationCharge = 0;
  let totalAdminCharge = 0;
  let totalFmcCharge = 0;
  let totalGstOnCharges = 0;

  const yearlyBreakdown: PensionPlusYearRow[] = [];

  for (let y = 1; y <= policyTerm; y++) {
    const pacRate = getAllocationChargeRate(premiumType, channel, y, annualizedPremium);
    const adminBaseMonthly = getMonthlyPolicyAdminCharge(premiumType, y, installmentPremium, mode);
    let annualGA = 0;

    for (let m = 1; m <= 12; m++) {
      if (isPremiumDueMonth(premiumType, mode, y, m)) {
        const pac = installmentPremium * pacRate;
        const pacGst = pac * chargeGstRate;
        totalPremiumPaid += installmentPremium;
        totalAllocationCharge += pac;
        totalGstOnCharges += pacGst;
        fundValue += installmentPremium - pac - pacGst;
      }

      if (adminBaseMonthly > 0) {
        const adminGst = adminBaseMonthly * chargeGstRate;
        totalAdminCharge += adminBaseMonthly;
        totalGstOnCharges += adminGst;
        fundValue = Math.max(0, fundValue - adminBaseMonthly - adminGst);
      }

      // Monthly market growth followed by FMC deduction (matches IRDAI benefit-illustration tracking)
      fundValue *= 1 + grossMonthly;
      const fmcWithGst = fundValue * fmcEffectiveMonthly;
      const fmcBase = fmcWithGst / (1 + chargeGstRate);
      totalFmcCharge += fmcBase;
      totalGstOnCharges += fmcWithGst - fmcBase;
      fundValue = Math.max(0, fundValue - fmcWithGst);
    }

    // End of policy year Guaranteed Addition (converted to units; zero allocation charge)
    const gaRate = getGuaranteedAdditionRate(premiumType, y);
    if (gaRate > 0) {
      annualGA = annualizedPremium * gaRate;
      totalGuaranteedAdditions += annualGA;
      fundValue += annualGA;
    }

    const age = entryAge + y;
    yearlyBreakdown.push({
      year: y,
      age,
      totalPremiumPaid: Math.round(totalPremiumPaid),
      annualGuaranteedAddition: Math.round(annualGA),
      cumulativeGuaranteedAdditions: Math.round(totalGuaranteedAdditions),
      cumulativeAllocationCharge: Math.round(totalAllocationCharge),
      cumulativeAdminCharge: Math.round(totalAdminCharge),
      cumulativeFmcCharge: Math.round(totalFmcCharge),
      fundValue: Math.round(fundValue),
      deathBenefitFloor: Math.round(totalPremiumPaid * 1.05),
      netGain: Math.round(fundValue - totalPremiumPaid),
    });
  }

  return {
    fundValue,
    totalPremiumPaid,
    totalGuaranteedAdditions,
    totalAllocationCharge,
    totalAdminCharge,
    totalFmcCharge,
    totalGstOnCharges,
    yearlyBreakdown,
  };
}

/** Computes annualized IRR (%) for exact periodic inflows (-installment) and terminal outflow (+finalValue). */
function computeIrrPct(
  premiumType: PensionPlusPremiumType,
  mode: PensionPlusMode,
  policyTerm: number,
  installmentPremium: number,
  finalValue: number
): number {
  const totalMonths = policyTerm * 12;
  if (finalValue <= 0 || installmentPremium <= 0) return 0;

  if (premiumType === 'single') {
    const cagr = Math.pow(finalValue / installmentPremium, 1 / policyTerm) - 1;
    return Number((cagr * 100).toFixed(2));
  }

  const flows: { t: number; amount: number }[] = [];
  for (let y = 1; y <= policyTerm; y++) {
    for (let m = 1; m <= 12; m++) {
      if (isPremiumDueMonth(premiumType, mode, y, m)) {
        const monthIdx = (y - 1) * 12 + (m - 1);
        flows.push({ t: monthIdx / 12, amount: -installmentPremium });
      }
    }
  }
  flows.push({ t: totalMonths / 12, amount: finalValue });

  const npv = (r: number) => flows.reduce((acc, cf) => acc + cf.amount / Math.pow(1 + r, cf.t), 0);

  let lo = -0.5;
  let hi = 0.5;
  if (npv(lo) < 0 || npv(hi) > 0) return 0;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (npv(mid) > 0) lo = mid;
    else hi = mid;
  }
  return Number((((lo + hi) / 2) * 100).toFixed(2));
}

export function calculateNewPensionPlus(input: PensionPlusInput): PensionPlusResult {
  const premiumType: PensionPlusPremiumType = input.premiumType;
  const mode: PensionPlusMode = premiumType === 'single' ? 'yearly' : (input.mode ?? 'yearly');
  const channel: PensionPlusChannel = input.channel;
  const fundId: PensionPlusFundId = input.fundId ?? 'balanced';

  const entryAge = Math.min(
    PLAN_867_MAX_ENTRY_AGE,
    Math.max(PLAN_867_MIN_ENTRY_AGE, Math.round(input.entryAge))
  );
  const maxAllowedTermForAge = Math.min(PLAN_867_MAX_TERM, PLAN_867_MAX_VESTING_AGE - entryAge);
  const minAllowedTermForAge = Math.max(PLAN_867_MIN_TERM, PLAN_867_MIN_VESTING_AGE - entryAge);
  const policyTerm = Math.min(
    maxAllowedTermForAge,
    Math.max(minAllowedTermForAge, Math.round(input.policyTerm))
  );
  const vestingAge = entryAge + policyTerm;

  const minReq =
    premiumType === 'single' ? MIN_PREMIUM_SINGLE : MIN_PREMIUM_REGULAR[mode];
  const installmentPremium = Math.max(minReq, Math.round(input.installmentPremium));
  const annualizedPremium =
    premiumType === 'single'
      ? installmentPremium
      : installmentPremium * INSTALLMENTS_PER_YEAR[mode];

  const grossReturnPct = Math.min(15, Math.max(0, Number(input.grossReturnPct)));
  const chargeGstRate = Math.max(0, input.chargeGstRate ?? 0);

  const mainSim = simulateFund(
    entryAge,
    policyTerm,
    premiumType,
    mode,
    channel,
    installmentPremium,
    annualizedPremium,
    grossReturnPct,
    chargeGstRate
  );
  const oldGstSim = simulateFund(
    entryAge,
    policyTerm,
    premiumType,
    mode,
    channel,
    installmentPremium,
    annualizedPremium,
    grossReturnPct,
    PLAN_867_OLD_GST_RATE
  );

  const finalFundValue = Math.round(mainSim.fundValue);
  const totalPremiumPaid = Math.round(mainSim.totalPremiumPaid);
  const totalGuaranteedAdditions = Math.round(mainSim.totalGuaranteedAdditions);
  const totalAllocationCharge = Math.round(mainSim.totalAllocationCharge);
  const totalAdminCharge = Math.round(mainSim.totalAdminCharge);
  const totalFmcCharge = Math.round(mainSim.totalFmcCharge);
  const totalGstOnCharges = Math.round(mainSim.totalGstOnCharges);
  const totalChargesPaid = totalAllocationCharge + totalAdminCharge + totalFmcCharge + totalGstOnCharges;
  const netInvestmentGain = finalFundValue - totalPremiumPaid;
  const netYieldPct = computeIrrPct(
    premiumType,
    mode,
    policyTerm,
    installmentPremium,
    finalFundValue
  );

  const old18GstFinalFundValue = Math.round(oldGstSim.fundValue);
  const gstZeroReformBoost = Math.max(0, finalFundValue - old18GstFinalFundValue);

  const commutationPct = Math.min(
    PLAN_867_MAX_COMMUTATION_PCT,
    Math.max(0, Number(input.commutationPct ?? 60))
  );
  const commutedLumpSum = Math.round((finalFundValue * commutationPct) / 100);
  const oneThirdStatutoryNoteAmount = Math.round(finalFundValue / 3);
  const annuityCorpus = finalFundValue - commutedLumpSum;
  const annuityRatePct = Math.min(12, Math.max(3, Number(input.annuityRatePct ?? SARAL_PENSION_AGE60_RATE_PCT)));
  const estimatedAnnualAnnuity = Math.round((annuityCorpus * annuityRatePct) / 100);
  const estimatedMonthlyAnnuity = Math.round(estimatedAnnualAnnuity / 12);
  const eligibleForSmallCorpusLumpSum =
    finalFundValue > 0 && (finalFundValue * annuityRatePct) / 100 < PLAN_867_MIN_ANNUAL_ANNUITY;

  return {
    planNo: PLAN_867_NO,
    uin: PLAN_867_UIN,
    entryAge,
    vestingAge,
    policyTerm,
    premiumType,
    mode,
    channel,
    fundId,
    installmentPremium,
    annualizedPremium,
    grossReturnPct,
    totalPremiumPaid,
    totalGuaranteedAdditions,
    totalAllocationCharge,
    totalAdminCharge,
    totalFmcCharge,
    totalGstOnCharges,
    totalChargesPaid,
    finalFundValue,
    netInvestmentGain,
    netYieldPct,
    old18GstFinalFundValue,
    gstZeroReformBoost,
    commutationPct,
    commutedLumpSum,
    oneThirdStatutoryNoteAmount,
    annuityCorpus,
    annuityRatePct,
    estimatedAnnualAnnuity,
    estimatedMonthlyAnnuity,
    eligibleForSmallCorpusLumpSum,
    partialWithdrawalCapPct: getPartialWithdrawalCapPct(premiumType, annualizedPremium),
    deathBenefitFloorAtVesting: Math.round(totalPremiumPaid * 1.05),
    maxAllowedTermForAge,
    yearlyBreakdown: mainSim.yearlyBreakdown,
  };
}
