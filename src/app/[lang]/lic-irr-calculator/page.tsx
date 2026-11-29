import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { LicIrrCalculator } from "@/components/calculators/LicIrrCalculator";
import { PartnerCtaCard } from "@/components/monetization/PartnerCtaCard";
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
  const pageUrl = `${siteUrl}/${lang}/lic-irr-calculator`;
  const dict = (await import("@/dictionaries/en/lic-irr-calculator.json")).default;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC IRR / XIRR Return Calculator",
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
    alternates: buildAlternates(lang, "/lic-irr-calculator"),
    openGraph: buildOpenGraph(lang, "/lic-irr-calculator", dict.og_title, dict.og_description, ogImageUrl),
    twitter: buildTwitterCard(dict.og_title, dict.og_description, ogImageUrl),
    other: { "application/ld+json": JSON.stringify([softwareSchema, faqSchema]) },
  };
}

export default async function LicIrrCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (await import("@/dictionaries/en/lic-irr-calculator.json")).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-irr-calculator`;

  return (
    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="November 2026"
      calculator={<LicIrrCalculator />}
      faqs={dict.faqs}
      faqTitle="LIC IRR & XIRR FAQs"
      pageUrl={pageUrl}
    >
      <div className="mt-10 space-y-6 print-hide">
        <PartnerCtaCard lang={lang} variant="term_and_sip" />
        <ArticleSectionsRenderer sections={(dict as any).sections} sources={(dict as any).sources} lang={lang} />
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Evaluate Your Policy Before Deciding</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href={`/${lang}/lic-surrender-value-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              Check Surrender Value →
            </Link>
            <Link href={`/${lang}/lic-paid-up-value`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              Check Paid-Up Value →
            </Link>
            <Link href={`/${lang}/lic-vs-sip-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              LIC vs SIP Calculator →
            </Link>
            <Link href={`/${lang}/ppf-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              PPF Calculator (7.1%) →
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
