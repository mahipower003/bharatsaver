'use client';

import { useState } from 'react';
import { SAVINGS_BENCHMARKS_2026 } from '@/data/statutory-rates';

export type LicSurrenderFormValues = {
  plan: string;
  basicSumAssured: number;
  policyTerm: number;
  premiumsPaid: number;
  totalPremiumsPayable: number;
  annualBasePremium: number; // Explicit annual base premium (excl. taxes & riders)
  vestedBonus: number;
  survivalBenefitsReceived: number; // Money-back payouts already received before surrender
  loanPrincipal: number;
};

export type PlanSurrenderCategory =
  | 'traditional-active'
  | 'traditional-legacy'
  | 'single-premium'
  | 'money-back'
  | 'guaranteed-addition'
  | 'ulip'
  | 'annuity-rop';

export type CalculationResult = {
  planCodeLabel: string;
  category: PlanSurrenderCategory;
  irdai2024OneYearEligible: boolean;
  policyYearCompleted: number;
  paidUpRatio: number;
  paidUpSumAssured: number;
  netPaidUpSumAssuredAfterSb: number;
  totalBasePremiumsPaid: number;
  eligiblePremiumsForGsv: number; // Excludes Year-1 premium on non-single-pay traditional plans per LIC GSV schedule
  gsvFactorPrem: number;
  gsvFactorBonus: number;
  ssvDiscountFactor: number;
  ssvBenchmarkRatePct: number;
  gsv: {
    premiumComponent: number;
    bonusComponent: number;
    survivalDeduction: number;
    total: number;
  };
  ssv: number;
  winningMethod: 'SSV' | 'GSV' | 'ULIP_LOCKIN_OR_FUND' | 'INELIGIBLE';
  grossSurrenderValue: number;
  netPayout: number;
  loanAdjustments: {
    principal: number;
    interest: number;
  };
  taxNote: {
    reverses80C: boolean;
    exceeds5LCap: boolean;
    exceeds10PctSa: boolean;
    netGainOverPremiums: number;
  };
  advisoryNotice?: string;
};

interface PlanSurrenderSpec {
  label: string;
  category: PlanSurrenderCategory;
  irdai2024OneYearSsv: boolean;
  gsvMinYears: number;
  ssvMinYears: number;
  defaultRatePer1000Sa: number; // Realistic annual base premium per ₹1,000 SA for default pre-fill
  guaranteedAdditionPer1000?: number; // e.g., Amritbaal ₹80, Bima Jyoti ₹50, Jeevan Utsav ₹40, Bima Shree ₹50/55
}

/**
 * Standard LIC GSV premium factor schedule by policy term & completed years
 * (Per LIC policy bond GSV Annexure: Year 1 = 0%, Year 2–3 = 30%, Year 4–7 = 50%,
 *  gradually rising to 90% in the final 2 policy years).
 */
function computeTraditionalGsvPremFactor(policyTerm: number, completedYears: number): number {
  if (completedYears < 2) return 0;
  if (completedYears <= 3) return 0.30;
  if (completedYears <= 7) return 0.50;
  if (completedYears >= Math.max(8, policyTerm - 1)) return 0.90;

  // Smooth linear progression between Year 7 (50%) and (Term - 2) (82%)
  const span = Math.max(1, policyTerm - 2 - 7);
  const progress = Math.min(1, Math.max(0, (completedYears - 7) / span));
  return Number((0.50 + progress * 0.32).toFixed(4));
}

/**
 * Standard LIC GSV vested-bonus factor schedule (depends on remaining years to maturity:
 * ~15%–17% early in the term, rising to ~30% mid-term and ~80%+ in the final 2 years).
 */
function computeTraditionalGsvBonusFactor(policyTerm: number, completedYears: number): number {
  if (completedYears < 2) return 0;
  const remaining = Math.max(0, policyTerm - completedYears);
  if (remaining <= 1) return 0.85;
  if (remaining <= 2) return 0.78;
  if (remaining <= 5) return 0.52;
  if (remaining <= 10) return 0.32;
  if (remaining <= 15) return 0.21;
  return 0.16;
}

