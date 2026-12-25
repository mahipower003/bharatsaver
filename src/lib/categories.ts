import { calculators } from '@/data/calculators';
import { PILLAR_DEFINITIONS } from '@/lib/pillar-metadata';
import type { Calculator, CalculatorIconName, PillarId } from '@/lib/types';

export type CategoryId = PillarId;

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  iconName: CalculatorIconName;
  slugs: string[];
}

/**
 * 6 Canonical 1-to-1 Content Pillars.
 * Every indexable entry in `calculators` belongs to exactly one `primaryPillar`,
 * guaranteeing zero duplicate memberships and exact category totals.
 */
export const CATEGORIES: CategoryInfo[] = PILLAR_DEFINITIONS.map((def) => ({
  id: def.id,
  name: def.name,
  shortName: def.shortName,
  description: def.description,
  iconName: def.iconName,
  slugs: calculators
    .filter((calc) => !calc.noindex && calc.primaryPillar === def.id)
    .map((calc) => calc.slug),
}));

export function getCalculatorsByCategory(categoryId: CategoryId): Calculator[] {
  return calculators.filter((calc) => !calc.noindex && calc.primaryPillar === categoryId);
}

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  const match = calculators.find((calc) => calc.slug === slug && !calc.noindex);
  if (!match) return undefined;
  return CATEGORIES.find((cat) => cat.id === match.primaryPillar);
}
