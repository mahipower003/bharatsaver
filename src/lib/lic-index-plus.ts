/**
 * Pure TypeScript calculation engine for LIC's Index Plus (Plan No. 873)
 * Active UIN: 512L354V01 | Non-Par, Regular Premium, Index-Linked ULIP.
 *
 * OFFICIAL BROCHURE CONSTANTS (licindia.in):
 * - Entry Age: 90 days - 50 yrs (10x SA) / 60 yrs (7x SA) | Policy Term: 10-25 yrs.
 * - Min Premium: Yearly ₹30,000 | Half-Yearly ₹15,000 | Quarterly ₹7,500 | Monthly ₹2,500.
 * - 2 Index Funds:
 *   Flexi Growth Fund (Nifty 100, FMC 1.35% p.a.)
 *   Flexi Smart Growth Fund (Nifty 50, FMC 1.35% p.a.)
 * - Premium Allocation Charge:
 *   Offline: Y1 8.00% | Y2-5 5.50% | Y6+ 4.00%
 *   Online:  Y1 3.00% | Y2-5 2.00% | Y6+ 1.50%
 * - Guaranteed Additions (% of one Annualized Premium, if in-force):
 *   AP < ₹48,000:  Y6 3% | Y10 6%  | Y15 12% | Y20 15% | Y25 18%
 *   AP >= ₹48,000: Y6 5% | Y10 10% | Y15 20% | Y20 25% | Y25 30%
 * - Refund of Mortality Charges: 100% of standard mortality charges refunded at maturity.
 * - GST on ULIP charges: 18% pre-22 Sep 2025 -> 0% effective 22 Sep 2025.
 */

export type IndexPlusMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';
export type IndexPlusChannel = 'online' | 'offline';
export type IndexPlusFundId = 'flexi-growth' | 'flexi-smart-growth';

export const PLAN_873_NO = '873';
export const PLAN_873_UIN = '512L354V01';
export const PLAN_873_MIN_AGE = 0;
export const PLAN_873_MAX_AGE = 60;
export const PLAN_873_MAX_MATURITY_AGE = 85;
export const PLAN_873_MIN_TERM = 10;
export const PLAN_873_MAX_TERM = 25;
export const PLAN_873_FMC_ANNUAL = 0.0135;
export const PLAN_873_OLD_GST_RATE = 0.18;
export const PLAN_873_ULIP_TAX_CAP = 250000;

export const INDEX_PLUS_MIN_PREMIUM: Record<IndexPlusMode, number> = {
  yearly: 30000,
  'half-yearly': 15000,
  quarterly: 7500,
  monthly: 2500,
};

export const INDEX_PLUS_INSTALLMENTS_PER_YEAR: Record<IndexPlusMode, number> = {
  yearly: 1,
  'half-yearly': 2,
  quarterly: 4,
  monthly: 12,
};

export interface IndexPlusFund {
  id: IndexPlusFundId;
  name: string;
  indexTracked: string;
  defaultGrossReturnPct: number;
}

export const INDEX_PLUS_FUNDS: IndexPlusFund[] = [
  {
    id: 'flexi-growth',
    name: 'Flexi Growth Fund',
    indexTracked: 'Nifty 100',
    defaultGrossReturnPct: 10.0,
  },
  {
    id: 'flexi-smart-growth',
    name: 'Flexi Smart Growth Fund',
    indexTracked: 'Nifty 50',
    defaultGrossReturnPct: 9.5,
  },
];

export function getIndexPlusAllocationChargeRate(channel: IndexPlusChannel, policyYear: number): number {
  if (channel === 'online') {
    if (policyYear === 1) return 0.03;
    if (policyYear <= 5) return 0.02;
    return 0.015;
  }
  if (policyYear === 1) return 0.08;
  if (policyYear <= 5) return 0.055;
  return 0.04;
}

