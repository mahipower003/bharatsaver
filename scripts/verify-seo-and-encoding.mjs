import fs from 'node:fs';
import path from 'node:path';

/**
 * Post-Build & CI Technical SEO, Encoding & Regulatory Guardrail (`npm run verify:seo`)
 *
 * Enforces Blueprint Phase 6 Exit Gates:
 * 1. Zero CP1252/UTF-8 mojibake sequences across all 510+ dictionary JSON files and built HTML.
 * 2. Zero cross-script leaks across hi, mr, ta, and te dictionaries.
 * 3. Zero unverified "CFP" / "Certified Financial Planner" / "Chaubey" claims.
 * 4. Zero trailing "| BharatSaver" brand suffixes in dictionary meta_title fields.
 * 5. Zero internal links to redirected, soft-404, or noindex legacy slugs across src/.
 * 6. Quarterly regulatory calendar check: warns if statutory-rates.ts lastVerifiedAt is >100 days old.
 * 7. Built static HTML files in `.next/server/app`:
 *    - `<html lang="...">` matches each route's `[lang]` directory 100% of the time.
 *    - Zero duplicate brand `<title>` tags (`BharatSaver` appearing 2+ times).
 *    - Zero hardcoded `"Updated Aug 2026"` card badges.
 */

const MOJIBAKE_RE =
  /\u00e0\u00a4|\u00e0\u00a5|\u00e0\u00ae|\u00e0\u00af|\u00e0\u00b0|\u00e0\u00b1|\u00e2\u20ac|\u00e2\u201a\u00b9|\u00c3\u00a2|\ufffd/;

const CREDENTIAL_LEAK_RE =
  /\bCFP\b|Certified Financial Planner|\bChaubey\b|15\+\s*years of experience|over 20 years of experience/i;

const EDITORIAL_COPY_LEAK_RE =
  /\b(?:I've designed|I built this|I designed this|I personally use|I once had a client|I always recommend|I've seen|I always tell|I always point|I often get asked|I will show you|I will walk you|I will break down|Let me break|Let me introduce|Let Me Help|My Strategy|My Verdict|My Take|My Final Take|My Recommendation|My plain-English|My Honest Disclaimer|My Suggestion|my friend Rahul|Rahul's Emergency|My calculator|My tool|My selector)\b|over 85% of Indian buyers|around 4% of active LIC policies|typically around 0%|मैं आपको दिखाऊंगा|मेरा फैसला|मेरी सीधी (?:सलाह|राय)|आसान शब्दों में मेरी राय|मेरे दोस्त राहुल|राहुल की इमरजेंसी|माझा मित्र|माझा निष्कर्ष|माझे (?:साधे|सरळ|सोप्या शब्दांत) मत|सरळ शब्दांत माझे मत|मी 100% अचूक|என் நண்பர் ராகுல்|எனது (?:முடிவு|நேரடி கருத்து|நேரடியான கருத்து|எளிய கருத்து)|நான் வடிவமைத்துள்ளேன்|నా స్నేహితుడు రాహుల్|నా తీర్పు|నా (?:సూటి|సూటిగా|స్పష్టమైన) అభిప్రాయం|పైన ఉన్న నా క్యాలిక్యులేటర్/iu;

const META_TITLE_BRAND_RE = /\s*(?:\||—|–|-)\s*BharatSaver(?:\.com)?\s*$/i;

const FORBIDDEN_SCRIPT_BY_LOCALE = {
  hi: /[\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF]/,
  mr: /[\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF]/,
  ta: /[\u0900-\u097F\u0C00-\u0C7F\u0C80-\u0CFF\u1EA0-\u1EF9]/,
  te: /[\u0900-\u097F\u0B80-\u0BFF\u0C80-\u0CFF\u1EA0-\u1EF9]/,
};

function walkFiles(dir, exts) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, exts));
    } else if (!exts || exts.some((ext) => full.endsWith(ext))) {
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

// 0. Quarterly Regulatory Calendar Staleness Check (>100 days warning)
const statutoryPath = path.resolve('src/data/statutory-rates.ts');
if (fs.existsSync(statutoryPath)) {
  const statSrc = fs.readFileSync(statutoryPath, 'utf8');
  const m = statSrc.match(/lastVerifiedAt:\s*'(\d{4}-\d{2}-\d{2})'/);
  if (m) {
    const verifiedTs = Date.parse(`${m[1]}T00:00:00Z`);
    const ageDays = Math.floor((Date.now() - verifiedTs) / (1000 * 60 * 60 * 24));
    if (ageDays > 100) {
      console.warn(
        `WARN [Quarterly Regulatory Calendar]: statutory-rates.ts lastVerifiedAt (${m[1]}) is ${ageDays} days old (>100 days). Review CBIC, CBDT, EPFO & MoF Small Savings notifications.`
      );
    } else {
      console.log(`Statutory rates freshness verified: ${m[1]} (${Math.max(0, ageDays)}d old).`);
    }
  }
}

// 1. Audit all dictionary JSON files
const dictFiles = walkFiles(path.resolve('src/dictionaries'), ['.json']);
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
  if (EDITORIAL_COPY_LEAK_RE.test(raw)) {
    const m = raw.match(EDITORIAL_COPY_LEAK_RE);
    fail(`Editorial first-person / anecdotal copy leak in ${rel}: "${m[0]}"`);
  }
  if (typeof parsed.meta_title === 'string' && META_TITLE_BRAND_RE.test(parsed.meta_title)) {
    fail(`Trailing brand suffix in meta_title of ${rel}: "${parsed.meta_title}"`);
  }

  const parts = rel.split('/');
  const localeCandidate = parts.length === 3 ? path.basename(parts[2], '.json') : parts[2];
  const forbiddenRe = FORBIDDEN_SCRIPT_BY_LOCALE[localeCandidate];
  if (forbiddenRe) {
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

// 2. Audit internal hrefs across src/ for redirected, soft-404, or noindex slugs
const calcsSrc = fs.readFileSync(path.resolve('src/data/calculators.ts'), 'utf8');
const validSlugs = new Set([...calcsSrc.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]));
for (const s of [
  'calculators',
  'guides',
  'blog',
  'about',
  'contact',
  'terms',
  'privacy-policy',
  'disclaimer',
  'editorial-policy',
  'author/mahesh-chaube',
  'search',
]) {
  validSlugs.add(s);
}
const prodGroupsSrc = fs.readFileSync(path.resolve('src/lib/product-groups.ts'), 'utf8');
const validGroups = new Set([...prodGroupsSrc.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]));

