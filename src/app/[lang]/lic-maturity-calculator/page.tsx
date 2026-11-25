
import { getDictionary } from "@/lib/dictionaries";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import LicMaturityCalculatorPageClient from "./LicMaturityCalculatorPageClient";
import { buildAlternates, buildOpenGraph, buildTwitterCard } from '@/lib/seo';

export async function generateStaticParams() {
    return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
    const { lang } = await params;
    const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
    const pageUrl = `${siteUrl}/${lang}/lic-maturity-calculator`;
    const pageDict = (await import(`@/dictionaries/${lang}/lic-maturity-calculator.json`)).default;
    const ogImageUrl = `${siteUrl}/images/lic-maturity-calculator.png`;

    const articleSchema = {
      "@context":"https://schema.org",
      "@type":"Article",
      "mainEntityOfPage":{"@type":"WebPage","@id":pageUrl},
      "headline":pageDict.meta_title,
      "description":pageDict.meta_description,
      "author":{"@type":"Person","name":"Mahesh Chaube, CFP","url":`${siteUrl}/${lang}/author/mahesh-chaube`},
      "publisher":{"@type":"Organization","name":"BharatSaver","logo":{"@type":"ImageObject","url":`${siteUrl}/icon.svg`}},
      "datePublished":"2025-09-01",
      "dateModified": "2026-11-25",
      "reviewedBy": {
        "@type": "Person",
        "name": "Laveena Vijayi",
        "jobTitle": "Senior Financial Research Analyst"
      }
    };

    const faqSection = pageDict.sections.find((s: any) => s.id === 'faq');
    const faqSchema = faqSection ? {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqSection.content[0].items.map((item: any) => ({
        "@type": "Question",
        "name": item.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.a
        }
      }))
    } : null;

    return {
        title: pageDict.meta_title,
        description: pageDict.meta_description,
        alternates: buildAlternates(lang, '/lic-maturity-calculator'),
        openGraph: buildOpenGraph(lang, '/lic-maturity-calculator', pageDict.og_title || pageDict.meta_title, pageDict.og_description || pageDict.meta_description, ogImageUrl),
        twitter: buildTwitterCard(pageDict.og_title || pageDict.meta_title, pageDict.og_description || pageDict.meta_description, ogImageUrl),
        other: {
          'application/ld+json': JSON.stringify(faqSchema ? [articleSchema, faqSchema] : articleSchema)
        }
    };
}


export default async function LicMaturityCalculatorPage({ params }: { params: Promise<{ lang: Locale }> }) {
    const { lang } = await params;
    const dictionary = await getDictionary(lang);
    const pageDict = (await import(`@/dictionaries/${lang}/lic-maturity-calculator.json`)).default;
    
    return (
        <LicMaturityCalculatorPageClient 
            params={{ lang }}
            dictionary={dictionary}
            pageDict={pageDict}
        />
    );
}
