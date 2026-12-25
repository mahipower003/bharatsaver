import { PopularTools } from '@/components/home/PopularTools';
import { getSerializedCalculatorCards } from '@/data/calculators';
import type { Locale } from '@/lib/i18n-config';
import type { Dictionary } from '@/lib/types';

type HomeToolsProps = {
  lang: Locale;
  dictionary: Dictionary['home']['popular_tools'];
};

/**
 * Server Component wrapper that serializes catalog metadata on the server
 * so `src/data/calculators.ts` and `src/lib/product-groups.ts` are excluded
 * from the client JavaScript bundle.
 */
export function HomeTools({ lang, dictionary }: HomeToolsProps) {
  if (!dictionary) {
    return null;
  }

  const tools = getSerializedCalculatorCards();
  return <PopularTools lang={lang} dictionary={dictionary} tools={tools} />;
}