const srcFiles = walkFiles(path.resolve('src'), ['.json', '.ts', '.tsx']);
const hrefRe =
  /href=(?:\\?['"]|\{`)\/(?:\{lang\}|\$\{[a-zA-Z.]+\}|en|hi|mr|ta|te)\/([a-z0-9-\/]+)(?:[#?'"}`\\])/gi;

for (const f of srcFiles) {
  const rel = path.relative(process.cwd(), f).replace(/\\/g, '/');
  if (rel.includes('locale-readiness.ts') || rel.includes('lic-vs-sip/')) continue;
  const txt = fs.readFileSync(f, 'utf8');
  for (const m of txt.matchAll(hrefRe)) {
    const slug = m[1].replace(/\/+$/, '');
    if (!slug) continue;
    if (slug.startsWith('category/')) {
      const grp = slug.slice('category/'.length);
      if (!validGroups.has(grp)) {
        fail(`Invalid category internal link in ${rel}: /${slug}`);
      }
    } else if (!validSlugs.has(slug)) {
      fail(`Non-canonical / redirected / noindex internal link in ${rel}: /${slug}`);
    }
  }
}

// 3. Audit built static HTML files in .next/server/app
const builtAppDir = path.resolve('.next/server/app');
const htmlFiles = walkFiles(builtAppDir, ['.html']);

if (htmlFiles.length === 0) {
  console.warn(
    'WARN: No built HTML files found in .next/server/app — run after `npx next build` for full HTML audit.'
  );
} else {
  let langChecked = 0;
  let duplicateBrandTitles = 0;
  let staleAugBadges = 0;

  for (const file of htmlFiles) {
    const rel = path.relative(builtAppDir, file).replace(/\\/g, '/');
    const firstSeg = rel.split('/')[0].replace(/\.html$/, '');
    const html = fs.readFileSync(file, 'utf8');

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
    if (EDITORIAL_COPY_LEAK_RE.test(html)) {
      const m = html.match(EDITORIAL_COPY_LEAK_RE);
      fail(`Editorial first-person / anecdotal copy leak rendered in built HTML ${rel}: "${m[0]}"`);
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

console.log('\nAll SEO, HTML, UTF-8 encoding, cross-script, internal-link, and E-E-A-T checks PASSED (0 errors).');
