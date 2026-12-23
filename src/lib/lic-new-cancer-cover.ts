/**
 * Pure TypeScript calculation engine for LIC's New Cancer Cover (Plan 908 / legacy Plan 905)
 * Non-Linked, Non-Participating, Pure-Risk Fixed-Benefit Health Insurance Plan.
 *
 * OFFICIAL BROCHURE CONSTANTS (licindia.in):
 * - Entry Age: 18-65 yrs (Plan 908) | Policy Term: 10-15 yrs (908) / up to 30 yrs (legacy 905).
 * - Basic Sum Insured: ₹15,00,000 to ₹50,00,000 (908) / ₹10,00,000 to ₹50,00,000 (905).
 * - Option I (Level): Sum Insured stays constant.
 * - Option II (Increasing): +10% of Basic Sum Insured per year for first 5 years (up to 150%) or until 1st diagnosis.
 * - Early Stage Cancer: 25% of applicable Sum Insured + 3-year Premium Waiver.
 * - Major Stage Cancer: 100% of applicable Sum Insured (less any Early Stage claim) + full future Premium Waiver + 1% monthly income for 10 years (120 months).
 * - Waiting Period: 180 days | No Maturity Benefit | No Death Benefit | No Loan | No Surrender Value.
 * - GST: 0% effective 22 Sep 2025 (previously 18% on health insurance).
 * - Tax: Section 80D deduction.
 */

export type CancerCoverOption = 'I' | 'II';

export const PLAN_908_NO = '908';
export const PLAN_905_LEGACY_NO = '905';
export const PLAN_908_MIN_AGE = 18;
export const PLAN_908_MAX_AGE = 65;
export const PLAN_908_MIN_TERM = 10;
export const PLAN_908_MAX_TERM = 15;
export const PLAN_908_MIN_SI = 1500000;
export const PLAN_908_MAX_SI = 5000000;
export const PLAN_908_WAITING_DAYS = 180;
export const PLAN_908_OLD_GST_RATE = 0.18;

export interface CancerCoverInput {
  option: CancerCoverOption;
  entryAge: number;
  policyTerm: number;
  basicSumInsured: number;
  diagnosisYear?: number; // 1..policyTerm, for Option II applicable SI illustration
  quotedAnnualPremium?: number | null;
}

export interface CancerCoverResult {
  planNo: typeof PLAN_908_NO;
  legacyPlanNo: typeof PLAN_905_LEGACY_NO;
  option: CancerCoverOption;
  entryAge: number;
  policyTerm: number;
  basicSumAssured: number;
  applicableSumInsuredAtDiagnosis: number;

  earlyStageLumpSum: number;
  earlyStageWaiverYears: number;
  majorStageLumpSumDirect: number;
  majorStageLumpSumAfterEarly: number;
  majorStageMonthlyIncome: number;
  majorStageTotal10YrIncome: number;
  totalCombinedMaxBenefit: number;

  annualPremium: number | null;
  old18GstAnnualSaved: number | null;
  old18GstTotalSaved: number | null;
}

export function getApplicableSumInsured(
  option: CancerCoverOption,
  basicSumInsured: number,
  diagnosisYear: number
): number {
  if (option === 'I') return basicSumInsured;
  const completedYears = Math.max(0, Math.min(5, Math.floor(diagnosisYear) - 1));
  return Math.round(basicSumInsured * (1 + 0.1 * completedYears));
}

export function calculateNewCancerCover(input: CancerCoverInput): CancerCoverResult {
  const option: CancerCoverOption = input.option;
  const entryAge = Math.min(PLAN_908_MAX_AGE, Math.max(PLAN_908_MIN_AGE, Math.round(input.entryAge)));
  const policyTerm = Math.min(PLAN_908_MAX_TERM, Math.max(PLAN_908_MIN_TERM, Math.round(input.policyTerm)));
  const basicSumAssured = Math.min(
    PLAN_908_MAX_SI,
    Math.max(PLAN_908_MIN_SI, Math.round(input.basicSumInsured / 100000) * 100000)
  );
  const diagnosisYear = Math.min(policyTerm, Math.max(1, Math.round(input.diagnosisYear ?? 6)));
  const applicableSumInsuredAtDiagnosis = getApplicableSumInsured(option, basicSumAssured, diagnosisYear);

  const earlyStageLumpSum = Math.round(applicableSumInsuredAtDiagnosis * 0.25);
  const earlyStageWaiverYears = Math.min(3, Math.max(0, policyTerm - diagnosisYear));
  const majorStageLumpSumDirect = applicableSumInsuredAtDiagnosis;
  const majorStageLumpSumAfterEarly = Math.max(0, applicableSumInsuredAtDiagnosis - earlyStageLumpSum);
  const majorStageMonthlyIncome = Math.round(applicableSumInsuredAtDiagnosis * 0.01);
  const majorStageTotal10YrIncome = majorStageMonthlyIncome * 120;
  const totalCombinedMaxBenefit = applicableSumInsuredAtDiagnosis + majorStageTotal10YrIncome;

  const hasQuote =
    typeof input.quotedAnnualPremium === 'number' &&
    Number.isFinite(input.quotedAnnualPremium) &&
    input.quotedAnnualPremium > 0;
  const annualPremium = hasQuote ? Math.round(input.quotedAnnualPremium as number) : null;
  const old18GstAnnualSaved = annualPremium !== null ? Math.round(annualPremium * PLAN_908_OLD_GST_RATE) : null;
  const old18GstTotalSaved = old18GstAnnualSaved !== null ? old18GstAnnualSaved * policyTerm : null;

  return {
    planNo: PLAN_908_NO,
    legacyPlanNo: PLAN_905_LEGACY_NO,
    option,
    entryAge,
    policyTerm,
    basicSumAssured,
    applicableSumInsuredAtDiagnosis,
    earlyStageLumpSum,
    earlyStageWaiverYears,
    majorStageLumpSumDirect,
    majorStageLumpSumAfterEarly,
    majorStageMonthlyIncome,
    majorStageTotal10YrIncome,
    totalCombinedMaxBenefit,
    annualPremium,
    old18GstAnnualSaved,
    old18GstTotalSaved,
  };
}
