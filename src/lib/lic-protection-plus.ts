/**
 * Pure TypeScript calculation engine for LIC's Protection Plus (Plan No. 886)
 * Active UIN: 512L361V01 | Non-Par, Linked, Life, Individual Savings ULIP.
 *
 * OFFICIAL BROCHURE CONSTANTS (licindia.in):
 * - Entry Age: 18-65 yrs | Policy Term: 10, 15, 20, 25 yrs | PPT: 5, 7, 10, 15 yrs | Max Maturity: 90 yrs.
 * - Min Annualized Premium: ₹60,000 (PPT 5/7/10) | ₹36,000 (PPT 15).
 * - Basic Sum Assured: 7x AP (Age < 50) | 5x AP (Age >= 50) [can opt higher subject to underwriting].
 * - 6 Funds: Bond, Secured, Balanced, Growth, Flexi Growth, Flexi Smart Growth (FMC 1.35% p.a.).
 * - Refund of Mortality Charges: 100% of standard mortality charges refunded at maturity.
 * - GST on ULIP charges: 18% pre-22 Sep 2025 -> 0% effective 22 Sep 2025.
 */

export type ProtectionPlusMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';
export type ProtectionPlusChannel = 'online' | 'offline';
export type ProtectionPlusFundId =
  | 'bond'
  | 'secured'
  | 'balanced'
  | 'growth'
  | 'flexi-growth'
  | 'flexi-smart-growth';

export const PLAN_886_NO = '886';
export const PLAN_886_UIN = '512L361V01';
export const PLAN_886_MIN_AGE = 18;
export const PLAN_886_MAX_AGE = 65;
export const PLAN_886_MAX_MATURITY_AGE = 90;
export const PLAN_886_FMC_ANNUAL = 0.0135;
export const PLAN_886_OLD_GST_RATE = 0.18;
export const PLAN_886_ULIP_TAX_CAP = 250000;

export const PROTECTION_PLUS_TERMS = [10, 15, 20, 25] as const;
export const PROTECTION_PLUS_PPTS = [5, 7, 10, 15] as const;

export const PROTECTION_PLUS_INSTALLMENTS_PER_YEAR: Record<ProtectionPlusMode, number> = {
  yearly: 1,
  'half-yearly': 2,
  quarterly: 4,
  monthly: 12,
};

export interface ProtectionPlusFund {
  id: ProtectionPlusFundId;
  name: string;
  risk: string;
  defaultGrossReturnPct: number;
}

export const PROTECTION_PLUS_FUNDS: ProtectionPlusFund[] = [
  { id: 'bond', name: 'Bond Fund', risk: 'Low', defaultGrossReturnPct: 6.5 },
  { id: 'secured', name: 'Secured Fund', risk: 'Lower–Medium', defaultGrossReturnPct: 7.5 },
  { id: 'balanced', name: 'Balanced Fund', risk: 'Medium', defaultGrossReturnPct: 8.0 },
  { id: 'growth', name: 'Growth Fund', risk: 'High', defaultGrossReturnPct: 9.5 },
  { id: 'flexi-growth', name: 'Flexi Growth (Nifty 100)', risk: 'Very High', defaultGrossReturnPct: 10.0 },
  { id: 'flexi-smart-growth', name: 'Flexi Smart (Nifty 50)', risk: 'Very High', defaultGrossReturnPct: 9.5 },
];

export function getProtectionPlusMinAnnualPremium(ppt: number): number {
  return ppt >= 15 ? 36000 : 60000;
}

export function getProtectionPlusAllocationRate(channel: ProtectionPlusChannel, policyYear: number): number {
  if (channel === 'online') {
    if (policyYear === 1) return 0.03;
    if (policyYear <= 5) return 0.02;
    return 0.01;
  }
  if (policyYear === 1) return 0.08;
  if (policyYear <= 5) return 0.055;
  return 0.03;
}

export function getProtectionPlusMonthlyAdminCharge(policyYear: number): number {
  if (policyYear <= 5) return 0;
  return Math.min(500, 150 * Math.pow(1.05, policyYear - 6));
}

function getIllustrativeAnnualMortalityPer1000(attainedAge: number): number {
  if (attainedAge <= 25) return 1.05;
  if (attainedAge <= 30) return 1.15;
  if (attainedAge <= 35) return 1.4;
  if (attainedAge <= 40) return 1.95;
  if (attainedAge <= 45) return 2.9;
  if (attainedAge <= 50) return 4.65;
  if (attainedAge <= 55) return 7.45;
  if (attainedAge <= 60) return 11.4;
  if (attainedAge <= 65) return 17.5;
  if (attainedAge <= 70) return 26.8;
  return 40.5;
}

function isDueMonth(mode: ProtectionPlusMode, month: number): boolean {
  if (mode === 'yearly') return month === 1;
  if (mode === 'half-yearly') return month === 1 || month === 7;
  if (mode === 'quarterly') return month === 1 || month === 4 || month === 7 || month === 10;
  return true;
}

