import {
  Landmark,
  Baby,
  TrendingUp,
  Shield,
  ArrowRightLeft,
  FileText,
  Target,
  BadgePercent,
  Layers,
  Building,
  Filter,
  ShieldCheck,
  Calculator,
  PiggyBank,
  Gift,
  GitCompareArrows,
} from 'lucide-react';
import type { Calculator as CalculatorType } from '@/lib/types';
import { getTagsForSlug, getTaxonomyForSlug } from '@/lib/product-groups';

const rawCalculators: CalculatorType[] = [
  {
    slug: 'lic-premium-calculator',
    title: 'LIC Premium Calculator',
    description: 'Estimate premiums for LIC plans like Jeevan Umang, Utsav, and Labh.',
    summary: 'Use our free LIC Premium Calculator to instantly estimate premiums for popular plans. Enter your age, sum assured, and term to get accurate results for your life insurance needs.',
    icon: ShieldCheck,
    link_text: 'Calculate Premium',
    lastModified: '2026-12-11',
    image: '/images/lic-premium-calculator.png'
  },
  {
    slug: 'lic-jeevan-umang-calculator',
    title: 'LIC Jeevan Umang Calculator',
    description: 'Estimate premium & survival benefits for LIC\'s Jeevan Umang (Plan 945).',
    summary: 'Use our free LIC Jeevan Umang calculator to estimate premiums, guaranteed survival benefits, and maturity value. Compare different PPT options and download your results.',
    icon: ShieldCheck,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/lic-jeevan-umang-calculator.png'
  },
  {
    slug: 'jeevan-utsav-calculator',
    title: 'Jeevan Utsav Calculator',
    description: 'Estimate premiums & guaranteed income for LIC\'s Jeevan Utsav (Plan 771 & 883).',
    summary: 'Use our free LIC Jeevan Utsav calculator to estimate premiums, guaranteed additions, Regular vs Flexi Income, and death benefit. Compare PPT 5–16 years and download results.',
    icon: Gift,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/lic-jeevan-utsav-calculator.png'
  },
  {
    slug: 'lic-jeevan-anand-calculator',
    title: 'LIC Jeevan Anand Calculator',
    description: 'Estimate premium & maturity for LIC\'s New Jeevan Anand (Plan 915).',
    summary: 'Use our free LIC Jeevan Anand calculator (Plan 915) to estimate premiums, maturity, surrender and paid-up values. Includes worked examples, bonus & FAB inputs, PDF download.',
    icon: ShieldCheck,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/lic-jeevan-anand-calculator.png'
  },
  {
    slug: 'lic-jeevan-labh-calculator',
    title: 'LIC Jeevan Labh Calculator',
    description: 'Estimate premium & maturity for LIC\'s Jeevan Labh (Plan 936).',
    summary: 'Use this free LIC Jeevan Labh 936 calculator to instantly estimate maturity benefits, yearly/monthly premiums, bonus rates, and returns. Includes surrender value info and plan comparisons.',
    icon: ShieldCheck,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/lic-jeevan-labh-calculator.png'
  },
  {
    slug: 'lic-single-premium-endowment-calculator',
    title: 'LIC Single Premium Endowment Calculator',
    description: 'Estimate premium & maturity for LIC\'s Single Premium Endowment Plan (Plan 917).',
    summary: 'Use LIC Single Premium Endowment Calculator online free to estimate your premium, maturity value, bonus & tax benefits. Plan 917/717 one-time investment returns explained.',
    icon: PiggyBank,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/lic-single-premium-calculator.png'
  },
  {
    slug: 'lic-maturity-calculator',
    title: 'LIC Maturity Calculator',
    description: 'Estimate maturity, bonus, and surrender values for LIC plans.',
    summary: 'Use our free LIC Maturity Calculator to estimate the final maturity value, including bonuses, for your endowment and traditional plans. Download a PDF summary of your results.',
    icon: Calculator,
    link_text: 'Calculate Maturity',
    lastModified: '2026-12-11',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-surrender-value-calculator',
    title: 'LIC Surrender Value Calculator',
    description: 'Calculate GSV & SSV for LIC plans before maturity.',
    summary: 'Use our free LIC Surrender Value Calculator to find the Guaranteed (GSV) and Special Surrender Value (SSV) for your policy. Understand the financial implications before you surrender.',
    icon: FileText,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/lic-surrender-value-calculator.png'
  },
  {
    slug: 'ppf-calculator',
    title: 'PPF Calculator',
    description: 'Estimate PPF maturity amount and returns.',
    summary: 'Use our free PPF Calculator to estimate how much you\'ll get from your Public Provident Fund (PPF) investment over time. Get instant results for maturity amount, total interest earned, and a year-wise breakdown, all using current government interest rates.',
    icon: Landmark,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/calculate-ppf-online.png'
  },
  {
    slug: 'ssy-calculator',
    title: 'SSY Calculator',
    description: 'Calculate SSY maturity and interest earned.',
    summary: 'Use our free Sukanya Samriddhi Yojana (SSY) Calculator to calculate returns, maturity amount, and tax benefits for your daughter\'s future. Uses latest interest rates.',
    icon: Baby,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/calculate-ssy-online.png'
  },
  {
    slug: 'nps-calculator',
    title: 'NPS Calculator',
    description: 'Estimate pension corpus and monthly pension.',
    summary: 'Use our free National Pension System (NPS) Calculator to estimate your retirement corpus, monthly pension, and tax benefits in India. Plan for a secure retirement.',
    icon: TrendingUp,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/nps-calculator-online.png'
  },
  {
    slug: 'apy-calculator',
    title: 'APY Calculator',
    description: 'Find your required APY contribution.',
    summary: 'Our free Atal Pension Yojana (APY) Calculator helps you find your required monthly contribution for a desired pension amount. Secure your future with a government-backed pension.',
    icon: Shield,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/APY-Calculator-online.png'
  },
  {
    slug: 'fd-vs-ppf-calculator',
    title: 'FD vs PPF Calculator',
    description: 'Compare FD lump-sum vs PPF recurring.',
    summary: 'Compare returns on Fixed Deposit (FD) lump-sum investments vs recurring Public Provident Fund (PPF) contributions with our free calculator. Make an informed investment decision.',
    icon: ArrowRightLeft,
    link_text: 'Compare Now',
    lastModified: '2026-12-11',
    image: '/images/fdvspf-calculator-online.png'
  },
  {
    slug: 'tax-regime-calculator',
    title: 'Tax Regime Calculator',
    description: 'Compare tax under Old vs New regimes.',
    summary: 'Use our free calculator to compare your income tax liability under the Old and New tax regimes in India and find out which is better for you for the current assessment year.',
    icon: FileText,
    link_text: 'Compare Now',
    lastModified: '2026-12-11',
    image: '/images/Old vs New Tax Regime Calculator.png'
  },
  {
    slug: 'retirement-corpus-calculator',
    title: 'Retirement Corpus Calculator',
    description: 'Plan for a comfortable post-retirement life.',
    summary: 'Plan for your retirement by calculating the total corpus required for your post-retirement life based on your financial goals. Use our free retirement calculator.',
    icon: Target,
    link_text: 'Plan Now',
    lastModified: '2026-12-11',
    image: '/images/retirement-corpus-calculator.png'
  },
  {
    slug: 'loan-optimizer',
    title: 'Loan Optimizer',
    description: 'Optimize EMI, prepayment & refinance.',
    summary: 'Use our free Loan Optimization Calculator to calculate your EMI and see how extra payments (prepayment) can help you reduce your loan tenure and save interest.',
    icon: BadgePercent,
    link_text: 'Optimize Now',
    lastModified: '2026-12-11',
    image: '/images/Loan Optimization Calculator.png'
  },
  {
    slug: 'mutual-fund-overlap-calculator',
    title: 'Mutual Fund Overlap',
    description: 'Check for overlap in your mutual funds.',
    summary: 'Check for portfolio overlap in your mutual funds to ensure proper diversification. Use our free Mutual Fund Overlap Calculator for Indian funds.',
    icon: Layers,
    link_text: 'Check Now',
    lastModified: '2026-12-11',
    image: '/images/Mutual Fund Overlap Calculator.png'
  },
  {
    slug: 'ups-pension-calculator',
    title: 'UPS Pension Calculator',
    description: 'Estimate your monthly pension under the Unified Pension Scheme.',
    summary: 'Use our free UPS Pension Calculator to estimate your monthly pension, family pension and lump sum under the Unified Pension Scheme.',
    icon: Building,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/UPS Pension Scheme Calculator.png'
  },
  {
    slug: 'mutual-fund-screener',
    title: 'Mutual Fund Screener',
    description: 'Filter and compare the best mutual funds for your goals.',
    summary: 'Use our free mutual fund screener to filter and compare direct funds by returns, risk, AUM, expense ratio and holdings. Includes overlap check, SIP planner & downloadable CSV.',
    icon: Filter,
    link_text: 'Find Funds',
    lastModified: '2026-12-11',
    image: '/images/PPF-NPS-FD-SSY-Scheme-selector.png'
  },
  {
    slug: 'lic-child-plan',
    title: 'LIC Child Plan Calculator',
    description: 'Calculate premiums and benefits for LIC child insurance plans.',
    summary: 'Use our free LIC Child Plan Calculator to estimate premiums, maturity benefits, and returns for child insurance policies. Plan for your child\'s future with confidence.',
    icon: Baby,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/lic-child-plan-calculator.png'
  },
  {
    slug: 'lic-term-insurance',
    title: 'LIC Term Insurance Calculator',
    description: 'Calculate premiums for LIC term life insurance plans.',
    summary: 'Use our free LIC Term Insurance Calculator to estimate premiums and coverage for term life insurance. Compare different term options and find the best plan for your needs.',
    icon: Shield,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/lic-term-insurance-calculator.png'
  },
  {
    slug: 'lic-loan-calculator',
    title: 'LIC Loan Calculator',
    description: 'Check your policy loan eligibility and interest rates.',
    summary: 'Use our free LIC Loan Calculator to instantly check your loan eligibility, estimate interest rates (9-10%), and plan your repayment against your LIC policy surrender value.',
    icon: Landmark,
    link_text: 'Calculate Loan',
    lastModified: '2026-12-11',
    image: '/images/lic-surrender-value-calculator.png'
  },
  {
    slug: 'lic-vs-sip-calculator',
    title: 'LIC vs SIP Calculator',
    description: 'Compare returns, risk, and tax between LIC and SIP.',
    summary: 'In 2026, should you invest in an LIC policy or an equity SIP? Use our free calculator to compare estimated returns, understand risk and liquidity, and see the exact tax implications to make the right choice.',
    icon: ArrowRightLeft,
    link_text: 'Compare Now',
    lastModified: '2026-12-11',
    image: '/images/lic-surrender-value-calculator.png'
  },
  {
    slug: 'calculate-lic-maturity-amount',
    title: 'How to Calculate LIC Maturity',
    description: 'A step-by-step guide to calculating LIC maturity amount with formula and examples.',
    summary: 'Learn the exact formula for calculating your LIC maturity payout, including Reversionary Bonuses, Final Additional Bonus, and the Section 10(10D) tax benefits. Use our free tool to see your payout.',
    icon: Target,
    link_text: 'Read Guide',
    lastModified: '2026-12-11',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-vs-ppf-calculator',
    title: 'LIC vs PPF Calculator',
    description: 'Compare LIC returns against PPF with our free calculator.',
    summary: 'Choosing between a Life Insurance Corporation (LIC) policy and the Public Provident Fund (PPF)? Compare estimated returns, tax benefits (EEE vs 10(10D)), and find out which fits your goals.',
    icon: GitCompareArrows,
    link_text: 'Compare Now',
    lastModified: '2026-12-11',
    image: '/images/lic-vs-ppf-returns-chart.png'
  },
  {
    slug: 'lic-jeevan-labh-936-vs-736',
    title: 'LIC Jeevan Labh 936 vs 736',
    description: 'Compare discontinued Plan 936 vs active Plan 736 premium, maturity & surrender rules.',
    summary: 'Side-by-side comparison of LIC Jeevan Labh Plan 936 vs Plan 736 including UIN, IRDAI 2024 1-year surrender eligibility, bonus rates, and tax-free maturity.',
    icon: GitCompareArrows,
    link_text: 'Compare Plans',
    lastModified: '2026-11-25',
    image: '/images/lic-jeevan-labh-calculator.png'
  },
  {
    slug: 'lic-bonus-calculator',
    title: 'LIC Bonus Calculator',
    description: 'Calculate annual vested bonus (SRB) and Final Additional Bonus (FAB) for any LIC plan.',
    summary: 'Estimate your LIC policy annual bonus, vested bonus so far, and projected Final Additional Bonus (FAB) at maturity.',
    icon: BadgePercent,
    link_text: 'Calculate Bonus',
    lastModified: '2026-12-11',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-jeevan-lakshya-calculator',
    title: 'LIC Jeevan Lakshya Calculator',
    description: 'Estimate Plan 733 / 933 (Kanyadan) premiums, maturity bonus & 10% family income benefit.',
    summary: 'Calculate LIC Jeevan Lakshya (Plan 733/933) premiums with 3 premium-free years, maturity returns, and the 10% annual death income benefit.',
    icon: ShieldCheck,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-jeevan-tarun-calculator',
    title: 'LIC Jeevan Tarun Calculator',
    description: 'Estimate Plan 734 / 834 child education payouts (ages 20–24) & age-25 maturity.',
    summary: 'Compare all 4 LIC Jeevan Tarun survival benefit options, GST-adjusted premiums, and maturity payouts at age 25.',
    icon: Baby,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-amritbaal-calculator',
    title: 'LIC Amritbaal Calculator',
    description: 'Calculate Plan 774 / 874 guaranteed child maturity with ₹80/₹1,000 annual additions.',
    summary: 'Estimate Single Pay or 5/6/7-year Limited Pay premiums and guaranteed maturity for LIC Amritbaal.',
    icon: Gift,
    link_text: 'Calculate Now',
    lastModified: '2026-12-11',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-irr-calculator',
    title: 'LIC IRR / XIRR Return Calculator',
    description: 'Find the true annualized IRR % of any LIC policy and compare against PPF & SIP.',
    summary: 'Calculate the real IRR / XIRR percentage of your LIC endowment, money-back, or whole-life policy.',
    icon: TrendingUp,
    link_text: 'Check IRR %',
    lastModified: '2026-12-11',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'nri-lic-policy-guide',
    title: 'NRI LIC Policy Guide',
    description: 'NRE vs NRO rules, GST exemption, Section 195 TDS & surrender checklist for NRIs.',
    summary: 'Complete guide for NRIs managing LIC policies from USA, UAE, Singapore & UK including NRE GST exemption and surrender rules.',
    icon: FileText,
    link_text: 'Read Guide',
    lastModified: '2026-12-11',
    image: '/images/lic-surrender-value-calculator.png'
  },
  {
    slug: 'scss-calculator',
    title: 'SCSS Calculator (8.2%)',
    description: 'Calculate Senior Citizen Savings Scheme quarterly interest up to ₹30 Lakh & TDS rules.',
    summary: 'Estimate quarterly interest payouts at 8.2% p.a., 5-year vs 8-year total interest, and Form 15H TDS limits for SCSS.',
    icon: Landmark,
    link_text: 'Calculate Quarterly Payout',
    lastModified: '2026-12-11',
    image: '/images/calculate-ppf-online.png'
  },
  {
    slug: 'post-office-mis-calculator',
    title: 'Post Office MIS Calculator (7.4%)',
    description: 'Calculate POMIS monthly income for ₹9 Lakh Single and ₹15 Lakh Joint accounts.',
    summary: 'Check your exact monthly payout from Post Office Monthly Income Scheme at 7.4% p.a. and compare against SCSS & Bank FD.',
    icon: PiggyBank,
    link_text: 'Calculate Monthly Income',
    lastModified: '2026-12-11',
    image: '/images/calculate-ppf-online.png'
  },
  {
    slug: 'nsc-calculator',
    title: 'NSC Calculator (7.7%)',
    description: 'Calculate 5-year National Savings Certificate maturity & Section 80C interest schedule.',
    summary: 'Estimate NSC maturity at 7.7% p.a. compounded annually with year-wise Section 80C deemed reinvestment breakdown.',
    icon: Landmark,
    link_text: 'Calculate NSC',
    lastModified: '2026-12-11',
    image: '/images/calculate-ppf-online.png'
  },
  {
    slug: 'kvp-calculator',
    title: 'KVP Doubling Calculator (7.5%)',
    description: 'Check Kisan Vikas Patra 115-month doubling date, maturity & 2.5-year exit date.',
    summary: 'Calculate when your KVP lump-sum doubles in 115 months at 7.5% p.a. with year-by-year compounding.',
    icon: TrendingUp,
    link_text: 'Calculate KVP',
    lastModified: '2026-12-11',
    image: '/images/calculate-ppf-online.png'
  },
  {
    slug: 'ppf-vs-nps-calculator',
    title: 'PPF vs NPS Comparison Calculator',
    description: 'Compare 7.1% tax-free PPF vs market-linked NPS returns, 80CCD(1B) & annuity.',
    summary: 'Side-by-side comparison of PPF (EEE 100% tax-free) and NPS Tier-1 (60% lump sum + 40% annuity pension) up to age 60.',
    icon: GitCompareArrows,
    link_text: 'Compare PPF vs NPS',
    lastModified: '2026-12-11',
    image: '/images/calculate-ppf-online.png'
  },
  {
    slug: 'epf-calculator',
    title: 'EPF + EPS Calculator (8.25%)',
    description: 'Calculate EPF + VPF maturity at 8.25% p.a. with ₹1,250 EPS ceiling split.',
    summary: 'Project your EPF retirement corpus using EPFO monthly running-balance compounding, salary hikes, VPF, and ₹2.5L tax cap.',
    icon: Landmark,
    link_text: 'Calculate EPF',
    lastModified: '2026-12-11',
    image: '/images/calculate-ppf-online.png'
  },
  {
    slug: 'swp-calculator',
    title: 'SWP Calculator (With Inflation)',
    description: 'Test how long your mutual fund corpus lasts with inflation-adjusted monthly payouts.',
    summary: 'Simulate Systematic Withdrawal Plan (SWP) monthly income, annual inflation step-up, and remaining balance.',
    icon: TrendingUp,
    link_text: 'Calculate SWP',
    lastModified: '2026-12-11',
    image: '/images/retirement-calc-og.png'
  },
  {
    slug: 'lic-new-endowment-calculator',
    title: 'LIC New Endowment Calculator (714/914)',
    description: 'Calculate Plan 714 / 914 premium with GST, vested SRB bonus & tax-free maturity.',
    summary: 'Estimate premiums, 125% Sum Assured death benefit, and maturity returns for LIC New Endowment Plan 714 and Plan 914.',
    icon: ShieldCheck,
    link_text: 'Calculate Endowment',
    lastModified: '2026-12-11',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-money-back-20-years-calculator',
    title: 'LIC Money Back 20 Yrs Calculator (720/920)',
    description: 'Calculate Plan 720 / 920 survival payouts (Years 5, 10, 15) and Year-20 maturity.',
    summary: 'Estimate 15-year PPT premiums, 20% survival payouts at Years 5, 10, 15, and 40% + bonus maturity for LIC Money Back 20 Years.',
    icon: PiggyBank,
    link_text: 'Calculate Money Back',
    lastModified: '2026-12-11',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-money-back-25-years-calculator',
    title: 'LIC Money Back 25 Yrs Calculator (721/921)',
    description: 'Plan 721 payouts: 15% at Years 5, 10, 15, 20 and 40% + bonus maturity at Year 25.',
    summary: 'Estimate 20-year PPT premiums (0% GST), guaranteed vs bonus-based returns, death cover (125% SA) and IRR for LIC New Money Back 25 Years (UIN 512N278V03).',
    icon: PiggyBank,
    link_text: 'Calculate Money Back 25',
    lastModified: '2026-12-23',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-plan-comparison',
    title: 'LIC Plan Comparison Tool',
    description: 'Compare Jeevan Labh, Jeevan Anand, Umang, Utsav, Lakshya, Endowment & Money Back.',
    summary: 'Side-by-side comparison of LIC top 7 plans on annual premium, PPT, payout type, and true tax-free IRR.',
    icon: GitCompareArrows,
    link_text: 'Compare LIC Plans',
    lastModified: '2026-12-11',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-bonus-rates',
    title: 'LIC Bonus Rates 2026 Table & Guide',
    description: 'Latest Simple Reversionary Bonus (SRB) & FAB slabs across active LIC plans.',
    summary: 'Check plan-by-plan LIC Simple Reversionary Bonus rates per ₹1,000 Sum Assured, slab step-ups, and Final Additional Bonus rules.',
    icon: FileText,
    link_text: 'View Bonus Rates',
    lastModified: '2026-12-11',
    image: '/images/lic-bonus-rates-banner.png'
  },
  {
    slug: 'lic-paid-up-value',
    title: 'LIC Paid-Up Value Calculator & Guide',
    description: 'Stop paying LIC premiums without losing your accumulated capital or cover.',
    summary: 'Calculate reduced Paid-Up Sum Assured and vested bonus when you stop paying premiums after 2–3 years.',
    icon: ShieldCheck,
    link_text: 'Calculate Paid-Up',
    lastModified: '2026-12-11',
    image: '/images/lic-paid-up-value-banner.png'
  },
  {
    slug: 'lic-policy-status',
    title: 'LIC Policy Status Check Online 2026',
    description: 'Check LIC policy status, due dates & revival online via portal, WhatsApp or SMS.',
    summary: 'Step-by-step guide to check your LIC policy status, premium due date, and lapse status without visiting a branch.',
    icon: ShieldCheck,
    link_text: 'Check Policy Status',
    lastModified: '2026-12-11',
    image: '/images/lic-status-check-online.png'
  },
  {
    slug: 'lic-premium-receipt-download',
    title: 'LIC Premium Receipt Download Guide',
    description: 'Download official LIC premium paid certificates for Section 80C tax filing.',
    summary: 'Download LIC annual and single premium receipts instantly via the LIC Customer Portal, Pay Direct, or WhatsApp.',
    icon: FileText,
    link_text: 'Download Receipt',
    lastModified: '2026-12-11',
    image: '/images/about us.png'
  },
  {
    slug: 'lic-vs-mutual-fund',
    title: 'LIC vs Mutual Fund Comparison 2026',
    description: 'Compare 20-year wealth from LIC endowment plans vs Equity Mutual Fund SIPs.',
    summary: 'Real Rupee comparison showing how Term Insurance + Equity Mutual Fund SIP compares against traditional LIC plans.',
    icon: ArrowRightLeft,
    link_text: 'Compare Wealth',
    lastModified: '2026-12-11',
    image: '/images/lic-vs-mutual-fund-banner.png'
  },
  {
    slug: 'pli-calculator',
    title: 'PLI Calculator (Santosh, Suraksha & Sumangal)',
    description: 'Calculate Postal Life Insurance (PLI) premium, bonus (₹52–₹76/1k) & maturity up to ₹50L.',
    summary: 'Estimate monthly premiums, vested annual bonuses, and maturity payouts for India Post PLI Santosh, Suraksha, and Sumangal.',
    icon: ShieldCheck,
    link_text: 'Calculate PLI',
    lastModified: '2026-12-11',
    image: '/images/Bharat-saver-home-page-top.png'
  },
  {
    slug: 'rpli-calculator',
    title: 'RPLI Calculator (Gram Suraksha & Santosh)',
    description: 'Calculate Rural Postal Life Insurance (RPLI) bonus & maturity up to ₹10L.',
    summary: 'Estimate premiums and maturity benefits for India Post RPLI Gram Suraksha, Gram Santosh, and Gram Sumangal.',
    icon: ShieldCheck,
    link_text: 'Calculate RPLI',
    lastModified: '2026-12-11',
    image: '/images/Bharat-saver-home-page-top.png'
  },
  {
    slug: 'lic-bima-jyoti-calculator',
    title: 'LIC New Bima Jyoti Calculator (Plan 890 / 760 / 860)',
    description: 'Compare active Plan 890 (6% cumulative GA) vs legacy Plan 760/860 (₹50/₹1,000 GA), 0% GST & IRR.',
    summary: 'Calculate active LIC New Bima Jyoti Plan 890 (UIN: 512N395V01) and legacy Plans 760/860 maturity, cumulative GA, 10(10D) tax status & real IRR.',
    icon: ShieldCheck,
    link_text: 'Calculate Bima Jyoti',
    lastModified: '2026-12-22',
    image: '/images/lic-jeevan-labh-calculator.png'
  },
  {
    slug: 'lic-jeevan-azad-calculator',
    title: 'LIC Jeevan Azad Calculator (Plan 868 / 768 — Withdrawn)',
    description: 'Existing policyholder calculator for short-PPT premiums (Term − 8 yrs) & guaranteed ₹2L–₹5L maturity.',
    summary: 'Existing policyholder servicing tool for LIC Jeevan Azad (UIN: 512N348V01 — Withdrawn): check guaranteed ₹2L–₹5L maturity & active replacements.',
    icon: ShieldCheck,
    link_text: 'Check Jeevan Azad',
    lastModified: '2026-12-25',
    image: '/images/lic-child-plan-calculator.png'
  },
  {
    slug: 'lic-new-jeevan-shanti-calculator',
    title: 'LIC New Jeevan Shanti Calculator (Plan 758 / 858)',
    description: 'Estimate lifelong Single & Joint Life deferred pension after 1–5 year deferment (UIN: 512N338V08).',
    summary: 'Calculate monthly, quarterly, half-yearly, or yearly guaranteed annuity under active LIC New Jeevan Shanti Plan 758 (UIN: 512N338V08).',
    icon: ShieldCheck,
    link_text: 'Calculate Jeevan Shanti',
    lastModified: '2026-12-25',
    image: '/images/nps-calculator-online.png'
  },
  {
    slug: 'lic-jeevan-saral-calculator',
    title: 'LIC Jeevan Saral Calculator (Plan 165)',
    description: 'Check Death SA (250× monthly premium), MSA, Loyalty Additions & GSV for existing Plan 165 bonds.',
    summary: 'Existing policyholder calculator for LIC Jeevan Saral Plan 165 (withdrawn Dec 31, 2014): check maturity, loyalty additions, and surrender floor.',
    icon: ShieldCheck,
    link_text: 'Check Jeevan Saral',
    lastModified: '2026-12-21',
    image: '/images/lic-paid-up-value-banner.png'
  },
  {
    slug: 'lic-revival-late-fee-calculator',
    title: 'LIC Revival Late Fee Calculator',
    description: 'Estimate overdue arrears, 9.5% half-yearly revival interest, GST & DGH requirements.',
    summary: 'Calculate LIC lapsed policy revival late fee, missed installment arrears, Special Revival Campaign concession, and Form 680 rules.',
    icon: Calculator,
    link_text: 'Calculate Revival Fee',
    lastModified: '2026-12-21',
    image: '/images/lic-status-check-online.png'
  },
  {
    slug: 'post-office-rd-calculator',
    title: 'Post Office RD Calculator (6.7% p.a.)',
    description: 'Calculate 5-year & 10-year India Post Recurring Deposit maturity with quarterly compounding.',
    summary: 'Estimate Post Office RD maturity, quarterly compounded interest at 6.7% p.a., default fee rules, and 3-year premature closure value.',
    icon: Landmark,
    link_text: 'Calculate Post Office RD',
    lastModified: '2026-12-21',
    image: '/images/calculate-ppf-online.png'
  },
  {
    slug: 'post-office-td-calculator',
    title: 'Post Office TD Calculator (6.9%–7.5%)',
    description: 'Calculate annual interest payouts across 1, 2, 3, and 5-year India Post Time Deposits.',
    summary: 'Estimate annual interest credits and Section 80C tax eligibility for 1-yr (6.9%), 2-yr (7.0%), 3-yr (7.1%), and 5-yr (7.5%) Post Office TD.',
    icon: Landmark,
    link_text: 'Calculate Post Office TD',
    lastModified: '2026-12-21',
    image: '/images/fdvspf-calculator-online.png'
  },
  {
    slug: 'gratuity-calculator',
    title: 'Gratuity Calculator India (15/26 & ₹20L Tax)',
    description: 'Calculate employee gratuity under 15/26, 15/30 & Fixed-Term Employee pro-rata rules.',
    summary: 'Compute exact gratuity payout with 6-month rounding rule, FTE 1-year eligibility, and ₹20 lakh Section 10(10) tax exemption.',
    icon: Calculator,
    link_text: 'Calculate Gratuity',
    lastModified: '2026-12-21',
    image: '/images/retirement-corpus-calculator.png'
  },
  {
    slug: 'hra-exemption-calculator',
    title: 'HRA Exemption Calculator (Sec 10(13A))',
    description: 'Calculate tax-exempt HRA for Metro (50%) & Non-Metro (40%) cities under Old vs New Regimes.',
    summary: 'Compute all three Rule 2A limbs, exempt vs taxable HRA, landlord ₹1L PAN rule, and Old vs New Tax Regime comparison.',
    icon: Calculator,
    link_text: 'Calculate HRA Exemption',
    lastModified: '2026-12-21',
    image: '/images/Old vs New Tax Regime Calculator.png'
  },
  {
    slug: 'lic-bima-ratna-calculator',
    title: 'LIC Bima Ratna Calculator (Plan 864 / 764 — Withdrawn)',
    description: 'Existing policyholder calculator for step-up Guaranteed Additions (₹50/₹55/₹60), dual 25% payouts & maturity.',
    summary: 'Existing policyholder servicing tool for LIC Bima Ratna (UIN: 512N345V02 — Withdrawn): check Guaranteed Additions, dual 25% survival payouts & maturity.',
    icon: ShieldCheck,
    link_text: 'Check Bima Ratna',
    lastModified: '2026-12-25',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-new-childrens-money-back-calculator',
    title: "LIC New Children's Money Back Plan 732 Calculator",
    description: 'Calculate Plan 732 (ex-932) premiums, age 18/20/22 survival payouts, 0% GST & age-25 maturity IRR.',
    summary: "Estimate LIC's New Children's Money Back Plan 732 (UIN: 512N296V03) premiums, official HSA/mode rebates, guaranteed 20% payouts at 18/20/22, and age-25 maturity.",
    icon: ShieldCheck,
    link_text: 'Calculate Plan 732',
    lastModified: '2026-12-22',
    image: '/images/lic-child-plan-calculator.png'
  },
  {
    slug: 'lic-bima-shree-calculator',
    title: 'LIC Bima Shree Calculator (Plan 748 / Legacy 948)',
    description: 'Calculate Bima Shree premiums across 14–28 yr terms, ₹50/₹55 GA, dual 10(10D) checks & IRR.',
    summary: "Verified calculator for LIC's Bima Shree Plan 748 (UIN: 512N316V03, ex-948): 21 brochure anchor premiums, survival payouts, 0% GST savings, and guaranteed IRR.",
    icon: ShieldCheck,
    link_text: 'Calculate Bima Shree',
    lastModified: '2026-12-22',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-bima-platinum-calculator',
    title: 'LIC Bima Platinum Calculator (Plan 770)',
    description: 'Calculate Plan 770 10% Regular & 70% Booster Income, cumulative ₹70 GA, 10(10D) trap & IRR.',
    summary: "Estimate LIC's Bima Platinum Plan 770 (UIN: 512N397V01, open 7 Sep 2026 – 31 Mar 2027) guaranteed income, booster payout, cumulative GA, and 10(10D) tax status.",
    icon: ShieldCheck,
    link_text: 'Calculate Bima Platinum',
    lastModified: '2026-12-22',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-bima-lakshmi-calculator',
    title: 'LIC Bima Lakshmi Calculator (Plan 881 — Women Plan)',
    description: 'Calculate Options A/B/C, 7% cumulative GA over 25 yrs, Female Critical Illness & IRR.',
    summary: "Women-exclusive LIC Bima Lakshmi Plan 881 (UIN: 512N389V01): compare Option A/B/C survival payouts, 25Y maturity, 0% GST savings & Section 10(10D) status.",
    icon: ShieldCheck,
    link_text: 'Calculate Bima Lakshmi',
    lastModified: '2026-12-22',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-5-lakh-tax-free-guide',
    title: 'Which LIC Plan Is Tax Free Above ₹5 Lakh? (10(10D) Guide)',
    description: 'Compare Bima Shree, Bima Ratna, Jeevan Utsav, Jeevan Labh, Bima Platinum & Bima Lakshmi under ₹5L & 10% tax rules.',
    summary: 'HNI Section 10(10D) comparison covering the ₹5 lakh non-ULIP cap, 10% Sum Assured rule, post-tax IRR drag, and pre-Apr 2023 grandfathering.',
    icon: ShieldCheck,
    link_text: 'Read ₹5L Tax Guide',
    lastModified: '2026-12-22',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-new-jeevan-sathi-calculator',
    title: 'LIC New Jeevan Sathi Calculator (Plan 888 — Joint Life)',
    description: 'Calculate exact ₹70/₹1,000 Guaranteed Additions, Option I vs II death cover, 75%/90% GSV & 10(10D) tax status.',
    summary: "Single-premium joint-life endowment calculator for married couples (UIN: 512N393V01): exact Guaranteed Additions, 1st/2nd/simultaneous death scenarios & 0% GST.",
    icon: ShieldCheck,
    link_text: 'Calculate Plan 888',
    lastModified: '2026-12-22',
    image: '/images/lic-single-premium-calculator.png'
  },
  {
    slug: 'lic-new-jeevan-sathi-limited-calculator',
    title: 'LIC New Jeevan Sathi Limited Premium (Plan 889)',
    description: 'Calculate 7% cumulative GA, PPT 5/10/15 yrs, built-in first-death waiver, Option I/II & 10(10D) tax.',
    summary: "Limited-premium joint-life endowment calculator (UIN: 512N394V01): 7% cumulative Guaranteed Additions, first-death base premium waiver & 0% GST.",
    icon: ShieldCheck,
    link_text: 'Calculate Plan 889',
    lastModified: '2026-12-22',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-nav-jeevan-shree-calculator',
    title: 'LIC Nav Jeevan Shree Calculator (Plan 912)',
    description: 'Calculate 8.5%–9.5% cumulative GA, PPT 6/8/10/12/15 yrs, Option I (7×) vs II (10×) & 10(10D) IRR.',
    summary: "Active limited-premium guaranteed endowment calculator (UIN: 512N387V02): tiered 8.50%/9.00%/9.50% cumulative GA, 0% GST & tax checks.",
    icon: ShieldCheck,
    link_text: 'Calculate Plan 912',
    lastModified: '2026-12-22',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-digi-term-calculator',
    title: 'LIC Digi Term Calculator (Plan 876)',
    description: 'Official ₹50L/20Y brochure premiums, Level vs Increasing SA (2×), 18%→0% GST savings & installment rules.',
    summary: "Online-only pure risk term plan calculator (UIN: 512N356V02): 24 exact brochure samples, Increasing SA curve, URPV & Digi Term vs Tech-Term.",
    icon: ShieldCheck,
    link_text: 'Calculate Digi Term',
    lastModified: '2026-12-22',
    image: '/images/lic-term-insurance-calculator.png'
  },
  {
    slug: 'lic-saral-jeevan-bima-calculator',
    title: 'LIC Saral Jeevan Bima Calculator (Plan 859)',
    description: 'Official Age 30/₹5L brochure rates, 45-day waiting period, 70% cancellation value & 0% GST savings.',
    summary: "IRDAI-standardized ₹5L–₹25L term plan calculator (UIN: 512N341V01): modal loadings (+2%/+3%), 10× AP death floor & 80%/90% suicide rule.",
    icon: ShieldCheck,
    link_text: 'Calculate Plan 859',
    lastModified: '2026-12-22',
    image: '/images/lic-term-insurance-calculator.png'
  },
  {
    slug: 'lic-jeevan-kiran-calculator',
    title: 'LIC Jeevan Kiran Calculator (Plan 870 — Withdrawn)',
    description: 'Withdrawn 1 Jan 2025: existing maturity, 0% renewal GST, 5-yr settlement & ROP vs pure term + SIP math.',
    summary: "Existing policyholder servicing & TROP opportunity-cost calculator (UIN: 512N353V01): base refund, unrefunded 4.5%/2.25% GST & no-loan rules.",
    icon: ShieldCheck,
    link_text: 'Check Plan 870',
    lastModified: '2026-12-22',
    image: '/images/lic-term-insurance-calculator.png'
  },
  {
    slug: 'lic-jeevan-raksha-calculator',
    title: 'LIC Jeevan Raksha Calculator (Plan 894)',
    description: 'Launched 7 Sep 2026: ₹5L–₹24L pure term, 7.5%/3% online rebate, Accident Rider 3× cap & 0% GST.',
    summary: "Pure-risk term plan calculator (UIN: 512N368V01, NOT old Jeevan Rakshak 827): online rebate savings, installment gates & Plan 894 vs 859 vs 876.",
    icon: ShieldCheck,
    link_text: 'Calculate Plan 894',
    lastModified: '2026-12-22',
    image: '/images/lic-term-insurance-calculator.png'
  },
  {
    slug: 'lic-jeevan-akshay-vii-calculator',
    title: 'LIC Jeevan Akshay-VII Calculator (Plan 857 — Withdrawn)',
    description: 'Withdrawn Dec 2026: check existing policy options A–J, Age 60 rates, Options F/J loan/surrender & Smart Pension 879.',
    summary: "Existing policyholder servicing tool for LIC Jeevan Akshay-VII (UIN: 512N337V07, withdrawn 24 Dec 2026): check A–J payouts & Options F/J surrender/loan caps.",
    icon: ShieldCheck,
    link_text: 'Check Plan 857',
    lastModified: '2026-12-25',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-saral-pension-calculator',
    title: 'LIC Saral Pension Calculator (Plan 862)',
    description: 'Official Age 60 rates (₹62,300/₹61,600), 95% critical illness surrender, 6-mo loan & 0% GST.',
    summary: "IRDAI-standardized immediate annuity (UIN: 512N342V05): Single vs Joint Life (both 100% ROP), post-tax yield & Plan 862 vs 857.",
    icon: ShieldCheck,
    link_text: 'Calculate Plan 862',
    lastModified: '2026-12-22',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-new-pension-plus-calculator',
    title: 'LIC New Pension Plus Calculator (Plan 867)',
    description: 'ULIP pension corpus at 4%/8%/10% with exact Online vs Offline charges, GA, 0% GST & NPS gap.',
    summary: "Active unit-linked pension calculator (UIN: 512L347V01): 4 funds, 1.35% FMC, Guaranteed Additions, 60% commutation vs annuity & Plan 867 vs NPS.",
    icon: ShieldCheck,
    link_text: 'Calculate Plan 867',
    lastModified: '2026-12-22',
    image: '/images/retirement-corpus-calculator.png'
  },
  {
    slug: 'lic-new-jeevan-dhara-ii-calculator',
    title: 'LIC New Jeevan Dhara-II Calculator (Plan 892)',
    description: 'Deferred annuity across 11 options: official Age 45 samples, Age 60 illustrations, ROP, GSV floor, loan & 0% GST.',
    summary: "Active deferred annuity calculator (UIN: 512N398V01): regular Options 1–9 & single Options 10–11, official sample rates, early ROP schedules, GSV floor, liquidity & exact quote override.",
    icon: ShieldCheck,
    link_text: 'Calculate Plan 892',
    lastModified: '2026-12-23',
    image: '/images/retirement-corpus-calculator.png'
  },
  {
    slug: 'lic-smart-pension-calculator',
    title: 'LIC Smart Pension Calculator (Plan 879)',
    description: 'Immediate annuity across 21 options (A–J), 60% Liquidity Option, NPS +3% boost & 0% GST.',
    summary: "Active single-premium immediate annuity calculator (UIN: 512N386V01): Age 60 Option A ₹85,000 sample, 21 single/joint options, 5-yr 60% liquidity & post-tax vs SCSS.",
    icon: ShieldCheck,
    link_text: 'Calculate Plan 879',
    lastModified: '2026-12-23',
    image: '/images/retirement-corpus-calculator.png'
  },
  {
    slug: 'lic-siip-calculator',
    title: 'LIC SIIP Calculator (Plan 752 / 852)',
    description: 'ULIP maturity at 4%/8%/10% with Online vs Offline fees, Guaranteed Additions, Mortality Refund & 0% GST.',
    summary: "Regular-premium ULIP calculator (UIN: 512L334V02): 4 funds, Y6+ admin, 1.35% FMC, 100% mortality refund & Section 10(10D) ₹2.5L check.",
    icon: ShieldCheck,
    link_text: 'Calculate LIC SIIP',
    lastModified: '2026-12-23',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-index-plus-calculator',
    title: 'LIC Index Plus Calculator (Plan 873)',
    description: 'Nifty 50 & Nifty 100 ULIP returns at 4%/8%/10% with dual-slab GA, Mortality Refund & 0% GST.',
    summary: "Index-linked ULIP calculator (UIN: 512L354V01): Flexi Growth & Flexi Smart Growth funds, 1.35% FMC, 100% mortality refund & 10(10D) check.",
    icon: ShieldCheck,
    link_text: 'Calculate Index Plus',
    lastModified: '2026-12-23',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-protection-plus-calculator',
    title: 'LIC Protection Plus Calculator (Plan 886)',
    description: 'ULIP maturity at 4%/8%/10% across 6 funds, 5/7/10/15 yr PPT, 100% Mortality Refund & 0% GST.',
    summary: "Flexible-PPT ULIP calculator (UIN: 512L361V01): 6 funds, Online vs Offline fees, 100% mortality refund & Section 10(10D) 10x SA check.",
    icon: ShieldCheck,
    link_text: 'Calculate Plan 886',
    lastModified: '2026-12-23',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-micro-bachat-calculator',
    title: 'LIC Micro Bachat Calculator (Plan 751 / 951)',
    description: 'Micro-insurance endowment (₹1L–₹2L SA): Age 30/15Y ₹5,385 sample, Auto Cover, Loan & 0% GST.',
    summary: "Active micro-insurance calculator (UIN: 512N329V03): guaranteed BSA maturity, Loyalty Additions, Auto Cover & 0% GST savings.",
    icon: ShieldCheck,
    link_text: 'Calculate Micro Bachat',
    lastModified: '2026-12-23',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-jan-suraksha-calculator',
    title: 'LIC Jan Suraksha Calculator (Plan 880)',
    description: 'Micro-insurance limited pay (Term − 5) with 4% annual Guaranteed Additions, Auto Cover & 0% GST.',
    summary: "Active micro-insurance calculator (UIN: 512N388V01): ₹1L–₹2L BSA, 4% annual GA, Auto Cover, Policy Loan & 0% GST savings.",
    icon: ShieldCheck,
    link_text: 'Calculate Plan 880',
    lastModified: '2026-12-23',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-new-cancer-cover-calculator',
    title: 'LIC New Cancer Cover Calculator (Plan 908)',
    description: 'Early Stage (25% + 3y waiver) & Major Stage (100% + 1%/mo × 10 yrs) payouts, Option I vs II & 0% GST.',
    summary: "Fixed-benefit cancer cover simulator (Plan 908, UIN: 512N370V01, ex-905): Level vs Increasing (+10%/yr) SI, 180-day wait, Section 80D & 0% GST.",
    icon: ShieldCheck,
    link_text: 'Calculate Cancer Cover',
    lastModified: '2026-12-25',
    image: '/images/lic-term-insurance-calculator.png'
  },
  {
    slug: 'lic-nivesh-plus-calculator',
    title: 'LIC Nivesh Plus Calculator (Plan 749)',
    description: 'Single-premium ULIP maturity at 4%/8%/10% with Option 1 (1.25×) vs 2 (10×), GA (3%–7%) & 0% GST.',
    summary: "Single-premium ULIP calculator (UIN: 512L317V02): Nil admin, 1.5%/3.3% allocation, 1.35% FMC, GA & Section 10(10D) ₹2.5L check.",
    icon: ShieldCheck,
    link_text: 'Calculate Nivesh Plus',
    lastModified: '2026-12-23',
    image: '/images/lic-single-premium-calculator.png'
  },
  {
    slug: 'lic-health-shield-calculator',
    title: 'LIC Health Shield Calculator (Plan 907)',
    description: 'Fixed-benefit family hospital cash (₹2.5k–₹10k/day), 2× ICU, 100× Major Surgical Pool, NCB & 0% GST.',
    summary: 'Active fixed-benefit health calculator (UIN: 512N369V01): Applicable Daily Benefit, 2× ICU, 100× Major Surgical Pool, Section 80D & 0% GST.',
    icon: ShieldCheck,
    link_text: 'Calculate Health Shield',
    lastModified: '2026-12-24',
    image: '/images/lic-term-insurance-calculator.png'
  },
  {
    slug: 'lic-bima-kavach-calculator',
    title: 'LIC Bima Kavach Calculator (Plan 887)',
    description: '₹2 Crore+ high-cover pure term protection up to Age 100, Level vs 2× Increasing SA, Limited Pay & 0% GST.',
    summary: 'Active high-value pure term calculator (UIN: 512N360V01): min ₹2 Cr cover, up to Age 100, 5/10/15Y PPT, Life Stage top-up & 0% GST.',
    icon: ShieldCheck,
    link_text: 'Calculate Bima Kavach',
    lastModified: '2026-12-24',
    image: '/images/lic-term-insurance-calculator.png'
  },
  {
    slug: 'lic-new-tech-term-calculator',
    title: 'LIC New Tech-Term Calculator (Plan 954)',
    description: 'Direct online pure term insurance for ages 18–65 (cover till age 80), ₹50L+ cover, 2× Increasing SA & 0% GST.',
    summary: 'Active online pure term calculator (UIN: 512N351V02): ages 18–65, max maturity 80, Non-Smoker vs Smoker rates & 0% GST savings.',
    icon: ShieldCheck,
    link_text: 'Calculate Tech-Term 954',
    lastModified: '2026-12-24',
    image: '/images/lic-term-insurance-calculator.png'
  },
  {
    slug: 'lic-yuva-term-calculator',
    title: 'LIC Yuva Term Calculator (Plan 875)',
    description: 'Active offline pure term plan for ages 18–45 (₹50L–₹5 Cr+) compared side-by-side against online Digi Term 876.',
    summary: 'Active offline young-adult term calculator (UIN: 512N355V02): Level vs 2× Increasing cover, 10/15Y Limited Pay & 0% GST.',
    icon: ShieldCheck,
    link_text: 'Calculate Yuva Term',
    lastModified: '2026-12-24',
    image: '/images/lic-term-insurance-calculator.png'
  },
  {
    slug: 'lic-yuva-credit-life-calculator',
    title: 'LIC Yuva Credit Life Calculator (Plan 877)',
    description: 'Offline decreasing home/business loan protection schedule (6%–12% interest rate), Single/Limited Pay & 0% GST.',
    summary: 'Active decreasing loan-cover calculator (UIN: 512N357V01): year-by-year 6%–12% Risk Cover Schedule vs bank loan balance.',
    icon: ShieldCheck,
    link_text: 'Calculate Plan 877',
    lastModified: '2026-12-24',
    image: '/images/lic-term-insurance-calculator.png'
  },
  {
    slug: 'lic-digi-credit-life-calculator',
    title: 'LIC Digi Credit Life Calculator (Plan 878)',
    description: 'Online direct decreasing loan-liability term cover schedule (6%–12% rate) without bank/agent commission & 0% GST.',
    summary: 'Active online decreasing loan-cover calculator (UIN: 512N358V01): 6%–12% amortization schedule vs mortgage principal & 0% GST.',
    icon: ShieldCheck,
    link_text: 'Calculate Plan 878',
    lastModified: '2026-12-24',
    image: '/images/lic-term-insurance-calculator.png'
  },
  {
    slug: 'lic-gift-city-wealth-builder-plus-calculator',
    title: 'LIC GIFT City Wealth Builder Plus (USD ULIP)',
    description: 'USD-denominated regular-premium ULIP (UIN IIOLIC001V01202526) via GIFT City IFSC for NRIs & LRS investors.',
    summary: 'IFSCA-regulated USD ULIP simulator: 4 USD funds (Growth, Balanced, Secured, Bond), 7× USD cover & INR depreciation hedge.',
    icon: TrendingUp,
    link_text: 'Simulate USD ULIP',
    lastModified: '2026-12-24',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-riders-guide',
    title: 'LIC Official Riders Guide & Cap Calculator',
    description: 'All 7 active LIC Riders by UIN (AD&DB, Accident, PWB, New Term, Linked ADB, Critical Illness & Female CI).',
    summary: 'Interactive LIC 7-Rider simulator checking IRDAI 30% non-health & 100% health premium caps, ₹1 Cr / ₹25L limits & 0% GST.',
    icon: Shield,
    link_text: 'Check Rider Eligibility',
    lastModified: '2026-12-24',
    image: '/images/lic-term-insurance-calculator.png'
  },
  {
    slug: 'lic-plan-selector',
    title: 'LIC Plan Selector Tool (All 42 Active Plans)',
    description: 'Match your age, goal, budget & tax slab across all 42 verified active LIC plans — filtering out withdrawn legacy plans.',
    summary: 'Interactive LIC plan recommendation engine & complete directory across all 42 active Term, Endowment, Money Back, Pension, Child, ULIP, Health & GIFT City plans.',
    icon: Filter,
    link_text: 'Find My LIC Plan',
    lastModified: '2026-12-25',
    image: '/images/lic-premium-calculator.png'
  },
  {
    slug: 'lic-claim-settlement-process',
    title: 'LIC Claim Settlement & Nomination Checklist',
    description: 'Exact LIC Form 3825 (Maturity) & Form 3783/3784 (Death) document packet, Section 39 nomination & 15-day SLA.',
    summary: 'Interactive LIC claim checklist generator for Maturity, Survival, Early/Non-Early Death, Accident & delayed-claim penal interest.',
    icon: FileText,
    link_text: 'Generate Claim Checklist',
    lastModified: '2026-12-24',
    image: '/images/lic-maturity-calculator.png'
  },
  {
    slug: 'lic-unclaimed-amount-check',
    title: 'LIC Unclaimed Amount Check & SCWF Guide',
    description: 'Search forgotten LIC maturity & death payouts by Name, DOB & PAN, check accrued interest & 10-yr SCWF recovery.',
    summary: 'Step-by-step LIC unclaimed policyholder lookup workflow, mandatory IRDAI unclaimed interest estimator & 25-yr SCWF claim window.',
    icon: Calculator,
    link_text: 'Check Unclaimed Rules',
    lastModified: '2026-12-24',
    image: '/images/lic-status-check-online.png'
  },
  {
    slug: 'lic-online-payment-enach-guide',
    title: 'LIC Online Payment, Pay Direct & eNACH Guide',
    description: 'Compare 2% Yearly rebate vs Monthly eNACH, register/cancel NACH mandates, check grace periods & avoid bounce fees.',
    summary: 'Complete LIC renewal payment channels hub: Pay Direct without login, eNACH debit dates, mode-rebate savings & grace-period rules.',
    icon: BadgePercent,
    link_text: 'Compare Payment Modes',
    lastModified: '2026-12-24',
    image: '/images/lic-status-check-online.png'
  },
  {
    slug: 'lic-grievance-ombudsman-fraud-guide',
    title: 'LIC Grievance, Ombudsman & Fraud Call Guide',
    description: 'Escalate LIC claim disputes (GRO → Bima Bharosa 155255 → ₹50L Insurance Ombudsman) & verify fake bonus scam calls.',
    summary: 'Interactive 4-tier LIC complaint escalation tracker, 30-day Free-Look cancellation rules & spurious-call fraud red-flag checker.',
    icon: ShieldCheck,
    link_text: 'Check Escalation Steps',
    lastModified: '2026-12-24',
    image: '/images/lic-status-check-online.png'
  },
  {
    slug: 'lic-group-insurance-pmjjby-guide',
    title: 'LIC Group Insurance, Employee Benefits & PMJJBY Guide',
    description: 'All 15 official LIC Pension & Group Schemes (Gratuity, Superannuation, Leave Encashment, OYRGTA, Credit Life) + PMJJBY ₹436/₹2L calculator.',
    summary: 'Interactive PMJJBY (UIN: 512G300V01) pro-rata ₹436/₹2L cover & Employer Group Gratuity / OYRGTA / EDLI estimator covering all 15 official LIC P&GS group schemes.',
    icon: ShieldCheck,
    link_text: 'Explore Group & PMJJBY',
    lastModified: '2026-12-25',
    image: '/images/lic-term-insurance-calculator.png'
  },
];

export const calculators: CalculatorType[] = rawCalculators.map((calc) => {
  const taxonomy = getTaxonomyForSlug(calc.slug);
  return {
    ...calc,
    productGroup: taxonomy?.primaryGroup,
    tags: getTagsForSlug(calc.slug),
  };
});
