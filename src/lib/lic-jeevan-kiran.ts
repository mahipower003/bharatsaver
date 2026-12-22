/**
 * Pure TypeScript calculation engine for LIC's Jeevan Kiran (Plan No. 870)
 * UIN: 512N353V01 | Launched: 27 July 2023 | WITHDRAWN: 1 January 2025
 * Type: Non-linked, non-participating, individual savings-cum-term Return-of-Premium (TROP) plan.
 *
 * ACCURACY & HONESTY NOTES:
 * - Plan 870 is CLOSED to new sales since 1 January 2025 (no direct 1-to-1 successor named on
 *   LIC's withdrawn plans list). This engine serves existing policyholders verifying maturity,
 *   5-year settlement installments, and renewal GST (0% eff. 22 Sep 2025), plus buyers
 *   evaluating TROP vs Pure Term + Invest the Difference (BTID) math.
 * - LIC does NOT publish the full proprietary rate book online; all premium inputs are
 *   clearly labelled user-editable figures (from an existing policy bond or pure-term quote).
 * - Historical GST on Jeevan Kiran (classified as a savings life plan): 4.5% Year 1 / 2.25%
 *   renewal (pre-22 Sep 2025). Renewals due/paid on or after 22 Sep 2025 carry 0% GST.
 *   Earlier GST paid is NOT refunded at maturity.
 */

export type JeevanKiranPptType = 'regular' | 'single';

export const PLAN_870_NO = '870';
export const PLAN_870_UIN = '512N353V01';
export const PLAN_870_LAUNCH_DATE = '2023-07-27';
export const PLAN_870_WITHDRAWN_DATE = '2025-01-01';
export const PLAN_870_MIN_ENTRY_AGE = 18;
export const PLAN_870_MAX_ENTRY_AGE = 65;
export const PLAN_870_MIN_MATURITY_AGE = 28;
export const PLAN_870_MAX_MATURITY_AGE = 80;
export const PLAN_870_MIN_TERM = 10;
export const PLAN_870_MAX_TERM = 40;
export const PLAN_870_MIN_SA = 1500000; // ₹15,00,000
export const PLAN_870_SA_STEP = 100000; // ₹1,00,000 multiples
export const PLAN_870_OLD_GST_YR1 = 0.045; // Historical savings life plan Year 1 GST
export const PLAN_870_OLD_GST_RENEWAL = 0.0225; // Historical savings life plan renewal GST
export const PLAN_870_SETTLEMENT_YEARS = 5; // Official 5-year settlement option

export function isValidJeevanKiranSa(sumAssured: number): boolean {
  if (sumAssured < PLAN_870_MIN_SA) return false;
  return sumAssured % PLAN_870_SA_STEP === 0;
}

export function getJeevanKiranTermBounds(entryAge: number): {
  minTerm: number;
  maxTerm: number;
  valid: boolean;
} {
  const minTerm = Math.max(PLAN_870_MIN_TERM, PLAN_870_MIN_MATURITY_AGE - entryAge);
  const maxTerm = Math.min(PLAN_870_MAX_TERM, PLAN_870_MAX_MATURITY_AGE - entryAge);
  return { minTerm, maxTerm, valid: minTerm <= maxTerm };
}

export interface JeevanKiranInput {
  pptType: JeevanKiranPptType;
  entryAge: number; // 18-65
  policyTerm: number; // 10-40 (maturity 28-80)
  sumAssured: number; // min ₹15,00,000
  jeevanKiranBasePremium: number; // annual (Regular) or one-time (Single), excl. GST & riders
  pureTermBasePremium: number; // comparable pure term annual/single premium for BTID check
  alternativeReturnPct?: number; // e.g., 7.1% PPF, 10% balanced, 12% equity SIP
  inflationPct?: number; // default 6% for real purchasing power
  issueYear?: number; // 2023 or 2024 (Plan 870 was open Jul 2023 – Dec 2024)
  historicalGstYearsPaid?: number; // Regular: years paid before 22 Sep 2025 (default 2)
  riderAnnualPremium?: number; // optional rider premium (NOT refunded at maturity!)
  settlementRatePct?: number; // illustrative annual interest rate for 5-yr settlement option
}

export interface JeevanKiranYearlyRow {
  policyYear: number;
  calendarYear: number;
  age: number;
  ropPremiumPaid: number;
  ropCumulativeBase: number;
  pureTermPremiumPaid: number;
  extraInvestedThisYear: number;
  btidCorpusEndOfYear: number;
  deathBenefit: number;
}

export interface JeevanKiranResult {
  planNo: typeof PLAN_870_NO;
  uin: typeof PLAN_870_UIN;
  status: 'WITHDRAWN';
  withdrawnDate: typeof PLAN_870_WITHDRAWN_DATE;
  pptType: JeevanKiranPptType;
  entryAge: number;
  policyTerm: number;
  maturityAge: number;
  maturityYear: number;
  sumAssured: number;
  saValid: boolean;

