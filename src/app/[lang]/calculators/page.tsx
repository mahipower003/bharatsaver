import { PopularTools } from '@/components/home/PopularTools';
import { getDictionary } from '@/lib/dictionaries';
import { i18nConfig, type Locale } from '@/lib/i18n-config';
import type { Metadata } from 'next';
import { CATEGORIES } from '@/lib/categories';
import { PRODUCT_GROUPS } from '@/lib/product-groups';
import { calculators } from '@/data/calculators';
import Link from 'next/link';

export async function generateStaticParams() {
  return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const pageUrl = `${siteUrl}/${lang}/calculators`;
  return {
    title: `Financial Calculators 2026: LIC, Post Office, EPF, PPF & Mutual Funds | BharatSaver`,
    description: `Access 45+ free Indian financial calculators: LIC plans (936, 933, 914, 920, IRR, Bonus), SCSS 8.2%, POMIS 7.4%, NSC 7.7%, KVP 7.5%, EPF 8.25%, PPF vs NPS, and SWP.`,
    alternates: {
      canonical: pageUrl,
      languages: i18nConfig.locales.reduce((acc, locale) => {
        acc[locale] = `${siteUrl}/${locale}/calculators`;
        return acc;
      }, {} as Record<string, string>),
    },
  };
}

export default async function CalculatorsPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';

  // ItemList JSON-LD for rich snippet sitelinks
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': 'BharatSaver Financial Calculators & Decision Tools',
    'description': 'Comprehensive suite of financial calculators for LIC policies, retirement, tax savings, and mutual funds.',
    'itemListElement': calculators.map((calc, index) => ({
      '@type': 'ListItem',
      'position': index + 1,
      'name': calc.title,
      'url': `${siteUrl}/${lang}/${calc.slug}`,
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
              {dictionary.calculators_page?.h1 || "All Financial Calculators & Tools"}
            </h1>
            <p className="text-lg text-muted-foreground">
              Compare LIC plans, check true policy IRR, calculate Post Office small savings (SCSS 8.2%, POMIS 7.4%, NSC 7.7%, KVP 7.5%), and plan EPF, PPF vs NPS, and SWP retirement income.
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

          {/* Quick In-Page Section Jump Links */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-8 text-xs font-semibold">
            <span className="text-muted-foreground">Jump to Section:</span>
            {CATEGORIES.map((cat) => (
              <a
                key={cat.id}
                href={`#${cat.id}`}
                className="bg-card hover:bg-primary hover:text-primary-foreground text-foreground px-3 py-1.5 rounded-md border transition-colors"
              >
                {cat.shortName}
              </a>
            ))}
          </div>

          <PopularTools lang={lang} dictionary={dictionary.home.popular_tools} />
        </div>
      </div>
    </>
  );
}
