import { ReactNode, Suspense } from "react";
import Link from "next/link";
import { FolderOpen, Tag } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { YesBankPopClubBanner } from "@/components/campaigns/YesBankPopClubBanner";
import { AuthorCard } from "@/components/layout/AuthorCard";
import { FooterCta } from "@/components/layout/FooterCta";
import { CalculatorActions } from "@/components/layout/CalculatorActions";
import { RelatedCalculatorsWidget } from "@/components/layout/RelatedCalculatorsWidget";
import { InlineLeadBanner } from "@/components/layout/InlineLeadBanner";
import { AdSlot } from "@/components/ads/AdSlot";
import { TableOfContents, TocItem } from "@/components/ui/TableOfContents";
import { getProductGroup, getTaxonomyForSlug, type ProductGroupDefinition } from "@/lib/product-groups";
import type { Locale } from "@/lib/i18n-config";

interface FAQ {
  question: string;
  answer: string;
}

interface CalculatorPageLayoutProps {
  lang: Locale;
  dictionary: any;
  pageDict: any;
  h1: string;
  description: string;
  lastUpdated: string;
  calculator: ReactNode;
  children: ReactNode;
  faqs?: FAQ[];
  faqTitle?: string;
  pageUrl?: string;
  tocItems?: TocItem[];
}

