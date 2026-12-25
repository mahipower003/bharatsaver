import type { Metadata } from 'next';
import Link from 'next/link';
import { i18nConfig, type Locale } from '@/lib/i18n-config';
import { getDictionary } from '@/lib/dictionaries';
import { CalculatorPageLayout } from '@/components/layout/CalculatorPageLayout';
import { ArticleSectionsRenderer } from '@/components/layout/ArticleSectionsRenderer';
import { LicGroupSchemesPmjjbyTool } from '@/components/calculators/LicGroupSchemesPmjjbyTool';
import { buildAlternates, buildOpenGraph, buildTwitterCard, buildLocaleRobots } from '@/lib/seo';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const SLUG = 'lic-group-insurance-pmjjby-guide';

export async function generateStaticParams() {
  return i18nConfig.locales.map((locale) => ({ lang: locale }));
}

async function getPageDict(lang: Locale) {
  return (
    await import(`@/dictionaries/${lang}/${SLUG}.json`).catch(
      () => import(`@/dictionaries/en/${SLUG}.json`)
    )
  ).default;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const dict = await getPageDict(lang);
  const ogImageUrl = `${siteUrl}/images/lic-term-insurance-calculator.png`;

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: { index: true, follow: true },
    alternates: buildAlternates(lang, `/${SLUG}`),
    openGraph: buildOpenGraph(
      lang,
      `/${SLUG}`,
      dict.og_title || dict.meta_title,
      dict.og_description || dict.meta_description,
      ogImageUrl
    ),
    twitter: buildTwitterCard(
      dict.og_title || dict.meta_title,
      dict.og_description || dict.meta_description,
      ogImageUrl
    ),
  };
}

export default async function LicGroupInsurancePmjjbyGuidePage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = await getPageDict(lang);
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const pageUrl = `${siteUrl}/${lang}/${SLUG}`;
  const ogImageUrl = `${siteUrl}/images/lic-term-insurance-calculator.png`;

  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'LIC PMJJBY (₹436) & Employer Group Gratuity / OYRGTA Estimator',
    url: pageUrl,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
    headline: dict.meta_title,
    description: dict.meta_description,
    inLanguage: lang,
    image: ogImageUrl,
    author: {
      '@type': 'Person',
      name: 'Mahesh Chaube',
      url: `${siteUrl}/${lang}/author/mahesh-chaube`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'BharatSaver',
      logo: { '@type': 'ImageObject', url: `${siteUrl}/icon.svg` },
    },
    datePublished: '2026-12-25',
    dateModified: '2026-12-25',
  };

  const links: { href: string; label: string }[] = dict.related_links || [];

  return (
    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="25 December 2026"
      calculator={<LicGroupSchemesPmjjbyTool lang={lang} />}
      faqs={dict.faqs}
      faqTitle={dict.faq_title}
      pageUrl={pageUrl}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([softwareSchema, articleSchema]) }}
      />
      <ArticleSectionsRenderer
        sections={(dict as any).sections}
        sources={(dict as any).sources}
        lang={lang}
      />

      {links.length > 0 && (
        <div className="mt-8 print-hide">
          <Card className="bg-muted/30">
            <CardHeader>
              <CardTitle className="text-lg">
                {dict.related_title || 'Related Gratuity, EPF, Pension & Term Tools'}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3 text-sm">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={`/${lang}/${l.href}`}
                  className="text-primary underline hover:text-primary/80"
                >
                  {l.label}
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </CalculatorPageLayout>
  );
}
