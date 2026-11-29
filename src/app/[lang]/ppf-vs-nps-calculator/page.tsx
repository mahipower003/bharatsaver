import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { PpfVsNpsCalculator } from "@/components/calculators/PpfVsNpsCalculator";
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
  const pageUrl = `${siteUrl}/${lang}/ppf-vs-nps-calculator`;
  const dict = (await import("@/dictionaries/en/ppf-vs-nps-calculator.json")).default;
  const ogImageUrl = `${siteUrl}/images/calculate-ppf-online.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "PPF vs NPS Comparison Calculator",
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
    alternates: buildAlternates(lang, "/ppf-vs-nps-calculator"),
    openGraph: buildOpenGraph(lang, "/ppf-vs-nps-calculator", dict.og_title, dict.og_description, ogImageUrl),
    twitter: buildTwitterCard(dict.og_title, dict.og_description, ogImageUrl),
    other: { "application/ld+json": JSON.stringify([softwareSchema, faqSchema]) },
  };
}

export default async function PpfVsNpsCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (await import("@/dictionaries/en/ppf-vs-nps-calculator.json")).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/ppf-vs-nps-calculator`;

  return (
    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="November 2026"
      calculator={<PpfVsNpsCalculator />}
      faqs={dict.faqs}
      faqTitle="PPF vs NPS FAQs"
      pageUrl={pageUrl}
    >
      <div className="mt-10 space-y-6 print-hide">
        <ArticleSectionsRenderer sections={(dict as any).sections} sources={(dict as any).sources} lang={lang} />
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Explore Dedicated PPF, NPS &amp; Tax Tools</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href={`/${lang}/ppf-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              PPF Calculator (with 5-Yr Blocks) →
            </Link>
            <Link href={`/${lang}/nps-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              NPS Calculator →
            </Link>
            <Link href={`/${lang}/fd-vs-ppf-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              FD vs PPF Calculator →
            </Link>
            <Link href={`/${lang}/retirement-corpus-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              Retirement Corpus Calculator →
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