export function CalculatorPageLayout({
  lang,
  dictionary,
  pageDict,
  h1,
  description,
  lastUpdated,
  calculator,
  children,
  faqs,
  faqTitle,
  pageUrl,
  tocItems,
}: CalculatorPageLayoutProps) {
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const slug = pageUrl ? pageUrl.replace(/\/+$/, '').split('/').pop() : undefined;
  const taxonomy = getTaxonomyForSlug(slug);
  const primaryGroup = taxonomy ? getProductGroup(taxonomy.primaryGroup) : undefined;
  const memberGroups = (taxonomy?.groups || [])
    .map((gid) => getProductGroup(gid))
    .filter((g): g is ProductGroupDefinition => Boolean(g));
  const pageTags = taxonomy?.tags || [];

  const breadcrumbItems = primaryGroup
    ? [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/${lang}` },
        { '@type': 'ListItem', position: 2, name: 'Calculators', item: `${siteUrl}/${lang}/calculators` },
        {
          '@type': 'ListItem',
          position: 3,
          name: primaryGroup.copy[lang]?.shortName || primaryGroup.copy.en.shortName,
          item: `${siteUrl}/${lang}/category/${primaryGroup.id}`,
        },
        { '@type': 'ListItem', position: 4, name: h1, item: pageUrl || `${siteUrl}/${lang}/calculators` },
      ]
    : [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/${lang}` },
        { '@type': 'ListItem', position: 2, name: 'Calculators', item: `${siteUrl}/${lang}/calculators` },
        { '@type': 'ListItem', position: 3, name: h1, item: pageUrl || `${siteUrl}/${lang}/calculators` },
      ];

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems,
  };

  const faqSchema = faqs && faqs.length > 0 ? {
    "@context":"https://schema.org",
    "@type":"FAQPage",
    "mainEntity": faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  } : null;

  // Auto-generate Table of Contents items from pageDict sections if not explicitly provided
  const autoTocItems: TocItem[] = pageDict?.sections
    ? pageDict.sections
        .filter((s: any) => s && s.id && s.title && s.id !== 'faq')
        .map((s: any) => ({ id: s.id, title: s.title }))
    : [];

  const finalTocItems = tocItems && tocItems.length > 0 ? tocItems : autoTocItems;

  return (
    <div className="py-6 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}
      
      <div className="mx-auto max-w-5xl px-3 sm:px-6 lg:px-8">
        <div className="text-center mb-4 sm:mb-8">
          <h1 className="text-xl sm:text-3xl md:text-4xl font-bold tracking-tight font-headline break-words" dangerouslySetInnerHTML={{__html: h1}}></h1>
          <div className="bs-byline justify-center text-center mt-2 text-xs sm:text-sm text-muted-foreground flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="bs-author">By <strong className="text-foreground">Mahesh Chaube</strong></span>
            <span className="bs-sep hidden sm:inline">|</span>
            <span className="bs-updated">Last updated: <time dateTime={lastUpdated}>{lastUpdated}</time></span>
            <div className="bs-reviewed hidden sm:block w-full sm:w-auto mt-1 sm:mt-0 text-xs">Reviewed by <strong className="text-foreground">Laveena Vijayi</strong> — BharatSaver Editorial Team</div>
          </div>
          {memberGroups.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 text-xs">
              {memberGroups.map((grp) => (
                <Link
                  key={grp.id}
                  href={`/${lang}/category/${grp.id}`}
                  className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  <FolderOpen className="h-3 w-3" />
                  <span>{grp.copy[lang]?.shortName || grp.copy.en.shortName}</span>
                </Link>
              ))}
            </div>
          )}
          <div className="hidden sm:block mt-3 text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{__html: description}}></div>
        </div>
        
        {/* The Interactive Calculator Component (Isolated Suspense prevents CSR bailout of H1/article) */}
        <div className="mb-4 sm:mb-8">
          <Suspense fallback={<div className="min-h-[360px] rounded-xl border bg-card/50 animate-pulse" />}>
            {calculator}
          </Suspense>
        </div>
        <div className="mb-6 flex justify-center">
          <CalculatorActions />
        </div>

        {/* Fixed Aspect-Ratio AdSense Wrapper (Prevents CLS) */}
        <AdSlot />

        {/* Automatic Table of Contents Bar for All Articles & Calculators */}
        {finalTocItems.length > 0 && (
          <TableOfContents items={finalTocItems} />
        )}

        {/* Dynamic Descriptive Content */}
        <YesBankPopClubBanner layout="horizontal" slotId="layout_after_calculator" />

        <div className="space-y-8 sm:space-y-12">
          {children}
        </div>

        {/* Standardized FAQ Section */}
        {faqs && faqs.length > 0 && (
          <div className="mt-8 sm:mt-12">
              <h2 className="text-xl sm:text-2xl font-bold text-center mb-4 sm:mb-6">{faqTitle || "Frequently Asked Questions"}</h2>
              <Accordion type="single" collapsible className="w-full bg-card border rounded-lg shadow-sm p-3 sm:p-4">
                {faqs.map((faq, index) => (
                  <AccordionItem value={`item-${index}`} key={index}>
                    <AccordionTrigger className="text-left text-xs sm:text-sm md:text-base font-semibold hover:text-primary">{faq.question}</AccordionTrigger>
                    <AccordionContent className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      <div dangerouslySetInnerHTML={{ __html: faq.answer.replace(/{lang}/g, lang) }}></div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
          </div>
        )}

        {/* Product Category Hubs & Topic Tags */}
        {(memberGroups.length > 0 || pageTags.length > 0) && (
          <div className="mt-8 rounded-xl border bg-card p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {memberGroups.map((grp) => (
                <Link
                  key={grp.id}
                  href={`/${lang}/category/${grp.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>{grp.copy[lang]?.title || grp.copy.en.title}</span>
                </Link>
              ))}
              {pageTags.map((tag) => (
                <span
                  key={tag}
                  data-tag={tag}
                  className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/60 px-2.5 py-1 font-medium text-muted-foreground"
                >
                  <Tag className="h-3 w-3 text-primary/70" />
                  <span>{tag}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Inline Lead Capture Banner */}
        <InlineLeadBanner calculatorName={h1} />

        {/* Related Calculators — retention widget */}
        <RelatedCalculatorsWidget lang={lang} />

        {/* Global Footer Components */}
        <div className="mt-12 space-y-8">
          {dictionary?.author_card && <AuthorCard dictionary={dictionary.author_card} />}
          {dictionary?.footer_cta && <FooterCta dictionary={dictionary.footer_cta} lang={lang} />}
        </div>
      </div>
    </div>
  );
}
