
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { i18nConfig } from '@/lib/i18n-config';
import { SpeedInsights } from "@vercel/speed-insights/next";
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
    canonical: siteUrl,
    languages: i18nConfig.locales.reduce((acc, locale) => {
        acc[locale] = `${siteUrl}/${locale}`;
        return acc;
    }, {} as Record<string, string>),
  },
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const { lang } = await params;
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    url: siteUrl,
    name: 'BharatSaver',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/${lang ?? i18nConfig.defaultLocale}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang={lang ?? i18nConfig.defaultLocale} suppressHydrationWarning>
      <head>
        <meta name="google-adsense-account" content="ca-pub-6935097890040585" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans:wght@400;700&display=swap"
        />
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
        <link rel="icon" href="/icon.svg" type="image/svg+xml" sizes="any" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      </head>
      <body suppressHydrationWarning>
        <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-NMDXQFK7"
height="0" width="0" style={{display:'none',visibility:'hidden'}}></iframe></noscript>
        {children}
        <Toaster />
        <SpeedInsights />
      </body>
    </html>
  );
}
