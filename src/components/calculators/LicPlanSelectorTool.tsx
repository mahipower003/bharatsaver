'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, ChevronUp, Compass, ShieldCheck, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

type GoalId =
  | 'pure-term'
  | 'guaranteed-lumpsum'
  | 'lifelong-income'
  | 'money-back'
  | 'child-goal'
  | 'retirement-pension'
  | 'market-ulip'
  | 'micro-health';

interface PlanMatch {
  id: string;
  slug: string;
  name: string;
  planNo: string;
  uin: string;
  category: string;
  goals: GoalId[];
  minAge: number;
  maxAge: number;
  minAnnualBudget: number;
  isGuaranteed: boolean;
  taxFriendly1010D: boolean;
  whyPick: string;
}

/**
 * Verified 42 Active LIC Retail + GIFT City Plans (as of 25 Dec 2026):
 * - 12 Endowment Plans (714, 715, 717, 733, 736, 770, 774, 881, 888, 889, 890, 912)
 * - 3 Whole Life Plans (745, 771, 883)
 * - 5 Money Back Plans (720, 721, 732, 734, 748)
 * - 8 Term Assurance Plans (859, 875, 876, 877, 878, 887, 894, 954)
 * - 5 Pension / Annuity Plans (758, 862, 867, 879, 892) — Plan 857 Jeevan Akshay-VII withdrawn 24 Dec 2026
 * - 4 Non-Pension ULIP Plans (749, 752, 873, 886)
 * - 2 Micro Insurance Plans (751, 880)
 * - 2 Health Plans (907, 908)
 * - 1 GIFT City IFSC USD Plan (Wealth Builder Plus)
 * Total = 42 Active Plans (0 withdrawn plans included).
 */
