'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, FolderOpen, Sparkles } from 'lucide-react';
import { calculators } from '@/data/calculators';
import type { Locale } from '@/lib/i18n-config';
import { getCategoryBySlug, getCalculatorsByCategory } from '@/lib/categories';

function hashSlugToSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const GRADIENTS = [
  'from-emerald-500/10 to-teal-500/10 border-emerald-200 dark:border-emerald-800',
  'from-blue-500/10 to-indigo-500/10 border-blue-200 dark:border-blue-800',
  'from-purple-500/10 to-pink-500/10 border-purple-200 dark:border-pink-800',
  'from-orange-500/10 to-amber-500/10 border-orange-200 dark:border-orange-800',
];

/**
 * Salary, small-savings & retirement tools that connect directly into the
 * Tax Year 2026–27 Old vs New Tax Regime Calculator decision pathway.
 */
const SALARY_AND_TAX_PATHWAY_SLUGS = new Set([
  'epf-calculator',
  'ppf-calculator',
  'nps-calculator',
  'hra-exemption-calculator',
  'gratuity-calculator',
  'ups-pension-calculator',
  'ssy-calculator',
  'nsc-calculator',
  'retirement-corpus-calculator',
  'scss-calculator',
  'post-office-td-calculator',
  'ppf-vs-nps-calculator',
]);

interface RelatedCalculatorsWidgetProps {
  lang: Locale;
  title?: string;
  count?: number;
}

/**
 * Deterministic SSR-compatible Decision-Pathway Internal Linking Widget:
 * - LIC policies connect directly to LIC IRR/XIRR, LIC vs SIP, and LIC Surrender / Paid-Up Value + LIC Policies Hub.
 * - Salary, retirement & tax-saving schemes connect directly to Tax Year 2026–27 Old vs New Tax Regime Calculator + Pillar Hub.
 */
export function RelatedCalculatorsWidget({
  lang,
  title = 'Next Decision Steps & Related Calculators',
  count = 3,
}: RelatedCalculatorsWidgetProps) {
  const pathname = usePathname() || '';

  const { picks, currentCategory } = useMemo(() => {
    const currentSlug = pathname.split('/').filter(Boolean).pop() ?? '';
    const seed = hashSlugToSeed(currentSlug || 'bharatsaver');
    const category = getCategoryBySlug(currentSlug);
    const bySlug = new Map(calculators.filter((c) => !c.noindex).map((c) => [c.slug, c]));

    const prioritySlugs: string[] = [];

    if (category?.id === 'lic-insurance') {
      // Pure term / health vs savings/endowment LIC decision pathways
      if (currentSlug.includes('term') || currentSlug.includes('kavach') || currentSlug.includes('cancer') || currentSlug.includes('health')) {
        prioritySlugs.push('lic-term-insurance', 'lic-riders-guide', 'lic-vs-sip-calculator', 'lic-plan-selector');
      } else {
        prioritySlugs.push(
          'lic-irr-calculator',
          'lic-vs-sip-calculator',
          currentSlug === 'lic-surrender-value-calculator' ? 'lic-paid-up-value' : 'lic-surrender-value-calculator',
          'lic-5-lakh-tax-free-guide'
        );
      }
    } else if (SALARY_AND_TAX_PATHWAY_SLUGS.has(currentSlug)) {
      prioritySlugs.push('tax-regime-calculator');
      if (currentSlug === 'hra-exemption-calculator' || currentSlug === 'gratuity-calculator') {
        prioritySlugs.push('epf-calculator', 'nps-calculator');
      } else if (currentSlug === 'epf-calculator') {
        prioritySlugs.push('nps-calculator', 'gratuity-calculator');
      }
    }

    const priorityItems = prioritySlugs
      .filter((s) => s !== currentSlug && bySlug.has(s))
      .map((s) => bySlug.get(s)!);

    const prioritySet = new Set(priorityItems.map((c) => c.slug));

    const sameCategoryPool = category
      ? seededShuffle(
          getCalculatorsByCategory(category.id).filter(
            (c) => c.slug !== currentSlug && !prioritySet.has(c.slug)
          ),
          seed
        )
      : [];

    const fallbackPool = seededShuffle(
      calculators.filter(
        (c) =>
          !c.noindex &&
          c.slug !== currentSlug &&
          !prioritySet.has(c.slug) &&
          !sameCategoryPool.some((sc) => sc.slug === c.slug)
      ),
      seed ^ 0x9e3779b9
    );

    return {
      picks: [...priorityItems, ...sameCategoryPool, ...fallbackPool].slice(0, count),
      currentCategory: category,
    };
  }, [pathname, count]);

  if (picks.length === 0) return null;

  return (
    <section
      aria-label="Related calculators"
      className="mt-12 rounded-2xl border bg-gradient-to-br from-muted/40 to-muted/10 p-6 shadow-sm"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
          <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        </div>
        {currentCategory && (
          <Link
            href={`/${lang}/calculators#${currentCategory.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>Explore All {currentCategory.shortName} →</span>
          </Link>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {picks.map((calc, i) => {
          const Icon = calc.icon;
          const gradient = GRADIENTS[i % GRADIENTS.length];

          return (
            <Link
              key={calc.slug}
              href={`/${lang}/${calc.slug}`}
              className={`group relative flex flex-col gap-3 rounded-xl border bg-gradient-to-br p-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${gradient}`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/20 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>

              <div className="flex-1">
                <p className="font-semibold text-foreground leading-snug group-hover:text-primary transition-colors">
                  {calc.title}
                </p>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                  {calc.description}
                </p>
              </div>

              <span className="flex items-center gap-1 text-xs font-bold text-primary mt-2">
                {calc.link_text || 'Calculate Now'}
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
