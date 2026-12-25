import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  Coins,
  FileSpreadsheet,
  GraduationCap,
  HeartHandshake,
  Info,
  Landmark,
  Layers,
  LineChart,
  ShieldCheck,
  Stethoscope,
  Tag,
  TrendingUp,
  Umbrella,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { calculators } from '@/data/calculators';
import { i18nConfig, type Locale } from '@/lib/i18n-config';
import {
  PRODUCT_GROUPS,
  getProductGroup,
  getTaxonomyForSlug,
  type ProductGroupDefinition,
  type ProductGroupId,
} from '@/lib/product-groups';
import { buildAlternates, buildOpenGraph, buildTwitterCard, stripBrandSuffix } from '@/lib/seo';

const GROUP_ICONS: Record<ProductGroupDefinition['iconName'], typeof ShieldCheck> = {
  ShieldCheck,
  Coins,
  HeartHandshake,
  Umbrella,
  TrendingUp,
  LineChart,
  GraduationCap,
  Stethoscope,
  FileSpreadsheet,
  Landmark,
  Layers,
};

const UI_LABELS: Record<
  Locale,
  {
    home: string;
    allCalculators: string;
    toolsBadge: string;
    zeroGstBadge: string;
    browseOtherHubs: string;
    topicsCovered: string;
    openCalculator: string;
    updatedLabel: string;
    compareAllLic: string;
    universalPremium: string;
  }
> = {
  en: {
    home: 'Home',
    allCalculators: 'All Calculators',
    toolsBadge: 'Calculators & Guides',
    zeroGstBadge: '0% GST Updated',
    browseOtherHubs: 'Switch Product Category Hub:',
    topicsCovered: 'Plans & Topics Tagged in This Hub:',
    openCalculator: 'Open Calculator & Guide',
    updatedLabel: 'Updated',
    compareAllLic: 'Compare All LIC Plans Side-by-Side',
    universalPremium: 'Universal LIC Premium Calculator',
  },
  hi: {
    home: 'होम',
    allCalculators: 'सभी कैलकुलेटर',
    toolsBadge: 'कैलकुलेटर व गाइड्स',
    zeroGstBadge: '0% GST अपडेटेड',
    browseOtherHubs: 'अन्य प्रोडक्ट कैटेगरी चुनें:',
    topicsCovered: 'इस कैटेगरी के प्रमुख प्लान व टैग्स:',
    openCalculator: 'कैलकुलेटर और गाइड खोलें',
    updatedLabel: 'अपडेटेड',
    compareAllLic: 'सभी LIC प्लान्स की तुलना करें',
    universalPremium: 'यूनिवर्सल LIC प्रीमियम कैलकुलेटर',
  },
  mr: {
    home: 'मुख्यपृष्ठ',
    allCalculators: 'सर्व कॅल्क्युलेटर',
    toolsBadge: 'कॅल्क्युलेटर आणि मार्गदर्शक',
    zeroGstBadge: '0% GST अपडेटेड',
    browseOtherHubs: 'इतर उत्पादन विभाग निवडा:',
    topicsCovered: 'या विभागातील प्रमुख योजना व टॅग्स:',
    openCalculator: 'कॅल्क्युलेटर व माहिती पहा',
    updatedLabel: 'अपडेटेड',
    compareAllLic: 'सर्व LIC योजनांची तुलना करा',
    universalPremium: 'युनिव्हर्सल LIC प्रीमियम कॅल्क्युलेटर',
  },
  ta: {
    home: 'முகப்பு',
    allCalculators: 'அனைத்து கால்குலேட்டர்கள்',
    toolsBadge: 'கால்குலேட்டர்கள் & வழிகாட்டிகள்',
    zeroGstBadge: '0% GST புதுப்பிக்கப்பட்டது',
    browseOtherHubs: 'மற்ற திட்ட வகைகளைத் தேர்ந்தெடுக்கவும்:',
    topicsCovered: 'இந்தப் பிரிவில் உள்ள திட்டங்கள் & டேக்குகள்:',
    openCalculator: 'கால்குலேட்டர் & வழிகாட்டியைத் திறக்கவும்',
    updatedLabel: 'புதுப்பிப்பு',
    compareAllLic: 'அனைத்து LIC திட்டங்களையும் ஒப்பிடுக',
    universalPremium: 'யுனிவர்சல் LIC பிரீமியம் கால்குலேட்டர்',
  },
  te: {
    home: 'హోమ్',
    allCalculators: 'అన్ని కాలిక్యులేటర్లు',
    toolsBadge: 'కాలిక్యులేటర్లు & గైడ్లు',
    zeroGstBadge: '0% GST అప్‌డేటెడ్',
    browseOtherHubs: 'ఇతర ప్రొడక్ట్ విభాగాలను చూడండి:',
    topicsCovered: 'ఈ విభాగంలోని ప్లాన్లు & ట్యాగ్‌లు:',
    openCalculator: 'కాలిక్యులేటర్ & గైడ్ తెరవండి',
    updatedLabel: 'అప్‌డేట్',
    compareAllLic: 'అన్ని LIC ప్లాన్లను పోల్చండి',
    universalPremium: 'యూనివర్సల్ LIC ప్రీమియం కాలిక్యులేటర్',
  },
};

