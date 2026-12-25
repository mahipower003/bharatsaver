
import type { Metadata } from 'next';
import { i18nConfig, type Locale } from '@/lib/i18n-config';
import { getDictionary } from '@/lib/dictionaries';
import { Hero } from '@/components/home/Hero';
import { ProductCategoryHubs } from '@/components/home/ProductCategoryHubs';
import { LatestGuides } from '@/components/home/LatestGuides';
import { HomeTools } from '@/components/home/HomeTools';
import { buildAlternates, buildOpenGraph, buildTwitterCard } from '@/lib/seo';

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
  const title = 'BharatSaver — Free LIC, Post Office (SCSS/NSC), EPF, PPF & NPS Calculators (2026)';
  const description =
    'Free Indian financial calculators for LIC plans (936, 933, 914, 920, IRR, Bonus), SCSS 8.2%, POMIS 7.4%, NSC 7.7%, KVP 7.5%, EPF 8.25%, PPF vs NPS & SWP. No login required.';
  const ogImage = `${siteUrl}/images/Bharat-saver-home-page-top.png`;

  return {
    title: { absolute: title },
    description,
    alternates: buildAlternates(lang, ''),
    openGraph: buildOpenGraph(lang, '', title, description, ogImage),
    twitter: buildTwitterCard(title, description, ogImage),
  };
}

export default async function Home({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);

  return (
    <>
      <Hero lang={lang} dictionary={dictionary.home.hero} />
      <ProductCategoryHubs lang={lang} />
      <HomeTools lang={lang} dictionary={dictionary.home.popular_tools} />
      <LatestGuides lang={lang} dictionary={dictionary.home.latest_guides}/>
    </>
  );
}
