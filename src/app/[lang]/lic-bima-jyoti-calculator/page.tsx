import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { LicBimaJyotiCalculator } from "@/components/calculators/LicBimaJyotiCalculator";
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
    await import(`@/dictionaries/${lang}/lic-bima-jyoti-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-bima-jyoti-calculator.json")
    )
  ).default;
  const ogImageUrl = `${siteUrl}/images/lic-jeevan-labh-calculator.png`;

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: { index: true, follow: true },
    alternates: buildAlternates(lang, "/lic-bima-jyoti-calculator"),
    openGraph: buildOpenGraph(
      lang,
      "/lic-bima-jyoti-calculator",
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

export default async function LicBimaJyotiCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (
    await import(`@/dictionaries/${lang}/lic-bima-jyoti-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-bima-jyoti-calculator.json")
    )
  ).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-bima-jyoti-calculator`;
  const ogImageUrl = `${siteUrl}/images/lic-jeevan-labh-calculator.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC New Bima Jyoti Calculator (Plan 890 / 760 / 860)",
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
    author: { "@type": "Person", name: "Mahesh Chaube", url: `${siteUrl}/${lang}/author/mahesh-chaube` },
    publisher: { "@type": "Organization", name: "BharatSaver", logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` } },
    datePublished: "2026-12-09",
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
      calculator={<LicBimaJyotiCalculator />}
      faqs={dict.faqs}
      faqTitle="LIC New Bima Jyoti (Plan 890 / 760 / 860) FAQs"
      pageUrl={pageUrl}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([softwareSchema, articleSchema]) }}
      />
      <ArticleSectionsRenderer sections={(dict as any).sections} sources={(dict as any).sources} lang={lang} />

      <div className="mt-8 print-hide">
        <Card className="bg-muted/30">
          <CardHeader>
            <CardTitle className="text-lg">Related LIC Calculators &amp; Guides</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 text-sm">
            <Link href={`/${lang}/lic-bima-platinum-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Bima Platinum (770)
            </Link>
            <Link href={`/${lang}/lic-bima-lakshmi-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Bima Lakshmi (881)
            </Link>
            <Link href={`/${lang}/lic-new-jeevan-sathi-limited-calculator`} className="text-primary underline hover:text-primary/80">
              LIC New Jeevan Sathi Ltd. (889)
            </Link>
            <Link href={`/${lang}/lic-5-lakh-tax-free-guide`} className="text-primary underline hover:text-primary/80">
              ₹5L / Section 10(10D) Tax-Free Guide
            </Link>
            <Link href={`/${lang}/lic-jeevan-azad-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Jeevan Azad Calculator
            </Link>
            <Link href={`/${lang}/lic-plan-comparison`} className="text-primary underline hover:text-primary/80">
              Compare LIC Plans Side by Side
            </Link>
            <Link href={`/${lang}/lic-irr-calculator`} className="text-primary underline hover:text-primary/80">
              LIC IRR / XIRR Return Calculator
            </Link>
            <Link href={`/${lang}/lic-surrender-value-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Surrender Value Calculator
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
