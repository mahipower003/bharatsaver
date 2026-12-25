import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, FolderOpen, ShieldCheck, Tag } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { calculators, formatUpdatedMonthYear } from '@/data/calculators';
import { getDictionary } from '@/lib/dictionaries';
import { i18nConfig, type Locale } from '@/lib/i18n-config';
import { PRODUCT_GROUPS, getTaxonomyForSlug } from '@/lib/product-groups';
import {
  buildAlternates,
  buildOpenGraph,
  buildTwitterCard,
  stripBrandSuffix,
  buildLocaleRobots,
} from '@/lib/seo';

export async function generateStaticParams() {
  return i18nConfig.locales.map((locale) => ({ lang: locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const indexableItems = calculators.filter((c) => !c.noindex);
  const title =
    'Financial Guides, Servicing Workflows & Complete 42-Plan LIC Directory 2026';
  const description = `Step-by-step policyholder servicing guides (Section 10(10D) ₹5L tax cap, NRI rules, Claim Forms 3825/3783, SCWF unclaimed checks, Ombudsman escalation) plus all ${indexableItems.length} organized LIC & small-savings references.`;
  const ogImage = `${siteUrl}/images/Bharat-saver-home-page-top.png`;

  return {
    title: stripBrandSuffix(title),
    description,
    robots: buildLocaleRobots(lang, '/guides'),
    alternates: buildAlternates(lang, '/guides'),
    openGraph: buildOpenGraph(lang, '/guides', title, description, ogImage),
    twitter: buildTwitterCard(title, description, ogImage),
  };
}

export default async function GuidesPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';

  const indexableCatalog = calculators.filter((c) => !c.noindex);
  const dedicatedGuidesAndServicing = indexableCatalog.filter(
    (c) => c.primaryPillar === 'financial-guides'
  );

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'BharatSaver Policyholder Servicing Guides & Complete LIC Product Reference',
    url: `${siteUrl}/${lang}/guides`,
    inLanguage: lang,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: dedicatedGuidesAndServicing.length,
      itemListElement: dedicatedGuidesAndServicing.map((c, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: c.title,
        url: `${siteUrl}/${lang}/${c.slug}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <div className="py-12 bg-secondary/10 min-h-screen">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight font-headline mb-4 text-foreground">
              {dictionary.guides_page?.h1 ||
                'Policyholder Guides, Servicing Checklists & Active LIC Directory'}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              Primary-source statutory guides for Section 10(10D) taxation, NRI FEMA/GST rules,
              maturity &amp; death claim packets, unclaimed SCWF recovery, and a complete taxonomy of
              all 42 active LIC plans, 7 riders, and 15 Group/PMJJBY schemes.
            </p>
          </div>

          {/* Dedicated Servicing, Tax & Regulatory Guides Showcase */}
          <section id="featured-guides" className="mb-14 scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5 pb-3 border-b border-primary/20">
              <div>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary shrink-0" />
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                    Statutory Tax, Claim &amp; Policy Servicing Guides ({dedicatedGuidesAndServicing.length})
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-3xl">
                  Actionable handbooks for existing policyholders, nominees, NRIs, and HNI investors
                  evaluating Section 10(10D), revival arrears, paid-up conversion, and Ombudsman escalation.
                </p>
              </div>
              <Link
                href={`/${lang}/editorial-policy`}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <span>Editorial &amp; Statutory Policy →</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {dedicatedGuidesAndServicing.map((item) => {
                const ToolIcon = item.icon;
                return (
                  <Link
                    key={item.slug}
                    href={`/${lang}/${item.slug}`}
                    className="group block h-full"
                  >
                    <Card className="h-full flex flex-col border-primary/20 hover:border-primary/50 group-hover:shadow-lg transition-all rounded-xl bg-card">
                      <CardContent className="p-5 flex flex-col flex-grow">
                        <div className="flex items-start gap-3">
                          <div className="rounded-lg bg-primary/10 p-2 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
                            <ToolIcon className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                              {item.title}
                            </h3>
                            <span className="text-[11px] text-muted-foreground">
                              {formatUpdatedMonthYear(item.contentUpdatedAt)}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-3 line-clamp-3 flex-grow leading-relaxed">
                          {item.summary || item.description}
                        </p>
                        <div className="mt-4 pt-2.5 border-t border-muted/60 flex items-center justify-between text-xs font-bold text-primary">
                          <span>{item.link_text || 'Open Guide'}</span>
                          <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Jump Pills to All 11 Product Category Hubs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-12 text-xs font-semibold">
            <span className="text-muted-foreground mr-1">Browse by Product Line:</span>
            {PRODUCT_GROUPS.map((grp) => {
              const copy = grp.copy[lang] || grp.copy.en;
              return (
                <a
                  key={grp.id}
                  href={`#${grp.id}`}
                  className="rounded-full border bg-card px-3.5 py-1.5 text-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  {copy.shortName}
                </a>
              );
            })}
          </div>

          <div className="space-y-14">
            {PRODUCT_GROUPS.map((grp) => {
              const copy = grp.copy[lang] || grp.copy.en;
              const items = indexableCatalog.filter(
                (c) => getTaxonomyForSlug(c.slug)?.primaryGroup === grp.id
              );

              return (
                <section key={grp.id} id={grp.id} className="scroll-mt-24">
                  <div className="flex flex-wrap items-end justify-between gap-3 mb-5 pb-3 border-b">
                    <div>
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
                        <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                          {copy.title}
                        </h2>
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-3xl">
                        {copy.intro}
                      </p>
                    </div>
                    <Link
                      href={`/${lang}/category/${grp.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      <span>Open Dedicated Hub ({items.length})</span>
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {items.map((item) => {
                      const ToolIcon = item.icon;
                      return (
                        <Link
                          key={item.slug}
                          href={`/${lang}/${item.slug}`}
                          className="group block h-full"
                        >
                          <Card className="h-full flex flex-col border-muted/80 hover:border-primary/40 group-hover:shadow-lg transition-all rounded-xl bg-card">
                            <CardContent className="p-5 flex flex-col flex-grow">
                              <div className="flex items-start gap-3">
                                <div className="rounded-lg bg-primary/10 p-2 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
                                  <ToolIcon className="h-5 w-5" />
                                </div>
                                <div>
                                  <h3 className="text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                                    {item.title}
                                  </h3>
                                  <span className="text-[11px] text-muted-foreground">
                                    {formatUpdatedMonthYear(item.contentUpdatedAt)}
                                  </span>
                                </div>
                              </div>

                              <p className="text-xs text-muted-foreground mt-3 line-clamp-3 flex-grow leading-relaxed">
                                {item.summary || item.description}
                              </p>

                              {item.tags && item.tags.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-1">
                                  {item.tags.slice(0, 3).map((tag) => (
                                    <span
                                      key={tag}
                                      className="inline-flex items-center gap-0.5 rounded bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                                    >
                                      <Tag className="h-2.5 w-2.5 text-primary/70" />
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}

                              <div className="mt-4 pt-2.5 border-t border-muted/60 flex items-center justify-between text-xs font-bold text-primary">
                                <span>{item.link_text || 'Read Guide & Calculate'}</span>
                                <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
