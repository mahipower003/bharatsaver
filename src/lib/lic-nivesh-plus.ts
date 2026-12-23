/**
 * Pure TypeScript calculation engine for LIC's Nivesh Plus (Plan No. 749)
 * Active UIN: 512L317V02 | Non-Par, Single Premium, Linked, Life, Individual Savings Plan.
 *
 * OFFICIAL BROCHURE CONSTANTS (licindia.in):
 * - Policy Term: 10-25 yrs | Min Single Premium: ₹1,25,000 | No max limit.
 * - Option 1 (1.25x Single Premium): Entry Age 0 (90d) - 70 yrs | Max Maturity Age 85 yrs.
 * - Option 2 (10x Single Premium):   Entry Age 0 (90d) - 35 yrs | Max Maturity Age 50 yrs.
 * - Premium Allocation Charge: Offline 3.30% | Online 1.50% (one-time).
 * - Policy Admin Charge: Nil.
 * - FMC: 1.35% p.a. (active funds); 0.50% p.a. (Discontinued Policy Fund).
 * - Guaranteed Additions (% of Single Premium, if in-force):
 *   Y6: 3% | Y10: 4% | Y15: 5% | Y20: 6% | Y25: 7%.
 * - Partial Withdrawal (after 5-yr lock-in):
 *   Y6-10: 15% | Y11-15: 20% | Y16-20: 25% | Y21-25: 30% (min balance = Single Premium).
 * - GST on ULIP charges: 18% pre-22 Sep 2025 -> 0% effective 22 Sep 2025
 *   (Notification No. 16/2025-Central Tax (Rate)).
 * - Projections (4% / 8% / custom gross return) are ILLUSTRATIVE and NOT GUARANTEED.
 */

export type NiveshPlusOption = '1' | '2';
export type NiveshPlusChannel = 'online' | 'offline';
export type NiveshPlusFundId = 'bond' | 'secured' | 'balanced' | 'growth';

export const PLAN_749_NO = '749';
export const PLAN_749_UIN = '512L317V02';
export const PLAN_749_MIN_PREMIUM = 125000;
export const PLAN_749_MIN_TERM = 10;
export const PLAN_749_MAX_TERM = 25;
export const PLAN_749_FMC_ANNUAL = 0.0135;
export const PLAN_749_OLD_GST_RATE = 0.18;
export const PLAN_749_ULIP_TAX_CAP = 250000;

export interface NiveshPlusFund {
  id: NiveshPlusFundId;
  name: string;
  risk: string;
  equityRange: string;
  debtRange: string;
  moneyMarketRange: string;
  defaultGrossReturnPct: number;
}