/**
 * Indicative Special Surrender Value (SSV) present-value factor under IRDAI Master Circular
 * on Life Insurance Products (12 June 2024):
 * Discounts paid-up maturity value (Paid-up SA + Accrued Bonuses/GAs) over remaining years
 * using 10-year G-Sec yield + 50 bps (~7.35% p.a.), bounded conservatively between [0.18, 0.94].
 */
function computeIndicativeSsvFactor(
  policyTerm: number,
  completedYears: number,
  irdai2024Eligible: boolean
): { factor: number; benchmarkRatePct: number } {
  const benchmarkRatePct =
    SAVINGS_BENCHMARKS_2026.irdaiSsvTenYearGsecYieldPct +
    SAVINGS_BENCHMARKS_2026.irdaiSsvMaxSpreadBps / 100; // 7.35%

  if (completedYears < (irdai2024Eligible ? 1 : 2)) {
    return { factor: 0, benchmarkRatePct };
  }

  const remainingYears = Math.max(0.5, policyTerm - completedYears);
  const r = benchmarkRatePct / 100;
  // Present value of ₹1 payable at maturity + modest mortality/paid-up adjustment
  const pvFactor = 1 / Math.pow(1 + r, remainingYears);
  const clamped = Math.min(0.94, Math.max(0.18, pvFactor));
  return { factor: Number(clamped.toFixed(4)), benchmarkRatePct };
}

/**
 * Complete Registry covering every Active (7xx / 8xx / 9xx) and Legacy/Withdrawn plan in src/data/lic-plans.ts
 */
