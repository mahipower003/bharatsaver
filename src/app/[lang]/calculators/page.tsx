import { PopularTools } from '@/components/home/PopularTools';
import { getDictionary } from '@/lib/dictionaries';
import { i18nConfig, type Locale } from '@/lib/i18n-config';
import type { Metadata } from 'next';
import { PILLAR_DEFINITIONS } from '@/lib/pillar-metadata';
import { PRODUCT_GROUPS } from '@/lib/product-groups';
import { calculators, getSerializedCalculatorCards } from '@/data/calculators';
import Link from 'next/link';
import { stripBrandSuffix, buildAlternates, buildLocaleRobots } from '@/lib/seo';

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
      'Financial Calculators 2026: LIC (0% GST), EPF ₹25k, Post Office, PPF, Tax & SIP'
    ),
    description:
      'Access 98 verified Indian financial calculators & policy tools across 6 pillars: LIC plans (736, 715, 745, 771, Surrender, IRR), EPF ₹25k ceiling, SCSS 8.2%, Tax Year 2026–27, PPF, NPS & SIP.',
    robots: buildLocaleRobots(lang, '/calculators'),
    alternates: buildAlternates(lang, '/calculators'),
  };
}

export default async function CalculatorsPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const serializedTools = getSerializedCalculatorCards();
  const interactiveCalculators = calculators.filter(
    (c) => !c.noindex && (c.entityType === 'calculator' || c.entityType === 'comparison')
  );

  // ItemList JSON-LD focused on interactive calculators & comparisons
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'BharatSaver Interactive Financial Calculators & Comparison Tools',
    description:
      'Interactive Indian financial calculators for LIC policies (0% GST), EPF/NPS/UPS retirement, Tax Year 2026–27, Post Office savings, and mutual funds.',
    numberOfItems: interactiveCalculators.length,
    itemListElement: interactiveCalculators.map((calc, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: calc.title,
      url: `${siteUrl}/${lang}/${calc.slug}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <div className="py-12 bg-secondary/10 min-h-screen">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl font-headline mb-4 text-foreground">
              {dictionary.calculators_page?.h1 || 'All Financial Calculators & Decision Tools'}
            </h1>
            <p className="text-lg text-muted-foreground">
              Compare 0% GST LIC plans, verify IRDAI surrender values &amp; true policy IRR, model
              Post Office small savings (SCSS 8.2%, POMIS 7.4%, NSC 7.7%, KVP 7.5%), and plan EPF
              (₹25k ceiling), Tax Year 2026–27, and SWP retirement income.
            </p>
          </div>

          {/* Product-Type Category Hub Links for Crawlers & Users */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-6 text-xs font-semibold">
            <span className="text-muted-foreground">Product Hubs:</span>
            {PRODUCT_GROUPS.map((grp) => (
              <Link
                key={grp.id}
                href={`/${lang}/category/${grp.id}`}
                className="bg-card hover:bg-primary hover:text-primary-foreground text-foreground px-3 py-1.5 rounded-full border border-primary/25 transition-colors"
              >
                {grp.copy[lang]?.shortName || grp.copy.en.shortName}
              </Link>
            ))}
          </div>

          {/* Quick In-Page 6-Pillar Jump Links */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-8 text-xs font-semibold">
            <span className="text-muted-foreground">Jump to Pillar:</span>
            {PILLAR_DEFINITIONS.map((cat) => (
              <a
                key={cat.id}
                href={`#${cat.id}`}
                className="bg-card hover:bg-primary hover:text-primary-foreground text-foreground px-3 py-1.5 rounded-md border transition-colors"
              >
                {cat.shortName}
              </a>
            ))}
          </div>

          <PopularTools
            lang={lang}
            dictionary={dictionary.home.popular_tools}
            tools={serializedTools}
          />
        </div>
      </div>
    </>
  );
}