export const ACTIVE_CATALOG: PlanMatch[] = [
  // --- 8 TERM ASSURANCE PLANS ---
  {
    id: '876',
    slug: 'lic-digi-term-calculator',
    name: "LIC's Digi Term",
    planNo: '876',
    uin: '512N356V02',
    category: 'Term Assurance',
    goals: ['pure-term'],
    minAge: 18,
    maxAge: 45,
    minAnnualBudget: 4500,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Lowest-cost online direct LIC pure term cover (₹50L–₹5 Cr+) for buyers aged 18–45.',
  },
  {
    id: '875',
    slug: 'lic-yuva-term-calculator',
    name: "LIC's Yuva Term",
    planNo: '875',
    uin: '512N355V02',
    category: 'Term Assurance',
    goals: ['pure-term'],
    minAge: 18,
    maxAge: 45,
    minAnnualBudget: 5200,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Offline agent-assisted twin of Digi Term (₹50L–₹5 Cr+, Level or 2× Increasing cover) for ages 18–45.',
  },
  {
    id: '954',
    slug: 'lic-new-tech-term-calculator',
    name: "LIC's New Tech-Term",
    planNo: '954',
    uin: '512N351V02',
    category: 'Term Assurance',
    goals: ['pure-term'],
    minAge: 18,
    maxAge: 65,
    minAnnualBudget: 6000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Best online direct LIC pure term plan for ages 46–65 or coverage extending up to age 80.',
  },
  {
    id: '887',
    slug: 'lic-bima-kavach-calculator',
    name: "LIC's Bima Kavach",
    planNo: '887',
    uin: '512N360V01',
    category: 'Term Assurance',
    goals: ['pure-term'],
    minAge: 18,
    maxAge: 65,
    minAnnualBudget: 22000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Flagship ₹2 Crore+ pure protection with coverage up to Age 100, 5/10/15Y Limited Pay & Life Stage boosts.',
  },
  {
    id: '859',
    slug: 'lic-saral-jeevan-bima-calculator',
    name: "LIC's Saral Jeevan Bima",
    planNo: '859',
    uin: '512N341V01',
    category: 'Term Assurance',
    goals: ['pure-term'],
    minAge: 18,
    maxAge: 65,
    minAnnualBudget: 2500,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'IRDAI-standardized pure term cover from ₹5 Lakh to ₹25 Lakh across ages 18–65.',
  },
  {
    id: '894',
    slug: 'lic-jeevan-raksha-calculator',
    name: "LIC's Jeevan Raksha",
    planNo: '894',
    uin: '512N368V01',
    category: 'Term Assurance',
    goals: ['pure-term'],
    minAge: 18,
    maxAge: 45,
    minAnnualBudget: 2200,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Affordable ₹5L–₹24L pure term cover for ages 18–45 with a 7.5% online purchase rebate.',
  },
  {
    id: '878',
    slug: 'lic-digi-credit-life-calculator',
    name: "LIC's Digi Credit Life",
    planNo: '878',
    uin: '512N358V01',
    category: 'Term Assurance',
    goals: ['pure-term'],
    minAge: 18,
    maxAge: 45,
    minAnnualBudget: 4000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Online direct decreasing-term home/business loan protection (6%–12% schedule, zero bank/agent commission).',
  },
  {
    id: '877',
    slug: 'lic-yuva-credit-life-calculator',
    name: "LIC's Yuva Credit Life",
    planNo: '877',
    uin: '512N357V01',
    category: 'Term Assurance',
    goals: ['pure-term'],
    minAge: 18,
    maxAge: 45,
    minAnnualBudget: 4500,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Offline agent-assisted decreasing-term loan-liability cover (₹50L–₹5 Cr) independent of your lender.',
  },

  // --- 12 ENDOWMENT PLANS ---
  {
    id: '912',
    slug: 'lic-nav-jeevan-shree-calculator',
    name: "LIC's Nav Jeevan Shree",
    planNo: '912',
    uin: '512N387V02',
    category: 'Endowment',
    goals: ['guaranteed-lumpsum'],
    minAge: 0,
    maxAge: 60,
    minAnnualBudget: 40000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: '100% guaranteed lump sum with 8.5%–9.5% cumulative annual-premium Guaranteed Additions & 6–15Y PPT.',
  },
  {
    id: '890',
    slug: 'lic-bima-jyoti-calculator',
    name: "LIC's New Bima Jyoti",
    planNo: '890',
    uin: '512N395V01',
    category: 'Endowment',
    goals: ['guaranteed-lumpsum'],
    minAge: 0,
    maxAge: 60,
    minAnnualBudget: 15000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Limited-pay (Term − 5 yrs) guaranteed endowment accruing 6% cumulative annual-premium Guaranteed Additions.',
  },
  {
    id: '770',
    slug: 'lic-bima-platinum-calculator',
    name: "LIC's Bima Platinum",
    planNo: '770',
    uin: '512N397V01',
    category: 'Endowment',
    goals: ['guaranteed-lumpsum'],
    minAge: 0,
    maxAge: 60,
    minAnnualBudget: 50000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Limited-commitment guaranteed endowment with fixed contractual additions (check open sales window).',
  },
  {
    id: '736',
    slug: 'lic-jeevan-labh-calculator',
    name: "LIC's Jeevan Labh",
    planNo: '736',
    uin: '512N304V03',
    category: 'Endowment',
    goals: ['guaranteed-lumpsum'],
    minAge: 8,
    maxAge: 59,
    minAnnualBudget: 12000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: "LIC's #1 limited-pay bonus endowment (16/10, 21/15, 25/16) — easily stays ≤10% SA for Sec 10(10D).",
  },
  {
    id: '715',
    slug: 'lic-jeevan-anand-calculator',
    name: "LIC's New Jeevan Anand",
    planNo: '715',
    uin: '512N279V03',
    category: 'Endowment',
    goals: ['guaranteed-lumpsum', 'lifelong-income'],
    minAge: 18,
    maxAge: 50,
    minAnnualBudget: 14000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: 'Pays full Sum Assured + bonuses at maturity AND keeps free Basic SA life cover active for life ("Zindagi ke saath bhi, baad bhi").',
  },
  {
    id: '714',
    slug: 'lic-new-endowment-calculator',
    name: "LIC's New Endowment Plan",
    planNo: '714',
    uin: '512N277V03',
    category: 'Endowment',
    goals: ['guaranteed-lumpsum'],
    minAge: 8,
    maxAge: 50,
    minAnnualBudget: 10000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: 'Classic regular-pay participating endowment spanning 12 to 35 years with 1-year SSV & loan liquidity.',
  },
  {
    id: '717',
    slug: 'lic-single-premium-endowment-calculator',
    name: "LIC's Single Premium Endowment",
    planNo: '717',
    uin: '512N283V03',
    category: 'Endowment',
    goals: ['guaranteed-lumpsum'],
    minAge: 0,
    maxAge: 65,
    minAnnualBudget: 50000,
    isGuaranteed: false,
    taxFriendly1010D: false,
    whyPick: 'One-time lump-sum bonus endowment (10–25 yrs) for FD/bonus money (note: 1.25× cover makes maturity taxable u/s 10(10D)).',
  },
  {
    id: '881',
    slug: 'lic-bima-lakshmi-calculator',
    name: "LIC's Bima Lakshmi",
    planNo: '881',
    uin: '512N389V01',
    category: 'Endowment',
    goals: ['money-back', 'guaranteed-lumpsum'],
    minAge: 18,
    maxAge: 50,
    minAnnualBudget: 25000,
    isGuaranteed: true,
    taxFriendly1010D: false,
    whyPick: 'Exclusive women-only 25-year guaranteed savings & Option A/B/C survival-payout plan with Female Critical Illness rider.',
  },
  {
    id: '888',
    slug: 'lic-new-jeevan-sathi-calculator',
    name: "LIC's New Jeevan Sathi (Single Pay)",
    planNo: '888',
    uin: '512N393V01',
    category: 'Endowment',
    goals: ['guaranteed-lumpsum'],
    minAge: 18,
    maxAge: 60,
    minAnnualBudget: 150000,
    isGuaranteed: true,
    taxFriendly1010D: false,
    whyPick: 'Joint-life married-couple single-premium endowment accruing fixed ₹70 per ₹1,000 Basic SA Guaranteed Additions every year.',
  },
  {
    id: '889',
    slug: 'lic-new-jeevan-sathi-limited-calculator',
    name: "LIC's New Jeevan Sathi (Limited Pay)",
    planNo: '889',
    uin: '512N394V01',
    category: 'Endowment',
    goals: ['guaranteed-lumpsum'],
    minAge: 18,
    maxAge: 50,
    minAnnualBudget: 30000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Joint-life spouse endowment (5/10/15Y PPT) with 7% cumulative GA and built-in future premium waiver on first death.',
  },
  {
    id: '774',
    slug: 'lic-amritbaal-calculator',
    name: "LIC's Amritbaal",
    planNo: '774',
    uin: '512N365V02',
    category: 'Endowment (Child)',
    goals: ['child-goal', 'guaranteed-lumpsum'],
    minAge: 0,
    maxAge: 13,
    minAnnualBudget: 20000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Guaranteed ₹80 per ₹1,000 SA every year till college maturity (age 18–25), Single or 5/6/7Y Limited Pay.',
  },
  {
    id: '733',
    slug: 'lic-jeevan-lakshya-calculator',
    name: "LIC's Jeevan Lakshya",
    planNo: '733',
    uin: '512N297V03',
    category: 'Endowment (Child Goal)',
    goals: ['child-goal', 'guaranteed-lumpsum'],
    minAge: 18,
    maxAge: 50,
    minAnnualBudget: 12000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: 'Bought in parent’s name: if parent dies, future premiums waive + 10% SA annual child income + 110% SA & bonuses at maturity!',
  },

  // --- 3 WHOLE LIFE PLANS ---
  {
    id: '771',
    slug: 'jeevan-utsav-calculator',
    name: "LIC's Jeevan Utsav (Limited Pay)",
    planNo: '771',
    uin: '512N363V02',
    category: 'Whole Life',
    goals: ['lifelong-income'],
    minAge: 0,
    maxAge: 65,
    minAnnualBudget: 45000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: '5–16 year Limited Pay whole-life plan paying 100% contractually guaranteed 10% of Basic SA annual income for life.',
  },
  {
    id: '883',
    slug: 'jeevan-utsav-calculator',
    name: "LIC's Jeevan Utsav Single Premium",
    planNo: '883',
    uin: '512N392V01',
    category: 'Whole Life',
    goals: ['lifelong-income'],
    minAge: 0,
    maxAge: 65,
    minAnnualBudget: 250000,
    isGuaranteed: true,
    taxFriendly1010D: false,
    whyPick: 'One-time single-premium whole-life variant (UIN 512N392V01) paying ₹40/₹1k GA during deferment + 10% guaranteed lifetime income.',
  },
  {
    id: '745',
    slug: 'lic-jeevan-umang-calculator',
    name: "LIC's Jeevan Umang",
    planNo: '745',
    uin: '512N312V03',
    category: 'Whole Life',
    goals: ['lifelong-income'],
    minAge: 0,
    maxAge: 55,
    minAnnualBudget: 18000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: '8% guaranteed annual tax-free survival payout after PPT (15/20/25/30Y) till age 100 + bonus lump sum for family.',
  },

  // --- 5 MONEY BACK PLANS ---
  {
    id: '720',
    slug: 'lic-money-back-20-years-calculator',
    name: "LIC's New Money Back – 20 Years",
    planNo: '720',
    uin: '512N280V03',
    category: 'Money Back',
    goals: ['money-back'],
    minAge: 13,
    maxAge: 50,
    minAnnualBudget: 14000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: '15-year PPT paying 20% Basic SA at Years 5, 10 & 15 + remaining 40% SA and vested bonuses at Year 20.',
  },
  {
    id: '721',
    slug: 'lic-money-back-25-years-calculator',
    name: "LIC's New Money Back – 25 Years",
    planNo: '721',
    uin: '512N278V03',
    category: 'Money Back',
    goals: ['money-back'],
    minAge: 13,
    maxAge: 45,
    minAnnualBudget: 12000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: '20-year PPT paying 15% Basic SA at Years 5, 10, 15 & 20 + remaining 40% SA and bonuses at Year 25.',
  },
  {
    id: '748',
    slug: 'lic-bima-shree-calculator',
    name: "LIC's Bima Shree",
    planNo: '748',
    uin: '512N316V03',
    category: 'Money Back (HNI)',
    goals: ['money-back', 'guaranteed-lumpsum'],
    minAge: 8,
    maxAge: 55,
    minAnnualBudget: 80000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'HNI ₹10L+ money-back plan combining fixed ₹50/₹55 per ₹1k Guaranteed Additions, Loyalty Additions & periodic 30%–45% payouts.',
  },
  {
    id: '732',
    slug: 'lic-new-childrens-money-back-calculator',
    name: "LIC's New Children's Money Back",
    planNo: '732',
    uin: '512N296V03',
    category: 'Money Back (Child)',
    goals: ['child-goal', 'money-back'],
    minAge: 0,
    maxAge: 12,
    minAnnualBudget: 12000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: 'Fixed 20% Basic SA payouts at child ages 18, 20 & 22 + 40% SA and bonuses at age 25 (pair with PWB rider).',
  },
  {
    id: '734',
    slug: 'lic-jeevan-tarun-calculator',
    name: "LIC's Jeevan Tarun",
    planNo: '734',
    uin: '512N299V03',
    category: 'Money Back (Child)',
    goals: ['child-goal', 'money-back'],
    minAge: 0,
    maxAge: 12,
    minAnnualBudget: 12000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: 'Pay only till child turns 20; choose 0%, 5%, 10%, or 15% annual college payouts from ages 20–24 + age-25 maturity.',
  },

  // --- 5 PENSION / ANNUITY PLANS ---
  {
    id: '879',
    slug: 'lic-smart-pension-calculator',
    name: "LIC's Smart Pension",
    planNo: '879',
    uin: '512N386V01',
    category: 'Pension / Annuity',
    goals: ['retirement-pension'],
    minAge: 18,
    maxAge: 100,
    minAnnualBudget: 100000,
    isGuaranteed: true,
    taxFriendly1010D: false,
    whyPick: 'Active flagship immediate annuity (succeeding withdrawn Plan 857) with 21 single/joint options & +3% NPS subscriber boost.',
  },
  {
    id: '862',
    slug: 'lic-saral-pension-calculator',
    name: "LIC's Saral Pension",
    planNo: '862',
    uin: '512N342V05',
    category: 'Pension / Annuity',
    goals: ['retirement-pension'],
    minAge: 40,
    maxAge: 80,
    minAnnualBudget: 100000,
    isGuaranteed: true,
    taxFriendly1010D: false,
    whyPick: 'IRDAI-standard immediate annuity (Single or Joint 100% ROP) with clean 95% critical-illness surrender after 6 months.',
  },
  {
    id: '758',
    slug: 'lic-new-jeevan-shanti-calculator',
    name: "LIC's New Jeevan Shanti",
    planNo: '758',
    uin: '512N338V08',
    category: 'Pension / Annuity',
    goals: ['retirement-pension'],
    minAge: 30,
    maxAge: 79,
    minAnnualBudget: 150000,
    isGuaranteed: true,
    taxFriendly1010D: false,
    whyPick: 'Single-premium deferred annuity (1–5 year deferment, active UIN 512N338V08) locking in higher guaranteed lifelong pension rates.',
  },
  {
    id: '892',
    slug: 'lic-new-jeevan-dhara-ii-calculator',
    name: "LIC's New Jeevan Dhara-II",
    planNo: '892',
    uin: '512N398V01',
    category: 'Pension / Annuity',
    goals: ['retirement-pension'],
    minAge: 20,
    maxAge: 75,
    minAnnualBudget: 24000,
    isGuaranteed: true,
    taxFriendly1010D: false,
    whyPick: 'Regular-pay or single-pay deferred annuity locking in guaranteed lifelong pension rates 5–15 years ahead.',
  },
  {
    id: '867',
    slug: 'lic-new-pension-plus-calculator',
    name: "LIC's New Pension Plus",
    planNo: '867',
    uin: '512L347V01',
    category: 'Pension ULIP',
    goals: ['retirement-pension', 'market-ulip'],
    minAge: 25,
    maxAge: 75,
    minAnnualBudget: 30000,
    isGuaranteed: false,
    taxFriendly1010D: false,
    whyPick: 'Zero-mortality-charge market-linked pension ULIP with Guaranteed Additions up to 15.5% for retirement corpus building.',
  },

  // --- 4 NON-PENSION ULIP PLANS ---
  {
    id: '752',
    slug: 'lic-siip-calculator',
    name: "LIC's SIIP",
    planNo: '752',
    uin: '512L334V02',
    category: 'ULIP',
    goals: ['market-ulip'],
    minAge: 0,
    maxAge: 65,
    minAnnualBudget: 48000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: 'Regular-pay equity/debt 4-fund ULIP with Guaranteed Additions & 100% mortality refund (keep ≤ ₹2.5L/yr for 10(10D)).',
  },
  {
    id: '886',
    slug: 'lic-protection-plus-calculator',
    name: "LIC's Protection Plus",
    planNo: '886',
    uin: '512L361V01',
    category: 'ULIP',
    goals: ['market-ulip'],
    minAge: 18,
    maxAge: 65,
    minAnnualBudget: 36000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: 'Newest 6-fund flexible Limited-Pay (5/7/10/15Y PPT) ULIP with top-ups and 100% mortality refund.',
  },
  {
    id: '873',
    slug: 'lic-index-plus-calculator',
    name: "LIC's Index Plus",
    planNo: '873',
    uin: '512L354V01',
    category: 'ULIP',
    goals: ['market-ulip'],
    minAge: 0,
    maxAge: 60,
    minAnnualBudget: 30000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: 'Index-linked ULIP tracking Nifty 50 (Flexi Smart Growth) & Nifty 100 (Flexi Growth) with mortality refund & GA.',
  },
  {
    id: '749',
    slug: 'lic-nivesh-plus-calculator',
    name: "LIC's Nivesh Plus",
    planNo: '749',
    uin: '512L317V02',
    category: 'ULIP',
    goals: ['market-ulip'],
    minAge: 0,
    maxAge: 70,
    minAnnualBudget: 125000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: 'Single-premium 4-fund ULIP with Guaranteed Additions — pick Option 2 (10× cover, ≤₹2.5L) for Section 10(10D) exemption.',
  },

  // --- 2 MICRO INSURANCE PLANS ---
  {
    id: '880',
    slug: 'lic-jan-suraksha-calculator',
    name: "LIC's Jan Suraksha",
    planNo: '880',
    uin: '512N388V01',
    category: 'Micro Insurance',
    goals: ['micro-health', 'guaranteed-lumpsum'],
    minAge: 18,
    maxAge: 55,
    minAnnualBudget: 6000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Small-budget ₹1L–₹2L guaranteed plan with no medical exam, Auto Cover & 4% annual Guaranteed Additions.',
  },
  {
    id: '751',
    slug: 'lic-micro-bachat-calculator',
    name: "LIC's Micro Bachat",
    planNo: '751',
    uin: '512N329V03',
    category: 'Micro Insurance',
    goals: ['micro-health'],
    minAge: 18,
    maxAge: 55,
    minAnnualBudget: 5000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: '₹1L–₹2L micro-savings policy starting ~₹450/mo with up to 2 years Auto Cover protection & Loyalty Additions.',
  },

  // --- 2 HEALTH PLANS ---
  {
    id: '907',
    slug: 'lic-health-shield-calculator',
    name: "LIC's Health Shield",
    planNo: '907',
    uin: '512N369V01',
    category: 'Health Insurance',
    goals: ['micro-health'],
    minAge: 18,
    maxAge: 65,
    minAnnualBudget: 8000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Fixed-benefit family hospital cash (₹2.5k–₹10k/day), 2× ICU & 100× Major Surgical Pool with 0% GST & Sec 80D.',
  },
  {
    id: '908',
    slug: 'lic-new-cancer-cover-calculator',
    name: "LIC's New Cancer Cover",
    planNo: '908',
    uin: '512N370V01',
    category: 'Health Insurance',
    goals: ['micro-health'],
    minAge: 18,
    maxAge: 65,
    minAnnualBudget: 3500,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Fixed-benefit cancer cover (₹15L–₹50L): pays 25% Early Stage + 100% Major Stage + 1%/mo income for 10 years (0% GST).',
  },

  // --- 1 GIFT CITY IFSC OFFSHORE USD PLAN ---
  {
    id: 'GIFT-USD',
    slug: 'lic-gift-city-wealth-builder-plus-calculator',
    name: "LIC's GIFT City Wealth Builder Plus",
    planNo: 'GIFT USD',
    uin: 'IIOLIC001V01202526',
    category: 'GIFT City USD ULIP',
    goals: ['market-ulip'],
    minAge: 18,
    maxAge: 65,
    minAnnualBudget: 200000,
    isGuaranteed: false,
    taxFriendly1010D: false,
    whyPick: '100% US Dollar (USD) denominated 4-fund ULIP at GIFT City IFSC for NRIs, OCIs & LRS global education/retirement goals.',
  },
];

