import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { LicBonusCalculator } from "@/components/calculators/LicBonusCalculator";
import { buildAlternates, buildOpenGraph, buildTwitterCard } from "@/lib/seo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Calculator, FileText } from "lucide-react";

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
  const pageUrl = `${siteUrl}/${lang}/lic-bonus-calculator`;
  const dict = (await import("@/dictionaries/en/lic-bonus-calculator.json")).default;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC Bonus Calculator",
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
    author: { "@type": "Person", name: "Mahesh Chaube, CFP", url: `${siteUrl}/${lang}/author/mahesh-chaube` },
    publisher: { "@type": "Organization", name: "BharatSaver", logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` } },
    datePublished: "2026-11-29",
    dateModified: "2026-11-29",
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
    alternates: buildAlternates(lang, "/lic-bonus-calculator"),
    openGraph: buildOpenGraph(lang, "/lic-bonus-calculator", dict.og_title, dict.og_description, ogImageUrl),
    twitter: buildTwitterCard(dict.og_title, dict.og_description, ogImageUrl),
    other: {
      "application/ld+json": JSON.stringify([softwareSchema, articleSchema, faqSchema]),
    },
  };
}

export default async function LicBonusCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (await import("@/dictionaries/en/lic-bonus-calculator.json")).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-bonus-calculator`;

  return (
    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="November 2026"
      calculator={<LicBonusCalculator />}
      faqs={dict.faqs}
      faqTitle="LIC Bonus Calculation FAQs"
      pageUrl={pageUrl}
    >
      <div className="mt-10 space-y-6 print-hide">
        <ArticleSectionsRenderer sections={(dict as any).sections} sources={(dict as any).sources} lang={lang} />
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Don&apos;t Confuse Policyholder Bonus With LIC Stock Bonus</AlertTitle>
          <AlertDescription>
            If you hold an LIC endowment or whole-life policy, your returns come from LIC&apos;s annual{' '}
            <strong>actuarial valuation surplus</strong> declared every September — not stock market corporate actions.
            Check our full <Link href={`/${lang}/lic-bonus-rates`} className="font-semibold text-primary underline">LIC Bonus Rates 2026 Table</Link> for plan-by-plan slabs.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Calculator className="h-5 w-5 text-primary" />
              How LIC Bonus Formula Works in Practice
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-muted-foreground">
            <p>
              Most traditional LIC plans (Jeevan Labh, Jeevan Anand, New Endowment, Jeevan Lakshya) declare bonus per{' '}
              <strong>₹1,000 of Basic Sum Assured</strong> — not as a percentage of the premiums you paid.
            </p>
            <p>
              <strong>Worked Example:</strong> Suppose you hold a ₹10,00,000 Jeevan Labh policy (25-year term). At a
              declared SRB of ₹49 per ₹1,000 SA (including the +₹2 slab step-up for ₹10L+ Sum Assured), you accumulate{' '}
              <strong>₹49,000 every year</strong>. Over 25 years, that equals ₹12,25,000 in vested SRB before adding
              your one-time Final Additional Bonus (FAB).
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <FileText className="h-5 w-5 text-primary" />
              Next Steps With Your Bonus Estimate
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href={`/${lang}/lic-maturity-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              LIC Maturity Calculator →
            </Link>
            <Link href={`/${lang}/lic-surrender-value-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              Check Surrender Value →
            </Link>
            <Link href={`/${lang}/lic-paid-up-value`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              Check Paid-Up Value →
            </Link>
            <Link href={`/${lang}/lic-bonus-rates`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              View All LIC Bonus Rate Tables →
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
