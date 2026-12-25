import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { LicGrievanceFraudTool } from "@/components/calculators/LicGrievanceFraudTool";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { buildAlternates, buildOpenGraph, buildTwitterCard, buildLocaleRobots } from '@/lib/seo';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

async function loadDict(lang: string) {
  return (
    await import(`@/dictionaries/${lang}/lic-grievance-ombudsman-fraud-guide.json`).catch(
      () => import("@/dictionaries/en/lic-grievance-ombudsman-fraud-guide.json")
    )
  ).default;
}

export async function generateStaticParams() {
  return i18nConfig.locales.map((locale) => ({ lang: locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const dict = await loadDict(lang);
  const ogImageUrl = `${siteUrl}/images/lic-status-check-online.png`;

  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: { index: true, follow: true },
    alternates: buildAlternates(lang, "/lic-grievance-ombudsman-fraud-guide"),
    openGraph: buildOpenGraph(
      lang,
      "/lic-grievance-ombudsman-fraud-guide",
      dict.og_title || dict.meta_title,
      dict.og_description || dict.meta_description,
      ogImageUrl
    ),
    twitter: buildTwitterCard(
      dict.og_title || dict.meta_title,
      dict.og_description || dict.meta_description,
      ogImageUrl
    ),
  };
}

export default async function LicGrievanceOmbudsmanFraudGuidePage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = await loadDict(lang);
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/lic-grievance-ombudsman-fraud-guide`;
  const ogImageUrl = `${siteUrl}/images/lic-status-check-online.png`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LIC Grievance Escalation & Spurious Call Verifier",
    url: pageUrl,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    headline: dict.meta_title,
    description: dict.meta_description,
    image: ogImageUrl,
    inLanguage: lang,
    author: {
      "@type": "Person",
      name: "Mahesh Chaube",
      url: `${siteUrl}/${lang}/author/mahesh-chaube`,
    },
    publisher: {
      "@type": "Organization",
      name: "BharatSaver",
      logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` },
    },
    datePublished: "2026-12-24",
    dateModified: "2026-12-24",
  };

  const links: { href: string; label: string }[] = dict.related_links || [];

  return (
    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="December 2026"
      calculator={<LicGrievanceFraudTool />}
      faqs={dict.faqs}
      faqTitle={dict.faq_title || "LIC Grievance, Ombudsman & Fraud Protection FAQs"}
      pageUrl={pageUrl}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([softwareSchema, articleSchema]) }}
      />
      <ArticleSectionsRenderer
        sections={(dict as any).sections}
        sources={(dict as any).sources}
        lang={lang}
      />

      {links.length > 0 && (
        <div className="mt-8 print-hide">
          <Card className="bg-muted/30">
            <CardHeader>
              <CardTitle className="text-lg">
                {dict.related_title || "Related Claim & Policyholder Servicing Guides"}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3 text-sm">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={`/${lang}/${l.href}`}
                  className="text-primary underline hover:text-primary/80"
                >
                  {l.label}
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </CalculatorPageLayout>
  );
}
