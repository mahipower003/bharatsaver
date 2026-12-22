import { getDictionary } from "@/lib/dictionaries";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import LicVsSipClient from "./LicVsSipClient";
import { buildAlternates, buildOpenGraph, buildTwitterCard } from '@/lib/seo';

export async function generateStaticParams() {
    return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
    const { lang } = await params;
    const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
    const pageUrl = `${siteUrl}/${lang}/lic-vs-sip`;
    const pageDict = (await import(`@/dictionaries/${lang}/lic-vs-sip.json`)).default;

    const title = pageDict.meta_title || "LIC vs SIP: Which is Better for Long-Term Wealth in 2026?";
    const description = pageDict.meta_description || "LIC vs SIP: Are you leaving lakhs on the table? Discover why the 'Term Plan + SIP' strategy mathematically outperforms traditional LIC policies.";

    const faqSection = pageDict.sections.find((s: any) => s.id === 'faq');

    return {
        title,
        description,
        robots: { index: false, follow: true },
        alternates: buildAlternates(lang, '/lic-vs-sip-calculator'),
        openGraph: buildOpenGraph(lang, '/lic-vs-sip-calculator', title, description, `${siteUrl}/images/lic-premium-calculator.png`),
        twitter: buildTwitterCard(title, description, `${siteUrl}/images/lic-premium-calculator.png`),
            };
}

export default async function LicVsSipPage({ params }: { params: Promise<{ lang: Locale }> }) {
    const { lang } = await params;
    const dictionary = await getDictionary(lang);
    const pageDict = (await import(`@/dictionaries/${lang}/lic-vs-sip.json`)).default;
    const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
    const pageUrl = `${siteUrl}/${lang}/lic-vs-sip`;
    
    const breadcrumbSchema = {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": `${siteUrl}/${lang}` },
            { "@type": "ListItem", "position": 2, "name": "LIC vs SIP Comparison", "item": pageUrl }
        ]
    };
    
    
  const faqSection = pageDict.sections.find((s: any) => s.id === 'faq');
  const title = pageDict.meta_title || "LIC vs SIP: Which is Better for Long-Term Wealth in 2026?";
  const description = pageDict.meta_description || "LIC vs SIP: Are you leaving lakhs on the table? Discover why the 'Term Plan + SIP' strategy mathematically outperforms traditional LIC policies.";


    const articleSchema = {
      "@context":"https://schema.org",
      "@type":"Article",
      "mainEntityOfPage":{"@type":"WebPage","@id": pageUrl},
      "headline": title,
      "description": description,
      "author":{"@type":"Person","name":"Mahesh Chaube","url":`${siteUrl}/author/mahesh-chaube`},
      "publisher":{"@type":"Organization","name":"BharatSaver","logo":{"@type":"ImageObject","url":`${siteUrl}/icon.svg`}},
      "datePublished":"2026-05-16",
      "dateModified": "2026-11-29",
      "reviewedBy": {
        "@type": "Person",
        "name": "Laveena Vijayi",
        "jobTitle": "Senior Financial Research Analyst"
      }
    };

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
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([articleSchema].filter(Boolean)) }} />

        <LicVsSipClient
            params={{ lang }}
            dictionary={dictionary}
            pageDict={pageDict}
            breadcrumbSchema={breadcrumbSchema}
        />
        </>
  );
}