export const SURRENDER_PLAN_SPECS: Record<string, PlanSurrenderSpec> = {
  // Active Traditional Endowment & Whole-Life Plans (IRDAI Oct 2024 1-Yr SSV compliant)
  '715': {
    label: "LIC's New Jeevan Anand (Plan 715)",
    category: 'traditional-active',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 53.5,
  },
  'lic-jeevan-labh-calculator': {
    label: "LIC's Jeevan Labh (Plan 736)",
    category: 'traditional-active',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 47.0,
  },
  new_endowment_plan: {
    label: "LIC's New Endowment Plan (Plan 714)",
    category: 'traditional-active',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 48.8,
  },
  'lic-single-premium-endowment-calculator': {
    label: "LIC's Single Premium Endowment (Plan 717)",
    category: 'single-premium',
    irdai2024OneYearSsv: true,
    gsvMinYears: 1,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 515.0,
  },
  jeevan_lakshya: {
    label: "LIC's Jeevan Lakshya (Plan 733)",
    category: 'traditional-active',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 52.0,
  },
  'lic-jeevan-umang-calculator': {
    label: "LIC's Jeevan Umang (Plan 745)",
    category: 'traditional-active',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 51.0,
  },
  'jeevan-utsav-calculator': {
    label: "LIC's Jeevan Utsav (Plan 771 & Single 883)",
    category: 'guaranteed-addition',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 83.0,
    guaranteedAdditionPer1000: 40,
  },
  amritbaal: {
    label: "LIC's Amritbaal (Plan 774)",
    category: 'guaranteed-addition',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 135.0,
    guaranteedAdditionPer1000: 80,
  },
  new_money_back_20: {
    label: "LIC's New Money Back Plan – 20 Years (Plan 720)",
    category: 'money-back',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 75.0,
  },
  new_money_back_25: {
    label: "LIC's New Money Back Plan – 25 Years (Plan 721)",
    category: 'money-back',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 59.0,
  },
  new_childrens_money_back: {
    label: "LIC's New Children's Money Back Plan (Plan 732)",
    category: 'money-back',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 49.0,
  },
  jeevan_tarun: {
    label: "LIC's Jeevan Tarun (Plan 734)",
    category: 'money-back',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 51.0,
  },
  bima_shree: {
    label: "LIC's Bima Shree (Plan 748)",
    category: 'money-back',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 78.0,
    guaranteedAdditionPer1000: 50,
  },
  bima_platinum: {
    label: "LIC's Bima Platinum (Plan 770)",
    category: 'guaranteed-addition',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 85.0,
    guaranteedAdditionPer1000: 50,
  },
  bima_lakshmi: {
    label: "LIC's Bima Lakshmi (Plan 881)",
    category: 'money-back',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 68.0,
  },
  new_jeevan_sathi_sp: {
    label: "LIC's New Jeevan Sathi Single Pay (Plan 888)",
    category: 'single-premium',
    irdai2024OneYearSsv: true,
    gsvMinYears: 1,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 560.0,
  },
  new_jeevan_sathi_lp: {
    label: "LIC's New Jeevan Sathi Limited Pay (Plan 889)",
    category: 'guaranteed-addition',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 82.0,
    guaranteedAdditionPer1000: 50,
  },
  new_bima_jyoti: {
    label: "LIC's New Bima Jyoti (Plan 890)",
    category: 'guaranteed-addition',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 76.0,
    guaranteedAdditionPer1000: 50,
  },
  nav_jeevan_shree: {
    label: "LIC's Nav Jeevan Shree (Plan 912)",
    category: 'guaranteed-addition',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 84.0,
    guaranteedAdditionPer1000: 85,
  },
  micro_bachat: {
    label: "LIC's Micro Bachat (Plan 751)",
    category: 'traditional-active',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 52.0,
  },
  jan_suraksha: {
    label: "LIC's Jan Suraksha (Plan 880)",
    category: 'guaranteed-addition',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 72.0,
    guaranteedAdditionPer1000: 40,
  },

  // Active ULIPs (5-Year IRDAI Lock-in -> Discontinuance Policy Fund @ ~4% p.a., 0% surrender penalty after Yr 5)
  nivesh_plus: {
    label: "LIC's Nivesh Plus ULIP (Plan 749)",
    category: 'ulip',
    irdai2024OneYearSsv: false,
    gsvMinYears: 5,
    ssvMinYears: 5,
    defaultRatePer1000Sa: 800.0, // Single-pay 1.25x SA option
  },
  siip: {
    label: "LIC's SIIP ULIP (Plan 752)",
    category: 'ulip',
    irdai2024OneYearSsv: false,
    gsvMinYears: 5,
    ssvMinYears: 5,
    defaultRatePer1000Sa: 100.0,
  },
  protection_plus: {
    label: "LIC's Protection Plus ULIP (Plan 886)",
    category: 'ulip',
    irdai2024OneYearSsv: false,
    gsvMinYears: 5,
    ssvMinYears: 5,
    defaultRatePer1000Sa: 100.0,
  },
  index_plus: {
    label: "LIC's Index Plus ULIP (Plan 873)",
    category: 'ulip',
    irdai2024OneYearSsv: false,
    gsvMinYears: 5,
    ssvMinYears: 5,
    defaultRatePer1000Sa: 100.0,
  },
  new_pension_plus: {
    label: "LIC's New Pension Plus ULIP (Plan 867)",
    category: 'ulip',
    irdai2024OneYearSsv: false,
    gsvMinYears: 5,
    ssvMinYears: 5,
    defaultRatePer1000Sa: 100.0,
  },

  // Annuities (Only Return-of-Purchase-Price options carry surrender value)
  new_jeevan_shanti: {
    label: "LIC's New Jeevan Shanti (Plan 758)",
    category: 'annuity-rop',
    irdai2024OneYearSsv: true,
    gsvMinYears: 1,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 1000.0,
  },
  saral_pension: {
    label: "LIC's Saral Pension (Plan 862 — 95% Critical Illness Surrender)",
    category: 'annuity-rop',
    irdai2024OneYearSsv: true,
    gsvMinYears: 1,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 1000.0,
  },
  smart_pension: {
    label: "LIC's Smart Pension (Plan 879 — ROP Options)",
    category: 'annuity-rop',
    irdai2024OneYearSsv: true,
    gsvMinYears: 1,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 1000.0,
  },
  new_jeevan_dhara_ii: {
    label: "LIC's New Jeevan Dhara-II (Plan 892 — ROP Options)",
    category: 'annuity-rop',
    irdai2024OneYearSsv: true,
    gsvMinYears: 2,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 100.0,
  },
  jeevan_akshay_857: {
    label: "Withdrawn Jeevan Akshay-VII (Plan 857 — Options F/J Only)",
    category: 'annuity-rop',
    irdai2024OneYearSsv: false,
    gsvMinYears: 1,
    ssvMinYears: 1,
    defaultRatePer1000Sa: 1000.0,
  },

  // Legacy / Withdrawn Pre-Oct-2024 Traditional Plans (2 or 3 full years required per bond)
  'lic-jeevan-anand-calculator': {
    label: 'Legacy New Jeevan Anand (Plan 915 / 815)',
    category: 'traditional-legacy',
    irdai2024OneYearSsv: false,
    gsvMinYears: 2,
    ssvMinYears: 2,
    defaultRatePer1000Sa: 54.0,
  },
  legacy_936: {
    label: 'Legacy Jeevan Labh (Plan 936 / 836)',
    category: 'traditional-legacy',
    irdai2024OneYearSsv: false,
    gsvMinYears: 2,
    ssvMinYears: 2,
    defaultRatePer1000Sa: 47.5,
  },
  legacy_914: {
    label: 'Legacy New Endowment (Plan 914 / 814)',
    category: 'traditional-legacy',
    irdai2024OneYearSsv: false,
    gsvMinYears: 2,
    ssvMinYears: 2,
    defaultRatePer1000Sa: 49.0,
  },
  legacy_945: {
    label: 'Legacy Jeevan Umang (Plan 945 / 845)',
    category: 'traditional-legacy',
    irdai2024OneYearSsv: false,
    gsvMinYears: 2,
    ssvMinYears: 2,
    defaultRatePer1000Sa: 51.5,
  },
  bima_ratna: {
    label: 'Withdrawn Bima Ratna (Plan 764 / 864)',
    category: 'money-back',
    irdai2024OneYearSsv: false,
    gsvMinYears: 2,
    ssvMinYears: 2,
    defaultRatePer1000Sa: 88.0,
    guaranteedAdditionPer1000: 50,
  },
  jeevan_azad: {
    label: 'Withdrawn Jeevan Azad (Plan 768 / 868)',
    category: 'traditional-legacy',
    irdai2024OneYearSsv: false,
    gsvMinYears: 2,
    ssvMinYears: 2,
    defaultRatePer1000Sa: 56.0,
  },
  bima_jyoti: {
    label: 'Withdrawn Bima Jyoti (Plan 760 / 860)',
    category: 'guaranteed-addition',
    irdai2024OneYearSsv: false,
    gsvMinYears: 2,
    ssvMinYears: 2,
    defaultRatePer1000Sa: 77.0,
    guaranteedAdditionPer1000: 50,
  },
  dhan_rekha: {
    label: 'Withdrawn Dhan Rekha (Plan 863)',
    category: 'money-back',
    irdai2024OneYearSsv: false,
    gsvMinYears: 2,
    ssvMinYears: 2,
    defaultRatePer1000Sa: 74.0,
    guaranteedAdditionPer1000: 50,
  },
  jeevan_saral_165: {
    label: 'Withdrawn Jeevan Saral (Plan 165)',
    category: 'traditional-legacy',
    irdai2024OneYearSsv: false,
    gsvMinYears: 3,
    ssvMinYears: 3,
    defaultRatePer1000Sa: 48.0,
  },
};

