import { getDictionary } from "@/lib/dictionaries";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, ShieldCheck, Layers, Landmark, Tag, PiggyBank } from 'lucide-react';

export async function generateStaticParams() {
    return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const pageDict = dictionary.guides_page;
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const pageUrl = `${siteUrl}/${lang}/guides`;
  return {
    title: `Financial Guides 2026: LIC Plans, NRI Rules, Post Office SCSS/NSC, EPF & SIP | BharatSaver`,
    description: `Step-by-step 2026 Indian financial guides for LIC policy status, NRI NRE/NRO TDS rules, bonus & IRR calculation, SCSS 8.2%, POMIS 7.4%, NSC, KVP, EPF 8.25%, and PPF vs NPS.`,
    alternates: {
      canonical: pageUrl,
      languages: i18nConfig.locales.reduce((acc, locale) => {
        acc[locale] = `${siteUrl}/${locale}/guides`;
        return acc;
      }, {} as Record<string, string>),
    },
  };
}

export default async function GuidesPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const pageDict = dictionary.guides_page;

  const guideBuckets = [
    {
      categoryName: "LIC Policy Operations & Services",
      categoryIcon: ShieldCheck,
      guides: [
        {
          title: "LIC Policy Status Check Online (2026)",
          subtitle: "Learn how to check your LIC policy status instantly via online portal, SMS, WhatsApp, or phone. Prevent lapses and ensure life cover is active.",
          link: `/${lang}/lic-policy-status`,
          image: '/images/lic-status-check-online.png',
          alt: 'Person checking LIC policy status online',
          badge: "Policy Operations"
        },
        {
          title: "LIC Premium Receipt Download Guide",
          subtitle: "Scrambling to file taxes? Download your LIC premium receipt online instantly using the customer portal, Pay Direct without login, or WhatsApp.",
          link: `/${lang}/lic-premium-receipt-download`,
          image: '/images/about us.png',
          alt: 'Downloading LIC premium tax receipt',
          badge: "Tax Receipts"
        },
        {
          title: "LIC Bima Jyoti (Plan 860/760) Calculator & Guide",
          subtitle: "Calculate guaranteed maturity, ₹50/₹1,000 yearly Guaranteed Additions, and limited-pay schedule under UIN 512N339V02.",
          link: `/${lang}/lic-bima-jyoti-calculator`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'LIC Bima Jyoti Calculator and Guaranteed Additions guide',
          badge: "Guaranteed Plan"
        },
        {
          title: "LIC Jeevan Azad (Plan 868/768) Calculator & Guide",
          subtitle: "Check short-PPT premiums (Term minus 8 years) and guaranteed maturity up to ₹5 lakh under UIN 512N348V01.",
          link: `/${lang}/lic-jeevan-azad-calculator`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'LIC Jeevan Azad Calculator and maturity guide',
          badge: "Limited Pay"
        },
        {
          title: "LIC New Jeevan Shanti (Plan 758/858) Pension Guide",
          subtitle: "Estimate Single Life & Joint Life guaranteed lifelong deferred pension with 1–5 year deferment.",
          link: `/${lang}/lic-new-jeevan-shanti-calculator`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'LIC New Jeevan Shanti Deferred Annuity Calculator',
          badge: "Annuity / Pension"
        },
        {
          title: "LIC Jeevan Saral (Plan 165) Maturity & Surrender Guide",
          subtitle: "For existing Plan 165 policyholders (withdrawn Dec 2014): verify 250× Death SA, MSA, Loyalty Additions & GSV/SSV.",
          link: `/${lang}/lic-jeevan-saral-calculator`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'LIC Jeevan Saral Plan 165 Existing Policy Guide',
          badge: "Withdrawn Plan Servicing"
        },
        {
          title: "LIC Revival Late Fee Calculator & Campaign Guide",
          subtitle: "Estimate overdue arrears, ~9.5% half-yearly revival interest, GST, and Form 680 DGH rules for lapsed policies.",
          link: `/${lang}/lic-revival-late-fee-calculator`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'LIC Policy Revival Late Fee Calculator',
          badge: "Policy Revival"
        },
        {
          title: "LIC Bima Ratna (Plan 864/764) Calculator & Guide",
          subtitle: "Calculate step-up Guaranteed Additions (₹50/₹55/₹60 per ₹1,000 SA) and dual 25% money-back survival payouts.",
          link: `/${lang}/lic-bima-ratna-calculator`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'LIC Bima Ratna Calculator and survival payout schedule',
          badge: "Money Back + GA"
        },
        {
          title: "Post Office RD Calculator (6.7% p.a.) & Guide",
          subtitle: "Calculate 5-year and 10-year extended India Post Recurring Deposit maturity, default fees, and 3-yr premature exit.",
          link: `/${lang}/post-office-rd-calculator`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'Post Office RD Calculator 6.7% maturity guide',
          badge: "Post Office"
        },
        {
          title: "Post Office TD Calculator (6.9%–7.5%) & Guide",
          subtitle: "Check annual interest credits across 1, 2, 3 & 5-year India Post Time Deposits and Section 80C tax eligibility.",
          link: `/${lang}/post-office-td-calculator`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'Post Office Time Deposit TD Calculator',
          badge: "Post Office"
        },
        {
          title: "Gratuity Calculator India (15/26 & ₹20L Tax Rule)",
          subtitle: "Calculate employee gratuity with 6-month rounding, Fixed-Term Employee 1-yr eligibility, and Section 10(10) tax limits.",
          link: `/${lang}/gratuity-calculator`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'Gratuity Calculator India 15/26 formula',
          badge: "Salary & Tax"
        },
        {
          title: "HRA Exemption Calculator (Section 10(13A))",
          subtitle: "Compute tax-exempt HRA for Metro (50%) and Non-Metro (40%) cities under Old vs New Tax Regimes.",
          link: `/${lang}/hra-exemption-calculator`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'HRA Exemption Calculator Section 10(13A)',
          badge: "Income Tax"
        },
        {
          title: "LIC Term Insurance Premium Guide",
          subtitle: "Compare Tech-Term vs Jeevan Amar, see age-wise rates for ₹1 Crore cover, and learn which plan suits your family best.",
          link: `/${lang}/lic-term-insurance`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'LIC Term Insurance Guide',
          badge: "Term Protection"
        },
        {
          title: "NRI LIC Policy Guide 2026: NRE/NRO & Section 195 TDS",
          subtitle: "How NRIs can pay premiums, claim tax-free Section 10(10D) or DTAA Form 10F relief, and surrender policies with Form 5074.",
          link: `/${lang}/nri-lic-policy-guide`,
          image: '/images/lic-surrender-value-calculator.png',
          alt: 'NRI LIC Policy Guide for NRE and NRO accounts',
          badge: "NRI Rules"
        },
      ]
    },
    {
      categoryName: "Policy Valuation & Return Calculation",
      categoryIcon: Landmark,
      guides: [
        {
          title: "LIC Bonus Rates 2026: Full Guide with Calculation",
          subtitle: "Decode the latest SRB rates, step-up Sum Assured slabs, and terminal bonuses — and calculate your exact maturity payout with worked examples.",
          link: `/${lang}/lic-bonus-rates`,
          image: '/images/lic-bonus-rates-banner.png',
          alt: 'LIC Bonus Rates 2026 guide with calculation tables',
          badge: "Bonus Rates"
        },
        {
          title: "LIC Paid-Up Value: Stop Premiums Without Losing Capital",
          subtitle: "Struggling with high LIC premiums? Learn how Paid-Up status keeps your policy active, preserves your life cover, and protects your maturity payout.",
          link: `/${lang}/lic-paid-up-value`,
          image: '/images/lic-paid-up-value-banner.png',
          alt: 'LIC Paid-Up Value Calculator and Guide',
          badge: "Paid-Up Value"
        },
        {
          title: "How to Calculate LIC Payout & Maturity",
          subtitle: "Step-by-step breakdown of reversionary bonuses, final additional bonuses, and Section 10(10D) tax benefits for maturity calculations.",
          link: `/${lang}/calculate-lic-maturity-amount`,
          image: '/images/lic-maturity-calculator.png',
          alt: 'How to calculate LIC maturity payout',
          badge: "Maturity Guide"
        },
        {
          title: "LIC IRR / XIRR Return Calculator & Surrender Decision",
          subtitle: "Calculate the true annualised return of your LIC endowment or money-back plan after GST and bonuses before deciding to continue or exit.",
          link: `/${lang}/lic-irr-calculator`,
          image: '/images/lic-maturity-calculator.png',
          alt: 'LIC IRR and XIRR return calculator guide',
          badge: "Return Analysis"
        },
        {
          title: "LIC Bonus Calculator: SRB & FAB Slab Rules",
          subtitle: "Calculate vested Simple Reversionary Bonus and Final Additional Bonus per ₹1,000 Basic Sum Assured with Sum Assured slab step-ups.",
          link: `/${lang}/lic-bonus-calculator`,
          image: '/images/lic-maturity-calculator.png',
          alt: 'LIC bonus calculator for SRB and FAB',
          badge: "Bonus Formula"
        }
      ]
    },
    {
      categoryName: "LIC vs Wealth Creation Comparisons",
      categoryIcon: Layers,
      guides: [
        {
          title: "LIC vs SIP: The Ultimate 2026 Comparison",
          subtitle: "Are you leaving lakhs on the table? Discover why the 'Term Plan + SIP' strategy mathematically outperforms traditional LIC policies.",
          link: `/${lang}/lic-vs-sip`,
          image: '/images/lic-vs-sip-banner.png',
          alt: 'LIC vs SIP head-to-head comparison for Indian investors',
          badge: "LIC vs SIP"
        },
        {
          title: "LIC vs Mutual Fund: Which Builds More Wealth in 2026?",
          subtitle: "Real number comparison — see how a ₹10,000/month commitment in an LIC endowment vs a mutual fund SIP plays out over 20 years.",
          link: `/${lang}/lic-vs-mutual-fund`,
          image: '/images/lic-vs-mutual-fund-banner.png',
          alt: 'LIC vs Mutual Fund comparison for Indian investors',
          badge: "Investment Compare"
        },
        {
          title: "LIC Plan Comparison Tool: 936 vs 915 vs 914 vs 920 vs 933",
          subtitle: "Compare LIC's top endowment, whole-life, and money-back plans side-by-side on PPT, bonus slabs, survival payouts, and tax-free IRR.",
          link: `/${lang}/lic-plan-comparison`,
          image: '/images/lic-maturity-calculator.png',
          alt: 'LIC plan comparison tool side by side',
          badge: "Plan Comparison"
        },
        {
          title: "LIC Jeevan Labh 936 vs 736: What Changed?",
          subtitle: "Compare UIN revisions, IRDAI 2024 Special Surrender Value rules, GST treatment, and maturity differences between Plan 736 and Plan 936.",
          link: `/${lang}/lic-jeevan-labh-936-vs-736`,
          image: '/images/lic-jeevan-labh-calculator.png',
          alt: 'LIC Jeevan Labh 936 vs 736 differences',
          badge: "Plan 936 vs 736"
        },
      ]
    },
    {
      categoryName: "Government Small Savings & Retirement Income Guides",
      categoryIcon: PiggyBank,
      guides: [
        {
          title: "SCSS 8.2% Guide & Quarterly Interest Calculator",
          subtitle: "Up to ₹30 lakh deposit, fixed 31 Mar / 30 Jun / 30 Sep / 31 Dec payout dates, 3-year extension, Form 15H & premature closure rules.",
          link: `/${lang}/scss-calculator`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'Senior Citizen Savings Scheme SCSS 8.2 percent guide',
          badge: "Senior Citizens"
        },
        {
          title: "Post Office MIS (7.4%) vs Monthly Income Guide",
          subtitle: "Compare ₹9 lakh single vs ₹15 lakh joint POMIS monthly payouts, 5-year lock-in rules, and how it stacks up against SCSS and SWP.",
          link: `/${lang}/post-office-mis-calculator`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'Post Office Monthly Income Scheme POMIS guide',
          badge: "Monthly Income"
        },
        {
          title: "NSC (7.7%) & KVP (7.5%, 115 Months) Guides",
          subtitle: "Understand NSC's Years 1–4 deemed 80C reinvestment vs Year-5 tax catch, and KVP's 115-month doubling schedule.",
          link: `/${lang}/nsc-calculator`,
          image: '/images/calculate-ppf-online.png',
          alt: 'NSC 7.7 percent and KVP 7.5 percent Post Office guide',
          badge: "Post Office"
        },
        {
          title: "EPF + EPS (8.25%) Split & ₹2.5 Lakh Tax Cap",
          subtitle: "See how your employer's 12% splits into 8.33% EPS (capped at ₹1,250/month on ₹15k wage) and 3.67% EPF, plus EPS pension rules.",
          link: `/${lang}/epf-calculator`,
          image: '/images/calculate-ppf-online.png',
          alt: 'EPF and EPS 8.25 percent calculator and rules',
          badge: "Salaried EPF"
        },
        {
          title: "PPF (7.1% EEE) vs NPS Retirement Comparison",
          subtitle: "Compare 15-year tax-free PPF blocks against NPS Tier-I (60% lump sum + 40% annuity) and New Regime Section 80CCD(2) benefits.",
          link: `/${lang}/ppf-vs-nps-calculator`,
          image: '/images/calculate-ppf-online.png',
          alt: 'PPF vs NPS retirement comparison guide',
          badge: "PPF vs NPS"
        },
        {
          title: "SWP Guide: Tax-Efficient Mutual Fund Monthly Income",
          subtitle: "Learn why redeeming SWP units beats FD/POMIS interest on tax, how ₹1.25L LTCG exemption helps, and how to manage sequence risk.",
          link: `/${lang}/swp-calculator`,
          image: '/images/retirement-calc-og.png',
          alt: 'Mutual fund SWP monthly withdrawal guide',
          badge: "Retirement SWP"
        },
        {
          title: "Postal Life Insurance (PLI & RPLI) Guide: Santosh, Suraksha & Gram Suraksha",
          subtitle: "Compare PLI (up to ₹50L) and RPLI (up to ₹10L) bonus rates (₹45–₹76/₹1,000 SA), eligibility, and maturity payouts.",
          link: `/${lang}/pli-calculator`,
          image: '/images/Bharat-saver-home-page-top.png',
          alt: 'Postal Life Insurance PLI and RPLI calculator guide',
          badge: "PLI & RPLI"
        },
      ]
    }
  ];

  return (
    <div className="py-12 bg-secondary/10 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline text-foreground">
            {pageDict.h1 || "Comprehensive Financial Guides 2026"}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            {pageDict.description || "Actionable, research-backed guides organized into policy operations, return calculations, and investment comparisons."}
          </p>
        </div>

        <div className="space-y-16">
          {guideBuckets.map((bucket, bIdx) => {
            const IconComponent = bucket.categoryIcon;
            return (
              <div key={bIdx}>
                <div className="flex items-center gap-3 mb-6 pb-2 border-b">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
                    <IconComponent className="h-6 w-6" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">{bucket.categoryName}</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {bucket.guides.map((guide, index) => (
                    <Link key={index} href={guide.link} className="group flex flex-col h-full">
                      <Card className="h-full flex flex-col transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1.5 overflow-hidden border-muted/80 hover:border-primary/40 bg-card">
                        {/* Aspect Ratio 16:9 Image Box */}
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                          <Image
                            src={guide.image}
                            alt={guide.alt}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>

                        <CardContent className="p-6 flex flex-col flex-grow">
                          {/* Category Badge Row */}
                          <div className="mb-3">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-primary/10 text-primary text-[11px] font-bold tracking-wide">
                              <Tag className="h-3 w-3" />
                              <span>{guide.badge}</span>
                            </span>
                          </div>

                          {/* Title */}
                          <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors mb-3 leading-snug">
                            {guide.title}
                          </h3>

                          {/* Subtitle */}
                          <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3 mb-6 flex-grow">
                            {guide.subtitle}
                          </p>

                          {/* Footer CTA */}
                          <div className="flex items-center text-primary text-sm font-bold pt-3 border-t border-muted/60 mt-auto">
                            <span>Read Full Guide</span>
                            <ArrowRight className="ml-1 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}