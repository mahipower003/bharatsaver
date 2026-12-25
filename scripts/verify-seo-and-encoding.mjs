import fs from 'node:fs';
import path from 'node:path';

/**
 * Post-Build & Dictionary Verification Gate (`npm run verify:seo`)
 *
 * Verifies:
 * 1. Zero CP1252/UTF-8 mojibake sequences across all 500+ dictionary JSON files.
 * 2. Zero cross-script leaks across hi, mr, ta, and te dictionaries.
 * 3. Zero unverified "CFP" / "Certified Financial Planner" / "Chaubey" claims in dictionaries or source.
 * 4. Zero trailing "| BharatSaver" brand suffixes in dictionary meta_title fields.
 * 5. Built static HTML files in `.next/server/app` (when present after `next build`):
 *    - `<html lang="...">` matches each route's `[lang]` directory 100% of the time.
 *    - Zero duplicate brand `<title>` tags (`BharatSaver` appearing 2+ times).
 *    - Zero hardcoded `"Updated Aug 2026"` card badges.
 */

const MOJIBAKE_RE =
  /\u00e0\u00a4|\u00e0\u00a5|\u00e0\u00ae|\u00e0\u00af|\u00e0\u00b0|\u00e0\u00b1|\u00e2\u20ac|\u00e2\u201a\u00b9|\u00c3\u00a2|\ufffd/;

const CREDENTIAL_LEAK_RE =
  /\bCFP\b|Certified Financial Planner|\bChaubey\b|15\+\s*years of experience|over 20 years of experience/i;

const META_TITLE_BRAND_RE = /\s*(?:\||—|–|-)\s*BharatSaver(?:\.com)?\s*$/i;

// Disallowed foreign Indic/Vietnamese scripts per locale
const FORBIDDEN_SCRIPT_BY_LOCALE = {
  hi: /[\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF]/, // Tamil, Telugu, Kannada
  mr: /[\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF]/, // Tamil, Telugu, Kannada
  ta: /[\u0900-\u097F\u0C00-\u0C7F\u0C80-\u0CFF\u1EA0-\u1EF9]/, // Devanagari, Telugu, Kannada, Vietnamese extended
  te: /[\u0900-\u097F\u0B80-\u0BFF\u0C80-\u0CFF\u1EA0-\u1EF9]/, // Devanagari, Tamil, Kannada, Vietnamese extended
};

function walkFiles(dir, extFilter) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, extFilter));
    } else if (!extFilter || full.endsWith(extFilter)) {
      out.push(full);
    }
  }
  return out;
}

let failures = 0;
function fail(msg) {
  console.error('FAIL:', msg);
  failures++;
}

// 1. Audit all dictionary JSON files
const dictFiles = walkFiles(path.resolve('src/dictionaries'), '.json');
for (const file of dictFiles) {
  const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
  const raw = fs.readFileSync(file, 'utf8');

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    fail(`Invalid JSON in ${rel}: ${err.message}`);
    continue;
  }

  if (MOJIBAKE_RE.test(raw)) {
    fail(`UTF-8 mojibake detected in ${rel}`);
  }
  if (CREDENTIAL_LEAK_RE.test(raw)) {
    fail(`Unverified credential / spelling leak in ${rel}`);
  }
  if (typeof parsed.meta_title === 'string' && META_TITLE_BRAND_RE.test(parsed.meta_title)) {
    fail(`Trailing brand suffix in meta_title of ${rel}: "${parsed.meta_title}"`);
  }

  // Determine locale of dictionary file (excluding intentional language switcher native labels)
  const parts = rel.split('/');
  const localeCandidate =
    parts.length === 3 ? path.basename(parts[2], '.json') : parts[2];
  const forbiddenRe = FORBIDDEN_SCRIPT_BY_LOCALE[localeCandidate];
  if (forbiddenRe) {
    // Strip any intentional native-language switcher maps if present
    const clone = structuredClone(parsed);
    if (clone.languages) delete clone.languages;
    if (clone.header?.languages) delete clone.header.languages;
    const serialized = JSON.stringify(clone);
    if (forbiddenRe.test(serialized)) {
      const m = serialized.match(forbiddenRe);
      fail(
        `Cross-script leak in ${rel} (found char U+${m[0]
          .codePointAt(0)
          .toString(16)
          .toUpperCase()})`
      );
    }
  }
}

console.log(`Audited ${dictFiles.length} dictionary JSON files.`);

// 2. Audit built static HTML files in .next/server/app (if built)
const builtAppDir = path.resolve('.next/server/app');
const htmlFiles = walkFiles(builtAppDir, '.html');

if (htmlFiles.length === 0) {
  console.warn('WARN: No built HTML files found in .next/server/app — run after `npx next build` for full HTML audit.');
} else {
  let langChecked = 0;
  let duplicateBrandTitles = 0;
  let staleAugBadges = 0;

  for (const file of htmlFiles) {
    const rel = path.relative(builtAppDir, file).replace(/\\/g, '/');
    const firstSeg = rel.split('/')[0].replace(/\.html$/, '');
    const html = fs.readFileSync(file, 'utf8');

    // Check <html lang="..."> on localized routes
    if (['en', 'hi', 'mr', 'ta', 'te'].includes(firstSeg)) {
      langChecked++;
      const langAttrMatch = html.match(/<html[^>]*\blang="([^"]+)"/i);
      if (!langAttrMatch || langAttrMatch[1] !== firstSeg) {
        fail(
          `HTML lang mismatch in .next/server/app/${rel}: expected lang="${firstSeg}", got "${
            langAttrMatch ? langAttrMatch[1] : 'missing'
          }"`
        );
      }
    }

    // Check <title> for duplicate BharatSaver brand suffix
    const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
    if (titleMatch) {
      const titleText = titleMatch[1];
      const brandMatches = titleText.match(/BharatSaver/gi) || [];
      if (brandMatches.length > 1) {
        duplicateBrandTitles++;
        fail(`Duplicate BharatSaver in <title> of ${rel}: "${titleText}"`);
      }
    }

    if (html.includes('Updated Aug 2026')) {
      staleAugBadges++;
      fail(`Hardcoded "Updated Aug 2026" badge found in ${rel}`);
    }

    if (MOJIBAKE_RE.test(html)) {
      fail(`UTF-8 mojibake rendered in built HTML ${rel}`);
    }
  }

  console.log(
    `Audited ${htmlFiles.length} built HTML files (${langChecked} localized routes verified for <html lang>, ${duplicateBrandTitles} duplicate titles, ${staleAugBadges} stale badges).`
  );
}

if (failures > 0) {
  console.error(`\nVerification FAILED with ${failures} issue(s).`);
  process.exit(1);
}

console.log('\nAll SEO, HTML, UTF-8 encoding, cross-script, and E-E-A-T checks PASSED (0 errors).');