const GOALS: { id: GoalId; label: string }[] = [
  { id: 'pure-term', label: 'Pure High-Cover Family Protection' },
  { id: 'guaranteed-lumpsum', label: 'Lump-Sum Maturity Savings' },
  { id: 'lifelong-income', label: 'Lifelong Annual Income (Till Age 100)' },
  { id: 'money-back', label: 'Periodic Money-Back Survival Cash' },
  { id: 'child-goal', label: "Child's Higher Education / Marriage" },
  { id: 'retirement-pension', label: 'Guaranteed Retirement Pension' },
  { id: 'market-ulip', label: 'Market-Linked Equity / USD ULIP' },
  { id: 'micro-health', label: 'Micro-Savings (₹1L–₹2L) or Health/Cancer' },
];

export function LicPlanSelectorTool({ lang = 'en' }: { lang?: string }) {
  const [goal, setGoal] = useState<GoalId>('pure-term');
  const [age, setAge] = useState<number>(32);
  const [annualBudget, setAnnualBudget] = useState<number>(50000);
  const [preferGuaranteedOnly, setPreferGuaranteedOnly] = useState<boolean>(true);
  const [showAllDirectory, setShowAllDirectory] = useState<boolean>(false);

  const rankedForGoal = useMemo(() => {
    return ACTIVE_CATALOG.map((p) => {
      let score = 0;
      if (p.goals.includes(goal)) score += 60;
      if (age >= p.minAge && age <= p.maxAge) score += 20;
      else if (goal === 'child-goal' && p.minAge === 0 && p.maxAge <= 13) score += 18;
      if (annualBudget >= p.minAnnualBudget) score += 12;
      if (preferGuaranteedOnly && p.isGuaranteed) score += 10;
      if (!preferGuaranteedOnly && !p.isGuaranteed) score += 8;
      if (annualBudget <= 500000 && p.taxFriendly1010D) score += 4;
      return { ...p, score };
    })
      .filter((p) => p.goals.includes(goal))
      .sort((a, b) => b.score - a.score);
  }, [goal, age, annualBudget, preferGuaranteedOnly]);

  const topMatches = rankedForGoal.slice(0, 4);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <Compass className="h-5 w-5 text-primary shrink-0" />
                Interactive LIC Insurance &amp; Plan Selector (All {ACTIVE_CATALOG.length} Active Plans)
              </CardTitle>
              <CardDescription className="mt-1">
                Answer 4 quick inputs — we score your age, goal, budget, and guarantee preference across all {ACTIVE_CATALOG.length} official active LIC plans (withdrawn plans automatically excluded).
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              {ACTIVE_CATALOG.length} Active Plans · Withdrawn Filtered Out
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label className="font-semibold">1. What is your primary financial goal?</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id)}
                  className={`rounded-xl border p-2.5 text-left text-xs font-semibold transition-all ${
                    goal === g.id
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-card hover:border-primary/40'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">2. Insured Age</Label>
                <span className="font-bold">{age} years</span>
              </div>
              <Slider min={1} max={70} step={1} value={[age]} onValueChange={(v) => setAge(v[0])} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">3. Annual Budget</Label>
                <span className="font-bold text-primary">₹{annualBudget.toLocaleString('en-IN')}/yr</span>
              </div>
              <Slider min={5000} max={600000} step={5000} value={[annualBudget]} onValueChange={(v) => setAnnualBudget(v[0])} />
            </div>

            <div className="space-y-1.5">
              <Label className="font-semibold">4. Return Style</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPreferGuaranteedOnly(true)}
                  className={`min-h-[38px] rounded-md border text-xs font-semibold ${
                    preferGuaranteedOnly ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                  }`}
                >
                  100% Fixed Guarantee
                </button>
                <button
                  type="button"
                  onClick={() => setPreferGuaranteedOnly(false)}
                  className={`min-h-[38px] rounded-md border text-xs font-semibold ${
                    !preferGuaranteedOnly ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                  }`}
                >
                  Bonus / Market Upside
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {topMatches.map((m, idx) => (
          <Card key={m.id} className="border-emerald-500/25 shadow-md flex flex-col">
            <CardContent className="p-5 flex flex-col flex-grow">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                  #{idx + 1} Best Match · Plan {m.planNo}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">UIN: {m.uin}</span>
              </div>
              <h3 className="text-base font-bold text-foreground flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                {m.name}
              </h3>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed flex-grow">{m.whyPick}</p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[10px]">
                <span className="rounded bg-muted px-2 py-0.5 font-medium">
                  Ages {m.minAge}–{m.maxAge}
                </span>
                <span className="rounded bg-muted px-2 py-0.5 font-medium">
                  {m.isGuaranteed ? '100% Contractual Guarantee' : 'Bonus / Market Linked'}
                </span>
                <span className="rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 font-semibold">
                  0% GST
                </span>
              </div>
              <Link
                href={`/${lang}/${m.slug}`}
                className="mt-4 inline-flex items-center justify-between pt-3 border-t text-xs font-bold text-primary hover:underline"
              >
                <span>Open {m.name} Calculator</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Expandable Full 42-Plan Verified Active Directory */}
      <Card className="border-muted">
        <CardContent className="p-4">
          <button
            type="button"
            onClick={() => setShowAllDirectory((prev) => !prev)}
            className="w-full flex items-center justify-between text-left text-xs sm:text-sm font-bold text-primary hover:underline"
          >
            <span>
              {showAllDirectory
                ? `Hide Full Verified Directory (${ACTIVE_CATALOG.length} Active LIC Plans)`
                : `Browse Complete Verified Catalogue of All ${ACTIVE_CATALOG.length} Active LIC Plans & Official UINs`}
            </span>
            {showAllDirectory ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
          </button>

          {showAllDirectory && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50 text-left">
                    <th className="p-2 font-semibold">#</th>
                    <th className="p-2 font-semibold">Active Plan Name</th>
                    <th className="p-2 font-semibold">Plan No.</th>
                    <th className="p-2 font-semibold">Official UIN</th>
                    <th className="p-2 font-semibold">Category</th>
                    <th className="p-2 font-semibold">Entry Age</th>
                  </tr>
                </thead>
                <tbody>
                  {ACTIVE_CATALOG.map((p, i) => (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="p-2 text-muted-foreground">{i + 1}</td>
                      <td className="p-2 font-semibold">
                        <Link href={`/${lang}/${p.slug}`} className="text-primary hover:underline">
                          {p.name}
                        </Link>
                      </td>
                      <td className="p-2 font-mono">{p.planNo}</td>
                      <td className="p-2 font-mono text-muted-foreground">{p.uin}</td>
                      <td className="p-2">{p.category}</td>
                      <td className="p-2">
                        {p.minAge}–{p.maxAge} yrs
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
