import { getDictionary } from "@/lib/dictionaries";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import LicLoanCalculatorPageClient from "./LicLoanCalculatorPageClient";
import { buildAlternates, buildOpenGraph, buildTwitterCard, buildLocaleRobots } from '@/lib/seo';

export async function generateStaticParams() {
    return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
    const { lang } = await params;
    const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
    const pageDict = (await import(`@/dictionaries/${lang}/lic-loan-calculator.json`).catch(() => import(`@/dictionaries/en/lic-loan-calculator.json`))).default;
    const title = pageDict.meta_title || pageDict.h1;
    const description = pageDict.meta_description || pageDict.description;
    const ogImageUrl = `${siteUrl}/images/lic-surrender-value-calculator.png`;
  const faqSection = pageDict.sections?.find((s: any) => s.id === 'faq');
  const faqItems = faqSection?.content?.find((c: any) => c.type === 'faq')?.items || [];

    return {
        title,
        description,
        robots: buildLocaleRobots(lang, '/lic-loan-calculator'),
    alternates: buildAlternates(lang, '/lic-loan-calculator'),
        openGraph: buildOpenGraph(lang, '/lic-loan-calculator', pageDict.og_title || title, pageDict.og_description || description, ogImageUrl),
        twitter: buildTwitterCard(pageDict.og_title || title, pageDict.og_description || description, ogImageUrl),
            };
}

export default async function LicLoanCalculatorPage({ params }: { params: Promise<{ lang: Locale }> }) {
    const { lang } = await params;
    const dictionary = await getDictionary(lang);
    
    // Fallback to english dictionary if the translation is not available for this page
    const pageDict = (await import(`@/dictionaries/${lang}/lic-loan-calculator.json`).catch(() => import(`@/dictionaries/en/lic-loan-calculator.json`))).default;
    
    
  const faqSection = pageDict.sections?.find((s: any) => s.id === 'faq');
  const faqItems = faqSection?.content?.find((c: any) => c.type === 'faq')?.items || [];

    const faqSchema = faqItems.length ? {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqItems.map((item: any) => ({
        "@type": "Question",
        "name": item.q,
        "acceptedAnswer": { "@type": "Answer", "text": item.a }
      }))
    } : null;
  return (
    <>

        <LicLoanCalculatorPageClient 
            params={{ lang }}
            dictionary={dictionary}
            pageDict={pageDict}
        />
        </>
  );
}
