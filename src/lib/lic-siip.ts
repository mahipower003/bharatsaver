/**
 * Pure TypeScript calculation engine for LIC's SIIP (Plan No. 752 / legacy 852)
 * Active UIN: 512L334V02 | Non-Par, Regular Premium, Linked, Life, Individual Savings Plan.
 *
 * OFFICIAL BROCHURE CONSTANTS (licindia.in):
 * - Entry Age: 90 days - 65 yrs | Policy Term: 10-25 yrs | Max Maturity Age: 85 yrs.
 * - Min Premium: Yearly ₹40,000 | Half-Yearly ₹21,000 | Quarterly ₹10,500 | Monthly ₹3,500.
 * - Basic Sum Assured: 10x Annualized Premium (Age < 55) | 7x Annualized Premium (Age >= 55).
 * - Premium Allocation Charge:
 *   Offline: Y1 8.0% | Y2-5 5.5% | Y6+ 3.0%
 *   Online:  Y1 3.0% | Y2-5 2.0% | Y6+ 1.0%
 * - Policy Admin Charge: Nil in Y1-5; ₹150/mo in Y6, escalating 5% p.a. from Y7+ (capped at ₹500/mo).
 * - FMC: 1.35% p.a. (active funds); 0.50% p.a. (Discontinued Policy Fund).
 * - Guaranteed Additions (% of one Annualized Premium, if in-force):
 *   Y6: 5% | Y10: 10% | Y15: 15% | Y20: 20% | Y25: 25%.
 * - Refund of Mortality Charges: On survival to maturity with all due premiums paid,
 *   100% of standard mortality charges deducted are refunded at maturity.
 * - GST on ULIP charges: 18% pre-22 Sep 2025 -> 0% effective 22 Sep 2025
 *   (Notification No. 16/2025-Central Tax (Rate)).
 */

export type SiipMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';
export type SiipChannel = 'online' | 'offline';
export type SiipFundId = 'bond' | 'secured' | 'balanced' | 'growth';

export const PLAN_752_NO = '752';
export const PLAN_752_LEGACY_NO = '852';
export const PLAN_752_UIN = '512L334V02';
export const PLAN_752_MIN_AGE = 0;
export const PLAN_752_MAX_AGE = 65;
export const PLAN_752_MAX_MATURITY_AGE = 85;
export const PLAN_752_MIN_TERM = 10;
export const PLAN_752_MAX_TERM = 25;
export const PLAN_752_FMC_ANNUAL = 0.0135;
export const PLAN_752_OLD_GST_RATE = 0.18;
export const PLAN_752_ULIP_TAX_CAP = 250000;

export const SIIP_MIN_PREMIUM: Record<SiipMode, number> = {
  yearly: 40000,
  'half-yearly': 21000,
  quarterly: 10500,
  monthly: 3500,
};

export const SIIP_INSTALLMENTS_PER_YEAR: Record<SiipMode, number> = {
  yearly: 1,
  'half-yearly': 2,
  quarterly: 4,
  monthly: 12,
};

export interface SiipFund {
  id: SiipFundId;
  name: string;
  risk: string;
  equityRange: string;
  debtRange: string;
  moneyMarketRange: string;
  defaultGrossReturnPct: number;
}

export const SIIP_FUNDS: SiipFund[] = [
  {
    id: 'bond',
    name: 'Bond Fund',
    risk: 'Low',
    equityRange: '0%',
    debtRange: '60%–100%',
    moneyMarketRange: '0%–40%',
    defaultGrossReturnPct: 6.5,
  },
  {
    id: 'secured',
    name: 'Secured Fund',
    risk: 'Lower–Medium',
    equityRange: '15%–45%',
    debtRange: '45%–85%',
    moneyMarketRange: '0%–40%',
    defaultGrossReturnPct: 7.5,
  },
  {
    id: 'balanced',
    name: 'Balanced Fund',
    risk: 'Medium',
    equityRange: '30%–70%',
    debtRange: '30%–70%',
    moneyMarketRange: '0%–40%',
    defaultGrossReturnPct: 8.0,
  },
  {
    id: 'growth',
    name: 'Growth Fund',
    risk: 'High',
    equityRange: '40%–100%',
    debtRange: '0%–60%',
    moneyMarketRange: '0%–40%',
    defaultGrossReturnPct: 10.0,
  },
];

export const SIIP_GUARANTEED_ADDITIONS: Record<number, number> = {
  6: 0.05,
  10: 0.1,
  15: 0.15,
  20: 0.2,
  25: 0.25,
};

export function getSiipAllocationChargeRate(channel: SiipChannel, policyYear: number): number {
  if (channel === 'online') {
    if (policyYear === 1) return 0.03;
    if (policyYear <= 5) return 0.02;
    return 0.01;
  }
  if (policyYear === 1) return 0.08;
  if (policyYear <= 5) return 0.055;
  return 0.03;
}

