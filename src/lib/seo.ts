/**
 * seo.ts — Shared SEO metadata utilities for BharatSaver
 *
 * Provides standardized canonical + hreflang generation to prevent
 * duplicate content indexing across all 5 locales.
 */

import type { Metadata } from 'next';
import { i18nConfig } from '@/lib/i18n-config';
import type { Locale } from '@/lib/i18n-config';
import { LEAD_AUTHOR, EDITORIAL_REVIEWER } from '@/data/authors';
import { getIndexableLocalesForPath, isLocaleIndexable } from '@/lib/locale-readiness';

const SITE_URL = process.env.SITE_URL || 'https://bharatsaver.com';

const BRAND_SUFFIX_PATTERN = /\s*(?:\||—|–|-)\s*BharatSaver(?:\.com)?\s*$/i;

/**
 * Removes a trailing "| BharatSaver" style brand suffix from a page title.
 * The root layout's title.template appends the brand suffix once, so page-level
 * titles must not include it or the metadata renders "Title | BharatSaver | BharatSaver".
 */
export function stripBrandSuffix(title: string): string {
  return title.replace(BRAND_SUFFIX_PATTERN, '').trim();
}

export const LOCALE_LANGUAGE_MAP: Record<Locale, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
  ta: 'ta-IN',
  te: 'te-IN',
};

/**
 * Generates the `alternates` block for Next.js Metadata with:
 * - Self-referential canonical tag
 * - Strictly reciprocal hreflang set across ONLY indexable (Tier A + GSC Tier B) locales
 * - x-default pointing to English version
 *
 * Tier C (untranslated 0-traffic regional shells marked noindex,follow) omit hreflang
 * and are excluded from siblings' hreflang sets so hreflang never references a noindex URL.
 */
export function buildAlternates(lang: Locale, path: string): Metadata['alternates'] {
  const cleanPath = path ? (path.startsWith('/') ? path : `/${path}`) : '';
  const canonicalUrl = `${SITE_URL}/${lang}${cleanPath}`;

  if (!isLocaleIndexable(lang, cleanPath)) {
    return {
      canonical: canonicalUrl,
    };
  }

  const indexableLocales = getIndexableLocalesForPath(cleanPath);
  const languages = indexableLocales.reduce((acc, locale) => {
    acc[LOCALE_LANGUAGE_MAP[locale as Locale]] = `${SITE_URL}/${locale}${cleanPath}`;
    return acc;
  }, {} as Record<string, string>);

  // x-default always points to the English version
  languages['x-default'] = `${SITE_URL}/en${cleanPath}`;

  return {
    canonical: canonicalUrl,
    languages,
  };
}

/**
 * Returns GSC-gated robots directive for a localized route:
 * - Tier A (native translation) & Tier B (GSC traffic-bearing): { index: true, follow: true }
 * - Tier C (>70% English clone with 0 GSC clicks & <30 impressions): { index: false, follow: true }
 */
export function buildLocaleRobots(lang: Locale, path: string): Metadata['robots'] {
  const cleanPath = path ? (path.startsWith('/') ? path : `/${path}`) : '';
  if (!isLocaleIndexable(lang, cleanPath)) {
    return { index: false, follow: true };
  }
  return { index: true, follow: true };
}

/**
 * Builds the standard Open Graph block for a page.
 */
export function buildOpenGraph(
  lang: Locale,
  path: string,
  title: string,
  description: string,
  ogImageUrl: string
): Metadata['openGraph'] {
  const cleanPath = path ? (path.startsWith('/') ? path : `/${path}`) : '';
  return {
    title,
    description,
    url: `${SITE_URL}/${lang}${cleanPath}`,
    siteName: 'BharatSaver',
    images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }],
    locale: LOCALE_LANGUAGE_MAP[lang] ?? 'en_IN',
    type: 'website',
  };
}

/**
 * Builds the standard Twitter card block for a page.
 */
export function buildTwitterCard(
  title: string,
  description: string,
  ogImageUrl: string
): Metadata['twitter'] {
  return {
    card: 'summary_large_image',
    title,
    description,
    images: [ogImageUrl],
  };
}

/**
 * Builds the standard Article JSON-LD schema.
 */
export function buildArticleSchema({
  lang,
  path,
  headline,
  description,
  ogImageUrl,
  datePublished,
  dateModified,
  about,
}: {
  lang: Locale;
  path: string;
  headline: string;
  description: string;
  ogImageUrl: string;
  datePublished: string;
  dateModified: string;
  about?: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/${lang}${path}`,
    },
    headline,
    description,
    image: ogImageUrl,
    author: {
      '@type': 'Person',
      name: LEAD_AUTHOR.name,
      jobTitle: LEAD_AUTHOR.role,
      url: `${SITE_URL}/${lang}${LEAD_AUTHOR.profilePath}`,
      sameAs: LEAD_AUTHOR.linkedInUrl ? [LEAD_AUTHOR.linkedInUrl] : undefined,
    },
    publisher: {
      '@type': 'Organization',
      name: 'BharatSaver',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/icon.svg`,
      },
    },
    reviewedBy: {
      '@type': 'Person',
      name: EDITORIAL_REVIEWER.name,
      jobTitle: EDITORIAL_REVIEWER.role,
      url: `${SITE_URL}/${lang}${EDITORIAL_REVIEWER.profilePath}`,
    },
    ...(about ? { about } : {}),
    datePublished,
    dateModified,
  };
}
