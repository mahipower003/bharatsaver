import type { CalculatorIconName, PillarId } from '@/lib/types';

export interface PillarDefinition {
  id: PillarId;
  name: string;
  shortName: string;
  description: string;
  iconName: CalculatorIconName;
}

/**
 * Pure 6-pillar taxonomy definitions (zero runtime imports from calculators.ts or product-groups.ts)
 * so Client Components like Header and PopularTools never bundle the full 98-tool registry.
 */
export const PILLAR_DEFINITIONS: readonly PillarDefinition[] = [
  {
    id: 'lic-insurance',
    name: 'LIC Insurance & Policy Calculators',
    shortName: 'LIC Policies',
    description:
      'Calculate 0% GST premiums, maturity, guaranteed additions, bonus, IRR, and surrender values across active and legacy LIC plans.',
    iconName: 'ShieldCheck',
  },
  {
    id: 'pension-retirement',
    name: 'Retirement & Pension Calculators',
    shortName: 'Retirement & Pension',
    description:
      'Plan lifelong retirement income with EPF + EPS (₹25k ceiling), NPS, UPS, APY, SCSS 8.2%, POMIS, SWP, gratuity, and LIC annuity tools.',
    iconName: 'TrendingUp',
  },
  {
    id: 'tax-savings',
    name: 'Tax Saving & Government Schemes',
    shortName: 'Tax & Savings',
    description:
      'Compare Old vs New Tax Regime (AY 2027–28), 8-Metro HRA Rule 279, PPF, SSY, NSC, KVP, Post Office RD/TD, and PLI/RPLI returns.',
    iconName: 'Landmark',
  },
  {
    id: 'mutual-funds',
    name: 'Mutual Funds & Investment Comparisons',
    shortName: 'Mutual Funds & SIP',
    description:
      'Screen direct mutual funds, audit portfolio stock overlap, and compare traditional LIC policies against Equity SIPs and PPF.',
    iconName: 'Layers',
  },
  {
    id: 'loans-credit',
    name: 'Loans, Credit Life & Debt Optimization',
    shortName: 'Loans & Credit',
    description:
      'Optimize home/personal loan EMI prepayments, check LIC policy loan eligibility, and model decreasing credit-life protection.',
    iconName: 'BadgePercent',
  },
  {
    id: 'financial-guides',
    name: 'Policy Servicing, Tax & Claim Guides',
    shortName: 'Guides & Servicing',
    description:
      'Step-by-step Section 10(10D) ₹5L tax analysis, NRI policy rules, claim checklists, unclaimed payouts, revival fees, riders, and Ombudsman escalation.',
    iconName: 'BookOpen',
  },
] as const;