export function getSiipMonthlyAdminCharge(policyYear: number): number {
  if (policyYear <= 5) return 0;
  const raw = 150 * Math.pow(1.05, policyYear - 6);
  return Math.min(500, raw);
}

export function getSiipGuaranteedAdditionRate(policyYear: number): number {
  return SIIP_GUARANTEED_ADDITIONS[policyYear] ?? 0;
}

function getIllustrativeAnnualMortalityPer1000(attainedAge: number): number {
  if (attainedAge <= 18) return 0.9;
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

function isSiipDueMonth(mode: SiipMode, month: number): boolean {
  if (mode === 'yearly') return month === 1;
  if (mode === 'half-yearly') return month === 1 || month === 7;
  if (mode === 'quarterly') return month === 1 || month === 4 || month === 7 || month === 10;
  return true;
}

export interface SiipInput {
  entryAge: number;
  policyTerm: number;
  mode: SiipMode;
  channel: SiipChannel;
  installmentPremium: number;
  grossReturnPct: number;
  fundId?: SiipFundId;
  chargeGstRate?: number;
}

export interface SiipYearRow {
  year: number;
  age: number;
  totalPremiumPaid: number;
  annualGuaranteedAddition: number;
  cumulativeGuaranteedAdditions: number;
  cumulativeAllocationCharge: number;
  cumulativeAdminCharge: number;
  cumulativeFmcCharge: number;
  cumulativeMortalityCharge: number;
  fundValue: number;
  deathBenefitFloor: number;
}

export interface SiipResult {
  planNo: typeof PLAN_752_NO;
  legacyPlanNo: typeof PLAN_752_LEGACY_NO;
  uin: typeof PLAN_752_UIN;
  entryAge: number;
  maturityAge: number;
  policyTerm: number;
  mode: SiipMode;
  channel: SiipChannel;
  fundId: SiipFundId;
  installmentPremium: number;
  annualizedPremium: number;
  sumAssuredMultiple: 10 | 7;
  basicSumAssured: number;
  grossReturnPct: number;

  totalPremiumPaid: number;
  totalGuaranteedAdditions: number;
  totalAllocationCharge: number;
  totalAdminCharge: number;
  totalFmcCharge: number;
  totalMortalityCharge: number;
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
  maxAllowedTermForAge: number;
  yearlyBreakdown: SiipYearRow[];
}

function simulateSiip(
  entryAge: number,
  policyTerm: number,
  mode: SiipMode,
  channel: SiipChannel,
  installmentPremium: number,
  basicSumAssured: number,
  grossReturnPct: number,
  chargeGstRate: number
) {
  const grossRate = Math.max(0, grossReturnPct) / 100;
  const grossMonthly = Math.pow(1 + grossRate, 1 / 12) - 1;
  const fmcEffectiveMonthly = (PLAN_752_FMC_ANNUAL * (1 + chargeGstRate)) / 12;

  let fundValue = 0;
  let totalPremiumPaid = 0;
  let totalGuaranteedAdditions = 0;
  let totalAllocationCharge = 0;
  let totalAdminCharge = 0;
  let totalFmcCharge = 0;
  let totalMortalityCharge = 0;
  let totalGstOnCharges = 0;

  const yearlyBreakdown: SiipYearRow[] = [];

  for (let y = 1; y <= policyTerm; y++) {
    const pacRate = getSiipAllocationChargeRate(channel, y);
    const adminBaseMonthly = getSiipMonthlyAdminCharge(y);
    const attainedAge = entryAge + y - 1;
    const annualMortPer1000 = getIllustrativeAnnualMortalityPer1000(attainedAge);
    let annualGA = 0;

    for (let m = 1; m <= 12; m++) {
      if (isSiipDueMonth(mode, m)) {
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

    const gaRate = getSiipGuaranteedAdditionRate(y);
    if (gaRate > 0) {
      const ap = installmentPremium * SIIP_INSTALLMENTS_PER_YEAR[mode];
      annualGA = ap * gaRate;
      totalGuaranteedAdditions += annualGA;
      fundValue += annualGA;
    }

    yearlyBreakdown.push({
      year: y,
      age: entryAge + y,
      totalPremiumPaid: Math.round(totalPremiumPaid),
      annualGuaranteedAddition: Math.round(annualGA),
      cumulativeGuaranteedAdditions: Math.round(totalGuaranteedAdditions),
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
    totalGuaranteedAdditions,
    totalAllocationCharge,
    totalAdminCharge,
    totalFmcCharge,
    totalMortalityCharge,
    totalGstOnCharges,
    yearlyBreakdown,
  };
}

function computeSiipIrrPct(
  mode: SiipMode,
  policyTerm: number,
  installmentPremium: number,
  finalValue: number
): number {
  if (finalValue <= 0 || installmentPremium <= 0) return 0;
  const flows: { t: number; amount: number }[] = [];
  for (let y = 1; y <= policyTerm; y++) {
    for (let m = 1; m <= 12; m++) {
      if (isSiipDueMonth(mode, m)) {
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

export function calculateSiip(input: SiipInput): SiipResult {
  const mode: SiipMode = input.mode;
  const channel: SiipChannel = input.channel;
  const fundId: SiipFundId = input.fundId ?? 'balanced';

  const entryAge = Math.min(PLAN_752_MAX_AGE, Math.max(PLAN_752_MIN_AGE, Math.round(input.entryAge)));
  const maxAllowedTermForAge = Math.min(PLAN_752_MAX_TERM, PLAN_752_MAX_MATURITY_AGE - entryAge);
  const minAllowedTermForAge = Math.max(PLAN_752_MIN_TERM, 18 - entryAge);
  const policyTerm = Math.min(
    maxAllowedTermForAge,
    Math.max(minAllowedTermForAge, Math.round(input.policyTerm))
  );
  const maturityAge = entryAge + policyTerm;

  const minReq = SIIP_MIN_PREMIUM[mode];
  const installmentPremium = Math.max(minReq, Math.round(input.installmentPremium));
  const annualizedPremium = installmentPremium * SIIP_INSTALLMENTS_PER_YEAR[mode];

  const sumAssuredMultiple: 10 | 7 = entryAge < 55 ? 10 : 7;
  const basicSumAssured = annualizedPremium * sumAssuredMultiple;
  const grossReturnPct = Math.min(15, Math.max(0, Number(input.grossReturnPct)));
  const chargeGstRate = Math.max(0, input.chargeGstRate ?? 0);

  const mainSim = simulateSiip(
    entryAge,
    policyTerm,
    mode,
    channel,
    installmentPremium,
    basicSumAssured,
    grossReturnPct,
    chargeGstRate
  );
  const oldGstSim = simulateSiip(
    entryAge,
    policyTerm,
    mode,
    channel,
    installmentPremium,
    basicSumAssured,
    grossReturnPct,
    PLAN_752_OLD_GST_RATE
  );

  const fundValueBeforeMortalityRefund = Math.round(mainSim.fundValue);
  const mortalityRefundAtMaturity = Math.round(mainSim.totalMortalityCharge);
  const finalMaturityValue = fundValueBeforeMortalityRefund + mortalityRefundAtMaturity;

  const old18GstFinalMaturityValue =
    Math.round(oldGstSim.fundValue) + Math.round(oldGstSim.totalMortalityCharge);
  const gstZeroReformBoost = Math.max(0, finalMaturityValue - old18GstFinalMaturityValue);

  const totalPremiumPaid = Math.round(mainSim.totalPremiumPaid);
  const netGain = finalMaturityValue - totalPremiumPaid;
  const netIrrPct = computeSiipIrrPct(mode, policyTerm, installmentPremium, finalMaturityValue);

  let isTaxFree1010D = false;
  let taxStatusReason = '';
  if (sumAssuredMultiple === 7) {
    isTaxFree1010D = false;
    taxStatusReason =
      'Entry age ≥ 55 gets 7× Sum Assured, which fails the 10% Sum Assured rule under Section 10(10D); maturity gains are taxable.';
  } else if (annualizedPremium > PLAN_752_ULIP_TAX_CAP) {
    isTaxFree1010D = false;
    taxStatusReason =
      'Annualized premium exceeds the ₹2,50,000 ULIP aggregate limit (post-Feb 2021); maturity gains are taxable as capital gains.';
  } else {
    isTaxFree1010D = true;
    taxStatusReason =
      '10× Sum Assured with Annualized Premium ≤ ₹2,50,000 qualifies for Section 10(10D) tax-free maturity (subject to aggregate ULIP cap).';
  }

  return {
    planNo: PLAN_752_NO,
    legacyPlanNo: PLAN_752_LEGACY_NO,
    uin: PLAN_752_UIN,
    entryAge,
    maturityAge,
    policyTerm,
    mode,
    channel,
    fundId,
    installmentPremium,
    annualizedPremium,
    sumAssuredMultiple,
    basicSumAssured,
    grossReturnPct,
    totalPremiumPaid,
    totalGuaranteedAdditions: Math.round(mainSim.totalGuaranteedAdditions),
    totalAllocationCharge: Math.round(mainSim.totalAllocationCharge),
    totalAdminCharge: Math.round(mainSim.totalAdminCharge),
    totalFmcCharge: Math.round(mainSim.totalFmcCharge),
    totalMortalityCharge: mortalityRefundAtMaturity,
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
    maxAllowedTermForAge,
    yearlyBreakdown: mainSim.yearlyBreakdown,
  };
}
