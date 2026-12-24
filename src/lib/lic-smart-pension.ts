/**
 * Pure TypeScript calculation engine for LIC's Smart Pension (Plan No. 879)
 * Active UIN: 512N386V01 | Launched: 18 February 2025
 * Type: Non-Linked, Non-Participating, Individual/Group, Savings, Single-Premium Immediate Annuity Plan.
 *
 * ACCURACY & ZERO-FABRICATION NOTES (researched December 2026):
 * - LIC does NOT publish the full proprietary (Age 18–100 x 20 Options x Purchase Price Slab) rate book publicly.
 * - Verified official brochure sample figure:
 *     Purchase Price ₹10,00,000 | Entry Age 60 (completed) | Option A (Single Life, no ROP) | Yearly mode in arrears
 *     -> ₹85,000 per year (8.50% gross yield), excl. taxes.
 * - For all other options/ages, we NEVER fabricate official LIC rates. Users can:
 *     1) Paste their exact yearly annuity from an official licindia.in / LIC branch quote, OR
 *     2) Adjust an explicit "Assumed Base Gross Annuity Rate (%)" input to model cashflows,
 *        post-tax pension, simple 3%/6% escalation (C1/C2/H1/H2/I1/I2), staged capital refunds (D, E1–E5),
 *        and the 5-year Liquidity Option partial withdrawal (Options F & J, up to 60% of Purchase Price).
 * - Channel incentives (Online Direct +2.5% vs NPS Subscriber +3.0%) are mutually exclusive per brochure rules.
 * - GST: 0% on individual single-premium immediate annuity policies effective 22 September 2025
 *   (reduced from the earlier 1.8% = 18% on 10% of single premium).
 * - Income tax: Annuity payouts are taxable at the annuitant's income-tax slab rate in the year of receipt.
 */

export type SmartPensionOptionId =
  | 'A'
  | 'B1'
  | 'B2'
  | 'B3'
  | 'B4'
  | 'C1'
  | 'C2'
  | 'D'
  | 'E1'
  | 'E2'
  | 'E3'
  | 'E4'
  | 'E5'
  | 'F'
  | 'G1'
  | 'G2'
  | 'H1'
  | 'H2'
  | 'I1'
  | 'I2'
  | 'J';

export type SmartPensionMode = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';
export type SmartPensionIncentive = 'none' | 'online' | 'nps';

export const PLAN_879_NO = '879';
export const PLAN_879_UIN = '512N386V01';
export const PLAN_879_MIN_AGE = 18;
export const PLAN_879_MIN_PURCHASE_PRICE = 100000; // ₹1,00,000 standard minimum (₹50,000 special Divyangjan case)
export const PLAN_879_OLD_GST_RATE = 0.018; // Pre-22 Sep 2025: 1.8% single-premium annuity GST
export const PLAN_879_BROCHURE_SAMPLE_10L_AGE60_OPTION_A = 85000; // Verified official brochure sample (₹85,000/yr)
export const PLAN_879_LIQUIDITY_MAX_PCT = 60; // Max aggregate partial withdrawal % under Options F & J after 5 yrs
export const PLAN_879_LIQUIDITY_LOCKIN_YEARS = 5;

export const MIN_ANNUITY_BY_MODE: Record<SmartPensionMode, number> = {
  yearly: 12000,
  'half-yearly': 6000,
  quarterly: 3000,
  monthly: 1000,
};

const MODE_DIVISOR: Record<SmartPensionMode, number> = {
  yearly: 1,
  'half-yearly': 2,
  quarterly: 4,
  monthly: 12,
};

export const SCSS_RATE_PCT = 8.2;
export const SCSS_MAX_CORPUS = 3000000; // ₹30L
export const POMIS_RATE_PCT = 7.4;
export const POMIS_MAX_SINGLE = 900000; // ₹9L
export const POMIS_MAX_JOINT = 1500000; // ₹15L

