import { MetadataRoute } from 'next';
import { calculators } from '@/data/calculators';
import { PRODUCT_GROUPS } from '@/lib/product-groups';
import { i18nConfig } from '@/lib/i18n-config';

const SITE_URL = process.env.SITE_URL || 'https://bharatsaver.com';
const LOCALES = i18nConfig.locales; // ['en', 'hi', 'mr', 'ta', 'te']
const DEFAULT_LOCALE = i18nConfig.defaultLocale; // 'en'

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: MetadataRoute.Sitemap = [];
  const processedUrls = new Set<string>();

  const buildHreflangs = (pathSuffix: string) => {
    const languages: Record<string, string> = {};
    LOCALES.forEach(l => {
      languages[l] = `${SITE_URL}/${l}${pathSuffix}`;
    });
    // Add x-default pointing to default locale (English)
    languages['x-default'] = `${SITE_URL}/${DEFAULT_LOCALE}${pathSuffix}`;
    return languages;
  };

  const addRoute = (
    pathSuffix: string,
    lastModified: Date | string,
    changeFrequency: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly',
    priority: number
  ) => {
    LOCALES.forEach(locale => {
      const url = `${SITE_URL}/${locale}${pathSuffix}`;
      if (!processedUrls.has(url)) {
        processedUrls.add(url);
        routes.push({
          url,
          lastModified: typeof lastModified === 'string' ? new Date(lastModified) : lastModified,
          changeFrequency,
          priority,
          alternates: {
            languages: buildHreflangs(pathSuffix),
          },
        });
      }
    });
  };

  const CURRENT_LASTMOD = '2026-12-24T05:00:00.000Z';

  // 1. Home Pages (Priority 1.0)
  addRoute('', CURRENT_LASTMOD, 'weekly', 1.0);

  // 2. Hub Listing & Product-Type Category Hub Pages (Priority 0.9)
  addRoute('/calculators', CURRENT_LASTMOD, 'weekly', 0.9);
  addRoute('/blog', CURRENT_LASTMOD, 'daily', 0.9);
  addRoute('/guides', CURRENT_LASTMOD, 'weekly', 0.9);
  PRODUCT_GROUPS.forEach(group => {
    addRoute(`/category/${group.id}`, CURRENT_LASTMOD, 'weekly', 0.9);
  });

  // 3. Calculators & Article Pages from Data Source across all 5 locales (Priority 0.85)
  calculators.forEach(calc => {
    const modDate = calc.lastModified ? `${calc.lastModified}T05:00:00.000Z` : CURRENT_LASTMOD;
    addRoute(`/${calc.slug}`, modDate, 'weekly', 0.85);
  });

  // 4. Info / Static Pages (Priority 0.4 - 0.7)
  addRoute('/about', CURRENT_LASTMOD, 'monthly', 0.7);
  addRoute('/author/mahesh-chaube', CURRENT_LASTMOD, 'monthly', 0.7);
  addRoute('/contact', CURRENT_LASTMOD, 'monthly', 0.6);
  addRoute('/terms', CURRENT_LASTMOD, 'yearly', 0.4);
  addRoute('/privacy-policy', CURRENT_LASTMOD, 'yearly', 0.4);
  addRoute('/disclaimer', CURRENT_LASTMOD, 'yearly', 0.4);

  return routes;
}