export interface ProtectionPlusInput {
  entryAge: number;
  policyTerm: number;
  ppt: number;
  mode: ProtectionPlusMode;
  channel: ProtectionPlusChannel;
  installmentPremium: number;
  grossReturnPct: number;
  saMultiple?: number; // default 7 (<50) or 5 (>=50), or 10 if user opts
  fundId?: ProtectionPlusFundId;
  chargeGstRate?: number;
}

export interface ProtectionPlusYearRow {
  year: number;
  age: number;
  totalPremiumPaid: number;
  cumulativeAllocationCharge: number;
  cumulativeAdminCharge: number;
  cumulativeFmcCharge: number;
  cumulativeMortalityCharge: number;
  fundValue: number;
  deathBenefitFloor: number;
}

export interface ProtectionPlusResult {
  planNo: typeof PLAN_886_NO;
  uin: typeof PLAN_886_UIN;
  entryAge: number;
  maturityAge: number;
  policyTerm: number;
  ppt: number;
  mode: ProtectionPlusMode;
  channel: ProtectionPlusChannel;
  fundId: ProtectionPlusFundId;
  installmentPremium: number;
  annualizedPremium: number;
  saMultiple: number;
  basicSumAssured: number;
  grossReturnPct: number;

  totalPremiumPaid: number;
  totalAllocationCharge: number;
  totalAdminCharge: number;
  totalFmcCharge: number;
  mortalityRefundAtMaturity: number;
  totalGstOnCharges: number;

  fundValueBeforeMortalityRefund: number;
  finalMaturityValue: number;
  netGain: number;
  netIrrPct: number;

  old18GstFinalMaturityValue: number;
  gstZeroReformBoost: number;

  isTaxFree1010D: boolean;
  taxStatusReason: string;
  yearlyBreakdown: ProtectionPlusYearRow[];
}

