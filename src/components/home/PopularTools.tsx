'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { Locale } from '@/lib/i18n-config';
import type {
  CalculatorIconName,
  Dictionary,
  EntityType,
  PillarId,
  SerializedCalculatorCard,
} from '@/lib/types';
import { PILLAR_DEFINITIONS } from '@/lib/pillar-metadata';
import {
  ArrowRight,
  ArrowRightLeft,
  Baby,
  BadgePercent,
  BookOpen,
  Building,
  Calculator,
  FileText,
  Filter,
  Gift,
  GitCompareArrows,
  Landmark,
  Layers,
  Loader2,
  PiggyBank,
  Search,
  Shield,
  ShieldCheck,
  Target,
  TrendingUp,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

type PopularToolsProps = {
  lang: Locale;
  dictionary: Dictionary['home']['popular_tools'];
  tools: SerializedCalculatorCard[];
};

const ICON_MAP: Record<CalculatorIconName, LucideIcon> = {
  Landmark,
  Baby,
  TrendingUp,
  Shield,
  ArrowRightLeft,
  FileText,
  Target,
  BadgePercent,
  Layers,
  Building,
  Filter,
  ShieldCheck,
  Calculator,
  PiggyBank,
  Gift,
  GitCompareArrows,
  BookOpen,
};

const ENTITY_BADGE_LABELS: Record<EntityType, string> = {
  calculator: 'Calculator',
  comparison: 'Comparison',
  'servicing-tool': 'Servicing Tool',
  guide: 'Guide',
};

export function PopularTools({ lang, dictionary, tools }: PopularToolsProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | PillarId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loadingCalculator, setLoadingCalculator] = useState<string | null>(null);

  const countsByPillar = useMemo(() => {
    const map: Record<string, number> = {};
    for (const def of PILLAR_DEFINITIONS) {
      map[def.id] = 0;
    }
    for (const t of tools) {
      map[t.primaryPillar] = (map[t.primaryPillar] || 0) + 1;
    }
    return map;
  }, [tools]);

  const handleClick = (slug: string) => {
    setLoadingCalculator(slug);
  };

  return (
    <section className="w-full py-16 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mb-10 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline text-foreground">
            {dictionary?.title || 'Financial Calculators & Decision Tools'}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            {dictionary?.subtitle ||
              'Explore our verified FY 2026–27 financial calculators, policy comparisons, and servicing guides across 6 pillars.'}
          </p>
        </div>

        {/* Instant Calculator Search Box */}
        <div className="max-w-xl mx-auto mb-6">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search calculators & guides (e.g., LIC surrender, EPF 25k, HRA, PPF, SSY, SIP, 10(10D))..."
              aria-label="Search financial calculators and guides"
              className="w-full rounded-xl border border-input bg-card pl-10 pr-10 py-3 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* 6 Canonical Pillar Filter Buttons (Strict 1-to-1 Counts) */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              activeCategory === 'all'
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground'
            }`}
          >
            All Tools &amp; Guides ({tools.length})
          </button>
          {PILLAR_DEFINITIONS.map((cat) => {
            const Icon = ICON_MAP[cat.iconName] || ShieldCheck;
            const count = countsByPillar[cat.id] || 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  activeCategory === cat.id
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>
                  {cat.shortName} ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Display 6 Canonical Pillar Buckets */}
        <div className="space-y-16">
          {PILLAR_DEFINITIONS.filter(
            (cat) => activeCategory === 'all' || activeCategory === cat.id
          ).map((cat) => {
            const q = searchQuery.trim().toLowerCase();
            const catCalculators = tools.filter((t) => {
              if (t.primaryPillar !== cat.id) return false;
              if (!q) return true;
              const title = (t.title || '').toLowerCase();
              const summary = (t.summary || t.description || '').toLowerCase();
              const tagMatch = (t.tags || []).some((tag) => tag.toLowerCase().includes(q));
              return (
                title.includes(q) ||
                summary.includes(q) ||
                t.slug.toLowerCase().includes(q) ||
                tagMatch
              );
            });
            const CategoryIcon = ICON_MAP[cat.iconName] || ShieldCheck;

            if (catCalculators.length === 0) return null;

            return (
              <div key={cat.id} id={cat.id} className="scroll-mt-24">
                <div className="flex items-center gap-3 mb-6 pb-2 border-b">
                  <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                    <CategoryIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-foreground">
                      {cat.name}{' '}
                      <span className="text-base font-medium text-muted-foreground">
                        ({catCalculators.length})
                      </span>
                    </h3>
                    <p className="text-sm text-muted-foreground">{cat.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {catCalculators.map((tool) => {
                    const ToolIcon = ICON_MAP[tool.iconName] || Calculator;
                    const isLoading = loadingCalculator === tool.slug;
                    return (
                      <Link
                        key={tool.slug}
                        href={`/${lang}/${tool.slug}`}
                        className="group block h-full"
                        onClick={() => handleClick(tool.slug)}
                      >
                        <Card className="h-full flex flex-col transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1.5 border-muted/80 hover:border-primary/40 rounded-xl bg-card">
                          <CardContent className="p-6 sm:p-7 flex flex-col flex-grow">
                            <div className="flex items-start gap-4">
                              <div className="p-3 bg-primary/10 rounded-xl shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors mt-0.5">
                                <ToolIcon className="h-6 w-6 text-primary group-hover:text-primary-foreground" />
                              </div>
                              <div className="pt-0.5">
                                <h4 className="text-base font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                                  {tool.title}
                                </h4>
                                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                  <span className="inline-block text-[11px] font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-md">
                                    {tool.formattedUpdatedLabel}
                                  </span>
                                  <span className="inline-block text-[10px] font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                                    {ENTITY_BADGE_LABELS[tool.entityType]}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground mt-4 line-clamp-3 flex-grow leading-relaxed">
                              {tool.summary || tool.description}
                            </p>
                            {tool.tags && tool.tags.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {tool.tags.slice(0, 3).map((tag) => (
                                  <span
                                    key={tag}
                                    className="inline-block rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                            <div className="flex items-center justify-between text-primary mt-5 text-xs font-bold pt-3 border-t border-muted/60">
                              <span>{tool.link_text || 'Calculate Now'}</span>
                              {isLoading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <ArrowRight className="ml-1 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
