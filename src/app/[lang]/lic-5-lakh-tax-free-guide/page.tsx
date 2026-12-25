import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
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
    await import(`@/dictionaries/${lang}/lic-5-lakh-tax-free-guide.json`).catch(
      () => import("@/dictionaries/en/lic-5-lakh-tax-free-guide.json")
    )
  ).default;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: { index: true, follow: true },
    alternates: buildAlternates(lang, "/lic-5-lakh-tax-free-guide"),
    openGraph: buildOpenGraph(
      lang,
      "/lic-5-lakh-tax-free-guide",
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

export default async function LicFiveLakhTaxFreeGuidePage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (
    await import(`@/dictionaries/${lang}/lic-5-lakh-tax-free-guide.json`).catch(
      () => import("@/dictionaries/en/lic-5-lakh-tax-free-guide.json")
    )
  ).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-5-lakh-tax-free-guide`;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    headline: dict.meta_title,
    description: dict.meta_description,
    inLanguage: lang,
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
      calculator={
        <Card className="bg-muted/30 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg">Quick Rule Check: Are Your LIC Payouts Tax-Free?</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
            <div className="rounded-lg border bg-background p-3">
              <p className="font-semibold text-foreground">1. Issue Date</p>
              <p className="text-muted-foreground mt-1">Pre-1 Apr 2023 non-ULIP policies are grandfathered outside the ₹5L cap.</p>
            </div>
            <div className="rounded-lg border bg-background p-3">
              <p className="font-semibold text-foreground">2. 10% Sum Assured</p>
              <p className="text-muted-foreground mt-1">Annual premium must be ≤10% of Basic SA (watch Bima Shree 14Y &amp; Platinum PPT 7–15).</p>
            </div>
            <div className="rounded-lg border bg-background p-3">
              <p className="font-semibold text-foreground">3. ₹5L Annual Cap</p>
              <p className="text-muted-foreground mt-1">Aggregate post-Apr 2023 non-ULIP premiums must stay ≤₹5,00,000/yr per PAN.</p>
            </div>
          </CardContent>
        </Card>
      }
      faqs={dict.faqs}
      faqTitle={dict.faq_title || "Section 10(10D) & ₹5 Lakh LIC Tax-Free FAQs"}
      pageUrl={pageUrl}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <ArticleSectionsRenderer
        sections={(dict as any).sections}
        sources={(dict as any).sources}
        lang={lang}
      />

      <div className="mt-8 print-hide">
        <Card className="bg-muted/30">
          <CardHeader>
            <CardTitle className="text-lg">Check Your Exact Policy in These Calculators</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 text-sm">
            <Link href={`/${lang}/lic-bima-shree-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Bima Shree (748 / 948)
            </Link>
            <Link href={`/${lang}/lic-bima-ratna-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Bima Ratna (764 / 864)
            </Link>
            <Link href={`/${lang}/jeevan-utsav-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Jeevan Utsav (771 / 883)
            </Link>
            <Link href={`/${lang}/lic-jeevan-labh-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Jeevan Labh (736 / 936)
            </Link>
            <Link href={`/${lang}/lic-bima-platinum-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Bima Platinum (770)
            </Link>
            <Link href={`/${lang}/lic-bima-lakshmi-calculator`} className="text-primary underline hover:text-primary/80">
              LIC Bima Lakshmi (881)
            </Link>
            <Link href={`/${lang}/tax-regime-calculator`} className="text-primary underline hover:text-primary/80">
              Old vs New Tax Regime Calculator
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
