import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { SwpCalculator } from "@/components/calculators/SwpCalculator";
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
  const pageUrl = `${siteUrl}/${lang}/swp-calculator`;
  const dict = (await import("@/dictionaries/en/swp-calculator.json")).default;
  const ogImageUrl = `${siteUrl}/images/retirement-calc-og.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "SWP (Systematic Withdrawal Plan) Calculator",
    url: pageUrl,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: dict.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    alternates: buildAlternates(lang, "/swp-calculator"),
    openGraph: buildOpenGraph(lang, "/swp-calculator", dict.og_title, dict.og_description, ogImageUrl),
    twitter: buildTwitterCard(dict.og_title, dict.og_description, ogImageUrl),
    other: { "application/ld+json": JSON.stringify([softwareSchema, faqSchema]) },
  };
}

export default async function SwpCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (await import("@/dictionaries/en/swp-calculator.json")).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/swp-calculator`;

  return (
    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="November 2026"
      calculator={<SwpCalculator />}
      faqs={dict.faqs}
      faqTitle="SWP (Systematic Withdrawal Plan) FAQs"
      pageUrl={pageUrl}
    >
      <div className="mt-10 space-y-6 print-hide">
        <ArticleSectionsRenderer sections={(dict as any).sections} sources={(dict as any).sources} lang={lang} />
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Build &amp; Protect Your Retirement Income</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href={`/${lang}/retirement-corpus-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              Retirement Corpus Calculator →
            </Link>
            <Link href={`/${lang}/epf-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              EPF + EPS Calculator (8.25%) →
            </Link>
            <Link href={`/${lang}/scss-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              SCSS Calculator (8.2%) →
            </Link>
            <Link href={`/${lang}/post-office-mis-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              Post Office MIS (7.4%) →
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