export const NIVESH_PLUS_FUNDS: NiveshPlusFund[] = [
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

export const GUARANTEED_ADDITIONS_749: Record<number, number> = {
  6: 0.03,
  10: 0.04,
  15: 0.05,
  20: 0.06,
  25: 0.07,
};

export function getAllocationChargeRate749(channel: NiveshPlusChannel): number {
  return channel === 'online' ? 0.015 : 0.033;
}

export function getGuaranteedAdditionRate749(policyYear: number): number {
  return GUARANTEED_ADDITIONS_749[policyYear] ?? 0;
}

export function getPartialWithdrawalCapPct749(policyYear: number): number {
  if (policyYear < 6) return 0;
  if (policyYear <= 10) return 15;
  if (policyYear <= 15) return 20;
  if (policyYear <= 20) return 25;
  return 30;
}

/**
 * Illustrative annual mortality rate per ₹1,000 Sum at Risk (IALM 2012-14 Ult. approximation).
 * Actual mortality charges are governed by LIC's official Plan 749 CIS/policy document.
 */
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

export interface NiveshPlusInput {
  entryAge: number;
  policyTerm: number;
  option: NiveshPlusOption;
  channel: NiveshPlusChannel;
  singlePremium: number;
  grossReturnPct: number;
  fundId?: NiveshPlusFundId;
  chargeGstRate?: number;
}

export interface NiveshPlusYearRow {
  year: number;
  age: number;
  guaranteedAddition: number;
  cumulativeGuaranteedAdditions: number;
  cumulativeFmcCharge: number;
  cumulativeMortalityCharge: number;
  fundValue: number;
  deathBenefit: number;
}

export interface NiveshPlusResult {
  planNo: typeof PLAN_749_NO;
  uin: typeof PLAN_749_UIN;
  entryAge: number;
  maturityAge: number;
  policyTerm: number;
  option: NiveshPlusOption;
  channel: NiveshPlusChannel;
  fundId: NiveshPlusFundId;
  singlePremium: number;
  basicSumAssured: number;
  grossReturnPct: number;

  allocationCharge: number;
  netInvestedAtStart: number;
  totalGuaranteedAdditions: number;
  totalFmcCharge: number;
  totalMortalityCharge: number;
  totalGstOnCharges: number;
  finalFundValue: number;
  netGain: number;
  netCagrPct: number;

  old18GstFinalFundValue: number;
  gstZeroReformBoost: number;

  isTaxFree1010D: boolean;
  taxStatusReason: string;
  yearlyBreakdown: NiveshPlusYearRow[];
}

function simulateNiveshPlus(
  entryAge: number,
  policyTerm: number,
  option: NiveshPlusOption,
  channel: NiveshPlusChannel,
  singlePremium: number,
  basicSumAssured: number,
  grossReturnPct: number,
  chargeGstRate: number
) {
  const pacRate = getAllocationChargeRate749(channel);
  const allocationCharge = singlePremium * pacRate;
  const pacGst = allocationCharge * chargeGstRate;
  let fundValue = Math.max(0, singlePremium - allocationCharge - pacGst);

  const grossRate = Math.max(0, grossReturnPct) / 100;
  const grossMonthly = Math.pow(1 + grossRate, 1 / 12) - 1;
  const fmcEffectiveMonthly = (PLAN_749_FMC_ANNUAL * (1 + chargeGstRate)) / 12;

  let totalGuaranteedAdditions = 0;
  let totalFmcCharge = 0;
  let totalMortalityCharge = 0;
  let totalGstOnCharges = pacGst;

  const yearlyBreakdown: NiveshPlusYearRow[] = [];

  for (let y = 1; y <= policyTerm; y++) {
    const attainedAge = entryAge + y - 1;
    const annualMortPer1000 = getIllustrativeAnnualMortalityPer1000(attainedAge);

    for (let m = 1; m <= 12; m++) {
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

    const gaRate = getGuaranteedAdditionRate749(y);
    let annualGA = 0;
    if (gaRate > 0) {
      annualGA = singlePremium * gaRate;
      totalGuaranteedAdditions += annualGA;
      fundValue += annualGA;
    }

    yearlyBreakdown.push({
      year: y,
      age: entryAge + y,
      guaranteedAddition: Math.round(annualGA),
      cumulativeGuaranteedAdditions: Math.round(totalGuaranteedAdditions),
      cumulativeFmcCharge: Math.round(totalFmcCharge),
      cumulativeMortalityCharge: Math.round(totalMortalityCharge),
      fundValue: Math.round(fundValue),
      deathBenefit: Math.round(Math.max(basicSumAssured, fundValue)),
    });
  }

  return {
    allocationCharge,
    netInvestedAtStart: singlePremium - allocationCharge - pacGst,
    totalGuaranteedAdditions,
    totalFmcCharge,
    totalMortalityCharge,
    totalGstOnCharges,
    fundValue,
    yearlyBreakdown,
  };
}

export function calculateNiveshPlus(input: NiveshPlusInput): NiveshPlusResult {
  const option: NiveshPlusOption = input.option;
  const channel: NiveshPlusChannel = input.channel;
  const fundId: NiveshPlusFundId = input.fundId ?? 'balanced';

  const maxEntry = option === '2' ? 35 : 70;
  const maxMaturity = option === '2' ? 50 : 85;
  const entryAge = Math.min(maxEntry, Math.max(0, Math.round(input.entryAge)));

  const maxTermForAge = Math.min(PLAN_749_MAX_TERM, maxMaturity - entryAge);
  const minTermForAge = Math.max(PLAN_749_MIN_TERM, 18 - entryAge);
  const policyTerm = Math.min(maxTermForAge, Math.max(minTermForAge, Math.round(input.policyTerm)));
  const maturityAge = entryAge + policyTerm;

  const singlePremium = Math.max(PLAN_749_MIN_PREMIUM, Math.round(input.singlePremium));
  const basicSumAssured = Math.round(singlePremium * (option === '2' ? 10 : 1.25));
  const grossReturnPct = Math.min(15, Math.max(0, Number(input.grossReturnPct)));
  const chargeGstRate = Math.max(0, input.chargeGstRate ?? 0);

  const mainSim = simulateNiveshPlus(
    entryAge,
    policyTerm,
    option,
    channel,
    singlePremium,
    basicSumAssured,
    grossReturnPct,
    chargeGstRate
  );
  const oldGstSim = simulateNiveshPlus(
    entryAge,
    policyTerm,
    option,
    channel,
    singlePremium,
    basicSumAssured,
    grossReturnPct,
    PLAN_749_OLD_GST_RATE
  );

  const finalFundValue = Math.round(mainSim.fundValue);
  const old18GstFinalFundValue = Math.round(oldGstSim.fundValue);
  const gstZeroReformBoost = Math.max(0, finalFundValue - old18GstFinalFundValue);
  const netGain = finalFundValue - singlePremium;
  const netCagrPct =
    finalFundValue > 0 && singlePremium > 0
      ? Number(((Math.pow(finalFundValue / singlePremium, 1 / policyTerm) - 1) * 100).toFixed(2))
      : 0;

  let isTaxFree1010D = false;
  let taxStatusReason = '';
  if (option === '1') {
    isTaxFree1010D = false;
    taxStatusReason =
      'Option 1 (1.25× Sum Assured) fails the 10% Sum Assured rule under Section 10(10D); maturity gains are taxable as capital gains.';
  } else if (singlePremium > PLAN_749_ULIP_TAX_CAP) {
    isTaxFree1010D = false;
    taxStatusReason =
      'Single Premium exceeds the ₹2,50,000 ULIP annual aggregate cap (post-Feb 2021); maturity gains are taxable as capital gains.';
  } else {
    isTaxFree1010D = true;
    taxStatusReason =
      'Option 2 (10× Sum Assured) with Single Premium ≤ ₹2,50,000 qualifies for Section 10(10D) tax-free maturity (subject to aggregate ULIP limit).';
  }

  return {
    planNo: PLAN_749_NO,
    uin: PLAN_749_UIN,
    entryAge,
    maturityAge,
    policyTerm,
    option,
    channel,
    fundId,
    singlePremium,
    basicSumAssured,
    grossReturnPct,
    allocationCharge: Math.round(mainSim.allocationCharge),
    netInvestedAtStart: Math.round(mainSim.netInvestedAtStart),
    totalGuaranteedAdditions: Math.round(mainSim.totalGuaranteedAdditions),
    totalFmcCharge: Math.round(mainSim.totalFmcCharge),
    totalMortalityCharge: Math.round(mainSim.totalMortalityCharge),
    totalGstOnCharges: Math.round(mainSim.totalGstOnCharges),
    finalFundValue,
    netGain,
    netCagrPct,
    old18GstFinalFundValue,
    gstZeroReformBoost,
    isTaxFree1010D,
    taxStatusReason,
    yearlyBreakdown: mainSim.yearlyBreakdown,
  };
}
