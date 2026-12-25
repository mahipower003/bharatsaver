import { NpsCalculator } from "@/components/calculators/NpsCalculator";
import { getDictionary } from "@/lib/dictionaries";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrendingUp, ShieldCheck, Scale, Star } from "lucide-react";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { buildAlternates, buildOpenGraph, buildTwitterCard, buildArticleSchema, buildLocaleRobots } from '@/lib/seo';

export async function generateStaticParams() {
  return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const pageDict = (await import(`@/dictionaries/${lang}/nps-calculator.json`)).default;
  const path = '/nps-calculator';
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const ogImageUrl = `${siteUrl}/images/nps-calculator-online.png`;
  const title = pageDict.meta_title;
  const description = pageDict.meta_description;


  return {
    title,
    description,
    openGraph: buildOpenGraph(lang, path, title, description, ogImageUrl),
    twitter: buildTwitterCard(title, description, ogImageUrl),
    robots: buildLocaleRobots(lang, '/nps-calculator'),
    alternates: buildAlternates(lang, path),
      };
}

export default async function NpsCalculatorPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const pageDict = { ...(await import(`@/dictionaries/${lang}/nps-calculator.json`)).default };
  const comparisonData = pageDict.comparison.table;
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const pageUrl = `${siteUrl}/${lang}/nps-calculator`;

  const sections = [
    { id: 'what-is-nps', title: pageDict.what_is_nps.title },
    { id: 'how-nps-works', title: pageDict.how_it_works.title },
    { id: 'nps-tax-benefits', title: pageDict.tax_benefits.title },
    { id: 'nps-rules', title: pageDict.rules.title },
    { id: 'nps-comparison', title: pageDict.comparison.title },
    ...(((pageDict as any).seo_sections || []).map((s: any) => ({ id: s.id, title: s.title }))),
  ];

  const fullPageDict = { ...pageDict, sections };

  
  const path = '/nps-calculator';
  const ogImageUrl = `${siteUrl}/images/nps-calculator-online.png`;
  const title = pageDict.meta_title;
  const description = pageDict.meta_description;

  const articleSchema = buildArticleSchema({
    lang,
    path,
    headline: title || 'NPS Calculator 2026 — Corpus, Pension & 80CCD(2) 14%',
    description,
    ogImageUrl,
    datePublished: '2024-07-26',
    dateModified: '2026-12-21',
    about: ['National Pension System', 'NPS Calculator', 'Section 80CCD(2)', 'Retirement Planning'],
  });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />

    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={fullPageDict}
      h1={pageDict.h1}
      description={pageDict.description}
      lastUpdated="December 2026"
      calculator={<NpsCalculator dictionary={pageDict} />}
      faqs={pageDict.faqs}
      faqTitle={pageDict.faq_title}
      pageUrl={pageUrl}
    >
      <div className="space-y-8">
        <Card id="what-is-nps" className="shadow-lg scroll-mt-24 hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <TrendingUp className="h-7 w-7 text-primary shrink-0" />
              <h2 className="text-2xl font-bold">{pageDict.what_is_nps.title}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: (pageDict.what_is_nps.body || '').replace(/{lang}/g, lang) }} />
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {pageDict.what_is_nps.points.map((point: { title: string; body: string }, index: number) => (
                <div key={index} className="bg-muted/50 p-4 rounded-lg border border-border">
                  <h3 className="font-semibold text-primary mb-1">{point.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: (point.body || '').replace(/{lang}/g, lang) }} />
                </div>
              ))}
            </div>
            {pageDict.what_is_nps.footer && (
              <p className="text-sm text-muted-foreground italic" dangerouslySetInnerHTML={{ __html: pageDict.what_is_nps.footer.replace(/{lang}/g, lang) }} />
            )}
          </CardContent>
        </Card>

        <Card id="how-nps-works" className="shadow-lg scroll-mt-24 hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <h2 className="text-2xl font-bold">{pageDict.how_it_works.title}</h2>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted/50 p-4 rounded-lg border border-border">
              <h3 className="font-semibold text-lg mb-3">{pageDict.how_it_works.formula_title}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-sm mb-1">{pageDict.how_it_works.annual.title}</h4>
                  <p className="font-mono text-sm bg-background p-2.5 rounded border text-primary font-semibold">
                    {pageDict.how_it_works.annual.formula}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-sm mb-1">{pageDict.how_it_works.monthly.title}</h4>
                  <p className="font-mono text-sm bg-background p-2.5 rounded border text-primary font-semibold">
                    {pageDict.how_it_works.monthly.formula}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">{pageDict.example.title}</h3>
              <p className="text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: (pageDict.example.intro || '').replace(/{lang}/g, lang) }} />
              <ul className="list-disc pl-5 space-y-1.5 text-muted-foreground">
                {pageDict.example.assumptions.map((point: string, index: number) => (
                  <li key={index} dangerouslySetInnerHTML={{ __html: point }} />
                ))}
              </ul>
              <div className="prose dark:prose-invert max-w-none text-muted-foreground" dangerouslySetInnerHTML={{ __html: pageDict.example.calculation_steps }} />
              <div className="bg-primary/10 p-4 rounded-lg border-l-4 border-primary text-foreground">
                <p dangerouslySetInnerHTML={{ __html: (pageDict.example.result || '').replace(/{lang}/g, lang) }} />
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: (pageDict.example.annuity_intro || '').replace(/{lang}/g, lang) }} />
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400" dangerouslySetInnerHTML={{ __html: (pageDict.example.annuity_result || '').replace(/{lang}/g, lang) }} />
              {pageDict.example.disclaimer && (
                <p className="text-xs text-muted-foreground italic">{pageDict.example.disclaimer}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card id="nps-tax-benefits" className="shadow-lg scroll-mt-24 hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <ShieldCheck className="h-7 w-7 text-primary shrink-0" />
              <h2 className="text-2xl font-bold">{pageDict.tax_benefits.title}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: (pageDict.tax_benefits.intro || '').replace(/{lang}/g, lang) }} />
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              {pageDict.tax_benefits.points.map((point: string, index: number) => (
                <li key={index} dangerouslySetInnerHTML={{ __html: point.replace(/{lang}/g, lang) }} />
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card id="nps-rules" className="shadow-lg scroll-mt-24 hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Scale className="h-7 w-7 text-primary shrink-0" />
              <h2 className="text-2xl font-bold">{pageDict.rules.title}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: (pageDict.rules.intro || '').replace(/{lang}/g, lang) }} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-lg">{pageDict.rules.tier1.title}</h3>
                <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-muted-foreground">
                  {pageDict.rules.tier1.points.map((point: string, index: number) => (
                    <li key={index} dangerouslySetInnerHTML={{ __html: point }} />
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg">{pageDict.rules.tier2.title}</h3>
                <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-muted-foreground">
                  {pageDict.rules.tier2.points.map((point: string, index: number) => (
                    <li key={index} dangerouslySetInnerHTML={{ __html: point }} />
                  ))}
                </ul>
              </div>
            </div>
            <div className="pt-4 border-t mt-4 space-y-2">
              <h3 className="font-semibold text-lg">{pageDict.rules.withdrawal.title}</h3>
              <p className="text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: (pageDict.rules.withdrawal.body || '').replace(/{lang}/g, lang) }} />
            </div>
          </CardContent>
        </Card>

        <Card id="nps-comparison" className="shadow-lg scroll-mt-24 hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <h2 className="text-2xl font-bold">{pageDict.comparison.title}</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    {comparisonData.headers.map((header: string, index: number) => (
                      <TableHead key={index} className={index > 0 ? "text-center font-bold whitespace-nowrap" : "font-bold whitespace-nowrap"}>{header}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comparisonData.rows.map((row: string[], rowIndex: number) => (
                    <TableRow key={rowIndex}>
                      {row.map((cell: string, cellIndex: number) => (
                        <TableCell key={cellIndex} className={cellIndex > 0 ? 'text-center' : 'font-semibold'} dangerouslySetInnerHTML={{ __html: cell }} />
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {pageDict.comparison.footer_note && (
              <p className="text-sm text-muted-foreground pt-2 border-t" dangerouslySetInnerHTML={{ __html: pageDict.comparison.footer_note.replace(/{lang}/g, lang) }} />
            )}
          </CardContent>
        </Card>

        <ArticleSectionsRenderer sections={(pageDict as any).seo_sections} sources={(pageDict as any).seo_sources} lang={lang} />

        <Card className="shadow-lg bg-emerald-50/30 dark:bg-emerald-950/20 border-emerald-500/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Star className="h-7 w-7 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <h2 className="text-2xl font-bold">{pageDict.conclusion.title}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: (pageDict.conclusion.body || '').replace(/{lang}/g, lang) }} />
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
      </>
  );
}