export interface SmartPensionOptionMeta {
  id: SmartPensionOptionId;
  group: 'Single Life' | 'Joint Life';
  shortName: string;
  description: string;
  isJoint: boolean;
  maxEntryAge: number;
  guaranteedYears: number; // 5/10/15/20 for B1–B4, else 0
  simpleIncreasePct: number; // 3 or 6 for C1/C2/H1/H2/I1/I2, else 0
  ropType: 'none' | 'full_on_death' | 'balance_on_death' | 'milestone_age' | 'annual_76_95';
  milestoneAge?: number; // 75 or 80 for E1–E4
  milestoneRopPct?: number; // 50 or 100 for E1–E4
  secondarySurvivorPct: number; // 50 or 100 for joint options, else 0
  liquidityAndLoanAllowed: boolean; // Options F & J
  advancedAnnuityAllowed: boolean; // Joint ROP Option J
  suggestedDefaultYieldPct: number; // Clearly labelled illustrative starting slider % (8.50% exact for Option A @ 60)
}

export const SMART_PENSION_OPTIONS: Record<SmartPensionOptionId, SmartPensionOptionMeta> = {
  A: {
    id: 'A',
    group: 'Single Life',
    shortName: 'Option A — Life Annuity',
    description: 'Fixed pension for life; stops on death with no return of purchase price.',
    isJoint: false,
    maxEntryAge: 85,
    guaranteedYears: 0,
    simpleIncreasePct: 0,
    ropType: 'none',
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 8.5,
  },
  B1: {
    id: 'B1',
    group: 'Single Life',
    shortName: 'Option B1 — 5Y Certain + Life',
    description: 'Guaranteed for 5 years (paid to nominee if death occurs earlier), and for life thereafter.',
    isJoint: false,
    maxEntryAge: 85,
    guaranteedYears: 5,
    simpleIncreasePct: 0,
    ropType: 'none',
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 8.4,
  },
  B2: {
    id: 'B2',
    group: 'Single Life',
    shortName: 'Option B2 — 10Y Certain + Life',
    description: 'Guaranteed for 10 years regardless of survival, and for life thereafter.',
    isJoint: false,
    maxEntryAge: 85,
    guaranteedYears: 10,
    simpleIncreasePct: 0,
    ropType: 'none',
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 8.2,
  },
  B3: {
    id: 'B3',
    group: 'Single Life',
    shortName: 'Option B3 — 15Y Certain + Life',
    description: 'Guaranteed for 15 years regardless of survival, and for life thereafter.',
    isJoint: false,
    maxEntryAge: 85,
    guaranteedYears: 15,
    simpleIncreasePct: 0,
    ropType: 'none',
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 7.95,
  },
  B4: {
    id: 'B4',
    group: 'Single Life',
    shortName: 'Option B4 — 20Y Certain + Life',
    description: 'Guaranteed for 20 years regardless of survival, and for life thereafter.',
    isJoint: false,
    maxEntryAge: 85,
    guaranteedYears: 20,
    simpleIncreasePct: 0,
    ropType: 'none',
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 7.65,
  },
  C1: {
    id: 'C1',
    group: 'Single Life',
    shortName: 'Option C1 — Increasing +3%/yr',
    description: 'Life annuity increasing by simple 3% of initial annuity each policy year; no ROP.',
    isJoint: false,
    maxEntryAge: 85,
    guaranteedYears: 0,
    simpleIncreasePct: 3,
    ropType: 'none',
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 6.7,
  },
  C2: {
    id: 'C2',
    group: 'Single Life',
    shortName: 'Option C2 — Increasing +6%/yr',
    description: 'Life annuity increasing by simple 6% of initial annuity each policy year; no ROP.',
    isJoint: false,
    maxEntryAge: 85,
    guaranteedYears: 0,
    simpleIncreasePct: 6,
    ropType: 'none',
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 5.5,
  },
  D: {
    id: 'D',
    group: 'Single Life',
    shortName: 'Option D — Return of Balance PP',
    description: 'Life annuity; on death, remaining Purchase Price minus cumulative annuity paid is refunded.',
    isJoint: false,
    maxEntryAge: 85,
    guaranteedYears: 0,
    simpleIncreasePct: 0,
    ropType: 'balance_on_death',
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 7.8,
  },
  E1: {
    id: 'E1',
    group: 'Single Life',
    shortName: 'Option E1 — 50% ROP at Age 75',
    description: 'Life annuity + 50% of Purchase Price returned alive at age 75 (100% on death before 75, 50% after).',
    isJoint: false,
    maxEntryAge: 65,
    guaranteedYears: 0,
    simpleIncreasePct: 0,
    ropType: 'milestone_age',
    milestoneAge: 75,
    milestoneRopPct: 50,
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 6.1,
  },
  E2: {
    id: 'E2',
    group: 'Single Life',
    shortName: 'Option E2 — 100% ROP at Age 75',
    description: 'Life annuity + 100% of Purchase Price returned alive at age 75 (or on earlier death); pension continues.',
    isJoint: false,
    maxEntryAge: 65,
    guaranteedYears: 0,
    simpleIncreasePct: 0,
    ropType: 'milestone_age',
    milestoneAge: 75,
    milestoneRopPct: 100,
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 5.4,
  },
  E3: {
    id: 'E3',
    group: 'Single Life',
    shortName: 'Option E3 — 50% ROP at Age 80',
    description: 'Life annuity + 50% of Purchase Price returned alive at age 80 (100% on death before 80, 50% after).',
    isJoint: false,
    maxEntryAge: 70,
    guaranteedYears: 0,
    simpleIncreasePct: 0,
    ropType: 'milestone_age',
    milestoneAge: 80,
    milestoneRopPct: 50,
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 6.2,
  },
  E4: {
    id: 'E4',
    group: 'Single Life',
    shortName: 'Option E4 — 100% ROP at Age 80',
    description: 'Life annuity + 100% of Purchase Price returned alive at age 80 (or on earlier death); pension continues.',
    isJoint: false,
    maxEntryAge: 70,
    guaranteedYears: 0,
    simpleIncreasePct: 0,
    ropType: 'milestone_age',
    milestoneAge: 80,
    milestoneRopPct: 100,
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 5.7,
  },
  E5: {
    id: 'E5',
    group: 'Single Life',
    shortName: 'Option E5 — 5%/yr ROP (Ages 76–95)',
    description: 'Life annuity + 5% of Purchase Price refunded yearly from age 76 to 95 (remaining balance on death).',
    isJoint: false,
    maxEntryAge: 65,
    guaranteedYears: 0,
    simpleIncreasePct: 0,
    ropType: 'annual_76_95',
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 5.9,
  },
  F: {
    id: 'F',
    group: 'Single Life',
    shortName: 'Option F — Life + 100% ROP on Death',
    description: 'Lifelong pension + 100% Purchase Price returned to nominee on death. Eligible for Loan & 5-Yr Liquidity.',
    isJoint: false,
    maxEntryAge: 100,
    guaranteedYears: 0,
    simpleIncreasePct: 0,
    ropType: 'full_on_death',
    secondarySurvivorPct: 0,
    liquidityAndLoanAllowed: true,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 6.4,
  },
  G1: {
    id: 'G1',
    group: 'Joint Life',
    shortName: 'Option G1 — Joint (50% to Survivor)',
    description: '100% pension during primary life, then 50% to surviving secondary annuitant; no ROP.',
    isJoint: true,
    maxEntryAge: 85,
    guaranteedYears: 0,
    simpleIncreasePct: 0,
    ropType: 'none',
    secondarySurvivorPct: 50,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 7.8,
  },
  G2: {
    id: 'G2',
    group: 'Joint Life',
    shortName: 'Option G2 — Joint (100% to Survivor)',
    description: '100% pension continues as long as either annuitant is alive; stops after second death, no ROP.',
    isJoint: true,
    maxEntryAge: 85,
    guaranteedYears: 0,
    simpleIncreasePct: 0,
    ropType: 'none',
    secondarySurvivorPct: 100,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 7.3,
  },
  H1: {
    id: 'H1',
    group: 'Joint Life',
    shortName: 'Option H1 — Joint +3%/yr (50% Surv.)',
    description: 'Simple +3%/yr increasing pension during primary life, then 50% to surviving secondary annuitant.',
    isJoint: true,
    maxEntryAge: 85,
    guaranteedYears: 0,
    simpleIncreasePct: 3,
    ropType: 'none',
    secondarySurvivorPct: 50,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 6.2,
  },
  H2: {
    id: 'H2',
    group: 'Joint Life',
    shortName: 'Option H2 — Joint +6%/yr (50% Surv.)',
    description: 'Simple +6%/yr increasing pension during primary life, then 50% to surviving secondary annuitant.',
    isJoint: true,
    maxEntryAge: 85,
    guaranteedYears: 0,
    simpleIncreasePct: 6,
    ropType: 'none',
    secondarySurvivorPct: 50,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 5.1,
  },
  I1: {
    id: 'I1',
    group: 'Joint Life',
    shortName: 'Option I1 — Joint +3%/yr (100% Surv.)',
    description: 'Simple +3%/yr increasing pension with 100% continuing while either annuitant survives; no ROP.',
    isJoint: true,
    maxEntryAge: 85,
    guaranteedYears: 0,
    simpleIncreasePct: 3,
    ropType: 'none',
    secondarySurvivorPct: 100,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 5.8,
  },
  I2: {
    id: 'I2',
    group: 'Joint Life',
    shortName: 'Option I2 — Joint +6%/yr (100% Surv.)',
    description: 'Simple +6%/yr increasing pension with 100% continuing while either annuitant survives; no ROP.',
    isJoint: true,
    maxEntryAge: 85,
    guaranteedYears: 0,
    simpleIncreasePct: 6,
    ropType: 'none',
    secondarySurvivorPct: 100,
    liquidityAndLoanAllowed: false,
    advancedAnnuityAllowed: false,
    suggestedDefaultYieldPct: 4.8,
  },
  J: {
    id: 'J',
    group: 'Joint Life',
    shortName: 'Option J — Joint 100% + 100% ROP',
    description: '100% pension while either lives + 100% Purchase Price returned after last survivor. Loan, Liquidity & Advanced Annuity.',
    isJoint: true,
    maxEntryAge: 85,
    guaranteedYears: 0,
    simpleIncreasePct: 0,
    ropType: 'full_on_death',
    secondarySurvivorPct: 100,
    liquidityAndLoanAllowed: true,
    advancedAnnuityAllowed: true,
    suggestedDefaultYieldPct: 6.3,
  },
};

