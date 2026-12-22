import { getDictionary } from "@/lib/dictionaries";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import JeevanUtsavCalculatorPageClient from "./JeevanUtsavCalculatorPageClient";

export async function generateStaticParams() {
    return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
    const { lang } = await params;
    const pageDict = (await import(`@/dictionaries/${lang}/jeevan-utsav-calculator.json`).catch(() => import(`@/dictionaries/en/jeevan-utsav-calculator.json`))).default;
    const siteUrl = 'https://bharatsaver.com';
    const pageUrl = `${siteUrl}/${lang}/jeevan-utsav-calculator`;
    const ogImageUrl = `${siteUrl}/images/lic-jeevan-utsav-calculator.png`;

    return {
        title: pageDict.meta_title,
        description: pageDict.meta_description,
        alternates: {
            canonical: pageUrl,
            languages: i18nConfig.locales.reduce((acc, locale) => {
                acc[locale] = `${siteUrl}/${locale}/jeevan-utsav-calculator`;
                return acc;
            }, {} as Record<string, string>),
        },
        openGraph: {
          title: pageDict.og_title || pageDict.meta_title,
          description: pageDict.og_description || pageDict.meta_description,
          url: pageUrl,
          images: [{ url: ogImageUrl, width: 1200, height: 630, alt: 'LIC Jeevan Utsav Calculator Plan 771' }],
          "locale": lang === 'en' ? 'en_IN' : lang,
          type: 'website',
        },
            };
}


export default async function JeevanUtsavCalculatorPage({ params }: { params: Promise<{ lang: Locale }> }) {
    const { lang } = await params;
    const dictionary = await getDictionary(lang);
    const pageDict = (await import(`@/dictionaries/${lang}/jeevan-utsav-calculator.json`).catch(() => import(`@/dictionaries/en/jeevan-utsav-calculator.json`))).default;
    
    
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const pageUrl = `${siteUrl}/${lang}/jeevan-utsav-calculator`;


    const howToSchema = pageDict.how_to_schema;

    const articleSchema = {
        ...pageDict.article_schema,
        mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
        publisher: {
            ...pageDict.article_schema.publisher,
            logo: { "@type": "ImageObject", "url": `${siteUrl}/icon.svg` }
        }
    };

    const faqSchema = pageDict.faq_schema;


    const webAppSchema = {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": "LIC Jeevan Utsav Plan 771 & 883 Calculator",
        "operatingSystem": "All",
        "applicationCategory": "FinanceApplication",
        "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "INR"
        },
        "description": pageDict.meta_description,
        "url": pageUrl
    };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([webAppSchema, howToSchema, articleSchema].filter(Boolean)) }} />

        <JeevanUtsavCalculatorPageClient 
            params={{ lang }}
            dictionary={dictionary}
            pageDict={pageDict}
        />
        </>
  );
}
