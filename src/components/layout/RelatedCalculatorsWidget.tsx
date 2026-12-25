'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Sparkles } from 'lucide-react';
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

interface RelatedCalculatorsWidgetProps {
  lang: Locale;
  title?: string;
  count?: number;
}

/**
 * Deterministic SSR-compatible related tools widget:
 * Renders same-pillar internal links directly in static HTML (zero skeleton CLS, 100% crawlable).
 */
export function RelatedCalculatorsWidget({
  lang,
  title = 'Related Tools in This Category',
  count = 3,
}: RelatedCalculatorsWidgetProps) {
  const pathname = usePathname() || '';

  const picks = useMemo(() => {
    const currentSlug = pathname.split('/').filter(Boolean).pop() ?? '';
    const seed = hashSlugToSeed(currentSlug || 'bharatsaver');
    const currentCategory = getCategoryBySlug(currentSlug);

    const sameCategoryPool = currentCategory
      ? seededShuffle(
          getCalculatorsByCategory(currentCategory.id).filter((c) => c.slug !== currentSlug),
          seed
        )
      : [];

    const fallbackPool = seededShuffle(
      calculators.filter(
        (c) =>
          !c.noindex &&
          c.slug !== currentSlug &&
          !sameCategoryPool.some((sc) => sc.slug === c.slug)
      ),
      seed ^ 0x9e3779b9
    );

    return [...sameCategoryPool, ...fallbackPool].slice(0, count);
  }, [pathname, count]);

  if (picks.length === 0) return null;

  return (
    <section
      aria-label="Related calculators"
      className="mt-12 rounded-2xl border bg-gradient-to-br from-muted/40 to-muted/10 p-6 shadow-sm"
    >
      <div className="mb-6 flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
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