export const SMART_PENSION_OPTION_LIST: SmartPensionOptionId[] = [
  'A',
  'B1',
  'B2',
  'B3',
  'B4',
  'C1',
  'C2',
  'D',
  'E1',
  'E2',
  'E3',
  'E4',
  'E5',
  'F',
  'G1',
  'G2',
  'H1',
  'H2',
  'I1',
  'I2',
  'J',
];

export interface SmartPensionInput {
  option: SmartPensionOptionId;
  entryAge: number;
  secondaryAge?: number;
  purchasePrice: number;
  mode?: SmartPensionMode;
  incentive?: SmartPensionIncentive; // 'none' | 'online' (+2.5%) | 'nps' (+3.0%) — mutually exclusive
  taxSlabPct?: number; // 0..30
  /** Exact annual annuity from user's official LIC quote. Overrides rate estimation. */
  quotedAnnualAnnuity?: number | null;
  /** User-adjustable assumed base gross annuity rate (%) when no official quote is entered. */
  assumedBaseRatePct?: number | null;
  /** Optional partial withdrawal simulation % (0..60) at end of Policy Year 5 for Options F & J. */
  liquidityWithdrawalPctAtYr5?: number;
}

export interface SmartPensionYearRow {
  year: number;
  age: number;
  grossAnnuity: number;
  postTaxAnnuity: number;
  aliveCapitalRefund: number; // Milestone refunds (E1–E5) or simulated Yr-5 liquidity withdrawal (F/J)
  cumulativePostTaxCash: number;
  deathBenefitIfClaimAtYearEnd: number;
}

