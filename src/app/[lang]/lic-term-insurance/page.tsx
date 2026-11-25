import { getDictionary } from "@/lib/dictionaries";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import LicTermInsuranceGuideClient from "./LicTermInsuranceGuideClient";
import { buildAlternates, buildOpenGraph, buildTwitterCard } from '@/lib/seo';

export async function generateStaticParams() {
    return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
    const { lang } = await params;
    const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
    const pageDict = (await import(`@/dictionaries/${lang}/lic-term-insurance.json`).catch(() => import(`@/dictionaries/en/lic-term-insurance.json`))).default;
    const title = pageDict.meta?.title || "LIC Term Insurance Plans 2026 — Premium, Benefits & Comparison";
    const description = pageDict.meta?.description || "Compare LIC term insurance plans — Jeevan Amar & Tech Term. Get premium quotes for ₹50L–₹1Cr cover. Free 2026 guide.";
    const ogImage = `${siteUrl}/images/lic-term-insurance-calculator.png`;
    const schemas = [pageDict.article_schema, pageDict.faq_schema, pageDict.how_to_schema].filter(Boolean);

    return {
        title,
        description,
        alternates: buildAlternates(lang, '/lic-term-insurance'),
        openGraph: buildOpenGraph(lang, '/lic-term-insurance', title, description, ogImage),
        twitter: buildTwitterCard(title, description, ogImage),
        ...(schemas.length > 0 ? { other: { 'application/ld+json': JSON.stringify(schemas) } } : {}),
    };
}

export default async function LicTermInsurancePage({ params }: { params: Promise<{ lang: Locale }> }) {
    const { lang } = await params;
    const dictionary = await getDictionary(lang);
    const pageDict = { ...(await import(`@/dictionaries/${lang}/lic-term-insurance.json`).catch(() => import(`@/dictionaries/en/lic-term-insurance.json`))).default };
    const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
    const pageUrl = `${siteUrl}/${lang}/lic-term-insurance`;
    const breadcrumbSchema = {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": `${siteUrl}/${lang}` },
            { "@type": "ListItem", "position": 2, "name": "Calculators", "item": `${siteUrl}/${lang}/calculators` },
            { "@type": "ListItem", "position": 3, "name": "LIC Term Insurance", "item": pageUrl }
        ]
    };
    return (
        <LicTermInsuranceGuideClient
            params={{ lang }}
            dictionary={dictionary}
            pageDict={pageDict}
            breadcrumbSchema={breadcrumbSchema}
        />
    );
}
