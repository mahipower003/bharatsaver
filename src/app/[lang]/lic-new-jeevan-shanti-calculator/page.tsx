import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { LicNewJeevanShantiCalculator } from "@/components/calculators/LicNewJeevanShantiCalculator";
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
  const pageUrl = `${siteUrl}/${lang}/lic-new-jeevan-shanti-calculator`;
  const dict = (
    await import(`@/dictionaries/${lang}/lic-new-jeevan-shanti-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-new-jeevan-shanti-calculator.json")
    )
  ).default;
  const ogImageUrl = `${siteUrl}/images/nps-calculator-online.png`;




  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: buildLocaleRobots(lang, '/lic-new-jeevan-shanti-calculator'),
    alternates: buildAlternates(lang, "/lic-new-jeevan-shanti-calculator"),
    openGraph: buildOpenGraph(lang, "/lic-new-jeevan-shanti-calculator", dict.og_title || dict.meta_title, dict.og_description || dict.meta_description, ogImageUrl),
    twitter: buildTwitterCard(dict.og_title || dict.meta_title, dict.og_description || dict.meta_description, ogImageUrl),
      };
}

export default async function LicNewJeevanShantiCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (
    await import(`@/dictionaries/${lang}/lic-new-jeevan-shanti-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-new-jeevan-shanti-calculator.json")
    )
  ).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-new-jeevan-shanti-calculator`;

  

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC New Jeevan Shanti Calculator (Plan 758 / 858)",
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
    author: { "@type": "Person", name: "Mahesh Chaube", url: `${siteUrl}/${lang}/author/mahesh-chaube` },
    publisher: { "@type": "Organization", name: "BharatSaver", logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` } },
    datePublished: "2026-12-09",
    dateModified: "2026-12-21",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([softwareSchema, articleSchema].filter(Boolean)) }} />

    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="December 2026"
      calculator={<LicNewJeevanShantiCalculator />}
      faqs={dict.faqs}
      faqTitle="LIC New Jeevan Shanti (Plan 758 / 858) FAQs"
      pageUrl={pageUrl}
    >
      <ArticleSectionsRenderer sections={(dict as any).sections} sources={(dict as any).sources} lang={lang} />

      <div className="mt-8 print-hide">
        <Card className="bg-muted/30">
          <CardHeader>
            <CardTitle className="text-lg">Related Pension & Retirement Tools</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 text-sm">
            <Link href={`/${lang}/lic-smart-pension-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Smart Pension (Plan 879 — Active Immediate Annuity)
            </Link>
            <Link href={`/${lang}/lic-new-jeevan-dhara-ii-calculator`} className="text-primary underline hover:text-primary/80">
              LIC New Jeevan Dhara-II (Plan 892 — Deferred)
            </Link>
            <Link href={`/${lang}/scss-calculator`} className="text-primary underline hover:text-primary/80">
              SCSS Calculator (8.2%)
            </Link>
            <Link href={`/${lang}/post-office-mis-calculator`} className="text-primary underline hover:text-primary/80">
              Post Office MIS Calculator (7.4%)
            </Link>
            <Link href={`/${lang}/nps-calculator`} className="text-primary underline hover:text-primary/80">
              NPS Pension Calculator
            </Link>
            <Link href={`/${lang}/swp-calculator`} className="text-primary underline hover:text-primary/80">
              Mutual Fund SWP Calculator
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
      </>
  );
}