export interface SmartPensionResult {
  planNo: typeof PLAN_879_NO;
  uin: typeof PLAN_879_UIN;
  option: SmartPensionOptionId;
  optionMeta: SmartPensionOptionMeta;
  entryAge: number;
  secondaryAge: number | null;
  purchasePrice: number;
  mode: SmartPensionMode;
  incentive: SmartPensionIncentive;
  incentiveBoostPct: number;
  taxSlabPct: number;

  // Source transparency flags
  isOfficialBrochureSample: boolean;
  isUserQuote: boolean;
  baseRatePctUsed: number;
  effectiveYear1YieldPct: number;

  // Year-1 payout numbers
  year1GrossAnnualAnnuity: number;
  year1PostTaxAnnualAnnuity: number;
  year1PostTaxYieldPct: number;
  periodicGrossInstallment: number;
  periodicPostTaxInstallment: number;
  monthlyGrossEquivalent: number;
  monthlyPostTaxEquivalent: number;
  meetsMinAnnuity: boolean;
  minAnnuityForMode: number;

  // GST
  gstAmount: 0;
  old18GstSaved: number;

  // Liquidity / Loan indicators (Options F & J)
  liquidityAndLoanAllowed: boolean;
  maxLiquidityWithdrawalCap60Pct: number;
  simulatedWithdrawalPct: number;
  simulatedWithdrawalAmountYr5: number;
  postWithdrawalGrossAnnualAnnuity: number;
  maxLoanInterestCapAnnual: number; // 50% of Year-1 annual annuity