  ropBasePremium: number;
  pureTermBasePremium: number;
  riderAnnualPremium: number;
  extraPremiumPerPayment: number;
  totalRopBasePaid: number;
  totalRiderPaidUnrefunded: number;
  totalPureTermPaid: number;

  historicalGstPaidUnrefunded: number;
  futureGstSavedPerRenewal: number;
  futureGstSavedTotal: number;
  totalCashOutOfPocketInclHistGst: number;

  guaranteedMaturityBenefit: number; // 100% of total base premiums paid (excl. riders/extras/GST)
  nominalProfitOnBase: number; // 0
  realMaturityValue: number; // inflation-adjusted purchasing power
  realLossPercent: number;

  deathMultipleFloor: number; // 7x AP or 1.25x Single
  peakDeathBenefit: number;
  loanAvailable: false;
  surrenderMinYears: number; // 2 (Regular), 0/anytime (Single)

  btidCorpusAtMaturity: number;
  btidAdvantageOverRop: number;
  costMultiplierVsPureTerm: number;

  settlementYears: typeof PLAN_870_SETTLEMENT_YEARS;
  settlementAnnualPrincipalFloor: number;
  settlementAnnualEstWithRate: number;
  settlementMonthlyEstWithRate: number;

  yearlySchedule: JeevanKiranYearlyRow[];
}

