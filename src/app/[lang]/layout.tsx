import type { Metadata } from 'next';
import '../globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { i18nConfig, type Locale } from '@/lib/i18n-config';
import { getDictionary } from '@/lib/dictionaries';
import { getSerializedNavPillars } from '@/data/calculators';
import { LOCALE_LANGUAGE_MAP } from '@/lib/seo';
import { Suspense } from 'react';
import Loading from './loading';
import { ScrollToTopButton } from '@/components/layout/ScrollToTopButton';
import { ScrollToBottomButton } from '@/components/layout/ScrollToBottomButton';
import { LeadCaptureModal } from '@/components/layout/LeadCaptureModal';
import { YesBankPopClubExitPopup } from '@/components/campaigns/YesBankPopClubExitPopup';
import { YesBankPopClubStickyMobile } from '@/components/campaigns/YesBankPopClubStickyMobile';
import { Toaster } from '@/components/ui/toaster';
import { SpeedInsights } from '@vercel/speed-insights/next';
import Script from 'next/script';

const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'BharatSaver - Smarter Savings for Every Indian',
    template: '%s | BharatSaver',
  },
  description: 'Free LIC, PPF, NPS & retirement calculators for India. Calculate LIC surrender value, maturity, premium & pension instantly. No login required.',
  openGraph: {
    title: 'BharatSaver - Smarter Savings for Every Indian',
    description: 'Free calculators, guides and tools to plan your financial future.',
    url: siteUrl,
    siteName: 'BharatSaver',
    images: [{
      url: `/hero-image.png`,
      width: 1200,
      height: 630,
      alt: 'BharatSaver Hero Image'
    }],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BharatSaver - Smarter Savings for Every Indian',
    description: 'Free calculators, guides and tools to plan your financial future.',
    images: [`/hero-image.png`],
  },
  alternates: {
    canonical: `${siteUrl}/en`,
    languages: {
      ...i18nConfig.locales.reduce((acc, locale) => {
        acc[LOCALE_LANGUAGE_MAP[locale]] = `${siteUrl}/${locale}`;
        return acc;
      }, {} as Record<string, string>),
      'x-default': `${siteUrl}/en`,
    },
  },
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: Locale }>;
}>) {
  const { lang } = await params;
  const resolvedLang: Locale = (i18nConfig.locales as readonly string[]).includes(lang)
    ? lang
    : i18nConfig.defaultLocale;
  const dictionary = await getDictionary(resolvedLang);
  const navPillars = getSerializedNavPillars();
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    url: siteUrl,
    name: 'BharatSaver',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/${resolvedLang}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang={resolvedLang} suppressHydrationWarning>
      <head>
        <meta name="google-adsense-account" content="ca-pub-6935097890040585" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans:wght@400;700&display=swap"
        />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" sizes="any" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      </head>
      <body suppressHydrationWarning>
        {process.env.NODE_ENV === 'production' && (
          <>
            <Script id="google-tag-manager" strategy="afterInteractive">
              {`
                (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','GTM-NMDXQFK7');
              `}
            </Script>
            <Script
              id="google-adsense"
              async
              src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6935097890040585"
              crossOrigin="anonymous"
              strategy="afterInteractive"
            />
          </>
        )}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NMDXQFK7"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <div className="flex min-h-screen flex-col">
          <Header lang={resolvedLang} dictionary={dictionary.header} navPillars={navPillars} />
          <main className="flex flex-1 flex-col container mx-auto px-4 md:px-6 pb-20 md:pb-0">
            <Suspense fallback={<Loading />}>
              {children}
            </Suspense>
          </main>
          <Footer lang={resolvedLang} dictionary={dictionary.footer} />
          <ScrollToTopButton />
          <ScrollToBottomButton />
          <LeadCaptureModal />
          <YesBankPopClubExitPopup />
          <YesBankPopClubStickyMobile />
        </div>
        <Toaster />
        <SpeedInsights />
      </body>
    </html>
  );
}