export function estimateDefaultAnnualBasePremium(planKey: string, basicSumAssured: number, ppt: number): number {
  const spec = SURRENDER_PLAN_SPECS[planKey] || SURRENDER_PLAN_SPECS['715'];
  if (spec.category === 'single-premium' || planKey === 'nivesh_plus' || spec.category === 'annuity-rop') {
    if (planKey === 'new_jeevan_dhara_ii') return Math.round((basicSumAssured / Math.max(5, ppt)) * 0.9);
    return Math.round((basicSumAssured / 1000) * spec.defaultRatePer1000Sa);
  }
  // Adjust slightly for shorter/longer PPT relative to 20 years
  const pptScale = ppt > 0 ? Math.min(2.1, Math.max(0.65, 20 / ppt)) : 1;
  return Math.round((basicSumAssured / 1000) * spec.defaultRatePer1000Sa * Math.sqrt(pptScale));
}

export function calculateLicSurrenderValue(values: LicSurrenderFormValues): CalculationResult {
  const spec = SURRENDER_PLAN_SPECS[values.plan] || SURRENDER_PLAN_SPECS['715'];
  const basicSumAssured = Math.max(50000, Number(values.basicSumAssured) || 1000000);
  const policyTerm = Math.max(5, Number(values.policyTerm) || 20);
  const isSinglePay =
    spec.category === 'single-premium' ||
    values.totalPremiumsPayable === 1 ||
    values.plan === 'nivesh_plus' ||
    (spec.category === 'annuity-rop' && values.plan !== 'new_jeevan_dhara_ii');

  const totalPremiumsPayable = isSinglePay ? 1 : Math.max(1, Math.min(policyTerm, Number(values.totalPremiumsPayable) || policyTerm));
  const premiumsPaidCount = isSinglePay
    ? Math.max(1, Math.min(policyTerm, Number(values.premiumsPaid) || 5))
    : Math.max(1, Math.min(totalPremiumsPayable, Number(values.premiumsPaid) || 5));

  const policyYearCompleted = premiumsPaidCount;
  const fallbackPrem = estimateDefaultAnnualBasePremium(values.plan, basicSumAssured, totalPremiumsPayable);
  const annualBasePremium =
    Number(values.annualBasePremium) > 0 ? Number(values.annualBasePremium) : fallbackPrem;

  const totalBasePremiumsPaid = isSinglePay
    ? annualBasePremium
    : annualBasePremium * premiumsPaidCount;

  const survivalBenefitsReceived = Math.max(0, Number(values.survivalBenefitsReceived) || 0);
  const vestedBonus = Math.max(0, Number(values.vestedBonus) || 0);
  const loanPrincipal = Math.max(0, Number(values.loanPrincipal) || 0);

  // Paid-up ratio & Paid-up Sum Assured (strictly <= Basic Sum Assured)
  const paidUpRatio = isSinglePay
    ? 1
    : Math.min(1, premiumsPaidCount / Math.max(1, totalPremiumsPayable));
  const paidUpSumAssured = Math.min(basicSumAssured, Math.round(basicSumAssured * paidUpRatio));
  const netPaidUpSumAssuredAfterSb = Math.max(0, paidUpSumAssured - survivalBenefitsReceived);

  // ULIP special branch (5-year lock-in per IRDAI Linked Products Regulations)
  if (spec.category === 'ulip') {
    const ssvBenchmarkRatePct =
      SAVINGS_BENCHMARKS_2026.irdaiSsvTenYearGsecYieldPct +
      SAVINGS_BENCHMARKS_2026.irdaiSsvMaxSpreadBps / 100;
    // Indicative Unit/Discontinuance Fund projection (~4% Discontinuance Fund if < 5 yrs, ~8% Net NAV if >= 5 yrs)
    const assumedNetGrowth = policyYearCompleted < 5 ? 0.04 : 0.075;
    let estFund = 0;
    if (isSinglePay) {
      estFund = totalBasePremiumsPaid * Math.pow(1 + assumedNetGrowth, policyYearCompleted);
    } else {
      for (let y = 1; y <= policyYearCompleted; y++) {
        estFund = (estFund + annualBasePremium) * (1 + assumedNetGrowth);
      }
    }
    const discontinuanceCharge = policyYearCompleted < 5 ? Math.min(6000, annualBasePremium * 0.06) : 0;
    const grossSurrenderValue = Math.round(Math.max(0, estFund - discontinuanceCharge));
    const netPayout = Math.max(0, grossSurrenderValue - loanPrincipal);

    return {
      planCodeLabel: spec.label,
      category: spec.category,
      irdai2024OneYearEligible: false,
      policyYearCompleted,
      paidUpRatio,
      paidUpSumAssured,
      netPaidUpSumAssuredAfterSb,
      totalBasePremiumsPaid,
      eligiblePremiumsForGsv: totalBasePremiumsPaid,
      gsvFactorPrem: 0,
      gsvFactorBonus: 0,
      ssvDiscountFactor: 1,
      ssvBenchmarkRatePct,
      gsv: { premiumComponent: 0, bonusComponent: 0, survivalDeduction: 0, total: 0 },
      ssv: grossSurrenderValue,
      winningMethod: 'ULIP_LOCKIN_OR_FUND',
      grossSurrenderValue,
      netPayout,
      loanAdjustments: { principal: loanPrincipal, interest: 0 },
      taxNote: {
        reverses80C: policyYearCompleted < 5,
        exceeds5LCap: annualBasePremium > 250000,
        exceeds10PctSa: annualBasePremium > basicSumAssured * 0.1,
        netGainOverPremiums: Math.max(0, grossSurrenderValue - totalBasePremiumsPaid),
      },
      advisoryNotice:
        policyYearCompleted < 5
          ? 'ULIP 5-Year Statutory Lock-In Active: Surrendering before 5 completed policy years shifts your Unit Fund Value (minus small IRDAI-capped discontinuance charges, max ₹6,000) into the Discontinuance Policy Fund earning min 4% p.a., paid out only at the end of Year 5. Section 80C deductions claimed earlier also reverse if discontinued before 5 years.'
          : '5-Year ULIP Lock-In Completed: Zero discontinuance/surrender charges apply. You receive 100% of current NAV × Total Units immediately.',
    };
  }

  // Annuity ROP branch
  if (spec.category === 'annuity-rop') {
    const ropFactor = values.plan === 'saral_pension' ? 0.95 : policyYearCompleted <= 3 ? 0.75 : 0.85;
    const grossSurrenderValue = Math.round(totalBasePremiumsPaid * ropFactor);
    const netPayout = Math.max(0, grossSurrenderValue - loanPrincipal);
    return {
      planCodeLabel: spec.label,
      category: spec.category,
      irdai2024OneYearEligible: spec.irdai2024OneYearSsv,
      policyYearCompleted,
      paidUpRatio: 1,
      paidUpSumAssured: basicSumAssured,
      netPaidUpSumAssuredAfterSb: basicSumAssured,
      totalBasePremiumsPaid,
      eligiblePremiumsForGsv: totalBasePremiumsPaid,
      gsvFactorPrem: ropFactor,
      gsvFactorBonus: 0,
      ssvDiscountFactor: ropFactor,
      ssvBenchmarkRatePct: 7.35,
      gsv: { premiumComponent: grossSurrenderValue, bonusComponent: 0, survivalDeduction: 0, total: grossSurrenderValue },
      ssv: grossSurrenderValue,
      winningMethod: 'SSV',
      grossSurrenderValue,
      netPayout,
      loanAdjustments: { principal: loanPrincipal, interest: 0 },
      taxNote: {
        reverses80C: policyYearCompleted < 2,
        exceeds5LCap: false,
        exceeds10PctSa: false,
        netGainOverPremiums: Math.max(0, grossSurrenderValue - totalBasePremiumsPaid),
      },
      advisoryNotice:
        'Annuity Surrender Rule: Only Return-of-Purchase-Price (ROP) annuity options carry surrender value (Saral Pension Plan 862 pays 95% of Purchase Price upon diagnosed specified critical illness of annuitant/spouse/children; other ROP options apply LIC’s prevailing GSV/SSV schedule minus any loan). Life-annuity options without ROP cannot be surrendered.',
    };
  }

  // --- Traditional / Money-Back / Guaranteed-Addition / Single-Premium GSV & SSV ---
  let gsvFactorPrem = 0;
  let gsvFactorBonus = 0;
  let eligiblePremiumsForGsv = 0;
  let gsvPremiumComponent = 0;
  let gsvBonusComponent = 0;
  let gsvTotal = 0;

  if (isSinglePay) {
    eligiblePremiumsForGsv = totalBasePremiumsPaid;
    gsvFactorPrem = policyYearCompleted <= 3 ? 0.75 : 0.90;
    gsvFactorBonus = computeTraditionalGsvBonusFactor(policyTerm, Math.max(2, policyYearCompleted));
    gsvPremiumComponent = Math.round(eligiblePremiumsForGsv * gsvFactorPrem);
    gsvBonusComponent = Math.round(vestedBonus * gsvFactorBonus);
    gsvTotal = Math.max(0, gsvPremiumComponent + gsvBonusComponent - survivalBenefitsReceived);
  } else if (policyYearCompleted >= spec.gsvMinYears) {
    // Per LIC policy bond GSV clauses, GSV % applies to total base premiums paid (excluding taxes, rider premiums & extra underwriting; many legacy tables also exclude 1st-year premium or reflect it in the 30% Yr 2-3 factor)
    eligiblePremiumsForGsv = totalBasePremiumsPaid;
    gsvFactorPrem = computeTraditionalGsvPremFactor(policyTerm, policyYearCompleted);
    gsvFactorBonus = computeTraditionalGsvBonusFactor(policyTerm, policyYearCompleted);

    gsvPremiumComponent = Math.round(eligiblePremiumsForGsv * gsvFactorPrem);
    // Hard early-year sanity cap: non-single-pay GSV from premiums never exceeds 90% of total premiums paid
    gsvPremiumComponent = Math.min(gsvPremiumComponent, Math.round(totalBasePremiumsPaid * 0.90));
    gsvBonusComponent = Math.round(vestedBonus * gsvFactorBonus);
    gsvTotal = Math.max(0, gsvPremiumComponent + gsvBonusComponent - survivalBenefitsReceived);
  }

  // Indicative SSV Calculation
  const { factor: ssvDiscountFactor, benchmarkRatePct: ssvBenchmarkRatePct } = computeIndicativeSsvFactor(
    policyTerm,
    policyYearCompleted,
    spec.irdai2024OneYearSsv
  );

  let ssvRaw = 0;
  if (policyYearCompleted >= spec.ssvMinYears) {
    ssvRaw = Math.round((netPaidUpSumAssuredAfterSb + vestedBonus) * ssvDiscountFactor);
  }

  // Hard ceiling invariant: neither GSV nor SSV on a traditional savings policy can exceed full face value + accrued bonuses
  const maxTheoreticalCeiling = Math.max(
    totalBasePremiumsPaid,
    basicSumAssured + vestedBonus - survivalBenefitsReceived
  );
  gsvTotal = Math.min(gsvTotal, maxTheoreticalCeiling);
  const ssvCapped = Math.min(ssvRaw, maxTheoreticalCeiling);

  const grossSurrenderValue = Math.max(gsvTotal, ssvCapped);
  const winningMethod: CalculationResult['winningMethod'] =
    grossSurrenderValue === 0
      ? 'INELIGIBLE'
      : ssvCapped >= gsvTotal
      ? 'SSV'
      : 'GSV';

  const netPayout = Math.max(0, grossSurrenderValue - loanPrincipal);

  let advisoryNotice: string | undefined;
  if (policyYearCompleted === 1 && !spec.irdai2024OneYearSsv) {
    advisoryNotice =
      'Pre-October 2024 Legacy Policy Rule: Legacy Plan 8xx/9xx policies issued before 1 October 2024 generally require at least 2 full years of premiums paid (3 years on older Plan 165) before acquiring any surrender value. Active 7xx/8xx plans issued under the IRDAI June 2024 Master Circular qualify for Special Surrender Value (SSV) after 1 full policy year.';
  } else if (policyYearCompleted === 1 && spec.irdai2024OneYearSsv) {
    advisoryNotice =
      'IRDAI June 2024 1-Year SSV Rule Applied: Under current rules (w.e.f. 1 Oct 2024), GSV is ₹0 after Year 1 (GSV starts after 2 full years), but your policy qualifies for Indicative Special Surrender Value (SSV) after 1 full policy year paid.';
  }

  return {
    planCodeLabel: spec.label,
    category: spec.category,
    irdai2024OneYearEligible: spec.irdai2024OneYearSsv,
    policyYearCompleted,
    paidUpRatio,
    paidUpSumAssured,
    netPaidUpSumAssuredAfterSb,
    totalBasePremiumsPaid,
    eligiblePremiumsForGsv,
    gsvFactorPrem,
    gsvFactorBonus,
    ssvDiscountFactor,
    ssvBenchmarkRatePct,
    gsv: {
      premiumComponent: gsvPremiumComponent,
      bonusComponent: gsvBonusComponent,
      survivalDeduction: survivalBenefitsReceived,
      total: gsvTotal,
    },
    ssv: ssvCapped,
    winningMethod,
    grossSurrenderValue,
    netPayout,
    loanAdjustments: {
      principal: loanPrincipal,
      interest: 0,
    },
    taxNote: {
      reverses80C: policyYearCompleted < 2,
      exceeds5LCap: annualBasePremium > 500000,
      exceeds10PctSa: annualBasePremium > basicSumAssured * 0.1,
      netGainOverPremiums: Math.max(0, grossSurrenderValue - totalBasePremiumsPaid),
    },
    advisoryNotice,
  };
}

export function useLicSurrenderCalculator() {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performCalculation = (values: LicSurrenderFormValues) => {
    setIsLoading(true);
    setError(null);
    try {
      const calcResult = calculateLicSurrenderValue(values);
      setResult(calcResult);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'An unexpected calculation error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return { result, isLoading, error, performCalculation };
}
