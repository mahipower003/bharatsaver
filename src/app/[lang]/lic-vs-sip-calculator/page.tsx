import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import LicVsSipCalculatorPageClient from "./LicVsSipCalculatorPageClient";
import { getDictionary } from "@/lib/dictionaries";
import { buildAlternates, buildOpenGraph, buildTwitterCard, buildLocaleRobots } from '@/lib/seo';

export async function generateStaticParams() {
    return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const pageDict = (await import(`@/dictionaries/${lang}/lic-vs-sip-calculator.json`)).default;
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const pageUrl = `${siteUrl}/${lang}/lic-vs-sip-calculator`;
  const ogImageUrl = `${siteUrl}/images/lic-premium-calculator.png`; 

  return {
    title: pageDict.meta_title,
    description: pageDict.meta_description,
    openGraph: buildOpenGraph(lang, '/lic-vs-sip-calculator', pageDict.og_title || pageDict.meta_title, pageDict.og_description || pageDict.meta_description, ogImageUrl),
    twitter: buildTwitterCard(pageDict.og_title || pageDict.meta_title, pageDict.og_description || pageDict.meta_description, ogImageUrl),
    robots: buildLocaleRobots(lang, '/lic-vs-sip-calculator'),
    alternates: buildAlternates(lang, '/lic-vs-sip-calculator'),
  };
}

export default async function Page({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const pageDict = (await import(`@/dictionaries/${lang}/lic-vs-sip-calculator.json`)).default;

  return <LicVsSipCalculatorPageClient params={{ lang }} dictionary={dictionary} pageDict={pageDict} />;
}
