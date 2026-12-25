import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, FileCheck2, BookOpenCheck, Scale, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { i18nConfig, type Locale } from '@/lib/i18n-config';
import { buildAlternates, buildOpenGraph, buildTwitterCard, buildLocaleRobots } from '@/lib/seo';
import { LEAD_AUTHOR, EDITORIAL_REVIEWER } from '@/data/authors';
import { STATUTORY_EFFECTIVE_META } from '@/data/statutory-rates';

export async function generateStaticParams() {
  return i18nConfig.locales.map((lang) => ({ lang }));
}

const LOCALIZED_HEADINGS: Record<
  Locale,
  { metaTitle: string; metaDesc: string; h1: string; subtitle: string }
> = {
  en: {
    metaTitle: 'Editorial Policy, Calculation Methodology & Fact-Checking Standards',
    metaDesc:
      'How BharatSaver verifies LIC UIN policy brochures, IRDAI circulars, CBIC 0% GST notifications, Income-tax Act 2025 slabs, and EPFO gazettes across all financial calculators.',
    h1: 'Editorial Policy & Primary-Source Calculation Methodology',
    subtitle:
      'How every calculator formula, UIN specification, and statutory tax threshold on BharatSaver is researched, cross-checked, and maintained.',
  },
  hi: {
    metaTitle: 'संपादकीय नीति, गणना पद्धति और तथ्य-जाँच मानक',
    metaDesc:
      'जानें कि BharatSaver किस प्रकार आधिकारिक LIC ब्रोशर, IRDAI सर्कुलर, 0% GST अधिसूचना, आयकर अधिनियम 2025 और EPFO नियमों से अपने कैलकुलेटर सत्यापित करता है।',
    h1: 'संपादकीय नीति और प्राथमिक-स्रोत गणना पद्धति (Editorial Policy)',
    subtitle:
      'BharatSaver के प्रत्येक कैलकुलेटर फ़ॉर्मूले, LIC UIN नियम और 2026–27 कर सीमाओं के सत्यापन की पारदर्शी प्रक्रिया।',
  },
  mr: {
    metaTitle: 'संपादकीय धोरण, गणना पद्धती आणि तथ्य-तपासणी मानके',
    metaDesc:
      'BharatSaver अधिकृत LIC माहितीपत्रके, IRDAI परिपत्रके, 0% GST अधिसूचना, आयकर कायदा 2025 आणि EPFO नियमांनुसार सर्व कॅल्क्युलेटर कसे तपासते ते पहा.',
    h1: 'संपादकीय धोरण आणि प्राथमिक-स्रोत गणना पद्धती (Editorial Policy)',
    subtitle:
      'BharatSaver वरील प्रत्येक कॅल्क्युलेटर सूत्र, LIC UIN तपशील आणि वैधानिक कर नियमांची पडताळणी प्रक्रिया.',
  },
  ta: {
    metaTitle: 'ஆசிரியர் கொள்கை, கணக்கீட்டு முறை & உண்மைச் சரிபார்ப்புத் தரநிலைகள்',
    metaDesc:
      'BharatSaver எவ்வாறு அதிகாரப்பூர்வ LIC UIN விளக்கப்படங்கள், IRDAI சுற்றறிக்கைகள், 0% GST அறிவிப்பு, வருமான வரிச் சட்டம் 2025 மற்றும் EPFO விதிகளைச் சரிபார்க்கிறது.',
    h1: 'ஆசிரியர் கொள்கை மற்றும் முதன்மை-ஆதார கணக்கீட்டு முறை (Editorial Policy)',
    subtitle:
      'BharatSaver தளத்தின் ஒவ்வொரு கால்குலேட்டர் சூத்திரமும் 2026–27 வரி விதிகளும் சரிபார்க்கப்படும் வெளிப்படையான செயல்முறை.',
  },
  te: {
    metaTitle: 'ఎడిటోరియల్ పాలసీ, లెక్కింపు విధానం & వాస్తవ తనిఖీ ప్రమాణాలు',
    metaDesc:
      'అధికారిక LIC UIN బ్రోచర్లు, IRDAI సర్క్యులర్లు, 0% GST నోటిఫికేషన్, ఆదాయపు పన్ను చట్టం 2025 మరియు EPFO గెజిట్ ఆధారంగా BharatSaver కాలిక్యులేటర్ల ధృవీకరణ విధానం.',
    h1: 'ఎడిటోరియల్ పాలసీ & ప్రాథమిక-మూల లెక్కింపు విధానం (Editorial Policy)',
    subtitle:
      'BharatSaver లోని ప్రతి కాలిక్యులేటర్ ఫార్ములా, LIC UIN నిబంధనలు మరియు 2026–27 పన్ను పరిమితుల పారదర్శక ధృవీకరణ ప్రక్రియ.',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const copy = LOCALIZED_HEADINGS[lang] || LOCALIZED_HEADINGS.en;
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const ogImage = `${siteUrl}/images/Bharat-saver-home-page-top.png`;

  return {
    title: copy.metaTitle,
    description: copy.metaDesc,
    robots: buildLocaleRobots(lang, '/editorial-policy'),
    alternates: buildAlternates(lang, '/editorial-policy'),
    openGraph: buildOpenGraph(lang, '/editorial-policy', copy.metaTitle, copy.metaDesc, ogImage),
    twitter: buildTwitterCard(copy.metaTitle, copy.metaDesc, ogImage),
  };
}

export default async function EditorialPolicyPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const copy = LOCALIZED_HEADINGS[lang] || LOCALIZED_HEADINGS.en;
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: copy.h1,
    description: copy.metaDesc,
    url: `${siteUrl}/${lang}/editorial-policy`,
    dateModified: STATUTORY_EFFECTIVE_META.lastVerifiedAt,
    publisher: {
      '@type': 'Organization',
      name: 'BharatSaver',
      url: siteUrl,
    },
  };

  return (
    <div className="py-10 sm:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="space-y-3 border-b pb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            YMYL Financial Accuracy &amp; Transparency Charter · Verified {STATUTORY_EFFECTIVE_META.lastVerifiedAt}
          </span>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight font-headline">{copy.h1}</h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{copy.subtitle}</p>
        </header>

        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <BookOpenCheck className="h-5 w-5 text-primary" />
              1. Two-Stage Research &amp; Mathematical Verification Workflow
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p>
              Every interactive calculator, worked case study, and statutory guide on <strong>BharatSaver.com</strong>{' '}
              undergoes a mandatory two-person primary-source check before publication or statutory revision:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="rounded-xl border bg-muted/30 p-4 space-y-1.5">
                <p className="font-bold text-foreground">{LEAD_AUTHOR.name}</p>
                <p className="text-xs font-semibold text-primary">{LEAD_AUTHOR.role}</p>
                <p className="text-xs">{LEAD_AUTHOR.verificationScope}</p>
                <Link
                  href={`/${lang}${LEAD_AUTHOR.profilePath}`}
                  className="inline-block pt-1 text-xs font-semibold text-primary underline"
                >
                  View Author Profile →
                </Link>
              </div>
              <div className="rounded-xl border bg-muted/30 p-4 space-y-1.5">
                <p className="font-bold text-foreground">{EDITORIAL_REVIEWER.name}</p>
                <p className="text-xs font-semibold text-primary">{EDITORIAL_REVIEWER.role}</p>
                <p className="text-xs">{EDITORIAL_REVIEWER.verificationScope}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <FileCheck2 className="h-5 w-5 text-primary" />
              2. Primary Statutory &amp; Actuarial Sources We Rely On
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
            <p>We never rely on third-party aggregator blogs for tax rates, GST rules, or policy terms. All constants in our centralized statutory registry are tied to official notifications:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>LIC Product Filings &amp; UIN Sales Brochures (licindia.in):</strong> Entry ages, policy terms, Premium Paying Terms (PPT), High Sum Assured rebates, modal loading/rebate factors, Guaranteed Additions, and withdrawn-plan status.
              </li>
              <li>
                <strong>IRDAI Master Circular on Life Insurance Products (12 June 2024):</strong> 1-year Special Surrender Value (SSV) eligibility for post-October 2024 non-linked savings plans (discounted against the 10-year G-Sec yield + up to 50 bps) versus 2-year Guaranteed Surrender Value (GSV) schedules.
              </li>
              <li>
                <strong>CBIC Notification No. 16/2025-Central Tax (Rate) &amp; DFS Clarifications (5 Jan 2026):</strong> 0% GST effective 22 September 2025 on individual life insurance policies, attached individual riders, individual health policies, and ULIP charges (with 18% GST retained on employer B2B group schemes).
              </li>
              <li>
                <strong>Income-tax Act, 2025 &amp; Income-tax Rules, 2026 (effective 1 April 2026, Tax Year 2026–27):</strong> Section 202 7-slab New Tax Regime, ₹75,000 New / ₹50,000 Old salaried standard deduction, Section 157 ₹60,000 rebate up to ₹12,00,000 taxable income, Rule 279 8-Metro 50% HRA cap, Section 11 (Schedule II) ₹5,00,000 non-ULIP &amp; ₹2,50,000 ULIP annual premium caps, Section 123 (Old Regime 80C), and Section 198 12.5% equity LTCG above ₹1.25 Lakh.
              </li>
              <li>
                <strong>Ministry of Labour &amp; Employment Gazette S.O. 5109(E) (w.e.f. 17 September 2026) &amp; EPFO Circulars:</strong> Updated ₹25,000/month statutory EPF/EPS/EDLI wage ceiling (max EPS ₹2,083/month, EDLI ₹125/month) and 8.25% p.a. running-balance compounding.
              </li>
              <li>
                <strong>Ministry of Finance (DEA) &amp; PFRDA Notifications:</strong> Quarterly Small Savings interest rates (PPF 7.1%, SSY 8.2%, SCSS 8.2%) and NPS/UPS pension rules.
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Scale className="h-5 w-5 text-primary" />
              3. Independence, Monetization &amp; Non-Affiliation Disclosure
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
            <p>
              <strong>BharatSaver is 100% independent</strong> and is not affiliated with, endorsed by, or connected to the Life Insurance Corporation of India (LIC), IRDAI, EPFO, India Post, CBDT, or any government body.
            </p>
            <p>
              Our calculators are free to use without mandatory login. Display advertising (Google AdSense) and clearly labelled partner banners never alter calculator math, IRR comparisons, or editorial verdicts (including when sovereign schemes like PPF or SSY outperform traditional insurance policies).
            </p>
          </CardContent>
        </Card>

        <Card className="border-amber-500/30 bg-amber-50/40 dark:bg-amber-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              4. Educational Scope &amp; Rapid Correction Policy
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            <p>
              Calculator projections are indicative educational estimates. Actual LIC premiums, underwriting loadings, bonus declarations, and surrender quotes depend on your exact policy bond issue date, age proof, and branch valuation. Always consult a qualified Chartered Accountant for tax filings or a SEBI-Registered Investment Adviser (RIA) / licensed insurer for personalized advice.
            </p>
            <p>
              Spotted an outdated UIN, circular, or calculation edge case? Report it via our{' '}
              <Link href={`/${lang}/contact`} className="font-semibold text-primary underline">
                Contact Desk
              </Link>{' '}
              — verified statutory updates are patched centrally within 24–48 hours.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
