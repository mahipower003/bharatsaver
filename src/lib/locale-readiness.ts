/**
 * locale-readiness.ts — GSC-Gated Regional Indexing & Reciprocal Hreflang Registry
 *
 * Generated from live dictionary script-ratio analysis cross-referenced against
 * 90-day Google Search Console performance data (sc-domain:bharatsaver.com):
 * - Tier A (Native Localized): index,follow + included in sitemap.xml & reciprocal hreflang
 * - Tier B (GSC Traffic-Bearing Regional URLs): index,follow + included in sitemap.xml & reciprocal hreflang (zero ranking loss)
 * - Tier C (>70% English fallback with 0 GSC clicks & <30 impressions): noindex,follow + omitted from sitemap.xml & hreflang until natively translated
 */

import { i18nConfig, type Locale } from '@/lib/i18n-config';

export type RegionalIndexTier = 'A' | 'B' | 'C';

/**
 * Tier C regional "locale/slug" pairs: untranslated English fallback bodies with
 * zero clicks and negligible impressions in 90-day Google Search Console.
 */
export const TIER_C_NOINDEX_REGIONAL_ROUTES: ReadonlySet<string> = new Set([
  "hi/fd-vs-ppf-calculator",
  "hi/jeevan-utsav-calculator",
  "hi/lic-child-plan",
  "hi/lic-policy-status",
  "hi/lic-premium-receipt-download",
  "hi/lic-vs-ppf-calculator",
  "hi/lic-vs-sip-calculator",
  "hi/lic-vs-sip",
  "hi/loan-optimization-calculator",
  "hi/loan-optimizer",
  "hi/nps-calculator",
  "hi/ppf-calculator",
  "hi/retirement-corpus-calculator",
  "hi/scheme-selector",
  "hi/ssy-calculator",
  "hi/tax-regime-calculator",
  "hi/ups-pension-calculator",
  "mr/apy-calculator",
  "mr/calculate-lic-maturity-amount",
  "mr/fd-vs-ppf-calculator",
  "mr/jeevan-utsav-calculator",
  "mr/lic-child-plan",
  "mr/lic-jeevan-anand-calculator",
  "mr/lic-maturity-calculator",
  "mr/lic-policy-status",
  "mr/lic-premium-receipt-download",
  "mr/lic-single-premium-endowment-calculator",
  "mr/lic-term-insurance",
  "mr/lic-vs-ppf-calculator",
  "mr/lic-vs-sip-calculator",
  "mr/lic-vs-sip",
  "mr/loan-optimization-calculator",
  "mr/loan-optimizer",
  "mr/mutual-fund-overlap-calculator",
  "mr/mutual-fund-screener",
  "mr/nps-calculator",
  "mr/ppf-calculator",
  "mr/retirement-corpus-calculator",
  "mr/scheme-selector",
  "mr/tax-regime-calculator",
  "mr/ups-pension-calculator",
  "ta/apy-calculator",
  "ta/calculate-lic-maturity-amount",
  "ta/fd-vs-ppf-calculator",
  "ta/lic-child-plan",
  "ta/lic-policy-status",
  "ta/lic-premium-receipt-download",
  "ta/lic-term-insurance",
  "ta/lic-vs-ppf-calculator",
  "ta/lic-vs-sip-calculator",
  "ta/lic-vs-sip",
  "ta/loan-optimization-calculator",
  "ta/loan-optimizer",
  "ta/mutual-fund-overlap-calculator",
  "ta/mutual-fund-screener",
  "ta/nps-calculator",
  "ta/retirement-corpus-calculator",
  "ta/scheme-selector",
  "ta/ssy-calculator",
  "ta/tax-regime-calculator",
  "ta/ups-pension-calculator",
  "te/apy-calculator",
  "te/calculate-lic-maturity-amount",
  "te/jeevan-utsav-calculator",
  "te/lic-child-plan",
  "te/lic-policy-status",
  "te/lic-premium-receipt-download",
  "te/lic-single-premium-endowment-calculator",
  "te/lic-term-insurance",
  "te/lic-vs-ppf-calculator",
  "te/lic-vs-sip-calculator",
  "te/loan-optimization-calculator",
  "te/mutual-fund-overlap-calculator",
  "te/mutual-fund-screener",
  "te/nps-calculator",
  "te/retirement-corpus-calculator",
  "te/scheme-selector",
  "te/ssy-calculator",
  "te/tax-regime-calculator",
  "te/ups-pension-calculator"
]);

/**
 * Tier B regional "locale/slug" pairs: active Google Search Console clicks/impressions
 * preserved as index,follow while prioritized for native translation.
 */
export const TIER_B_GSC_PROTECTED_ROUTES: ReadonlySet<string> = new Set([
  "hi/lic-jeevan-anand-calculator",
  "te/lic-jeevan-labh-calculator",
  "hi/lic-jeevan-umang-calculator",
  "mr/lic-surrender-value-calculator",
  "ta/lic-jeevan-labh-calculator",
  "hi/lic-jeevan-labh-calculator",
  "ta/jeevan-utsav-calculator",
  "te/lic-surrender-value-calculator",
  "hi/mutual-fund-overlap-calculator",
  "te/lic-maturity-calculator",
  "ta/lic-single-premium-endowment-calculator",
  "mr/lic-jeevan-labh-calculator",
  "hi/lic-single-premium-endowment-calculator",
  "ta/lic-jeevan-anand-calculator",
  "hi/lic-surrender-value-calculator",
  "te/lic-jeevan-umang-calculator",
  "ta/lic-jeevan-umang-calculator",
  "mr/ssy-calculator",
  "hi/calculate-lic-maturity-amount",
  "hi/lic-term-insurance",
  "mr/lic-jeevan-umang-calculator",
  "ta/lic-surrender-value-calculator",
  "te/loan-optimizer",
  "hi/mutual-fund-screener",
  "te/lic-jeevan-anand-calculator",
  "te/lic-vs-sip",
  "te/ppf-calculator",
  "te/fd-vs-ppf-calculator",
  "ta/ppf-calculator",
  "hi/apy-calculator",
  "hi/lic-maturity-calculator"
]);

export function normalizeSlugFromPath(pathWithoutLocale: string): string {
  return pathWithoutLocale.replace(/^\/+|\/+$/g, '');
}

export function getRegionalTier(lang: Locale, pathWithoutLocale: string): RegionalIndexTier {
  if (lang === 'en') return 'A';
  const slug = normalizeSlugFromPath(pathWithoutLocale);
  // Root home, hub directories, category hubs, and editorial/legal pages have localized headers/UI
  if (!slug || slug.startsWith('category/') || ['calculators', 'guides', 'blog', 'about', 'contact', 'terms', 'privacy-policy', 'disclaimer', 'editorial-policy', 'author/mahesh-chaube'].includes(slug)) {
    return 'A';
  }
  const key = `${lang}/${slug}`;
  if (TIER_C_NOINDEX_REGIONAL_ROUTES.has(key)) return 'C';
  if (TIER_B_GSC_PROTECTED_ROUTES.has(key)) return 'B';
  return 'A';
}

export function isLocaleIndexable(lang: Locale, pathWithoutLocale: string): boolean {
  return getRegionalTier(lang, pathWithoutLocale) !== 'C';
}

export function getIndexableLocalesForPath(pathWithoutLocale: string): Locale[] {
  return i18nConfig.locales.filter((loc) => isLocaleIndexable(loc, pathWithoutLocale));
}
