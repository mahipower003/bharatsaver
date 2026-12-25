import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { LicBimaPlatinumCalculator } from "@/components/calculators/LicBimaPlatinumCalculator";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { buildAlternates, buildOpenGraph, buildTwitterCard, buildLocaleRobots } from '@/lib/seo';
import { isPlan770Closed } from "@/lib/lic-bima-platinum";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/** Daily ISR so the post-31 Mar 2027 banner & metadata switch automatically without a manual deploy. */
export const revalidate = 86400;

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
    await import(`@/dictionaries/${lang}/lic-bima-platinum-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-bima-platinum-calculator.json")
    )
  ).default;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;
  const isClosed = isPlan770Closed();
  const title = (isClosed && dict.closed_meta_title) || dict.meta_title;
  const description = (isClosed && dict.closed_meta_description) || dict.meta_description;
  const ogTitle = (isClosed && dict.closed_og_title) || dict.og_title || title;
  const ogDescription = (isClosed && dict.closed_og_description) || dict.og_description || description;

  return {
    title,
    description,
    robots: {
      index: true,
      follow: true,
    },
    alternates: buildAlternates(lang, "/lic-bima-platinum-calculator"),
    openGraph: buildOpenGraph(
      lang,
      "/lic-bima-platinum-calculator",
      ogTitle,
      ogDescription,
      ogImageUrl
    ),
    twitter: buildTwitterCard(ogTitle, ogDescription, ogImageUrl),
  };
}

export default async function LicBimaPlatinumCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (
    await import(`@/dictionaries/${lang}/lic-bima-platinum-calculator.json`).catch(
      () => import("@/dictionaries/en/lic-bima-platinum-calculator.json")
    )
  ).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-bima-platinum-calculator`;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;
  const isClosed = isPlan770Closed();
  const activeTitle = (isClosed && dict.closed_meta_title) || dict.meta_title;
  const activeDescription = (isClosed && dict.closed_meta_description) || dict.meta_description;
  const activeH1 = (isClosed && dict.closed_h1) || dict.h1;
  const activeHeroSubtitle = (isClosed && dict.closed_hero_subtitle) || dict.hero_subtitle;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC Bima Platinum (Plan 770) Calculator",
    url: pageUrl,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    headline: activeTitle,
    description: activeDescription,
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
    dateModified: isClosed ? "2027-04-01" : "2026-12-22",
  };

  return (
    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={activeH1}
      description={activeHeroSubtitle}
      lastUpdated={isClosed ? "April 2027" : "December 2026"}
      calculator={
        <LicBimaPlatinumCalculator
          isClosed={isClosed}
          closedBannerText={dict.closed_banner}
        />
      }
      faqs={dict.faqs}
      faqTitle="LIC Bima Platinum (Plan 770) FAQs"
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
            <CardTitle className="text-lg">Related Guaranteed Income &amp; LIC Calculators</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 text-sm">
            <Link href={`/${lang}/jeevan-utsav-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Jeevan Utsav (771 / 883) Calculator
            </Link>
            <Link href={`/${lang}/lic-bima-ratna-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Bima Ratna (764 / 864) Calculator
            </Link>
            <Link href={`/${lang}/lic-bima-shree-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Bima Shree (748 / 948) Calculator
            </Link>
            <Link href={`/${lang}/lic-bima-jyoti-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Bima Jyoti (760 / 860) Calculator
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