export const dynamicParams = false;

export async function generateStaticParams() {
  const params: { lang: Locale; group: ProductGroupId }[] = [];
  for (const locale of i18nConfig.locales) {
    for (const grp of PRODUCT_GROUPS) {
      params.push({ lang: locale, group: grp.id });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale; group: string }>;
}): Promise<Metadata> {
  const { lang, group } = await params;
  const groupDef = getProductGroup(group);
  if (!groupDef) {
    return {};
  }

  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const copy = groupDef.copy[lang] || groupDef.copy.en;
  const pathSuffix = `/category/${groupDef.id}`;
  const ogImage = `${siteUrl}/images/Bharat-saver-home-page-top.png`;

  return {
    title: stripBrandSuffix(copy.metaTitle),
    description: copy.metaDescription,
    robots: { index: true, follow: true },
    alternates: buildAlternates(lang, pathSuffix),
    openGraph: buildOpenGraph(lang, pathSuffix, copy.metaTitle, copy.metaDescription, ogImage),
    twitter: buildTwitterCard(copy.metaTitle, copy.metaDescription, ogImage),
  };
}

export default async function ProductCategoryHubPage({
  params,
}: {
  params: Promise<{ lang: Locale; group: string }>;
}) {
  const { lang, group } = await params;
  const groupDef = getProductGroup(group);
  if (!groupDef) {
    notFound();
  }

  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const copy = groupDef.copy[lang] || groupDef.copy.en;
  const labels = UI_LABELS[lang] || UI_LABELS.en;
  const pageUrl = `${siteUrl}/${lang}/category/${groupDef.id}`;
  const HubIcon = GROUP_ICONS[groupDef.iconName] || ShieldCheck;

  const groupCalculators = calculators
    .filter((calc) => getTaxonomyForSlug(calc.slug)?.groups.includes(groupDef.id))
    .sort((a, b) => {
      const aPrimary = getTaxonomyForSlug(a.slug)?.primaryGroup === groupDef.id ? 0 : 1;
      const bPrimary = getTaxonomyForSlug(b.slug)?.primaryGroup === groupDef.id ? 0 : 1;
      if (aPrimary !== bPrimary) return aPrimary - bPrimary;
      return new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime();
    });

  const uniqueTags = Array.from(
    new Set(groupCalculators.flatMap((c) => c.tags || []))
  ).slice(0, 24);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: labels.home, item: `${siteUrl}/${lang}` },
      { '@type': 'ListItem', position: 2, name: labels.allCalculators, item: `${siteUrl}/${lang}/calculators` },
      { '@type': 'ListItem', position: 3, name: copy.shortName, item: pageUrl },
    ],
  };

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': pageUrl,
    url: pageUrl,
    name: copy.title,
    description: copy.metaDescription,
    inLanguage: lang,
    isPartOf: {
      '@type': 'WebSite',
      name: 'BharatSaver',
      url: siteUrl,
    },
    mainEntity: {
      '@type': 'ItemList',
      name: copy.title,
      numberOfItems: groupCalculators.length,
      itemListElement: groupCalculators.map((calc, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: calc.title,
        description: calc.summary || calc.description,
        url: `${siteUrl}/${lang}/${calc.slug}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbSchema, collectionSchema]) }}
      />

      <div className="py-8 sm:py-14 bg-secondary/10 min-h-screen">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          {/* Breadcrumb Trail */}
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link href={`/${lang}`} className="hover:text-primary transition-colors">
              {labels.home}
            </Link>
            <span>/</span>
            <Link href={`/${lang}/calculators`} className="hover:text-primary transition-colors">
              {labels.allCalculators}
            </Link>
            <span>/</span>
            <span className="font-semibold text-foreground">{copy.shortName}</span>
          </nav>

          {/* Hub Hero Header */}
          <div className="rounded-2xl border bg-card p-6 sm:p-8 shadow-sm mb-8">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <div className="inline-flex items-center justify-center rounded-xl bg-primary/10 p-2.5 text-primary">
                <HubIcon className="h-6 w-6" />
              </div>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                {groupCalculators.length} {labels.toolsBadge}
              </span>
              {groupDef.isLicProductType && (
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {labels.zeroGstBadge}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight font-headline text-foreground mb-3">
              {copy.title}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-4xl">
              {copy.intro}
            </p>

            {/* Key Takeaway Box */}
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs sm:text-sm text-foreground">
              <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <p className="leading-relaxed">{copy.keyTakeaway}</p>
            </div>
          </div>

          {/* Sibling Product-Type Hub Switcher */}
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
              {labels.browseOtherHubs}
            </p>
            <div className="flex flex-wrap gap-2">
              {PRODUCT_GROUPS.map((grp) => {
                const isActive = grp.id === groupDef.id;
                const grpCopy = grp.copy[lang] || grp.copy.en;
                return (
                  <Link
                    key={grp.id}
                    href={`/${lang}/category/${grp.id}`}
                    aria-current={isActive ? 'page' : undefined}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all ${
                      isActive
                        ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                        : 'bg-card text-foreground border-border hover:border-primary/40 hover:text-primary'
                    }`}
                  >
                    {grpCopy.shortName}
                  </Link>
                );
              })}
            </div>
          </div>

          {/*Calculators & Guides Grid*/}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {groupCalculators.map((tool) => {
              const ToolIcon = tool.icon;
              return (
                <Link key={tool.slug} href={`/${lang}/${tool.slug}`} className="group block h-full">
                  <Card className="h-full flex flex-col transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1 border-muted/80 hover:border-primary/40 rounded-xl bg-card">
                    <CardContent className="p-6 flex flex-col flex-grow">
                      <div className="flex items-start gap-3.5">
                        <div className="p-2.5 bg-primary/10 rounded-xl shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors mt-0.5">
                          <ToolIcon className="h-5 w-5 text-primary group-hover:text-primary-foreground" />
                        </div>
                        <div>
                          <h2 className="text-base font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                            {tool.title}
                          </h2>
                          <span className="inline-block mt-1 text-[11px] font-medium text-muted-foreground">
                            {labels.updatedLabel}: {tool.lastModified}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-muted-foreground mt-3.5 line-clamp-3 flex-grow leading-relaxed">
                        {tool.summary || tool.description}
                      </p>

                      {tool.tags && tool.tags.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {tool.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-primary mt-5 text-xs font-bold pt-3 border-t border-muted/60">
                        <span>{tool.link_text || labels.openCalculator}</span>
                        <ArrowRight className="ml-1 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>

          {/* Hub Tag Cloud Summary */}
          {uniqueTags.length > 0 && (
            <div className="rounded-xl border bg-card p-5 mb-10">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-primary" />
                <span>{labels.topicsCovered}</span>
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {uniqueTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border/70 bg-muted/50 px-2.5 py-1 text-xs font-medium text-muted-foreground"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Cross-Link Footer Strip */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t text-xs font-semibold">
            <Link
              href={`/${lang}/lic-plan-comparison`}
              className="rounded-lg border bg-card px-4 py-2.5 text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              {labels.compareAllLic} →
            </Link>
            <Link
              href={`/${lang}/lic-premium-calculator`}
              className="rounded-lg border bg-card px-4 py-2.5 text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              {labels.universalPremium} →
            </Link>
            <Link
              href={`/${lang}/calculators`}
              className="rounded-lg border bg-card px-4 py-2.5 text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              {labels.allCalculators} ({calculators.length}) →
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
