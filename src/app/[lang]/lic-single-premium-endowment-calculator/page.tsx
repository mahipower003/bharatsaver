
import { getDictionary } from "@/lib/dictionaries";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import LicSinglePremiumEndowmentCalculatorPageClient from "./LicSinglePremiumEndowmentCalculatorPageClient";
import { buildAlternates, buildOpenGraph, buildTwitterCard } from '@/lib/seo';

export async function generateStaticParams() {
    return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
    const { lang } = await params;
    const pageDict = (await import(`@/dictionaries/${lang}/lic-single-premium-endowment-calculator.json`)).default;
    const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
    const ogImageUrl = `${siteUrl}/images/lic-single-premium-calculator.png`;
    const title = pageDict.meta_title;
    const description = pageDict.meta_description;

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

    return {
        title,
        description,
        alternates: buildAlternates(lang, '/lic-single-premium-endowment-calculator'),
        openGraph: buildOpenGraph(lang, '/lic-single-premium-endowment-calculator', pageDict.og_title || title, pageDict.og_description || description, ogImageUrl),
        twitter: buildTwitterCard(pageDict.og_title || title, pageDict.og_description || description, ogImageUrl),
        ...(faqSchema ? { other: { 'application/ld+json': JSON.stringify(faqSchema) } } : {}),
    };
}


export default async function LicSinglePremiumEndowmentCalculatorPage({ params }: { params: Promise<{ lang: Locale }> }) {
    const { lang } = await params;
    const dictionary = await getDictionary(lang);
    const pageDict = (await import(`@/dictionaries/${lang}/lic-single-premium-endowment-calculator.json`)).default;
    
    return (
        <LicSinglePremiumEndowmentCalculatorPageClient 
            params={{ lang }}
            dictionary={dictionary}
            pageDict={pageDict}
        />
    );
}

