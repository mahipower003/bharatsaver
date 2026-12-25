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
  const title = "Privacy Policy — Google AdSense, Cookies & Data | BharatSaver";
  const description =
    "Read BharatSaver's Privacy Policy covering local browser calculations, Google Analytics, Google AdSense advertising cookies, and user privacy rights.";
  const ogImageUrl = `${siteUrl}/images/Bharat-saver-home-page-top.png`;

  return {
    title: stripBrandSuffix(title),
    description,
    robots: buildLocaleRobots(lang, '/privacy-policy'),
    alternates: buildAlternates(lang, "/privacy-policy"),
    openGraph: buildOpenGraph(lang, "/privacy-policy", title, description, ogImageUrl),
    twitter: buildTwitterCard(title, description, ogImageUrl),
  };
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;

  return (
    <div className="py-12">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline mb-4">
          Privacy Policy
        </h1>
        <p className="text-sm text-muted-foreground mb-8">Last Updated: December 11, 2026</p>

        <div className="prose dark:prose-invert max-w-none space-y-6">
          <p>
            At <strong>BharatSaver</strong> (<code>https://bharatsaver.com</code>), your financial privacy matters. Most of our calculators run entirely inside your web browser, and we do not require user registration, logins, or submission of personal policy numbers, PAN, or bank account details to use our tools.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-3">1. Information We Collect</h2>
          <p>
            When you use our calculators (such as LIC, Post Office, Gratuity, HRA, EPF, or PPF calculators), the numbers you enter are processed locally on your device for instant results and are not stored on our servers as personal financial profiles. If you voluntarily contact us through our{" "}
            <Link href={`/${lang}/contact`} className="text-primary underline">
              Contact page
            </Link>
            , we receive only the name, email, and message you choose to send so we can reply to your inquiry.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-3">2. Google Analytics &amp; Log Files</h2>
          <p>
            Like most standard websites, BharatSaver uses standard server logs and Google Tag Manager / Google Analytics to understand aggregate traffic patterns (such as pages visited, device type, browser, and approximate region). This helps us improve calculator accuracy and site speed without identifying individual visitors personally.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-3">3. Google AdSense &amp; Advertising Cookies</h2>
          <p>
            BharatSaver partners with <strong>Google AdSense</strong> (Publisher ID: <code>pub-6935097890040585</code>) and third-party vendors to display advertisements. Google uses cookies (including the DoubleClick / advertising cookie) to serve ads based on a user&apos;s prior visits to BharatSaver or other websites across the internet.
          </p>
          <p>
            Users may opt out of personalized advertising at any time by visiting{" "}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              Google Ads Settings
            </a>{" "}
            or by reviewing Google&apos;s{" "}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              How Google uses information from sites or apps that use our services
            </a>
            .
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-3">4. External Links</h2>
          <p>
            Our guides link to official Indian government and institutional portals (such as LIC of India, India Post, EPFO, PFRDA, and the Income Tax Department) for reference. We are not responsible for the privacy practices or content of external websites.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-3">5. Contact Us</h2>
          <p>
            If you have any questions about this Privacy Policy or wish to request deletion of an inquiry message, please reach out via our{" "}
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
