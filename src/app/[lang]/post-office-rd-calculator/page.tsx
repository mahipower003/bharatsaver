import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { PostOfficeRdCalculator } from "@/components/calculators/PostOfficeRdCalculator";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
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
  const pageUrl = `${siteUrl}/${lang}/post-office-rd-calculator`;
  const dict = (
    await import(`@/dictionaries/${lang}/post-office-rd-calculator.json`).catch(
      () => import("@/dictionaries/en/post-office-rd-calculator.json")
    )
  ).default;
  const ogImageUrl = `${siteUrl}/images/Bharat-saver-home-page-top.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Post Office RD Calculator",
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
    datePublished: "2026-12-09",
    dateModified: "2026-12-09",
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: (dict.faqs || []).map((faq: { question: string; answer: string }) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    alternates: buildAlternates(lang, "/post-office-rd-calculator"),
    openGraph: buildOpenGraph(lang, "/post-office-rd-calculator", dict.og_title || dict.meta_title, dict.og_description || dict.meta_description, ogImageUrl),
    twitter: buildTwitterCard(dict.og_title || dict.meta_title, dict.og_description || dict.meta_description, ogImageUrl),
    other: {
      "application/ld+json": JSON.stringify([softwareSchema, articleSchema, faqSchema]),
    },
  };
}

export default async function PostOfficeRdCalculatorPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (
    await import(`@/dictionaries/${lang}/post-office-rd-calculator.json`).catch(
      () => import("@/dictionaries/en/post-office-rd-calculator.json")
    )
  ).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/post-office-rd-calculator`;

  return (
    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="December 2026"
      calculator={<PostOfficeRdCalculator />}
      faqs={dict.faqs}
      faqTitle="Post Office RD FAQs"
      pageUrl={pageUrl}
    >
      <ArticleSectionsRenderer sections={(dict as any).sections} sources={(dict as any).sources} lang={lang} />

      <div className="mt-8 print-hide">
        <Card className="bg-muted/30">
          <CardHeader>
            <CardTitle className="text-lg">Related Post Office & Small Savings Tools</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 text-sm">
            <Link href={`/${lang}/post-office-td-calculator`} className="text-primary underline hover:text-primary/80">
              Post Office TD Calculator (6.9%–7.5%)
            </Link>
            <Link href={`/${lang}/post-office-mis-calculator`} className="text-primary underline hover:text-primary/80">
              Post Office MIS Calculator (7.4%)
            </Link>
            <Link href={`/${lang}/nsc-calculator`} className="text-primary underline hover:text-primary/80">
              NSC Calculator (7.7%)
            </Link>
            <Link href={`/${lang}/ppf-calculator`} className="text-primary underline hover:text-primary/80">
              PPF Calculator (7.1% Tax-Free)
            </Link>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
