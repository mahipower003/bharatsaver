import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { LicMoneyBack20Calculator } from "@/components/calculators/LicMoneyBack20Calculator";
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
  const pageUrl = `${siteUrl}/${lang}/lic-money-back-20-years-calculator`;
  const dict = (await import("@/dictionaries/en/lic-money-back-20-years-calculator.json")).default;
  const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;



  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: buildLocaleRobots(lang, '/lic-money-back-20-years-calculator'),
    alternates: buildAlternates(lang, "/lic-money-back-20-years-calculator"),
    openGraph: buildOpenGraph(lang, "/lic-money-back-20-years-calculator", dict.og_title, dict.og_description, ogImageUrl),
    twitter: buildTwitterCard(dict.og_title, dict.og_description, ogImageUrl),
      };
}

export default async function LicMoneyBack20CalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (await import("@/dictionaries/en/lic-money-back-20-years-calculator.json")).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-money-back-20-years-calculator`;

  

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC Money Back 20 Years (Plan 720/920) Calculator",
    url: pageUrl,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />

    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="November 2026"
      calculator={<LicMoneyBack20Calculator />}
      faqs={dict.faqs}
      faqTitle="LIC Money Back 20 Years (Plan 720 / 920) FAQs"
      pageUrl={pageUrl}
    >
      <div className="mt-10 space-y-6 print-hide">
        <ArticleSectionsRenderer sections={(dict as any).sections} sources={(dict as any).sources} lang={lang} />
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Compare Money Back With Other LIC Plans</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href={`/${lang}/lic-plan-comparison`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              Compare All LIC Plans Side-by-Side →
            </Link>
            <Link href={`/${lang}/lic-money-back-25-years-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              Need a longer term? Money Back 25 Years (Plan 721) →
            </Link>
            <Link href={`/${lang}/lic-surrender-value-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              Money Back Surrender Value →
            </Link>
            <Link href={`/${lang}/lic-irr-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              Check True IRR % →
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
      </>
  );
}
