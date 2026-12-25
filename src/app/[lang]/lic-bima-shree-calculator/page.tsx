import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { LicBimaShreeCalculator } from "@/components/calculators/LicBimaShreeCalculator";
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
    await import(`@/dictionaries/${lang}/lic-bima-shree-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-bima-shree-calculator.json")
    )
  ).default;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: {
      index: true,
      follow: true,
    },
    alternates: buildAlternates(lang, "/lic-bima-shree-calculator"),
    openGraph: buildOpenGraph(
      lang,
      "/lic-bima-shree-calculator",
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

export default async function LicBimaShreeCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (
    await import(`@/dictionaries/${lang}/lic-bima-shree-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-bima-shree-calculator.json")
    )
  ).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-bima-shree-calculator`;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC Bima Shree Calculator (Plan 748 / Legacy 948)",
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
      calculator={<LicBimaShreeCalculator />}
      faqs={dict.faqs}
      faqTitle="LIC Bima Shree (Plan 748 / 948) FAQs"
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
            <CardTitle className="text-lg">Related LIC Plans &amp; Calculators</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 text-sm">
            <Link href={`/${lang}/lic-bima-ratna-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Bima Ratna (764 / 864) Calculator
            </Link>
            <Link href={`/${lang}/lic-bima-jyoti-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Bima Jyoti (760 / 860) Calculator
            </Link>
            <Link href={`/${lang}/lic-money-back-20-years-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Money Back 20-Year Plan
            </Link>
            <Link href={`/${lang}/lic-jeevan-labh-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Jeevan Labh (736 / 936)
            </Link>
            <Link href={`/${lang}/lic-irr-calculator`} className="text-primary underline hover:text-primary/80">
              LIC IRR / XIRR Return Calculator
            </Link>
            <Link href={`/${lang}/lic-surrender-value-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Surrender Value Calculator
            </Link>
            <Link href={`/${lang}/lic-premium-calculator`} className="text-primary underline hover:text-primary/80">
              Universal LIC Premium Calculator
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
