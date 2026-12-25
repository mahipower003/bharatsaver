import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { LicBimaLakshmiCalculator } from "@/components/calculators/LicBimaLakshmiCalculator";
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
    await import(`@/dictionaries/${lang}/lic-bima-lakshmi-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-bima-lakshmi-calculator.json")
    )
  ).default;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: { index: true, follow: true },
    alternates: buildAlternates(lang, "/lic-bima-lakshmi-calculator"),
    openGraph: buildOpenGraph(
      lang,
      "/lic-bima-lakshmi-calculator",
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

export default async function LicBimaLakshmiCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (
    await import(`@/dictionaries/${lang}/lic-bima-lakshmi-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-bima-lakshmi-calculator.json")
    )
  ).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-bima-lakshmi-calculator`;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC Bima Lakshmi (Plan 881) Calculator",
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
      calculator={<LicBimaLakshmiCalculator />}
      faqs={dict.faqs}
      faqTitle="LIC Bima Lakshmi (Plan 881) FAQs"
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
            <Link href={`/${lang}/lic-new-jeevan-sathi-limited-calculator`} className="text-primary underline hover:text-primary/80">
              LIC New Jeevan Sathi Ltd. (889)
            </Link>
            <Link href={`/${lang}/lic-new-jeevan-sathi-calculator`} className="text-primary underline hover:text-primary/80">
              LIC New Jeevan Sathi Single (888)
            </Link>
            <Link href={`/${lang}/lic-bima-platinum-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Bima Platinum (770) Calculator
            </Link>
            <Link href={`/${lang}/jeevan-utsav-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Jeevan Utsav (771 / 883)
            </Link>
            <Link href={`/${lang}/lic-bima-shree-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Bima Shree (748 / 948)
            </Link>
            <Link href={`/${lang}/lic-5-lakh-tax-free-guide`} className="text-primary underline hover:text-primary/80">
              ₹5L / Section 10(10D) Tax-Free Guide
            </Link>
            <Link href={`/${lang}/ssy-calculator`} className="text-primary underline hover:text-primary/80">
              Sukanya Samriddhi Yojana (SSY)
            </Link>
            <Link href={`/${lang}/ppf-calculator`} className="text-primary underline hover:text-primary/80">
              PPF Calculator (7.1% EEE)
            </Link>
            <Link href={`/${lang}/lic-irr-calculator`} className="text-primary underline hover:text-primary/80">
              LIC IRR Calculator
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
