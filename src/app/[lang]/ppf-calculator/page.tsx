import { PpfCalculator } from "@/components/calculators/PpfCalculator";
import { getDictionary } from "@/lib/dictionaries";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle2, TrendingUp, Landmark, ArrowRight, ShieldCheck, Scale, Star } from "lucide-react";
import Link from "next/link";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { buildAlternates, buildOpenGraph, buildTwitterCard, buildArticleSchema, buildLocaleRobots } from '@/lib/seo';

export async function generateStaticParams() {
  return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const pageDict = (await import(`@/dictionaries/${lang}/ppf-calculator.json`)).default;
  const path = '/ppf-calculator';
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const ogImageUrl = `${siteUrl}/images/calculate-ppf-online.png`;
  const title = pageDict.meta_title;
  const description = pageDict.meta_description;


  return {
    title,
    description,
    openGraph: buildOpenGraph(lang, path, title, description, ogImageUrl),
    twitter: buildTwitterCard(title, description, ogImageUrl),
    robots: buildLocaleRobots(lang, '/ppf-calculator'),
    alternates: buildAlternates(lang, path),
      };
}

export default async function PpfCalculatorPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const pageDict = { ...(await import(`@/dictionaries/${lang}/ppf-calculator.json`)).default };
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const pageUrl = `${siteUrl}/${lang}/ppf-calculator`;

  const comparisonData = pageDict.comparison.table;
  const historicalRatesData = pageDict.historical_rates.table;

  const sections = [
    { id: 'ppf-advantages', title: pageDict.advantages.title },
    { id: 'ppf-5th-rule-tip', title: pageDict.investment_strategy.title },
    { id: 'ppf-tax-benefits', title: pageDict.tax_benefits.title },
    { id: 'ppf-rules', title: pageDict.rules.title },
    { id: 'ppf-how-to-open', title: pageDict.how_to_open.title },
    { id: 'ppf-historical-rates', title: pageDict.historical_rates.title },
    { id: 'ppf-comparison', title: pageDict.comparison.title },
    ...(((pageDict as any).seo_sections || []).map((s: any) => ({ id: s.id, title: s.title }))),
  ];

  const fullPageDict = { ...pageDict, sections };

  
  const path = '/ppf-calculator';
  const ogImageUrl = `${siteUrl}/images/calculate-ppf-online.png`;
  const title = pageDict.meta_title;
  const description = pageDict.meta_description;

  const articleSchema = buildArticleSchema({
    lang,
    path,
    headline: title || 'PPF Calculator 2026 (7.1%) — Calculate PPF Maturity & 15+5 Extension',
    description,
    ogImageUrl,
    datePublished: '2024-07-28',
    dateModified: '2026-12-21',
    about: ['Public Provident Fund', 'PPF Calculator', 'PPF Interest Rate', 'PPF 5th of Month Rule'],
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
      calculator={<PpfCalculator dictionary={pageDict} />}
      faqs={pageDict.faqs}
      faqTitle={pageDict.faq_title}
      pageUrl={pageUrl}
    >
      <div className="space-y-8">
        <Card id="ppf-advantages" className="shadow-lg scroll-mt-24 hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <h2 className="text-2xl font-bold">{pageDict.advantages.title}</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            {pageDict.advantages.intro && (
              <p className="text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: pageDict.advantages.intro.replace(/{lang}/g, lang) }} />
            )}
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
              {pageDict.advantages.points.map((point: string, index: number) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground" dangerouslySetInnerHTML={{ __html: point.replace(/{lang}/g, lang) }} />
                </li>
              ))}
            </ul>
            {pageDict.advantages.conclusion && (
              <p className="text-muted-foreground leading-relaxed pt-2" dangerouslySetInnerHTML={{ __html: pageDict.advantages.conclusion.replace(/{lang}/g, lang) }} />
            )}
          </CardContent>
        </Card>

        <Card id="ppf-5th-rule-tip" className="shadow-lg scroll-mt-24 bg-primary/5 border-primary/20 hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <TrendingUp className="h-7 w-7 text-primary shrink-0" />
              <h2 className="text-2xl font-bold">{pageDict.investment_strategy.title}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground leading-relaxed">
            {pageDict.investment_strategy.intro && (
              <p dangerouslySetInnerHTML={{ __html: pageDict.investment_strategy.intro.replace(/{lang}/g, lang) }} />
            )}
            <ul className="list-disc pl-5 space-y-2">
              {pageDict.investment_strategy.points.map((point: string, index: number) => (
                <li key={index} dangerouslySetInnerHTML={{ __html: point.replace(/{lang}/g, lang) }} />
              ))}
            </ul>
            {pageDict.investment_strategy.note && (
              <p className="text-sm pt-2" dangerouslySetInnerHTML={{ __html: pageDict.investment_strategy.note.replace(/{lang}/g, lang) }} />
            )}
          </CardContent>
        </Card>

        <Card id="ppf-tax-benefits" className="shadow-lg scroll-mt-24 hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <ShieldCheck className="h-7 w-7 text-primary shrink-0" />
              <h2 className="text-2xl font-bold">{pageDict.tax_benefits.title}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 text-muted-foreground leading-relaxed">
            {pageDict.tax_benefits.intro && (
              <p className="font-medium text-foreground" dangerouslySetInnerHTML={{ __html: pageDict.tax_benefits.intro.replace(/{lang}/g, lang) }} />
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-lg border p-4 bg-muted/20">
                <h3 className="text-base font-bold text-foreground mb-1.5">{pageDict.tax_benefits.contribution_title}</h3>
                <p className="text-sm" dangerouslySetInnerHTML={{ __html: (pageDict.tax_benefits.contribution_body || '').replace(/{lang}/g, lang) }} />
              </div>
              <div className="rounded-lg border p-4 bg-muted/20">
                <h3 className="text-base font-bold text-foreground mb-1.5">{pageDict.tax_benefits.interest_title}</h3>
                <p className="text-sm" dangerouslySetInnerHTML={{ __html: (pageDict.tax_benefits.interest_body || '').replace(/{lang}/g, lang) }} />
              </div>
              <div className="rounded-lg border p-4 bg-muted/20">
                <h3 className="text-base font-bold text-foreground mb-1.5">{pageDict.tax_benefits.maturity_title}</h3>
                <p className="text-sm" dangerouslySetInnerHTML={{ __html: (pageDict.tax_benefits.maturity_body || '').replace(/{lang}/g, lang) }} />
              </div>
            </div>
            {pageDict.tax_benefits.why_matters && (
              <div className="bg-primary/10 p-4 rounded-lg border-l-4 border-primary text-foreground text-sm">
                <p dangerouslySetInnerHTML={{ __html: pageDict.tax_benefits.why_matters.replace(/{lang}/g, lang) }} />
              </div>
            )}
            {pageDict.tax_benefits.footer_note && (
              <p className="text-sm" dangerouslySetInnerHTML={{ __html: pageDict.tax_benefits.footer_note.replace(/{lang}/g, lang) }} />
            )}
          </CardContent>
        </Card>

        <Card id="ppf-rules" className="shadow-lg scroll-mt-24 hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Scale className="h-7 w-7 text-primary shrink-0" />
              <h2 className="text-2xl font-bold">{pageDict.rules.title}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-3">
              {pageDict.rules.points.map((point: string, index: number) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground" dangerouslySetInnerHTML={{ __html: point.replace(/{lang}/g, lang) }} />
                </li>
              ))}
            </ul>
            {pageDict.rules.footer_note && (
              <p className="text-xs text-muted-foreground italic pt-2 border-t" dangerouslySetInnerHTML={{ __html: pageDict.rules.footer_note.replace(/{lang}/g, lang) }} />
            )}
          </CardContent>
        </Card>

        <Card id="ppf-how-to-open" className="shadow-lg scroll-mt-24 hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Landmark className="h-7 w-7 text-primary shrink-0" />
              <h2 className="text-2xl font-bold">{pageDict.how_to_open.title}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground leading-relaxed">
            {pageDict.how_to_open.intro && (
              <p className="font-medium text-foreground" dangerouslySetInnerHTML={{ __html: pageDict.how_to_open.intro.replace(/{lang}/g, lang) }} />
            )}
            <ol className="list-decimal pl-5 space-y-2">
              {pageDict.how_to_open.steps.map((step: string, index: number) => (
                <li key={index} dangerouslySetInnerHTML={{ __html: step.replace(/{lang}/g, lang) }} />
              ))}
            </ol>
            <div className="flex flex-wrap gap-4 pt-3">
              {pageDict.how_to_open.links.map((link: { text: string; href: string }, index: number) => (
                <Link href={link.href.replace(/{lang}/g, lang)} key={index} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-primary font-semibold hover:underline text-sm">
                  {link.text} <ArrowRight className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card id="ppf-historical-rates" className="shadow-lg scroll-mt-24 hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <h2 className="text-2xl font-bold">{pageDict.historical_rates.title}</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            {pageDict.historical_rates.intro && (
              <p className="text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: pageDict.historical_rates.intro.replace(/{lang}/g, lang) }} />
            )}
            <div className="overflow-x-auto rounded-lg border max-w-xl">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    {historicalRatesData.headers.map((header: string, index: number) => (
                      <TableHead key={index} className="font-bold">{header}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historicalRatesData.rows.map((row: string[], rowIndex: number) => (
                    <TableRow key={rowIndex}>
                      {row.map((cell: string, cellIndex: number) => (
                        <TableCell key={cellIndex} className={cellIndex === 1 ? 'font-bold text-emerald-700 dark:text-emerald-400' : 'font-medium'} dangerouslySetInnerHTML={{ __html: cell.replace(/{lang}/g, lang) }} />
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {(pageDict.historical_rates.insight || pageDict.historical_rates.sources) && (
              <div className="space-y-1 text-sm text-muted-foreground pt-2">
                {pageDict.historical_rates.insight && (
                  <p dangerouslySetInnerHTML={{ __html: pageDict.historical_rates.insight.replace(/{lang}/g, lang) }} />
                )}
                {pageDict.historical_rates.sources && (
                  <p className="text-xs italic">{pageDict.historical_rates.sources}</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card id="ppf-comparison" className="shadow-lg scroll-mt-24 hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <h2 className="text-2xl font-bold">{pageDict.comparison.title}</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            {pageDict.comparison.intro && (
              <p className="text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: pageDict.comparison.intro.replace(/{lang}/g, lang) }} />
            )}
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
                        <TableCell key={cellIndex} className={cellIndex > 0 ? 'text-center' : 'font-semibold'} dangerouslySetInnerHTML={{ __html: cell.replace(/{lang}/g, lang) }} />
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

        {pageDict.related_calculators && (
          <Card className="shadow-lg bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800 hover:shadow-xl transition-shadow duration-300">
            <CardHeader>
              <h2 className="text-2xl font-bold">{pageDict.related_calculators.title}</h2>
              <p className="text-muted-foreground mt-2">{pageDict.related_calculators.description}</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pageDict.related_calculators.tools.map((tool: { name: string; description: string; link: string }, index: number) => (
                  <Link
                    key={index}
                    href={tool.link.replace(/{lang}/g, lang)}
                    className="p-4 rounded-lg border border-blue-200 dark:border-blue-800 hover:shadow-md hover:border-blue-400 transition-all group bg-white dark:bg-slate-900"
                  >
                    <h3 className="font-semibold text-primary group-hover:underline mb-1">{tool.name}</h3>
                    <p className="text-sm text-muted-foreground">{tool.description}</p>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </CalculatorPageLayout>
      </>
  );
}
