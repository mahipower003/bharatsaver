import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { LicProtectionPlusCalculator } from "@/components/calculators/LicProtectionPlusCalculator";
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
    await import(`@/dictionaries/${lang}/lic-protection-plus-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-protection-plus-calculator.json")
    )
  ).default;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: { index: true, follow: true },
    alternates: buildAlternates(lang, "/lic-protection-plus-calculator"),
    openGraph: buildOpenGraph(
      lang,
      "/lic-protection-plus-calculator",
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

export default async function LicProtectionPlusCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (
    await import(`@/dictionaries/${lang}/lic-protection-plus-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-protection-plus-calculator.json")
    )
  ).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-protection-plus-calculator`;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC Protection Plus (Plan 886) Calculator",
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
    datePublished: "2026-12-23",
    dateModified: "2026-12-23",
  };

  return (
    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="December 2026"
      calculator={<LicProtectionPlusCalculator />}
      faqs={dict.faqs}
      faqTitle="LIC Protection Plus (Plan 886) FAQs"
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
            <CardTitle className="text-lg">Compare ULIP &amp; LIC Tools</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 text-sm">
            <Link href={`/${lang}/lic-nivesh-plus-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Nivesh Plus (Plan 749 — Single-Premium ULIP)
            </Link>
            <Link href={`/${lang}/lic-siip-calculator`} className="text-primary underline hover:text-primary/80">
              LIC SIIP (Plan 752 / 852)
            </Link>
            <Link href={`/${lang}/lic-index-plus-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Index Plus (Plan 873)
            </Link>
            <Link href={`/${lang}/lic-new-pension-plus-calculator`} className="text-primary underline hover:text-primary/80">
              LIC New Pension Plus (Plan 867)
            </Link>
            <Link href={`/${lang}/lic-vs-sip-calculator`} className="text-primary underline hover:text-primary/80">
              LIC vs Mutual Fund SIP Calculator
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
