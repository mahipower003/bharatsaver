import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { LicJeevanLakshyaCalculator } from "@/components/calculators/LicJeevanLakshyaCalculator";
import { buildAlternates, buildOpenGraph, buildTwitterCard } from "@/lib/seo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, ShieldCheck } from "lucide-react";

export async function generateStaticParams() {
  return i18nConfig.locales.map((locale) => ({ lang: locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-jeevan-lakshya-calculator`;
  const dict = (await import("@/dictionaries/en/lic-jeevan-lakshya-calculator.json")).default;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC Jeevan Lakshya Calculator",
    url: pageUrl,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  };

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to Calculate LIC Jeevan Lakshya (Plan 733/933) Premium & Maturity",
    step: [
      { "@type": "HowToStep", name: "Enter Parent's Age", "text": "Enter the proposer's age between 18 and 50 years." },
      { "@type": "HowToStep", name: "Select Policy Term", "text": "Choose a term from 13 to 25 years (PPT automatically sets to Term - 3)." },
      { "@type": "HowToStep", name: "Enter Sum Assured", "text": "Input Basic Sum Assured starting from ₹2,00,000." },
      { "@type": "HowToStep", name: "Review Maturity & Family Income Benefit", "text": "Check GST-adjusted premiums, maturity payout, and 10% annual death income." },
    ],
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    headline: dict.meta_title,
    description: dict.meta_description,
    author: { "@type": "Person", name: "Mahesh Chaube, CFP", url: `${siteUrl}/${lang}/author/mahesh-chaube` },
    publisher: { "@type": "Organization", name: "BharatSaver", logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` } },
    datePublished: "2026-11-29",
    dateModified: "2026-11-29",
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: dict.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    alternates: buildAlternates(lang, "/lic-jeevan-lakshya-calculator"),
    openGraph: buildOpenGraph(lang, "/lic-jeevan-lakshya-calculator", dict.og_title, dict.og_description, ogImageUrl),
    twitter: buildTwitterCard(dict.og_title, dict.og_description, ogImageUrl),
    other: {
      "application/ld+json": JSON.stringify([softwareSchema, howToSchema, articleSchema, faqSchema]),
    },
  };
}

export default async function LicJeevanLakshyaCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (await import("@/dictionaries/en/lic-jeevan-lakshya-calculator.json")).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-jeevan-lakshya-calculator`;

  return (
    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="November 2026"
      calculator={<LicJeevanLakshyaCalculator />}
      faqs={dict.faqs}
      faqTitle="LIC Jeevan Lakshya (Plan 733 / 933) FAQs"
      pageUrl={pageUrl}
    >
      <div className="mt-10 space-y-6 print-hide">
        <ArticleSectionsRenderer sections={(dict as any).sections} sources={(dict as any).sources} lang={lang} />
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>About the &quot;LIC Kanyadan Policy&quot; Name</AlertTitle>
          <AlertDescription>
            If an agent pitched you &quot;LIC Kanyadan Policy&quot;, the actual policy document will say{' '}
            <strong>LIC Jeevan Lakshya (Plan 733 or Plan 933)</strong>. Before buying for a daughter&apos;s future,
            always compare its ~5%–5.5% return against{' '}
            <Link href={`/${lang}/ssy-calculator`} className="font-semibold text-primary underline">
              Sukanya Samriddhi Yojana (8.2% tax-free)
            </Link>.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <ShieldCheck className="h-5 w-5 text-primary" />
              When Does Jeevan Lakshya Actually Make Sense?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-muted-foreground">
            <p>
              As a pure investment, Jeevan Lakshya delivers around <strong>5% to 5.5%</strong> annualized returns. You
              can earn noticeably more with a combination of a pure{' '}
              <Link href={`/${lang}/lic-term-insurance`} className="text-primary underline">term insurance policy</Link> +{' '}
              <Link href={`/${lang}/ssy-calculator`} className="text-primary underline">SSY</Link> or{' '}
              <Link href={`/${lang}/lic-vs-sip-calculator`} className="text-primary underline">Mutual Fund SIP</Link>.
            </p>
            <p>
              Where Plan 733/933 stands out is <strong>forced discipline + built-in income protection</strong>: if
              something happens to the earning parent, the policy does not lapse, pays 10% of Sum Assured every year for
              school/college fees, and still delivers 110% Sum Assured + bonuses at maturity.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link href={`/${lang}/lic-surrender-value-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
                Check Plan 933 Surrender Value →
              </Link>
              <Link href={`/${lang}/lic-bonus-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
                LIC Bonus Calculator →
              </Link>
              <Link href={`/${lang}/lic-jeevan-labh-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
                Compare with Jeevan Labh →
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
