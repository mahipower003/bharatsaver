import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { buildAlternates, buildOpenGraph, buildTwitterCard, stripBrandSuffix, buildLocaleRobots } from '@/lib/seo';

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
  const title = "Financial Disclaimer — Educational Tools Only | BharatSaver";
  const description =
    "Read BharatSaver's financial disclaimer covering illustrative LIC, India Post, EPF, Gratuity, and Income Tax calculations and non-advisory status.";
  const ogImageUrl = `${siteUrl}/images/Bharat-saver-home-page-top.png`;

  return {
    title: stripBrandSuffix(title),
    description,
    robots: buildLocaleRobots(lang, '/disclaimer'),
    alternates: buildAlternates(lang, "/disclaimer"),
    openGraph: buildOpenGraph(lang, "/disclaimer", title, description, ogImageUrl),
    twitter: buildTwitterCard(title, description, ogImageUrl),
  };
}

export default async function DisclaimerPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;

  return (
    <div className="py-12">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline mb-4">
          Financial Disclaimer
        </h1>
        <p className="text-sm text-muted-foreground mb-8">Last Updated: December 11, 2026</p>

        <div className="prose dark:prose-invert max-w-none space-y-6">
          <p>
            <strong>BharatSaver</strong> (<code>https://bharatsaver.com</code>) is an independent personal finance education and calculator platform. We are <strong>not</strong> affiliated with, endorsed by, or an official portal of Life Insurance Corporation of India (LIC), India Post, EPFO, PFRDA, RBI, or the Income Tax Department of India.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-3">1. Educational &amp; Illustrative Estimates Only</h2>
          <p>
            All calculator outputs—including insurance premiums, projected bonuses, surrender values, revival late fees, tax exemptions, and investment returns—are provided strictly for educational and planning illustration. Actual policy quotes, bonus declarations, surrender factors, and tax assessments depend on official circulars and your individual contract terms.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-3">2. Not Personalized Financial or Tax Advice</h2>
          <p>
            Nothing on BharatSaver constitutes personalized investment, insurance, legal, or tax advice. Before buying, surrendering, or reviving a financial product, or filing your Income Tax Return, please verify exact figures with the official institution (such as your servicing LIC branch, post office, or employer) or consult a SEBI-registered investment adviser / Chartered Accountant.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-3">3. Accuracy &amp; Rate Revisions</h2>
          <p>
            Government small savings rates (PPF, SSY, SCSS, NSC, KVP, Post Office RD/TD/MIS), EPF rates, and Income Tax rules are revised periodically by the Ministry of Finance and regulatory bodies. While we update our tools regularly, please cross-check current notifications on official government portals. If you spot a discrepancy, let us know via our{" "}
            <Link href={`/${lang}/contact`} className="text-primary underline">
              Contact page
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
