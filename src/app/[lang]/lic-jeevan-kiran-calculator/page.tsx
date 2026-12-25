import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { LicJeevanKiranCalculator } from "@/components/calculators/LicJeevanKiranCalculator";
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
    await import(`@/dictionaries/${lang}/lic-jeevan-kiran-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-jeevan-kiran-calculator.json")
    )
  ).default;
  const ogImageUrl = `${siteUrl}/images/lic-term-insurance-calculator.png`;

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: { index: true, follow: true },
    alternates: buildAlternates(lang, "/lic-jeevan-kiran-calculator"),
    openGraph: buildOpenGraph(
      lang,
      "/lic-jeevan-kiran-calculator",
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

export default async function LicJeevanKiranCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (
    await import(`@/dictionaries/${lang}/lic-jeevan-kiran-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-jeevan-kiran-calculator.json")
    )
  ).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-jeevan-kiran-calculator`;
  const ogImageUrl = `${siteUrl}/images/lic-term-insurance-calculator.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC Jeevan Kiran (Plan 870) Maturity & ROP Calculator",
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
      calculator={<LicJeevanKiranCalculator />}
      faqs={dict.faqs}
      faqTitle="LIC Jeevan Kiran (Plan 870) FAQs"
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
            <CardTitle className="text-lg">Active Term &amp; Investment Alternatives</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 text-sm">
            <Link href={`/${lang}/lic-digi-term-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Digi Term (Plan 876 — Active)
            </Link>
            <Link href={`/${lang}/lic-saral-jeevan-bima-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Saral Jeevan Bima (Plan 859 — Active)
            </Link>
            <Link href={`/${lang}/lic-term-insurance`} className="text-primary underline hover:text-primary/80">
              LIC Term Insurance Comparison (954 / 876 / 955)
            </Link>
            <Link href={`/${lang}/lic-surrender-value-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Surrender Value Calculator
            </Link>
            <Link href={`/${lang}/lic-vs-sip-calculator`} className="text-primary underline hover:text-primary/80">
              LIC vs SIP Calculator
            </Link>
            <Link href={`/${lang}/ppf-calculator`} className="text-primary underline hover:text-primary/80">
              PPF Calculator
            </Link>
            <Link href={`/${lang}/lic-5-lakh-tax-free-guide`} className="text-primary underline hover:text-primary/80">
              ₹5L / Section 10(10D) Tax Guide
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
