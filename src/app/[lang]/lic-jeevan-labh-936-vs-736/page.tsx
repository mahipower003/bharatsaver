import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { buildAlternates, buildOpenGraph, buildTwitterCard } from "@/lib/seo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, GitCompareArrows } from "lucide-react";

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
  const pageUrl = `${siteUrl}/${lang}/lic-jeevan-labh-936-vs-736`;
  const dict = (await import("@/dictionaries/en/lic-jeevan-labh-936-vs-736.json")).default;
  const ogImageUrl = `${siteUrl}/images/lic-jeevan-labh-calculator.png`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    headline: dict.meta_title,
    description: dict.meta_description,
    author: { "@type": "Person", name: "Mahesh Chaube, CFP", url: `${siteUrl}/${lang}/author/mahesh-chaube` },
    publisher: { "@type": "Organization", name: "BharatSaver", logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` } },
    datePublished: "2026-11-25",
    dateModified: "2026-11-25",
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
    alternates: buildAlternates(lang, "/lic-jeevan-labh-936-vs-736"),
    openGraph: buildOpenGraph(lang, "/lic-jeevan-labh-936-vs-736", dict.og_title, dict.og_description, ogImageUrl),
    twitter: buildTwitterCard(dict.og_title, dict.og_description, ogImageUrl),
    other: {
      "application/ld+json": JSON.stringify([articleSchema, faqSchema]),
    },
  };
}

export default async function LicJeevanLabhComparisonPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (await import("@/dictionaries/en/lic-jeevan-labh-936-vs-736.json")).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-jeevan-labh-936-vs-736`;

  return (
    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="November 2026"
      calculator={
        <Card className="shadow-lg border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <GitCompareArrows className="h-6 w-6 text-primary" />
              {dict.comparison_table.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {dict.comparison_table.headers.map((h) => (
                      <TableHead key={h} className="font-semibold">
                        {h}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dict.comparison_table.rows.map((row, idx) => (
                    <TableRow key={idx}>
                      {row.map((cell, cIdx) => (
                        <TableCell key={cIdx} className={cIdx === 0 ? "font-medium" : ""}>
                          {cell}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild>
                <Link href={`/${lang}/lic-jeevan-labh-calculator`}>
                  Calculate Jeevan Labh Premium & Maturity <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={`/${lang}/lic-surrender-value-calculator`}>
                  Check Plan 936 Surrender Value
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      }
      faqs={dict.faqs}
      faqTitle="Frequently Asked Questions — Plan 936 vs 736"
      pageUrl={pageUrl}
    >
      <div className="mt-8 space-y-6">
        <ArticleSectionsRenderer sections={(dict as any).sections} sources={(dict as any).sources} lang={lang} />
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <CheckCircle className="h-6 w-6 text-primary" />
              {dict.verdict.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc pl-5 space-y-3 text-muted-foreground">
              {dict.verdict.points.map((pt, idx) => (
                <li key={idx} dangerouslySetInnerHTML={{ __html: pt.replace(/{lang}/g, lang) }} />
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
  );
}
