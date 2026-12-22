import { getDictionary } from "@/lib/dictionaries";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import LicPolicyStatusPageClient from "./LicPolicyStatusPageClient";
import { buildAlternates, buildOpenGraph, buildTwitterCard } from '@/lib/seo';

export async function generateStaticParams() {
    return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
    const { lang } = await params;
    const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
    const pageUrl = `${siteUrl}/${lang}/lic-policy-status`;
    const pageDict = (await import(`@/dictionaries/${lang}/lic-policy-status.json`)).default;

    const title = pageDict.meta_title || "LIC Policy Status Check Online (2026) – Portal, SMS & WhatsApp Guide";
    const description = pageDict.meta_description || "Learn how to check your LIC policy status instantly via online portal, SMS, WhatsApp, or phone. Ensure your life cover is active and track your returns.";

    const faqSection = pageDict.sections.find((s: any) => s.id === 'faq');

    return {
        title,
        description,
        alternates: {
            canonical: `${siteUrl}/en/lic-policy-status`,
            languages: i18nConfig.locales.reduce((acc, locale) => {
                acc[locale] = `${siteUrl}/${locale}/lic-policy-status`;
                return acc;
            }, {} as Record<string, string>),
        },
            };
}

export default async function LicPolicyStatusPage({ params }: { params: Promise<{ lang: Locale }> }) {
    const { lang } = await params;
    const dictionary = await getDictionary(lang);
    const pageDict = (await import(`@/dictionaries/${lang}/lic-policy-status.json`)).default;
    const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
    const pageUrl = `${siteUrl}/${lang}/lic-policy-status`;
    
    const breadcrumbSchema = {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": `${siteUrl}/${lang}` },
            { "@type": "ListItem", "position": 2, "name": "LIC Policy Status", "item": pageUrl }
        ]
    };
    
    
  const faqSection = pageDict.sections.find((s: any) => s.id === 'faq');
  const title = pageDict.meta_title || "LIC Policy Status Check Online (2026) – Portal, SMS & WhatsApp Guide";
  const description = pageDict.meta_description || "Learn how to check your LIC policy status instantly via online portal, SMS, WhatsApp, or phone. Ensure your life cover is active and track your returns.";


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

        <LicPolicyStatusPageClient
            params={{ lang }}
            dictionary={dictionary}
            pageDict={pageDict}
            breadcrumbSchema={breadcrumbSchema}
        />
        </>
  );
}
