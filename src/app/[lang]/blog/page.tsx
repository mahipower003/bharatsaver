import { getDictionary } from '@/lib/dictionaries';
import { buildAlternates, buildLocaleRobots, stripBrandSuffix } from '@/lib/seo';
import { i18nConfig, type Locale } from '@/lib/i18n-config';
import type { Metadata } from 'next';
import { calculators } from '@/data/calculators';
import { LEAD_AUTHOR, EDITORIAL_REVIEWER } from '@/data/authors';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Calculator, CheckCircle2, Tag } from 'lucide-react';
import { Card, CardDescription } from '@/components/ui/card';
import { format } from 'date-fns';
import { getCategoryBySlug } from '@/lib/categories';
import { PRODUCT_GROUPS, getProductGroup } from '@/lib/product-groups';

export async function generateStaticParams() {
  return i18nConfig.locales.map((locale) => ({ lang: locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: stripBrandSuffix(
      'Financial Research, FY 2026–27 Regulatory Briefings & LIC Policy Analysis'
    ),
    description:
      'Editorial analyses and primary-source briefings on 0% life/health GST (CBIC 16/2025), Section 10(10D) ₹5L tax cap, EPF ₹25,000 wage ceiling, 8-Metro HRA Rule 279, and IRDAI surrender rules.',
    robots: buildLocaleRobots(lang, '/blog'),
    alternates: buildAlternates(lang, '/blog'),
  };
}

/**
 * Additional flagship FY 2026-27 regulatory deep-dives highlighted in the research feed
 * alongside all `guide`, `comparison`, and `servicing-tool` entries.
 */
const FLAGSHIP_STATUTORY_BRIEFING_SLUGS = new Set([
  'epf-calculator',
  'hra-exemption-calculator',
  'lic-bima-platinum-calculator',
  'lic-gift-city-wealth-builder-plus-calculator',
]);

export default async function BlogPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';

  const curatedArticles = calculators
    .filter(
      (item) =>
        !item.noindex &&
        (item.entityType !== 'calculator' || FLAGSHIP_STATUTORY_BRIEFING_SLUGS.has(item.slug))
    )
    .sort(
      (a, b) =>
        new Date(b.contentUpdatedAt || b.lastModified).getTime() -
        new Date(a.contentUpdatedAt || a.lastModified).getTime()
    );

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'BharatSaver Financial Research & Regulatory Briefings',
    url: `${siteUrl}/${lang}/blog`,
    inLanguage: lang,
    publisher: {
      '@type': 'Organization',
      name: 'BharatSaver',
      logo: { '@type': 'ImageObject', url: `${siteUrl}/icon.svg` },
    },
    blogPost: curatedArticles.map((item) => ({
      '@type': 'BlogPosting',
      headline: item.title,
      description: item.summary || item.description,
      url: `${siteUrl}/${lang}/${item.slug}`,
      dateModified: item.contentUpdatedAt || item.lastModified,
      author: {
        '@type': 'Person',
        name: LEAD_AUTHOR.name,
        url: `${siteUrl}/${lang}${LEAD_AUTHOR.profilePath}`,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <div className="py-12 bg-secondary/10 min-h-screen">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl font-headline mb-4 text-foreground">
              {dictionary.blog_page?.h1 || 'Financial Research & FY 2026–27 Regulatory Briefings'}
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              In-depth statutory analyses, side-by-side yield comparisons, and policyholder servicing
              studies verified against IRDAI regulations, CBIC notifications, EPFO circulars, and the
              Income-tax Act.
            </p>
            <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                By {LEAD_AUTHOR.name} · Reviewed by {EDITORIAL_REVIEWER.name}
              </span>
              <Link
                href={`/${lang}/calculators`}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <Calculator className="h-3.5 w-3.5" />
                <span>Looking for a specific plan tool? Browse all 98 Calculators →</span>
              </Link>
            </div>
          </div>

          {/* Product-Type Category Hubs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10 text-xs">
            <span className="font-bold text-muted-foreground mr-2">Topic Hubs:</span>
            {PRODUCT_GROUPS.map((grp) => (
              <Link
                key={grp.id}
                href={`/${lang}/category/${grp.id}`}
                className="bg-card hover:bg-primary hover:text-primary-foreground text-foreground px-3 py-1.5 rounded-full border transition-all shadow-sm flex items-center gap-1.5 font-medium"
              >
                <Tag className="h-3 w-3 text-primary" />
                <span>{grp.copy[lang]?.shortName || grp.copy.en.shortName}</span>
              </Link>
            ))}
          </div>

          {/* Curated Editorial Research Feed */}
          <div className="space-y-8">
            {curatedArticles.map((item) => {
              const category = getCategoryBySlug(item.slug);
              const primaryHub = item.productGroup ? getProductGroup(item.productGroup) : undefined;
              const updatedIso = item.contentUpdatedAt || item.lastModified;
              const entityLabel =
                item.entityType === 'comparison'
                  ? 'Yield & Tax Comparison'
                  : item.entityType === 'servicing-tool'
                    ? 'Policy Servicing Study'
                    : item.entityType === 'guide'
                      ? 'Statutory Deep-Dive'
                      : '2026 Regulatory Briefing';

              return (
                <Link key={item.slug} href={`/${lang}/${item.slug}`} className="group block">
                  <Card className="transition-all duration-300 group-hover:shadow-xl group-hover:border-primary/40 overflow-hidden md:flex md:flex-row border-muted">
                    <div className="md:w-1/3 relative min-h-[200px]">
                      <Image
                        src={item.image || '/images/lic-maturity-calculator.png'}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="md:w-2/3 flex flex-col p-6">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider bg-primary/10 text-primary px-2.5 py-0.5 rounded-full">
                          {primaryHub
                            ? primaryHub.copy[lang]?.shortName || primaryHub.copy.en.shortName
                            : category?.shortName || 'Financial Guide'}
                        </span>
                        <span className="text-[11px] font-semibold bg-muted text-foreground/80 px-2.5 py-0.5 rounded-full">
                          {entityLabel}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Verified {format(new Date(updatedIso), 'MMMM d, yyyy')}
                        </span>
                      </div>
                      <h2 className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors mb-2">
                        {item.title}
                      </h2>
                      <CardDescription className="text-sm text-muted-foreground line-clamp-3 leading-relaxed flex-grow">
                        {item.summary || item.description}
                      </CardDescription>
                      {item.tags && item.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {item.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="inline-block rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center justify-between text-primary font-bold text-sm mt-4 pt-3 border-t border-muted/60">
                        <span>{item.link_text || 'Read Analysis & Verify Numbers'}</span>
                        <ArrowRight className="h-4 w-4 transform transition-transform duration-300 group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
