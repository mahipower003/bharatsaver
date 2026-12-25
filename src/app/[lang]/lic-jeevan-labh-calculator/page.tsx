import { getDictionary } from "@/lib/dictionaries";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import type { Metadata } from "next";
import LicJeevanLabhCalculatorPageClient from "./LicJeevanLabhCalculatorPageClient";
import { buildAlternates, buildOpenGraph, buildTwitterCard, buildLocaleRobots } from '@/lib/seo';

export async function generateStaticParams() {
  return i18nConfig.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const pageUrl = `${siteUrl}/${lang}/lic-jeevan-labh-calculator`;
  const pageDict = (await import(`@/dictionaries/${lang}/lic-jeevan-labh-calculator.json`)).default;

  const ogImageUrl = `${siteUrl}/images/lic-jeevan-labh-calculator.png`;

  return {
    title: pageDict.meta_title,
    description: pageDict.meta_description,
    robots: buildLocaleRobots(lang, '/lic-jeevan-labh-calculator'),
    alternates: buildAlternates(lang, '/lic-jeevan-labh-calculator'),
    openGraph: buildOpenGraph(lang, '/lic-jeevan-labh-calculator', pageDict.og_title || pageDict.meta_title, pageDict.og_description || pageDict.meta_description, ogImageUrl),
    twitter: buildTwitterCard(pageDict.og_title || pageDict.meta_title, pageDict.og_description || pageDict.meta_description, ogImageUrl),
      };
}

export default async function LicJeevanLabhCalculatorPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const pageDict = { ...(await import(`@/dictionaries/${lang}/lic-jeevan-labh-calculator.json`)).default };

  
  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';
  const pageUrl = `${siteUrl}/${lang}/lic-jeevan-labh-calculator`;


  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": "How to Calculate LIC Jeevan Labh 736 / 936 Premiums & Returns",
    "step": [
      { "@type": "HowToStep", "name": "Enter Age & Sum Assured", "text": "Select your current age and desired basic sum assured coverage." },
      { "@type": "HowToStep", "name": "Choose Policy Term & PPT", "text": "Select policy term: 16 (PPT 10), 21 (PPT 15), or 25 (PPT 16)." },
      { "@type": "HowToStep", "name": "Select Optional Riders", "text": "Optionally toggle Accidental Death, Term Assurance, or PWB rider." },
      { "@type": "HowToStep", "name": "Calculate & View Returns", "text": "View 1st year/2nd year GST premiums, PPT timeline, and tax-free maturity returns." }
    ]
  };


  const financialProductSchema = {
    "@context": "https://schema.org",
    "@type": "FinancialProduct",
    "name": "LIC Jeevan Labh (Plan No. 736 / 936)",
    "description": "A non-linked, with-profits, limited premium payment endowment plan from LIC of India.",
    "brand": {
      "@type": "Brand",
      "name": "LIC of India"
    },
    "identifier": "512N304V02",
    "url": pageUrl,
    "offers": {
      "@type": "Offer",
      "priceCurrency": "INR"
    }
  };


  const softwareAppSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "LIC Jeevan Labh Calculator",
    "operatingSystem": "All",
    "applicationCategory": "FinanceApplication",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "INR"
    }
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([howToSchema, financialProductSchema, softwareAppSchema].filter(Boolean)) }} />

    <LicJeevanLabhCalculatorPageClient
      params={{ lang }}
      dictionary={dictionary}
      pageDict={pageDict}
    />
      </>
  );
}
