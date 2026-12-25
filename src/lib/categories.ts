import { calculators } from '@/data/calculators';
import type { Calculator } from '@/lib/types';

export type CategoryId = 'lic-insurance' | 'pension-retirement' | 'tax-savings' | 'mutual-funds' | 'loans-credit';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  iconName: string;
  slugs: string[];
}

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'lic-insurance',
    name: 'LIC Insurance & Policy Calculators',
    shortName: 'LIC Policies',
    description: 'Calculate premiums, maturity, guaranteed additions, and surrender values for active LIC plans.',
    iconName: 'ShieldCheck',
    slugs: [
      'lic-premium-calculator',
      'jeevan-utsav-calculator',
      'lic-jeevan-umang-calculator',
      'lic-jeevan-anand-calculator',
      'lic-jeevan-labh-calculator',
      'lic-jeevan-lakshya-calculator',
      'lic-jeevan-tarun-calculator',
      'lic-amritbaal-calculator',
      'lic-new-endowment-calculator',
      'lic-money-back-20-years-calculator',
      'lic-money-back-25-years-calculator',
      'lic-single-premium-endowment-calculator',
      'lic-maturity-calculator',
      'lic-bonus-calculator',
      'lic-irr-calculator',
      'lic-plan-comparison',
      'lic-jeevan-labh-936-vs-736',
      'lic-surrender-value-calculator',
      'lic-paid-up-value',
      'nri-lic-policy-guide',
      'lic-bonus-rates',
      'lic-policy-status',
      'lic-premium-receipt-download',
      'lic-child-plan',
      'lic-term-insurance',
      'calculate-lic-maturity-amount',
      'lic-bima-jyoti-calculator',
      'lic-jeevan-azad-calculator',
      'lic-new-jeevan-shanti-calculator',
      'lic-jeevan-saral-calculator',
      'lic-revival-late-fee-calculator',
      'lic-bima-ratna-calculator',
      'lic-new-childrens-money-back-calculator',
      'lic-bima-shree-calculator',
      'lic-bima-platinum-calculator',
      'lic-bima-lakshmi-calculator',
      'lic-5-lakh-tax-free-guide',
      'lic-new-jeevan-sathi-calculator',
      'lic-new-jeevan-sathi-limited-calculator',
      'lic-nav-jeevan-shree-calculator',
      'lic-digi-term-calculator',
      'lic-saral-jeevan-bima-calculator',
      'lic-jeevan-kiran-calculator',
      'lic-jeevan-raksha-calculator',
      'lic-jeevan-akshay-vii-calculator',
      'lic-saral-pension-calculator',
      'lic-smart-pension-calculator',
      'lic-new-pension-plus-calculator',
      'lic-new-jeevan-dhara-ii-calculator',
      'lic-siip-calculator',
      'lic-index-plus-calculator',
      'lic-protection-plus-calculator',
      'lic-micro-bachat-calculator',
      'lic-jan-suraksha-calculator',
      'lic-new-cancer-cover-calculator',
      'lic-nivesh-plus-calculator',
      'lic-health-shield-calculator',
      'lic-bima-kavach-calculator',
      'lic-new-tech-term-calculator',
      'lic-yuva-term-calculator',
      'lic-yuva-credit-life-calculator',
      'lic-digi-credit-life-calculator',
      'lic-gift-city-wealth-builder-plus-calculator',
      'lic-riders-guide',
      'lic-plan-selector',
      'lic-claim-settlement-process',
      'lic-unclaimed-amount-check',
      'lic-online-payment-enach-guide',
      'lic-grievance-ombudsman-fraud-guide',
      'lic-group-insurance-pmjjby-guide',
    ],
  },
  {
    id: 'pension-retirement',
    name: 'Retirement & Pension Calculators',
    shortName: 'Retirement & Pension',
    description: 'Plan your golden years with SCSS, POMIS, EPF + EPS, NPS, APY, UPS, SWP, and corpus tools.',
    iconName: 'TrendingUp',
    slugs: [
      'scss-calculator',
      'lic-smart-pension-calculator',
      'post-office-mis-calculator',
      'epf-calculator',
      'swp-calculator',
      'ppf-vs-nps-calculator',
      'nps-calculator',
      'apy-calculator',
      'ups-pension-calculator',
      'retirement-corpus-calculator',
      'gratuity-calculator',
      'lic-group-insurance-pmjjby-guide',
    ],
  },
  {
    id: 'tax-savings',
    name: 'Tax Saving & Government Schemes',
    shortName: 'Tax & Savings',
    description: 'Optimize tax under Section 80C and calculate returns for PPF, SSY, NSC, KVP, and FDs.',
    iconName: 'Landmark',
    slugs: [
      'ppf-calculator',
      'ssy-calculator',
      'nsc-calculator',
      'kvp-calculator',
      'pli-calculator',
      'rpli-calculator',
      'fd-vs-ppf-calculator',
      'tax-regime-calculator',
      'post-office-rd-calculator',
      'post-office-td-calculator',
      'hra-exemption-calculator',
    ],
  },
  {
    id: 'mutual-funds',
    name: 'Mutual Funds & Investment Strategy',
    shortName: 'Mutual Funds & SIP',
    description: 'Compare LIC vs Equity SIP, check mutual fund overlap, and screen top direct funds.',
    iconName: 'Layers',
    slugs: [
      'mutual-fund-screener',
      'mutual-fund-overlap-calculator',
      'lic-vs-sip-calculator',
      'lic-vs-mutual-fund',
      'lic-vs-ppf-calculator',
    ],
  },
  {
    id: 'loans-credit',
    name: 'Loans & Policy Debt Optimization',
    shortName: 'Loan Optimization',
    description: 'Calculate policy loan eligibility, interest savings on prepayments, and EMI schedules.',
    iconName: 'BadgePercent',
    slugs: [
      'loan-optimizer',
      'lic-loan-calculator',
      'lic-digi-credit-life-calculator',
      'lic-yuva-credit-life-calculator',
    ],
  },
];

export function getCalculatorsByCategory(categoryId: CategoryId): Calculator[] {
  const category = CATEGORIES.find(c => c.id === categoryId);
  if (!category) return [];
  return calculators.filter(calc => category.slugs.includes(calc.slug));
}

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return CATEGORIES.find(c => c.slugs.includes(slug));
}
