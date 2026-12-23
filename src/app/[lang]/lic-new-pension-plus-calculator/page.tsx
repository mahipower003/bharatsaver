import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { LicNewPensionPlusCalculator } from "@/components/calculators/LicNewPensionPlusCalculator";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { buildAlternates, buildOpenGraph, buildTwitterCard } from "@/lib/seo";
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
    await import(`@/dictionaries/${lang}/lic-new-pension-plus-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-new-pension-plus-calculator.json")
    )
  ).default;
  const ogImageUrl = `${siteUrl}/images/retirement-corpus-calculator.png`;

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: { index: true, follow: true },
    alternates: buildAlternates(lang, "/lic-new-pension-plus-calculator"),
    openGraph: buildOpenGraph(
      lang,
      "/lic-new-pension-plus-calculator",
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

export default async function LicNewPensionPlusCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (
    await import(`@/dictionaries/${lang}/lic-new-pension-plus-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-new-pension-plus-calculator.json")
    )
  ).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-new-pension-plus-calculator`;
  const ogImageUrl = `${siteUrl}/images/retirement-corpus-calculator.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC New Pension Plus (Plan 867) Calculator",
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
    dateModified: "2026-12-22",
  };

  return (
    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="December 2026"
      calculator={<LicNewPensionPlusCalculator />}
      faqs={dict.faqs}
      faqTitle="LIC New Pension Plus (Plan 867) FAQs"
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
            <CardTitle className="text-lg">Compare Pension, Annuity &amp; Retirement Tools</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 text-sm">
            <Link href={`/${lang}/nps-calculator`} className="text-primary underline hover:text-primary/80">
              NPS Calculator (0.09% FMC)
            </Link>
            <Link href={`/${lang}/lic-jeevan-akshay-vii-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Jeevan Akshay-VII (Plan 857 — Immediate)
            </Link>
            <Link href={`/${lang}/lic-saral-pension-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Saral Pension (Plan 862 — 100% ROP)
            </Link>
            <Link href={`/${lang}/lic-new-jeevan-shanti-calculator`} className="text-primary underline hover:text-primary/80">
              LIC New Jeevan Shanti (758 / 858 — Deferred)
            </Link>
            <Link href={`/${lang}/retirement-corpus-calculator`} className="text-primary underline hover:text-primary/80">
              Retirement Corpus Calculator
            </Link>
            <Link href={`/${lang}/swp-calculator`} className="text-primary underline hover:text-primary/80">
              SWP Calculator
            </Link>
            <Link href={`/${lang}/lic-plan-comparison`} className="text-primary underline hover:text-primary/80">
              LIC Plan Comparison
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
