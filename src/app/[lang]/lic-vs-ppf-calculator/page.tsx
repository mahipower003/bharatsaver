import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import LicVsPpfPageClient from "./LicVsPpfPageClient";
import { getDictionary } from "@/lib/dictionaries";
import { buildAlternates, buildOpenGraph, buildTwitterCard, buildLocaleRobots } from '@/lib/seo';

export async function generateStaticParams() {
    return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const pageDict = (await import(`@/dictionaries/${lang}/lic-vs-ppf-calculator.json`)).default;
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const pageUrl = `${siteUrl}/${lang}/lic-vs-ppf-calculator`;
  const ogImageUrl = `${siteUrl}/images/lic-premium-calculator.png`; 

  return {
    title: pageDict.meta_title,
    description: pageDict.meta_description,
    openGraph: {
      title: pageDict.meta_title,
      description: pageDict.meta_description,
      url: pageUrl,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: 'LIC vs PPF Comparison' }],
      locale: lang === 'en' ? 'en_IN' : lang,
      type: 'article',
    },
    twitter: buildTwitterCard(pageDict.meta_title, pageDict.meta_description, ogImageUrl),
    robots: buildLocaleRobots(lang, '/lic-vs-ppf-calculator'),
    alternates: buildAlternates(lang, '/lic-vs-ppf-calculator'),
  };
}

export default async function Page({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const pageDict = (await import(`@/dictionaries/${lang}/lic-vs-ppf-calculator.json`)).default;

  return <LicVsPpfPageClient params={{ lang }} dictionary={dictionary} pageDict={pageDict} />;
}
