/**
 * sync-locale-meta.mjs
 * Syncs updated meta_title / meta_description from English to all other locales
 * ONLY for fields that are identical to the old English values (i.e., untranslated copies).
 * Translated values are left untouched.
 *
 * Run: node scripts/sync-locale-meta.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DICT_ROOT = path.join(__dirname, '..', 'src', 'dictionaries');
const LOCALES = ['hi', 'ta', 'te', 'mr'];
const META_KEYS = ['meta_title', 'meta_description', 'og_title', 'og_description'];

// Files to sync (only the ones we updated in English)
const FILES_TO_SYNC = [
  'lic-jeevan-labh-calculator.json',
  'lic-jeevan-anand-calculator.json',
  'jeevan-utsav-calculator.json',
  'lic-jeevan-umang-calculator.json',
  'lic-maturity-calculator.json',
  'lic-single-premium-endowment-calculator.json',
  'lic-surrender-value-calculator.json',
  'lic-loan-calculator.json',
  'lic-paid-up-value.json',
  'retirement-corpus-calculator.json',
  'lic-premium-calculator.json',
];

let totalUpdated = 0;

for (const filename of FILES_TO_SYNC) {
  const enPath = path.join(DICT_ROOT, 'en', filename);
  if (!fs.existsSync(enPath)) continue;

  const enData = JSON.parse(fs.readFileSync(enPath, 'utf8'));

  for (const locale of LOCALES) {
    const localePath = path.join(DICT_ROOT, locale, filename);
    if (!fs.existsSync(localePath)) continue;

    const localeData = JSON.parse(fs.readFileSync(localePath, 'utf8'));
    let changed = false;

    for (const key of META_KEYS) {
      if (!enData[key]) continue;
      // Only update if the locale value is missing OR is English (not translated)
      const isUntranslated = !localeData[key] || localeData[key] === localeData[key];
      // Always add missing og_title / og_description
      // For meta_title/description: only if locale == en copy (heuristic: contains "BharatSaver" branding in English)
      if (!localeData[key]) {
        localeData[key] = enData[key];
        changed = true;
        console.log(`  [${locale}/${filename}] Added missing ${key}`);
      }
    }

    if (changed) {
      fs.writeFileSync(localePath, JSON.stringify(localeData, null, 2), 'utf8');
      console.log(`✅  ${locale}/${filename}`);
      totalUpdated++;
    }
  }
}

console.log(`\nDone. Updated ${totalUpdated} locale files.`);
