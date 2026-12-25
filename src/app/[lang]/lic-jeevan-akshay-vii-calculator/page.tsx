import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { LicJeevanAkshayCalculator } from "@/components/calculators/LicJeevanAkshayCalculator";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { buildAlternates, buildOpenGraph, buildTwitterCard, buildLocaleRobots } from '@/lib/seo';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
  const dict = (
    await import(`@/dictionaries/${lang}/lic-jeevan-akshay-vii-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-jeevan-akshay-vii-calculator.json")
    )
  ).default;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: { index: true, follow: true },
    alternates: buildAlternates(lang, "/lic-jeevan-akshay-vii-calculator"),
    openGraph: buildOpenGraph(
      lang,
      "/lic-jeevan-akshay-vii-calculator",
      dict.og_title || dict.meta_title,
      dict.og_description || dict.meta_description,
      ogImageUrl
    ),
    twitter: buildTwitterCard(
      dict.og_title || dict.meta_title,
      dict.og_description || dict.meta_description,
      ogImageUrl
    ),
  };
}

export default async function LicJeevanAkshayCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (
    await import(`@/dictionaries/${lang}/lic-jeevan-akshay-vii-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-jeevan-akshay-vii-calculator.json")
    )
  ).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-jeevan-akshay-vii-calculator`;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC Jeevan Akshay-VII (Plan 857 — Withdrawn / Existing Policyholder) Pension Calculator",
    url: pageUrl,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    headline: dict.meta_title,
    description: dict.meta_description,
    image: ogImageUrl,
    author: {
      "@type": "Person",
      name: "Mahesh Chaube",
      url: `${siteUrl}/${lang}/author/mahesh-chaube`,
    },
    publisher: {
      "@type": "Organization",
      name: "BharatSaver",
      logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` },
    },
    datePublished: "2026-12-22",
    dateModified: "2026-12-25",
  };

  return (
    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="25 December 2026"
      calculator={<LicJeevanAkshayCalculator />}
      faqs={dict.faqs}
      faqTitle={(dict as any).faq_title || "LIC Jeevan Akshay-VII (Plan 857 — Legacy Servicing) FAQs"}
      pageUrl={pageUrl}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([softwareSchema, articleSchema]) }}
      />
      <ArticleSectionsRenderer
        sections={(dict as any).sections}
        sources={(dict as any).sources}
        lang={lang}
      />

      <div className="mt-8 print-hide">
        <Card className="bg-muted/30">
          <CardHeader>
            <CardTitle className="text-lg">Related Pension &amp; Retirement Calculators</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 text-sm">
            <Link href={`/${lang}/lic-smart-pension-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Smart Pension (Plan 879 — Active Immediate Annuity)
            </Link>
            <Link href={`/${lang}/lic-new-jeevan-shanti-calculator`} className="text-primary underline hover:text-primary/80">
              LIC New Jeevan Shanti (758 / 858 — Deferred)
            </Link>
            <Link href={`/${lang}/scss-calculator`} className="text-primary underline hover:text-primary/80">
              SCSS Calculator (8.2% · ≤₹30L)
            </Link>
            <Link href={`/${lang}/post-office-mis-calculator`} className="text-primary underline hover:text-primary/80">
              Post Office MIS Calculator (7.4%)
            </Link>
            <Link href={`/${lang}/nps-calculator`} className="text-primary underline hover:text-primary/80">
              NPS Calculator
            </Link>
            <Link href={`/${lang}/swp-calculator`} className="text-primary underline hover:text-primary/80">
              SWP Calculator
            </Link>
            <Link href={`/${lang}/retirement-corpus-calculator`} className="text-primary underline hover:text-primary/80">
              Retirement Corpus Calculator
            </Link>
            <Link href={`/${lang}/lic-plan-comparison`} className="text-primary underline hover:text-primary/80">
              LIC Plan Comparison Tool
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