function simulateProtectionPlus(
  entryAge: number,
  policyTerm: number,
  ppt: number,
  mode: ProtectionPlusMode,
  channel: ProtectionPlusChannel,
  installmentPremium: number,
  basicSumAssured: number,
  grossReturnPct: number,
  chargeGstRate: number
) {
  const grossRate = Math.max(0, grossReturnPct) / 100;
  const grossMonthly = Math.pow(1 + grossRate, 1 / 12) - 1;
  const fmcEffectiveMonthly = (PLAN_886_FMC_ANNUAL * (1 + chargeGstRate)) / 12;

  let fundValue = 0;
  let totalPremiumPaid = 0;
  let totalAllocationCharge = 0;
  let totalAdminCharge = 0;
  let totalFmcCharge = 0;
  let totalMortalityCharge = 0;
  let totalGstOnCharges = 0;

  const yearlyBreakdown: ProtectionPlusYearRow[] = [];

  for (let y = 1; y <= policyTerm; y++) {
    const pacRate = getProtectionPlusAllocationRate(channel, y);
    const adminBaseMonthly = getProtectionPlusMonthlyAdminCharge(y);
    const attainedAge = entryAge + y - 1;
    const annualMortPer1000 = getIllustrativeAnnualMortalityPer1000(attainedAge);

    for (let m = 1; m <= 12; m++) {
      if (y <= ppt && isDueMonth(mode, m)) {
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

      const sumAtRisk = Math.max(0, basicSumAssured - fundValue);
      const mortBase = (sumAtRisk / 1000) * (annualMortPer1000 / 12);
      const mortGst = mortBase * chargeGstRate;
      totalMortalityCharge += mortBase;
      totalGstOnCharges += mortGst;
      fundValue = Math.max(0, fundValue - mortBase - mortGst);

      fundValue *= 1 + grossMonthly;
      const fmcWithGst = fundValue * fmcEffectiveMonthly;
      const fmcBase = fmcWithGst / (1 + chargeGstRate);
      totalFmcCharge += fmcBase;
      totalGstOnCharges += fmcWithGst - fmcBase;
      fundValue = Math.max(0, fundValue - fmcWithGst);
    }

    yearlyBreakdown.push({
      year: y,
      age: entryAge + y,
      totalPremiumPaid: Math.round(totalPremiumPaid),
      cumulativeAllocationCharge: Math.round(totalAllocationCharge),
      cumulativeAdminCharge: Math.round(totalAdminCharge),
      cumulativeFmcCharge: Math.round(totalFmcCharge),
      cumulativeMortalityCharge: Math.round(totalMortalityCharge),
      fundValue: Math.round(fundValue),
      deathBenefitFloor: Math.round(Math.max(basicSumAssured, totalPremiumPaid * 1.05)),
    });
  }

  return {
    fundValue,
    totalPremiumPaid,
    totalAllocationCharge,
    totalAdminCharge,
    totalFmcCharge,
    totalMortalityCharge,
    totalGstOnCharges,
    yearlyBreakdown,
  };
}

function computeIrrPct(
  mode: ProtectionPlusMode,
  policyTerm: number,
  ppt: number,
  installmentPremium: number,
  finalValue: number
): number {
  if (finalValue <= 0 || installmentPremium <= 0) return 0;
  const flows: { t: number; amount: number }[] = [];
  for (let y = 1; y <= ppt; y++) {
    for (let m = 1; m <= 12; m++) {
      if (isDueMonth(mode, m)) {
        flows.push({ t: ((y - 1) * 12 + (m - 1)) / 12, amount: -installmentPremium });
      }
    }
  }
  flows.push({ t: policyTerm, amount: finalValue });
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

export function calculateProtectionPlus(input: ProtectionPlusInput): ProtectionPlusResult {
  const mode: ProtectionPlusMode = input.mode;
  const channel: ProtectionPlusChannel = input.channel;
  const fundId: ProtectionPlusFundId = input.fundId ?? 'balanced';

  const entryAge = Math.min(PLAN_886_MAX_AGE, Math.max(PLAN_886_MIN_AGE, Math.round(input.entryAge)));
  const policyTerm = Math.min(25, Math.max(10, Math.round(input.policyTerm)));
  const ppt = Math.min(policyTerm, Math.max(5, Math.round(input.ppt)));
  const maturityAge = entryAge + policyTerm;

  const minAnnual = getProtectionPlusMinAnnualPremium(ppt);
  const instCount = PROTECTION_PLUS_INSTALLMENTS_PER_YEAR[mode];
  const minInst = Math.ceil(minAnnual / instCount);
  const installmentPremium = Math.max(minInst, Math.round(input.installmentPremium));
  const annualizedPremium = installmentPremium * instCount;

  const defaultMult = entryAge < 50 ? 7 : 5;
  const saMultiple = Math.max(defaultMult, Math.min(40, Math.round(input.saMultiple ?? defaultMult)));
  const basicSumAssured = annualizedPremium * saMultiple;

  const grossReturnPct = Math.min(15, Math.max(0, Number(input.grossReturnPct)));
  const chargeGstRate = Math.max(0, input.chargeGstRate ?? 0);

  const mainSim = simulateProtectionPlus(
    entryAge,
    policyTerm,
    ppt,
    mode,
    channel,
    installmentPremium,
    basicSumAssured,
    grossReturnPct,
    chargeGstRate
  );
  const oldGstSim = simulateProtectionPlus(
    entryAge,
    policyTerm,
    ppt,
    mode,
    channel,
    installmentPremium,
    basicSumAssured,
    grossReturnPct,
    PLAN_886_OLD_GST_RATE
  );

  const fundValueBeforeMortalityRefund = Math.round(mainSim.fundValue);
  const mortalityRefundAtMaturity = Math.round(mainSim.totalMortalityCharge);
  const finalMaturityValue = fundValueBeforeMortalityRefund + mortalityRefundAtMaturity;

  const old18GstFinalMaturityValue =
    Math.round(oldGstSim.fundValue) + Math.round(oldGstSim.totalMortalityCharge);
  const gstZeroReformBoost = Math.max(0, finalMaturityValue - old18GstFinalMaturityValue);

  const totalPremiumPaid = Math.round(mainSim.totalPremiumPaid);
  const netGain = finalMaturityValue - totalPremiumPaid;
  const netIrrPct = computeIrrPct(mode, policyTerm, ppt, installmentPremium, finalMaturityValue);

  let isTaxFree1010D = false;
  let taxStatusReason = '';
  if (saMultiple < 10) {
    isTaxFree1010D = false;
    taxStatusReason = `Basic Sum Assured (${saMultiple}× AP) is below 10×, so maturity gains are taxable as capital gains under Section 10(10D).`;
  } else if (annualizedPremium > PLAN_886_ULIP_TAX_CAP) {
    isTaxFree1010D = false;
    taxStatusReason =
      'Annualized premium exceeds ₹2,50,000 ULIP aggregate limit (post-Feb 2021); maturity gains are taxable.';
  } else {
    isTaxFree1010D = true;
    taxStatusReason =
      '10×+ Sum Assured with Annualized Premium ≤ ₹2,50,000 qualifies for Section 10(10D) tax-free maturity.';
  }

  return {
    planNo: PLAN_886_NO,
    uin: PLAN_886_UIN,
    entryAge,
    maturityAge,
    policyTerm,
    ppt,
    mode,
    channel,
    fundId,
    installmentPremium,
    annualizedPremium,
    saMultiple,
    basicSumAssured,
    grossReturnPct,
    totalPremiumPaid,
    totalAllocationCharge: Math.round(mainSim.totalAllocationCharge),
    totalAdminCharge: Math.round(mainSim.totalAdminCharge),
    totalFmcCharge: Math.round(mainSim.totalFmcCharge),
    mortalityRefundAtMaturity,
    totalGstOnCharges: Math.round(mainSim.totalGstOnCharges),
    fundValueBeforeMortalityRefund,
    finalMaturityValue,
    netGain,
    netIrrPct,
    old18GstFinalMaturityValue,
    gstZeroReformBoost,
    isTaxFree1010D,
    taxStatusReason,
    yearlyBreakdown: mainSim.yearlyBreakdown,
  };
}