export function getIndexPlusGuaranteedAdditionRate(policyYear: number, annualizedPremium: number): number {
  const highSlab = annualizedPremium >= 48000;
  if (policyYear === 6) return highSlab ? 0.05 : 0.03;
  if (policyYear === 10) return highSlab ? 0.1 : 0.06;
  if (policyYear === 15) return highSlab ? 0.2 : 0.12;
  if (policyYear === 20) return highSlab ? 0.25 : 0.15;
  if (policyYear === 25) return highSlab ? 0.3 : 0.18;
  return 0;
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

function isIndexPlusDueMonth(mode: IndexPlusMode, month: number): boolean {
  if (mode === 'yearly') return month === 1;
  if (mode === 'half-yearly') return month === 1 || month === 7;
  if (mode === 'quarterly') return month === 1 || month === 4 || month === 7 || month === 10;
  return true;
}

export interface IndexPlusInput {
  entryAge: number;
  policyTerm: number;
  mode: IndexPlusMode;
  channel: IndexPlusChannel;
  installmentPremium: number;
  grossReturnPct: number;
  fundId?: IndexPlusFundId;
  chargeGstRate?: number;
}

export interface IndexPlusYearRow {
  year: number;
  age: number;
  totalPremiumPaid: number;
  annualGuaranteedAddition: number;
  cumulativeGuaranteedAdditions: number;
  cumulativeAllocationCharge: number;
  cumulativeFmcCharge: number;
  cumulativeMortalityCharge: number;
  fundValue: number;
  deathBenefitFloor: number;
}

export interface IndexPlusResult {
  planNo: typeof PLAN_873_NO;
  uin: typeof PLAN_873_UIN;
  entryAge: number;
  maturityAge: number;
  policyTerm: number;
  mode: IndexPlusMode;
  channel: IndexPlusChannel;
  fundId: IndexPlusFundId;
  installmentPremium: number;
  annualizedPremium: number;
  sumAssuredMultiple: 10 | 7;
  basicSumAssured: number;
  grossReturnPct: number;

  totalPremiumPaid: number;
  totalGuaranteedAdditions: number;
  totalAllocationCharge: number;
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
  maxAllowedTermForAge: number;
  yearlyBreakdown: IndexPlusYearRow[];
}

function simulateIndexPlus(
  entryAge: number,
  policyTerm: number,
  mode: IndexPlusMode,
  channel: IndexPlusChannel,
  installmentPremium: number,
  annualizedPremium: number,
  basicSumAssured: number,
  grossReturnPct: number,
  chargeGstRate: number
) {
  const grossRate = Math.max(0, grossReturnPct) / 100;
  const grossMonthly = Math.pow(1 + grossRate, 1 / 12) - 1;
  const fmcEffectiveMonthly = (PLAN_873_FMC_ANNUAL * (1 + chargeGstRate)) / 12;

  let fundValue = 0;
  let totalPremiumPaid = 0;
  let totalGuaranteedAdditions = 0;
  let totalAllocationCharge = 0;
  let totalFmcCharge = 0;
  let totalMortalityCharge = 0;
  let totalGstOnCharges = 0;

  const yearlyBreakdown: IndexPlusYearRow[] = [];

  for (let y = 1; y <= policyTerm; y++) {
    const pacRate = getIndexPlusAllocationChargeRate(channel, y);
    const attainedAge = entryAge + y - 1;
    const annualMortPer1000 = getIllustrativeAnnualMortalityPer1000(attainedAge);
    let annualGA = 0;

    for (let m = 1; m <= 12; m++) {
      if (isIndexPlusDueMonth(mode, m)) {
        const pac = installmentPremium * pacRate;
        const pacGst = pac * chargeGstRate;
        totalPremiumPaid += installmentPremium;
        totalAllocationCharge += pac;
        totalGstOnCharges += pacGst;
        fundValue += installmentPremium - pac - pacGst;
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

    const gaRate = getIndexPlusGuaranteedAdditionRate(y, annualizedPremium);
    if (gaRate > 0) {
      annualGA = annualizedPremium * gaRate;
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
    totalFmcCharge,
    totalMortalityCharge,
    totalGstOnCharges,
    yearlyBreakdown,
  };
}

function computeIndexPlusIrrPct(
  mode: IndexPlusMode,
  policyTerm: number,
  installmentPremium: number,
  finalValue: number
): number {
  if (finalValue <= 0 || installmentPremium <= 0) return 0;
  const flows: { t: number; amount: number }[] = [];
  for (let y = 1; y <= policyTerm; y++) {
    for (let m = 1; m <= 12; m++) {
      if (isIndexPlusDueMonth(mode, m)) {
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

export function calculateIndexPlus(input: IndexPlusInput): IndexPlusResult {
  const mode: IndexPlusMode = input.mode;
  const channel: IndexPlusChannel = input.channel;
  const fundId: IndexPlusFundId = input.fundId ?? 'flexi-growth';

  const entryAge = Math.min(PLAN_873_MAX_AGE, Math.max(PLAN_873_MIN_AGE, Math.round(input.entryAge)));
  const maxAllowedTermForAge = Math.min(PLAN_873_MAX_TERM, PLAN_873_MAX_MATURITY_AGE - entryAge);
  const minAllowedTermForAge = Math.max(PLAN_873_MIN_TERM, 18 - entryAge);
  const policyTerm = Math.min(
    maxAllowedTermForAge,
    Math.max(minAllowedTermForAge, Math.round(input.policyTerm))
  );
  const maturityAge = entryAge + policyTerm;

  const minReq = INDEX_PLUS_MIN_PREMIUM[mode];
  const installmentPremium = Math.max(minReq, Math.round(input.installmentPremium));
  const annualizedPremium = installmentPremium * INDEX_PLUS_INSTALLMENTS_PER_YEAR[mode];

  const sumAssuredMultiple: 10 | 7 = entryAge <= 50 ? 10 : 7;
  const basicSumAssured = annualizedPremium * sumAssuredMultiple;
  const grossReturnPct = Math.min(15, Math.max(0, Number(input.grossReturnPct)));
  const chargeGstRate = Math.max(0, input.chargeGstRate ?? 0);

  const mainSim = simulateIndexPlus(
    entryAge,
    policyTerm,
    mode,
    channel,
    installmentPremium,
    annualizedPremium,
    basicSumAssured,
    grossReturnPct,
    chargeGstRate
  );
  const oldGstSim = simulateIndexPlus(
    entryAge,
    policyTerm,
    mode,
    channel,
    installmentPremium,
    annualizedPremium,
    basicSumAssured,
    grossReturnPct,
    PLAN_873_OLD_GST_RATE
  );

  const fundValueBeforeMortalityRefund = Math.round(mainSim.fundValue);
  const mortalityRefundAtMaturity = Math.round(mainSim.totalMortalityCharge);
  const finalMaturityValue = fundValueBeforeMortalityRefund + mortalityRefundAtMaturity;

  const old18GstFinalMaturityValue =
    Math.round(oldGstSim.fundValue) + Math.round(oldGstSim.totalMortalityCharge);
  const gstZeroReformBoost = Math.max(0, finalMaturityValue - old18GstFinalMaturityValue);

  const totalPremiumPaid = Math.round(mainSim.totalPremiumPaid);
  const netGain = finalMaturityValue - totalPremiumPaid;
  const netIrrPct = computeIndexPlusIrrPct(mode, policyTerm, installmentPremium, finalMaturityValue);

  let isTaxFree1010D = false;
  let taxStatusReason = '';
  if (sumAssuredMultiple === 7) {
    isTaxFree1010D = false;
    taxStatusReason =
      'Entry age > 50 gets 7× Sum Assured, which fails the 10% Sum Assured rule under Section 10(10D); maturity gains are taxable.';
  } else if (annualizedPremium > PLAN_873_ULIP_TAX_CAP) {
    isTaxFree1010D = false;
    taxStatusReason =
      'Annualized premium exceeds the ₹2,50,000 ULIP aggregate limit (post-Feb 2021); maturity gains are taxable as capital gains.';
  } else {
    isTaxFree1010D = true;
    taxStatusReason =
      '10× Sum Assured with Annualized Premium ≤ ₹2,50,000 qualifies for Section 10(10D) tax-free maturity (subject to aggregate ULIP cap).';
  }

  return {
    planNo: PLAN_873_NO,
    uin: PLAN_873_UIN,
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
    maxAllowedTermForAge,
    yearlyBreakdown: mainSim.yearlyBreakdown,
  };
}
