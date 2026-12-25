'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Dictionary } from '@/lib/types';
import type { Locale } from '@/lib/i18n-config';
import {
  HelpCircle,
  SlidersHorizontal,
  StepForward,
  BarChart2,
  TrendingUp,
  FileText,
  GitCompareArrows,
  BookUser,
  Star,
  CheckCircle,
  ShieldCheck,
  Calculator,
  Table as TableIcon,
  Link as LinkIcon,
  ArrowRightLeft,
  Target,
  Banknote,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import Link from 'next/link';
import { CalculatorPageLayout } from '@/components/layout/CalculatorPageLayout';
import { ArticleSectionsRenderer } from '@/components/layout/ArticleSectionsRenderer';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import MermaidChart from '@/components/calculators/MermaidChart';

function getIcon(iconName: string) {
  switch (iconName) {
    case 'HelpCircle':
      return HelpCircle;
    case 'SlidersHorizontal':
      return SlidersHorizontal;
    case 'StepForward':
      return StepForward;
    case 'BarChart2':
      return BarChart2;
    case 'TrendingUp':
      return TrendingUp;
    case 'FileText':
      return FileText;
    case 'GitCompareArrows':
      return GitCompareArrows;
    case 'BookUser':
      return BookUser;
    case 'CheckCircle':
      return CheckCircle;
    case 'ShieldCheck':
      return ShieldCheck;
    case 'Calculator':
      return Calculator;
    case 'TableIcon':
      return TableIcon;
    case 'LinkIcon':
      return LinkIcon;
    case 'ArrowRightLeft':
      return ArrowRightLeft;
    case 'Target':
      return Target;
    case 'Banknote':
      return Banknote;
    default:
      return Star;
  }
}

const ContentRenderer = ({ content, lang }: { content: any[]; lang: Locale }) => {
  return (
    <div className="space-y-4">
      {content.map((item, idx) => {
        switch (item.type) {
          case 'paragraph':
            return (
              <div
                key={idx}
                className="prose dark:prose-invert max-w-none text-muted-foreground"
                dangerouslySetInnerHTML={{ __html: item.text.replace(/{lang}/g, lang) }}
              />
            );
          case 'list':
            return (
              <ul key={idx} className="list-disc pl-5 space-y-2 text-muted-foreground">
                {item.items.map((li: string, liIdx: number) => (
                  <li
                    key={liIdx}
                    dangerouslySetInnerHTML={{ __html: li.replace(/{lang}/g, lang) }}
                  />
                ))}
              </ul>
            );
          case 'table':
            return (
              <div key={idx} className="overflow-x-auto my-6">
                <Table>
                  {item.headers && (
                    <TableHeader>
                      <TableRow>
                        {item.headers.map((header: string, hIdx: number) => (
                          <TableHead key={hIdx}>{header}</TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                  )}
                  <TableBody>
                    {item.rows.map((row: string[], rIdx: number) => (
                      <TableRow key={rIdx}>
                        {row.map((cell: string, cIdx: number) => (
                          <TableCell
                            key={cIdx}
                            dangerouslySetInnerHTML={{ __html: cell.replace(/{lang}/g, lang) }}
                          />
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {item.footer && (
                  <div
                    className="text-xs text-muted-foreground mt-2 italic"
                    dangerouslySetInnerHTML={{ __html: item.footer.replace(/{lang}/g, lang) }}
                  />
                )}
              </div>
            );
          case 'alert':
            return (
              <Alert key={idx} variant={item.variant || 'default'} className="my-4">
                {item.title && <AlertTitle>{item.title}</AlertTitle>}
                <AlertDescription
                  dangerouslySetInnerHTML={{ __html: item.text.replace(/{lang}/g, lang) }}
                />
              </Alert>
            );
          case 'mermaid':
            return <MermaidChart key={idx} chart={item.content} />;
          case 'faq':
            if (!item.items || !Array.isArray(item.items)) return null;
            return (
              <Accordion key={idx} type="single" collapsible className="w-full">
                {item.items.map((faq: { q: string; a: string }, qIdx: number) => (
                  <AccordionItem key={qIdx} value={`item-${qIdx}`}>
                    <AccordionTrigger>{faq.q}</AccordionTrigger>
                    <AccordionContent>
                      <div dangerouslySetInnerHTML={{ __html: faq.a.replace(/{lang}/g, lang) }} />
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            );
          case 'card_link': {
            const CardIcon = getIcon(item.icon);
            return (
              <Link key={idx} href={`/${lang}${item.href}`} className="group block mb-4">
                <Card className="hover:shadow-md hover:border-primary/30 transition-all">
                  <CardHeader className="flex flex-row items-center gap-4">
                    <CardIcon className="h-8 w-8 text-primary" />
                    <div>
                      <CardTitle className="text-lg">{item.title}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            );
          }
          default:
            return null;
        }
      })}
    </div>
  );
};

/**
 * Manual Formula & Policy-Bond Reference Card (replaces duplicate embedded LicMaturityCalculator
 * so /calculate-lic-maturity-amount serves informational formula/FAB/policy-bond queries while
 * channeling interactive calculation intent to /[lang]/lic-maturity-calculator).
 */
function ManualMaturityFormulaReferenceCard({ lang }: { lang: Locale }) {
  return (
    <Card className="border-primary/30 bg-gradient-to-br from-card via-card to-primary/5 shadow-md">
      <CardHeader className="pb-4">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary mb-2">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Manual Policy-Bond Formula Cheat Sheet (FY 2026–27)</span>
        </div>
        <CardTitle className="text-xl sm:text-2xl font-bold text-foreground">
          Exact LIC Maturity Formula &amp; Policy-Bond Reading Worksheet
        </CardTitle>
        <CardDescription>
          Read 4 fields from Page 1 of your physical LIC policy bond to verify your maturity payout
          by hand — or jump straight to our interactive maturity calculator below.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Core Formula Box */}
        <div className="rounded-xl border border-primary/25 bg-background p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
            Universal Participating Endowment Formula
          </p>
          <p className="font-mono text-sm sm:text-base font-bold text-foreground leading-relaxed">
            Maturity Payout = Basic Sum Assured (BSA) + Vested SRB + Final Additional Bonus (FAB) −
            Unpaid Loan / Interest (if any)
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            <strong>Note for Money-Back &amp; Guaranteed Plans:</strong> Money-Back policies (Plans
            720, 721, 732, 748) pay only the <em>remaining percentage of BSA</em> (e.g., 40%) plus
            full-term accrued bonuses at maturity because periodic survival benefits were already
            paid out earlier. Guaranteed plans (Jeevan Utsav 771, Bima Jyoti 890, Amritbaal 774)
            replace SRB with fixed <strong>Guaranteed Additions (GA)</strong>.
          </p>
        </div>

        {/* 4-Box Bond Lookup Grid */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border bg-background/80 p-3.5">
            <p className="text-xs font-bold text-primary">1. Basic Sum Assured (BSA)</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Printed in the Policy Schedule table on Page 1. Bonuses are always declared per{' '}
              <strong>₹1,000 of BSA</strong> — never on premiums paid.
            </p>
          </div>
          <div className="rounded-lg border bg-background/80 p-3.5">
            <p className="text-xs font-bold text-primary">2. Simple Reversionary Bonus (SRB)</p>
            <p className="mt-1 text-xs text-muted-foreground">
              <code>(BSA ÷ 1,000) × Annual SRB Rate × Policy Term</code>. Once declared each March,
              SRB vests permanently and does not compound.
            </p>
          </div>
          <div className="rounded-lg border bg-background/80 p-3.5">
            <p className="text-xs font-bold text-primary">3. Final Additional Bonus (FAB)</p>
            <p className="mt-1 text-xs text-muted-foreground">
              <code>(BSA ÷ 1,000) × One-Time FAB Rate</code>. Paid once at maturity (typically for
              in-force policy terms of <strong>15+ completed years</strong>).
            </p>
          </div>
          <div className="rounded-lg border bg-background/80 p-3.5">
            <p className="text-xs font-bold text-primary">4. Section 10(10D) &amp; 2% TDS Check</p>
            <p className="mt-1 text-muted-foreground text-xs">
              Exempt if annual premium ≤ 10% of BSA AND aggregate non-ULIP premiums (issued on/after
              1 Apr 2023) ≤ <strong>₹5,00,000/yr</strong>; otherwise 2% TDS u/s 194DA applies on net
              gain.
            </p>
          </div>
        </div>

        {/* Worked 30-Second Manual Example */}
        <div className="rounded-xl bg-muted/50 border p-3.5 text-xs text-foreground/90">
          <strong>30-Second Worked Check (₹10,00,000 BSA · 21-Yr Term · ₹46 SRB · ₹100 FAB):</strong>{' '}
          BSA <code>₹10,00,000</code> + Vested SRB <code>(1,000 × ₹46 × 21 = ₹9,66,000)</code> +
          One-time FAB <code>(1,000 × ₹100 = ₹1,00,000)</code> ={' '}
          <strong className="text-primary">₹20,66,000 Gross Maturity</strong>.
        </div>

        {/* Direct Action CTAs to Canonical Interactive Tools */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button asChild size="lg" className="font-bold shadow-sm">
            <Link href={`/${lang}/lic-maturity-calculator`}>
              <Calculator className="mr-2 h-4 w-4" />
              Open Interactive LIC Maturity Calculator
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="font-semibold">
            <Link href={`/${lang}/lic-bonus-rates`}>
              <TableIcon className="mr-2 h-4 w-4" />
              Lookup 2026 SRB &amp; FAB Bonus Rates
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function CalculateLicMaturityClient({
  params,
  dictionary,
  pageDict,
}: {
  params: { lang: Locale };
  dictionary: Dictionary;
  pageDict: any;
}) {
  const siteUrl = 'https://bharatsaver.com';
  const pageUrl = `${siteUrl}/${params.lang}/calculate-lic-maturity-amount`;

  const faqSection = pageDict.sections.find((s: any) => s.id === 'faq');
  const faqs = faqSection
    ? faqSection.content
        .find((c: any) => c.type === 'faq')
        ?.items.map((f: any) => ({ question: f.q, answer: f.a }))
    : [];

  return (
    <CalculatorPageLayout
      lang={params.lang}
      dictionary={dictionary}
      pageDict={pageDict}
      h1={pageDict.h1}
      description={pageDict.top_cta}
      lastUpdated="December 2026"
      calculator={<ManualMaturityFormulaReferenceCard lang={params.lang} />}
      faqs={faqs}
      faqTitle="Frequently Asked Questions (FAQs)"
      pageUrl={pageUrl}
    >
      <div className="mt-12 space-y-8">
        {pageDict.sections.map((section: any, index: number) => {
          if (section.id === 'faq') return null;
          const Icon = getIcon(section.icon);
          return (
            <Card key={index} id={section.id} className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Icon className="h-8 w-8 text-primary" />
                  <h2 className="text-2xl font-bold">{section.title}</h2>
                </CardTitle>
                {section.description && (
                  <CardDescription
                    dangerouslySetInnerHTML={{
                      __html: section.description.replace(/{lang}/g, params.lang),
                    }}
                  />
                )}
              </CardHeader>
              <CardContent>
                <ContentRenderer content={section.content} lang={params.lang} />
              </CardContent>
            </Card>
          );
        })}
        <ArticleSectionsRenderer
          sections={(pageDict as any).seo_sections}
          sources={(pageDict as any).seo_sources}
          lang={params.lang}
        />
      </div>
    </CalculatorPageLayout>
  );
}
