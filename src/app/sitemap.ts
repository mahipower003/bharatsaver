import type { MetadataRoute } from 'next';
import { calculators } from '@/data/calculators';
import { PRODUCT_GROUPS } from '@/lib/product-groups';
import { i18nConfig, type Locale } from '@/lib/i18n-config';
import { getIndexableLocalesForPath } from '@/lib/locale-readiness';
import { LOCALE_LANGUAGE_MAP } from '@/lib/seo';

const SITE_URL = process.env.SITE_URL || 'https://bharatsaver.com';
const DEFAULT_LOCALE = i18nConfig.defaultLocale; // 'en'

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: MetadataRoute.Sitemap = [];
  const processedUrls = new Set<string>();

  const buildReciprocalHreflangs = (pathSuffix: string, indexableLocales: Locale[]) => {
    const languages: Record<string, string> = {};
    indexableLocales.forEach((loc) => {
      languages[LOCALE_LANGUAGE_MAP[loc]] = `${SITE_URL}/${loc}${pathSuffix}`;
    });
    languages['x-default'] = `${SITE_URL}/${DEFAULT_LOCALE}${pathSuffix}`;
    return languages;
  };

  const addRoute = (
    pathSuffix: string,
    lastModified: Date | string,
    changeFrequency: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly',
    priority: number
  ) => {
    const cleanSuffix = pathSuffix ? (pathSuffix.startsWith('/') ? pathSuffix : `/${pathSuffix}`) : '';
    const indexableLocales = getIndexableLocalesForPath(cleanSuffix);
    if (indexableLocales.length === 0) return;

    const reciprocalLanguages = buildReciprocalHreflangs(cleanSuffix, indexableLocales);
    const resolvedLastMod =
      typeof lastModified === 'string' ? new Date(lastModified) : lastModified;

    indexableLocales.forEach((locale) => {
      const url = `${SITE_URL}/${locale}${cleanSuffix}`;
      if (!processedUrls.has(url)) {
        processedUrls.add(url);
        routes.push({
          url,
          lastModified: resolvedLastMod,
          changeFrequency,
          priority,
          alternates: {
            languages: reciprocalLanguages,
          },
        });
      }
    });
  };

  const CURRENT_LASTMOD = '2026-12-25T05:00:00.000Z';

  // 1. Home Pages (Priority 1.0)
  addRoute('', CURRENT_LASTMOD, 'weekly', 1.0);

  // 2. Hub Listing & Product-Type Category Hub Pages (Priority 0.9)
  addRoute('/calculators', CURRENT_LASTMOD, 'weekly', 0.9);
  addRoute('/guides', CURRENT_LASTMOD, 'weekly', 0.9);
  addRoute('/blog', CURRENT_LASTMOD, 'daily', 0.9);
  PRODUCT_GROUPS.forEach((group) => {
    addRoute(`/category/${group.id}`, CURRENT_LASTMOD, 'weekly', 0.85);
  });

  // 3. Indexable Calculators, Comparisons, Servicing Tools & Guides (Priority 0.85)
  calculators
    .filter((calc) => !calc.noindex)
    .forEach((calc) => {
      const dateStr = calc.contentUpdatedAt || calc.lastModified;
      const modDate = dateStr ? `${dateStr}T05:00:00.000Z` : CURRENT_LASTMOD;
      addRoute(`/${calc.slug}`, modDate, 'weekly', 0.85);
    });

  // 4. Editorial, Author & Trust/Legal Pages (Priority 0.4 - 0.75)
  addRoute('/editorial-policy', CURRENT_LASTMOD, 'monthly', 0.75);
  addRoute('/about', CURRENT_LASTMOD, 'monthly', 0.7);
  addRoute('/author/mahesh-chaube', CURRENT_LASTMOD, 'monthly', 0.7);
  addRoute('/contact', CURRENT_LASTMOD, 'monthly', 0.6);
  addRoute('/terms', CURRENT_LASTMOD, 'yearly', 0.4);
  addRoute('/privacy-policy', CURRENT_LASTMOD, 'yearly', 0.4);
  addRoute('/disclaimer', CURRENT_LASTMOD, 'yearly', 0.4);

  return routes;
}