  // Benchmarks (SCSS & POMIS)
  scssEligibleCorpus: number;
  scssAnnualGross: number;
  scssAnnualPostTax: number;
  pomisEligibleCorpus: number;
  pomisAnnualGross: number;
  pomisAnnualPostTax: number;

  projection: SmartPensionYearRow[];
}

export function getIncentiveBoostPct(incentive: SmartPensionIncentive): number {
  if (incentive === 'nps') return 3.0;
  if (incentive === 'online') return 2.5;
  return 0;
}

export function calculateSmartPension(input: SmartPensionInput): SmartPensionResult {
  const optionMeta = SMART_PENSION_OPTIONS[input.option] ?? SMART_PENSION_OPTIONS.A;
  const entryAge = Math.max(
    PLAN_879_MIN_AGE,
    Math.min(optionMeta.maxEntryAge, Math.floor(Number.isFinite(input.entryAge) ? input.entryAge : 60))
  );
  const secondaryAge = optionMeta.isJoint
    ? Math.max(
        PLAN_879_MIN_AGE,
        Math.min(
          optionMeta.maxEntryAge,
          Math.floor(Number.isFinite(input.secondaryAge) ? (input.secondaryAge as number) : Math.max(18, entryAge - 3))
        )
      )
    : null;

  const purchasePrice = Math.max(
    PLAN_879_MIN_PURCHASE_PRICE,
    Math.round(Number.isFinite(input.purchasePrice) ? input.purchasePrice : 1000000)
  );
  const mode: SmartPensionMode = input.mode && MODE_DIVISOR[input.mode] ? input.mode : 'yearly';
  const incentive: SmartPensionIncentive =
    input.incentive === 'online' || input.incentive === 'nps' ? input.incentive : 'none';
  const incentiveBoostPct = getIncentiveBoostPct(incentive);
  const taxSlabPct = Math.max(0, Math.min(30, Number.isFinite(input.taxSlabPct) ? (input.taxSlabPct as number) : 0));

  const isUserQuote =
    typeof input.quotedAnnualAnnuity === 'number' &&
    Number.isFinite(input.quotedAnnualAnnuity) &&
    input.quotedAnnualAnnuity > 0;

  const baseRatePctUsed =
    typeof input.assumedBaseRatePct === 'number' &&
    Number.isFinite(input.assumedBaseRatePct) &&
    input.assumedBaseRatePct > 0
      ? Math.min(20, Math.max(1, Number(input.assumedBaseRatePct.toFixed(2))))
      : optionMeta.suggestedDefaultYieldPct;

  const isOfficialBrochureSample =
    !isUserQuote &&
    optionMeta.id === 'A' &&
    entryAge === 60 &&
    purchasePrice === 1000000 &&
    mode === 'yearly' &&
    incentive === 'none' &&
    baseRatePctUsed === 8.5;

  let year1GrossAnnualAnnuity: number;
  if (isUserQuote) {
    year1GrossAnnualAnnuity = Math.round(input.quotedAnnualAnnuity as number);
  } else if (isOfficialBrochureSample) {
    year1GrossAnnualAnnuity = PLAN_879_BROCHURE_SAMPLE_10L_AGE60_OPTION_A;
  } else {
    const boostedRatePct = baseRatePctUsed * (1 + incentiveBoostPct / 100);
    year1GrossAnnualAnnuity = Math.round((purchasePrice * boostedRatePct) / 100);
  }

  const effectiveYear1YieldPct = Number(((year1GrossAnnualAnnuity / purchasePrice) * 100).toFixed(2));
  const year1PostTaxAnnualAnnuity = Math.round(year1GrossAnnualAnnuity * (1 - taxSlabPct / 100));
  const year1PostTaxYieldPct = Number(((year1PostTaxAnnualAnnuity / purchasePrice) * 100).toFixed(2));

  const divisor = MODE_DIVISOR[mode];
  const periodicGrossInstallment = Math.round(year1GrossAnnualAnnuity / divisor);
  const periodicPostTaxInstallment = Math.round(year1PostTaxAnnualAnnuity / divisor);
  const monthlyGrossEquivalent = Math.round(year1GrossAnnualAnnuity / 12);
  const monthlyPostTaxEquivalent = Math.round(year1PostTaxAnnualAnnuity / 12);

  const minAnnuityForMode = MIN_ANNUITY_BY_MODE[mode];
  const meetsMinAnnuity = periodicGrossInstallment >= minAnnuityForMode;

  const gstAmount: 0 = 0;
  const old18GstSaved = Math.round(purchasePrice * PLAN_879_OLD_GST_RATE);

  // Liquidity Option simulator (Options F & J after 5 completed policy years, up to 60% of Purchase Price)
  const liquidityAndLoanAllowed = optionMeta.liquidityAndLoanAllowed;
  const maxLiquidityWithdrawalCap60Pct = liquidityAndLoanAllowed
    ? Math.round((purchasePrice * PLAN_879_LIQUIDITY_MAX_PCT) / 100)
    : 0;
  const rawSimPct = Number.isFinite(input.liquidityWithdrawalPctAtYr5)
    ? (input.liquidityWithdrawalPctAtYr5 as number)
    : 0;
  const simulatedWithdrawalPct = liquidityAndLoanAllowed
    ? Math.max(0, Math.min(PLAN_879_LIQUIDITY_MAX_PCT, rawSimPct))
    : 0;
  const simulatedWithdrawalAmountYr5 = Math.round((purchasePrice * simulatedWithdrawalPct) / 100);
  const postWithdrawalScale = 1 - simulatedWithdrawalPct / 100;
  const postWithdrawalGrossAnnualAnnuity = Math.round(year1GrossAnnualAnnuity * postWithdrawalScale);
  const maxLoanInterestCapAnnual = liquidityAndLoanAllowed ? Math.round(year1GrossAnnualAnnuity * 0.5) : 0;

  // Benchmarks (SCSS 8.2% up to ₹30L; POMIS 7.4% up to ₹9L single / ₹15L joint)
  const scssEligibleCorpus = Math.min(purchasePrice, SCSS_MAX_CORPUS);
  const scssAnnualGross = Math.round((scssEligibleCorpus * SCSS_RATE_PCT) / 100);
  const scssAnnualPostTax = Math.round(scssAnnualGross * (1 - taxSlabPct / 100));

  const pomisCap = optionMeta.isJoint ? POMIS_MAX_JOINT : POMIS_MAX_SINGLE;
  const pomisEligibleCorpus = Math.min(purchasePrice, pomisCap);
  const pomisAnnualGross = Math.round((pomisEligibleCorpus * POMIS_RATE_PCT) / 100);
  const pomisAnnualPostTax = Math.round(pomisAnnualGross * (1 - taxSlabPct / 100));

  // 25-year cashflow & death-claim projection
  const horizonYears = Math.min(30, Math.max(20, 95 - entryAge + 1));
  const projection: SmartPensionYearRow[] = [];
  let cumulativeGrossPaid = 0;
  let cumulativePostTaxCash = 0;
  let cumulativeCapitalReturnedAlive = 0;

  for (let yr = 1; yr <= horizonYears; yr++) {
    const attainedAge = entryAge + yr;
    // Simple escalation (Options C1/C2/H1/H2/I1/I2): Year 1 = 100%, Year 2 = 100% + inc%, Year yr = 100% + (yr-1)*inc%
    const escalationFactor = 1 + ((yr - 1) * optionMeta.simpleIncreasePct) / 100;
    // If simulated Liquidity withdrawal happens at end of Year 5, Years 6+ scale down proportionally
    const liquidityFactor = yr > PLAN_879_LIQUIDITY_LOCKIN_YEARS ? postWithdrawalScale : 1;
    const grossAnnuity = Math.round(year1GrossAnnualAnnuity * escalationFactor * liquidityFactor);
    const postTaxAnnuity = Math.round(grossAnnuity * (1 - taxSlabPct / 100));
    cumulativeGrossPaid += grossAnnuity;

    let aliveCapitalRefund = 0;
    if (
      optionMeta.ropType === 'milestone_age' &&
      optionMeta.milestoneAge !== undefined &&
      optionMeta.milestoneRopPct !== undefined &&
      attainedAge === optionMeta.milestoneAge
    ) {
      aliveCapitalRefund = Math.round((purchasePrice * optionMeta.milestoneRopPct) / 100);
    } else if (optionMeta.ropType === 'annual_76_95' && attainedAge >= 76 && attainedAge <= 95) {
      aliveCapitalRefund = Math.round(purchasePrice * 0.05);
    } else if (liquidityAndLoanAllowed && yr === PLAN_879_LIQUIDITY_LOCKIN_YEARS && simulatedWithdrawalAmountYr5 > 0) {
      aliveCapitalRefund = simulatedWithdrawalAmountYr5;
    }

    cumulativeCapitalReturnedAlive += aliveCapitalRefund;
    cumulativePostTaxCash += postTaxAnnuity + aliveCapitalRefund;

    let deathBenefitIfClaimAtYearEnd = 0;
    if (optionMeta.ropType === 'full_on_death') {
      deathBenefitIfClaimAtYearEnd = Math.max(0, purchasePrice - cumulativeCapitalReturnedAlive);
    } else if (optionMeta.ropType === 'balance_on_death') {
      deathBenefitIfClaimAtYearEnd = Math.max(0, purchasePrice - cumulativeGrossPaid);
    } else if (optionMeta.ropType === 'milestone_age' || optionMeta.ropType === 'annual_76_95') {
      deathBenefitIfClaimAtYearEnd = Math.max(0, purchasePrice - cumulativeCapitalReturnedAlive);
    } else if (optionMeta.guaranteedYears > 0 && yr < optionMeta.guaranteedYears) {
      // Remaining guaranteed-period annuity installments payable to nominee
      deathBenefitIfClaimAtYearEnd = (optionMeta.guaranteedYears - yr) * grossAnnuity;
    }

    projection.push({
      year: yr,
      age: attainedAge,
      grossAnnuity,
      postTaxAnnuity,
      aliveCapitalRefund,
      cumulativePostTaxCash,
      deathBenefitIfClaimAtYearEnd,
    });
  }

  return {
    planNo: PLAN_879_NO,
    uin: PLAN_879_UIN,
    option: optionMeta.id,
    optionMeta,
    entryAge,
    secondaryAge,
    purchasePrice,
    mode,
    incentive,
    incentiveBoostPct,
    taxSlabPct,
    isOfficialBrochureSample,
    isUserQuote,
    baseRatePctUsed,
    effectiveYear1YieldPct,
    year1GrossAnnualAnnuity,
    year1PostTaxAnnualAnnuity,
    year1PostTaxYieldPct,
    periodicGrossInstallment,
    periodicPostTaxInstallment,
    monthlyGrossEquivalent,
    monthlyPostTaxEquivalent,
    meetsMinAnnuity,
    minAnnuityForMode,
    gstAmount,
    old18GstSaved,
    liquidityAndLoanAllowed,
    maxLiquidityWithdrawalCap60Pct,
    simulatedWithdrawalPct,
    simulatedWithdrawalAmountYr5,
    postWithdrawalGrossAnnualAnnuity,
    maxLoanInterestCapAnnual,
    scssEligibleCorpus,
    scssAnnualGross,
    scssAnnualPostTax,
    pomisEligibleCorpus,
    pomisAnnualGross,
    pomisAnnualPostTax,
    projection,
  };
}
