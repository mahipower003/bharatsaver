
import { getDictionary } from "@/lib/dictionaries";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { MutualFundScreenerTool } from "@/components/tools/MutualFundScreener";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen, ListOrdered, Wand2, GitCompareArrows, HeartPulse, Ban, ShieldCheck, Star, Newspaper, Users, Scaling, HelpCircle } from 'lucide-react';
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { buildAlternates, buildOpenGraph, buildTwitterCard, buildLocaleRobots } from '@/lib/seo';


export async function generateStaticParams() {
  return i18nConfig.locales.map((locale) => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const dict = (await import(`@/dictionaries/${lang}/mutual-fund-screener.json`)).default;
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const pageUrl = `${siteUrl}/${lang}/mutual-fund-screener`;

  const ogImage = `${siteUrl}/images/mutual-fund-overlap.png`;

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: buildLocaleRobots(lang, '/mutual-fund-screener'),
    alternates: buildAlternates(lang, '/mutual-fund-screener'),
    openGraph: buildOpenGraph(lang, '/mutual-fund-screener', dict.meta_title, dict.meta_description, ogImage),
    twitter: buildTwitterCard(dict.meta_title, dict.meta_description, ogImage),
  };
}

export default async function MutualFundScreenerPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (await import(`@/dictionaries/${lang}/mutual-fund-screener.json`)).default;
  const authorCardDict = dictionary.author_card;
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const pageUrl = `${siteUrl}/${lang}/mutual-fund-screener`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Mutual Fund Screener & Overlap Checker 2026 India",
    "url": pageUrl,
    "applicationCategory": "FinanceApplication",
    "operatingSystem": "Web",
    "description": dict.meta_description,
    "offers": {
      "@type": "Offer",
      "url": pageUrl,
      "price": "0",
      "priceCurrency": "INR"
    }
  };

  const articleSchema = {
    ...dict.article_schema,
    dateModified: '2026-12-21',
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    author: { ...dict.article_schema?.author, url: `${siteUrl}/${lang}/author/mahesh-chaube` },
    publisher: {
      ...dict.article_schema?.publisher,
      logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` },
    },
  };

  const howToSchema = dict.how_to_schema;

  const mappedFaqs = dict.faq?.questions ? dict.faq.questions.map((f: any) => ({ question: f.q, answer: f.a })) : [];
  const tocSections = [
    { id: 'how-it-works', title: dict.how_it_works.h2 },
    { id: 'step-by-step', title: dict.step_by_step.h2 },
    { id: 'screener-examples', title: dict.screener_examples.h2 },
    { id: 'compare-funds', title: dict.compare_funds.h2 },
    { id: 'portfolio-hygiene', title: dict.portfolio_hygiene.h2 },
    { id: 'methodology', title: dict.methodology.h2 },
  ];
  const fullDict = { ...dict, sections: tocSections };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([softwareSchema, articleSchema, howToSchema].filter(Boolean)) }}
      />
      <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={fullDict}
      h1={dict.h1}
      description={dict.intro}
      lastUpdated="December 2026"
      calculator={
        <section id="interactive-selector">
          <h2 className="text-2xl sm:text-3xl font-bold font-headline text-center mb-2">{dict.interactive_tool.h2}</h2>
          {dict.interactive_tool?.guide && (
            <p className="text-sm text-muted-foreground text-center max-w-2xl mx-auto mb-5" dangerouslySetInnerHTML={{ __html: dict.interactive_tool.guide }} />
          )}
          <MutualFundScreenerTool />
        </section>
      }
      faqs={mappedFaqs}
      faqTitle={dict.faq?.h2 || "Frequently Asked Questions"}
      pageUrl={pageUrl}
    >
        <div className="space-y-12 print-hide">
          <Card id="how-it-works" className="scroll-mt-24">
            <CardHeader>
                <CardTitle className="flex items-center gap-3 text-3xl font-bold font-headline">
                    <BookOpen className="h-8 w-8 text-primary" />
                    {dict.how_it_works.h2}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 prose dark:prose-invert max-w-none">
              <h3 className="text-2xl font-semibold">{dict.how_it_works.data_sources.h3}</h3>
              <div dangerouslySetInnerHTML={{ __html: dict.how_it_works.data_sources.body.replace(/{lang}/g, lang) }}></div>
              <h3 className="text-2xl font-semibold">{dict.how_it_works.filters.h3}</h3>
              <div dangerouslySetInnerHTML={{ __html: dict.how_it_works.filters.body.replace(/{lang}/g, lang) }}></div>
              <h3 className="text-2xl font-semibold">{dict.how_it_works.matching_logic.h3}</h3>
              <div dangerouslySetInnerHTML={{ __html: dict.how_it_works.matching_logic.body.replace(/{lang}/g, lang) }}></div>
            </CardContent>
          </Card>

          <Card id="step-by-step" className="scroll-mt-24">
            <CardHeader>
                <CardTitle className="flex items-center gap-3 text-3xl font-bold font-headline">
                    <ListOrdered className="h-8 w-8 text-primary" />
                    {dict.step_by_step.h2}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 prose dark:prose-invert max-w-none">
                <div dangerouslySetInnerHTML={{ __html: dict.step_by_step.body.replace(/{lang}/g, lang) }}></div>
            </CardContent>
          </Card>

          <Card id="screener-examples" className="scroll-mt-24">
            <CardHeader>
                <CardTitle className="flex items-center gap-3 text-3xl font-bold font-headline">
                    <Wand2 className="h-8 w-8 text-primary" />
                    {dict.screener_examples.h2}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 prose dark:prose-invert max-w-none">
                <div dangerouslySetInnerHTML={{ __html: dict.screener_examples.body.replace(/{lang}/g, lang) }}></div>
            </CardContent>
          </Card>

           <Card>
              <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-3xl font-bold font-headline">
                      <Newspaper className="h-8 w-8 text-primary" />
                      {dict.original_report.h2}
                  </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 prose dark:prose-invert max-w-none">
                  <div dangerouslySetInnerHTML={{ __html: dict.original_report.body.replace(/{lang}/g, lang) }}></div>
              </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-3xl font-bold font-headline">
                        <Users className="h-8 w-8 text-primary" />
                        {dict.case_studies.h2}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    {dict.case_studies.studies.map((study: {title: string, body: string}, index: number) => (
                        <div key={index} className="p-4 border rounded-lg bg-muted/30">
                            <h4 className="font-bold text-xl mb-2">{study.title}</h4>
                            <div className="prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: study.body.replace(/{lang}/g, lang) }}></div>
                        </div>
                    ))}
                </CardContent>
            </Card>

          <Card id="compare-funds" className="scroll-mt-24">
            <CardHeader>
                <CardTitle className="flex items-center gap-3 text-3xl font-bold font-headline">
                    <GitCompareArrows className="h-8 w-8 text-primary" />
                    {dict.compare_funds.h2}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 prose dark:prose-invert max-w-none">
                <div dangerouslySetInnerHTML={{ __html: dict.compare_funds.body.replace(/{lang}/g, lang) }}></div>
            </CardContent>
          </Card>

           <Card>
              <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-3xl font-bold font-headline">
                      <Scaling className="h-8 w-8 text-primary" />
                      {dict.benchmarks.h2}
                  </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 prose dark:prose-invert max-w-none">
                  <div dangerouslySetInnerHTML={{ __html: dict.benchmarks.body.replace(/{lang}/g, lang) }}></div>
              </CardContent>
            </Card>

           <Card id="portfolio-hygiene" className="scroll-mt-24">
            <CardHeader>
                <CardTitle className="flex items-center gap-3 text-3xl font-bold font-headline">
                    <HeartPulse className="h-8 w-8 text-primary" />
                    {dict.portfolio_hygiene.h2}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 prose dark:prose-invert max-w-none">
                <div dangerouslySetInnerHTML={{ __html: dict.portfolio_hygiene.body.replace(/{lang}/g, lang) }}></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-3 text-3xl font-bold font-headline">
                    <Ban className="h-8 w-8 text-destructive" />
                    {dict.common_mistakes.h2}
                </CardTitle>
            </CardHeader>
            <CardContent className="prose dark:prose-invert max-w-none">
                <ul className="list-disc pl-5 space-y-2">
                    {dict.common_mistakes.mistakes.map((mistake: string, index: number) => (
                        <li key={index} dangerouslySetInnerHTML={{ __html: mistake.replace(/{lang}/g, lang) }}></li>
                    ))}
                </ul>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-3 text-3xl font-bold font-headline">
                    <ShieldCheck className="h-8 w-8 text-primary" />
                    {dict.goal_based_portfolio.h2}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 prose dark:prose-invert max-w-none">
                <div dangerouslySetInnerHTML={{ __html: dict.goal_based_portfolio.body.replace(/{lang}/g, lang) }}></div>
            </CardContent>
          </Card>


          <Card>
            <CardHeader>
              <h2 className="text-3xl font-bold font-headline">{dict.tools_downloads.h2}</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>{dict.tools_downloads.intro}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {dict.tools_downloads.links.map((link: { text: string, href: string, desc: string }, index: number) => (
                    <Button key={index} asChild variant="outline">
                      <Link href={link.href.replace('{lang}', lang)} target={link.href.startsWith('/') ? '_self' : '_blank'}>{link.text}</Link>
                    </Button>
                  ))}
              </div>
            </CardContent>
          </Card>

          <Card id="methodology" className="mt-12 text-sm text-muted-foreground">
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                    <HelpCircle className="h-5 w-5"/>
                    <h2 className="text-2xl font-bold">{dict.methodology.h2}</h2>
                </CardTitle>
            </CardHeader>
            <CardContent className="prose dark:prose-invert max-w-none text-sm" dangerouslySetInnerHTML={{ __html: dict.methodology.body.replace(/{lang}/g, lang) }}/>
          </Card>


          <Card className="mt-12 shadow-lg bg-accent/10 border-accent/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Star className="h-7 w-7 text-accent" />
                <h2 className="text-2xl font-bold">{dict.conclusion.h2}</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-muted-foreground" dangerouslySetInnerHTML={{ __html: dict.conclusion.body.replace(/{lang}/g, lang) }}></div>
            </CardContent>
          </Card>

          {dict?.related_calculators && <Card className="mt-12 shadow-lg bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
            <CardHeader>
              <h2 className="text-2xl font-bold">{dict.related_calculators.title}</h2>
              <p className="text-muted-foreground mt-2">{dict.related_calculators.description}</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dict.related_calculators.tools.map((tool: { name: string; description: string; link: string }, index: number) => (
                  <Link
                    key={index}
                    href={tool.link.replace('{lang}', lang)}
                    className="p-4 rounded-lg border border-blue-200 dark:border-blue-800 hover:shadow-md hover:border-blue-400 transition-all group bg-white dark:bg-slate-900"
                  >
                    <h3 className="font-semibold text-primary group-hover:underline mb-1">{tool.name}</h3>
                    <p className="text-sm text-muted-foreground">{tool.description}</p>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>}

        </div>
    </CalculatorPageLayout>
    </>
  );
}

    

    