export function calculateJeevanKiran(input: JeevanKiranInput): JeevanKiranResult {
  const pptType: JeevanKiranPptType = input.pptType;
  const entryAge = Math.min(PLAN_870_MAX_ENTRY_AGE, Math.max(PLAN_870_MIN_ENTRY_AGE, Math.round(input.entryAge)));
  const bounds = getJeevanKiranTermBounds(entryAge);
  const policyTerm = Math.min(bounds.maxTerm, Math.max(bounds.minTerm, Math.round(input.policyTerm)));
  const maturityAge = entryAge + policyTerm;
  const issueYear = Math.min(2024, Math.max(2023, Math.round(input.issueYear ?? 2024)));
  const maturityYear = issueYear + policyTerm;

  const sumAssured = Math.max(PLAN_870_MIN_SA, Math.round(input.sumAssured));
  const saValid = isValidJeevanKiranSa(sumAssured);

  const ropBasePremium = Math.max(1000, Math.round(input.jeevanKiranBasePremium));
  const pureTermBasePremium = Math.max(0, Math.round(input.pureTermBasePremium));
  const riderAnnualPremium = Math.max(0, Math.round(input.riderAnnualPremium ?? 0));
  const altRate = Math.max(0, Math.min(20, input.alternativeReturnPct ?? 7.1)) / 100;
  const inflRate = Math.max(0, Math.min(12, input.inflationPct ?? 6)) / 100;
  const settlementRate = Math.max(0, Math.min(10, input.settlementRatePct ?? 0)) / 100;

  const extraPremiumPerPayment = Math.max(0, ropBasePremium - pureTermBasePremium);
  const paymentsCount = pptType === 'single' ? 1 : policyTerm;
  const totalRopBasePaid = ropBasePremium * paymentsCount;
  const totalPureTermPaid = pureTermBasePremium * paymentsCount;
  const totalRiderPaidUnrefunded = riderAnnualPremium * paymentsCount;

  // Historical GST (4.5% Yr 1, 2.25% renewals before 22 Sep 2025); 0% on renewals from 22 Sep 2025+
  let historicalGstPaidUnrefunded = 0;
  let futureGstSavedPerRenewal = 0;
  let futureGstSavedTotal = 0;
  if (pptType === 'single') {
    historicalGstPaidUnrefunded = Math.round(ropBasePremium * PLAN_870_OLD_GST_YR1);
  } else {
    const histYrs = Math.min(policyTerm, Math.max(0, Math.round(input.historicalGstYearsPaid ?? 2)));
    for (let y = 1; y <= histYrs; y++) {
      const rate = y === 1 ? PLAN_870_OLD_GST_YR1 : PLAN_870_OLD_GST_RENEWAL;
      historicalGstPaidUnrefunded += Math.round(ropBasePremium * rate);
    }
    const remainingRenewals = Math.max(0, policyTerm - histYrs);
    futureGstSavedPerRenewal = Math.round(ropBasePremium * PLAN_870_OLD_GST_RENEWAL);
    futureGstSavedTotal = futureGstSavedPerRenewal * remainingRenewals;
  }

  const totalCashOutOfPocketInclHistGst =
    totalRopBasePaid + totalRiderPaidUnrefunded + historicalGstPaidUnrefunded;

  // Guaranteed ROP Maturity: strictly 100% of total base premiums paid (excl. riders, extras, GST)
  const guaranteedMaturityBenefit = totalRopBasePaid;
  const nominalProfitOnBase = 0;
  const realMaturityValue = Math.round(guaranteedMaturityBenefit / Math.pow(1 + inflRate, policyTerm));
  const realLossPercent =
    guaranteedMaturityBenefit > 0
      ? Number((((guaranteedMaturityBenefit - realMaturityValue) / guaranteedMaturityBenefit) * 100).toFixed(1))
      : 0;

  const deathMultipleFloor =
    pptType === 'single'
      ? Math.round(ropBasePremium * 1.25)
      : Math.round(ropBasePremium * 7);

  const yearlySchedule: JeevanKiranYearlyRow[] = [];
  let ropCumulativeBase = 0;
  let btidCorpus = 0;
  let peakDeathBenefit = sumAssured;

  for (let yr = 1; yr <= policyTerm; yr++) {
    const isPayYear = pptType === 'single' ? yr === 1 : true;
    const ropPaid = isPayYear ? ropBasePremium : 0;
    const ptPaid = isPayYear ? pureTermBasePremium : 0;
    const extra = isPayYear ? extraPremiumPerPayment : 0;
    ropCumulativeBase += ropPaid;

    // Invest extra at beginning of policy year (annuity-due)
    btidCorpus = (btidCorpus + extra) * (1 + altRate);

    const pct105Floor = Math.round(ropCumulativeBase * 1.05);
    const deathBenefit =
      pptType === 'single'
        ? Math.max(sumAssured, deathMultipleFloor)
        : Math.max(sumAssured, deathMultipleFloor, pct105Floor);
    if (deathBenefit > peakDeathBenefit) peakDeathBenefit = deathBenefit;

    yearlySchedule.push({
      policyYear: yr,
      calendarYear: issueYear + yr - 1,
      age: entryAge + yr - 1,
      ropPremiumPaid: ropPaid,
      ropCumulativeBase,
      pureTermPremiumPaid: ptPaid,
      extraInvestedThisYear: extra,
      btidCorpusEndOfYear: Math.round(btidCorpus),
      deathBenefit,
    });
  }

  const btidCorpusAtMaturity = Math.round(btidCorpus);
  const btidAdvantageOverRop = btidCorpusAtMaturity - guaranteedMaturityBenefit;
  const costMultiplierVsPureTerm =
    pureTermBasePremium > 0 ? Number((ropBasePremium / pureTermBasePremium).toFixed(2)) : 0;

  // 5-year settlement option (advance installments)
  const settlementAnnualPrincipalFloor = Math.round(
    guaranteedMaturityBenefit / PLAN_870_SETTLEMENT_YEARS
  );
  let settlementAnnualEstWithRate = settlementAnnualPrincipalFloor;
  let settlementMonthlyEstWithRate = Math.round(guaranteedMaturityBenefit / (PLAN_870_SETTLEMENT_YEARS * 12));
  if (settlementRate > 0) {
    const afAnnual = ((1 - Math.pow(1 + settlementRate, -PLAN_870_SETTLEMENT_YEARS)) / settlementRate) * (1 + settlementRate);
    settlementAnnualEstWithRate = Math.round(guaranteedMaturityBenefit / afAnnual);
    const rm = Math.pow(1 + settlementRate, 1 / 12) - 1;
    const afMonthly = ((1 - Math.pow(1 + rm, -(PLAN_870_SETTLEMENT_YEARS * 12))) / rm) * (1 + rm);
    settlementMonthlyEstWithRate = Math.round(guaranteedMaturityBenefit / afMonthly);
  }

  return {
    planNo: PLAN_870_NO,
    uin: PLAN_870_UIN,
    status: 'WITHDRAWN',
    withdrawnDate: PLAN_870_WITHDRAWN_DATE,
    pptType,
    entryAge,
    policyTerm,
    maturityAge,
    maturityYear,
    sumAssured,
    saValid,
    ropBasePremium,
    pureTermBasePremium,
    riderAnnualPremium,
    extraPremiumPerPayment,
    totalRopBasePaid,
    totalRiderPaidUnrefunded,
    totalPureTermPaid,
    historicalGstPaidUnrefunded,
    futureGstSavedPerRenewal,
    futureGstSavedTotal,
    totalCashOutOfPocketInclHistGst,
    guaranteedMaturityBenefit,
    nominalProfitOnBase,
    realMaturityValue,
    realLossPercent,
    deathMultipleFloor,
    peakDeathBenefit,
    loanAvailable: false,
    surrenderMinYears: pptType === 'single' ? 0 : 2,
    btidCorpusAtMaturity,
    btidAdvantageOverRop,
    costMultiplierVsPureTerm,
    settlementYears: PLAN_870_SETTLEMENT_YEARS,
    settlementAnnualPrincipalFloor,
    settlementAnnualEstWithRate,
    settlementMonthlyEstWithRate,
    yearlySchedule,
  };
}
