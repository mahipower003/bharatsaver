import fs from 'node:fs';
import path from 'node:path';

/**
 * Migrates legacy `other: { 'application/ld+json': JSON.stringify(...) }` inside generateMetadata
 * to a real `<script type="application/ld+json">` tag inside the page component body,
 * so Google actually parses SoftwareApplication / Article / HowTo / FinancialProduct schema.
 *
 * Also:
 * - Drops duplicate `faqSchema` on pages that use <CalculatorPageLayout> (which emits FAQPage itself).
 * - Cleans unsupported ", CFP" / "Certified Financial Planner (CFP)" from schema author strings.
 * - Drops fabricated `aggregateRating` from lic-premium-calculator schema.
 */

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name === 'page.tsx') acc.push(p);
  }
  return acc;
}

const files = walk('src/app').filter((f) =>
  /other\s*:\s*\{[\s\S]*?["']application\/ld\+json["']/.test(fs.readFileSync(f, 'utf8'))
);

function findMatchingBrace(src, openIdx) {
  let depth = 0;
  let inStr = null;
  let esc = false;
  for (let i = openIdx; i < src.length; i++) {
    const ch = src[i];
    if (esc) { esc = false; continue; }
    if (inStr) {
      if (ch === '\\') { esc = true; continue; }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function cleanSchemaText(text) {
  let out = text;
  // Remove unsupported CFP credentials in author schema
  out = out.replace(/,\s*CFP\b/g, '');
  out = out.replace(/^\s*["']?jobTitle["']?\s*:\s*["']Certified Financial Planner \(CFP\)["']\s*,?\r?\n/gm, '');
  // Remove fabricated aggregateRating object if present
  const aggIdx = out.indexOf('"aggregateRating"');
  if (aggIdx !== -1) {
    const braceStart = out.indexOf('{', aggIdx);
    const braceEnd = findMatchingBrace(out, braceStart);
    if (braceEnd !== -1) {
      let end = braceEnd + 1;
      if (out[end] === ',') end++;
      out = out.slice(0, aggIdx) + out.slice(end);
    }
  }
  return out;
}

function extractConstSchemaStatements(metaBody) {
  // Finds top-level `const <name> = ...;` declarations inside generateMetadata whose name contains Schema or JsonLd
  const stmts = [];
  const rx = /^\s*const\s+(\w*(?:Schema|JsonLd|schema)\w*)\s*=/gm;
  let m;
  while ((m = rx.exec(metaBody)) !== null) {
    const start = m.index;
    const eqPos = metaBody.indexOf('=', start);
    let i = eqPos + 1;
    let paren = 0, brace = 0, bracket = 0;
    let inStr = null, esc = false;
    let end = -1;
    for (; i < metaBody.length; i++) {
      const ch = metaBody[i];
      if (esc) { esc = false; continue; }
      if (inStr) {
        if (ch === '\\') { esc = true; continue; }
        if (ch === inStr) inStr = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; continue; }
      if (ch === '(') paren++;
      else if (ch === ')') paren--;
      else if (ch === '{') brace++;
      else if (ch === '}') brace--;
      else if (ch === '[') bracket++;
      else if (ch === ']') bracket--;
      else if (ch === ';' && paren === 0 && brace === 0 && bracket === 0) {
        end = i + 1;
        break;
      }
    }
    if (end !== -1) {
      stmts.push({ name: m[1], code: metaBody.slice(start, end) });
    }
  }
  return stmts;
}

let migrated = 0;
let skipped = [];

for (const file of files) {
  const original = fs.readFileSync(file, 'utf8');
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const usesCalcLayout = original.includes('<CalculatorPageLayout');

  // Split at export default async function
  const defIdx = original.indexOf('export default async function');
  if (defIdx === -1) {
    skipped.push({ file, reason: 'no export default async function' });
    continue;
  }

  let metaPart = original.slice(0, defIdx);
  let pagePart = original.slice(defIdx);

  // Extract other: { 'application/ld+json': ... } expression
  let ldArg = null;
  let removedOther = false;

  // Case 1: ...(faqSchema ? { other: { 'application/ld+json': JSON.stringify(faqSchema) } } : {}),
  const spreadRx = /\.\.\.\([^)]*other\s*:\s*\{\s*['"]application\/ld\+json['"]\s*:\s*JSON\.stringify\(([^)]+)\)[^)]*\),?\r?\n?/;
  const spreadM = metaPart.match(spreadRx);
  if (spreadM) {
    ldArg = spreadM[1].trim();
    metaPart = metaPart.replace(spreadRx, '');
    removedOther = true;
  } else {
    // Case 2: standard `other: { ... 'application/ld+json': ... }`
    const otherStart = metaPart.indexOf('other:');
    const otherStartSpaced = otherStart === -1 ? metaPart.indexOf('other :') : otherStart;
    if (otherStartSpaced !== -1) {
      const bOpen = metaPart.indexOf('{', otherStartSpaced);
      const bClose = findMatchingBrace(metaPart, bOpen);
      if (bClose !== -1) {
        const inner = metaPart.slice(bOpen + 1, bClose);
        const arrStrM = inner.match(/['"]application\/ld\+json['"]\s*:\s*\[([\s\S]*?)\]\s*,?/);
        const jsonStrM = inner.match(/['"]application\/ld\+json['"]\s*:\s*JSON\.stringify\(([\s\S]*?)\)\s*,?/);
        if (arrStrM) {
          // e.g. [JSON.stringify(howToSchema), JSON.stringify(articleSchema)]
          const names = [...arrStrM[1].matchAll(/JSON\.stringify\(([^)]+)\)/g)].map((x) => x[1].trim());
          ldArg = `[${names.join(', ')}]`;
        } else if (jsonStrM) {
          ldArg = jsonStrM[1].trim();
        }
        // Remove the other: { ... }, block if it ONLY contained application/ld+json
        const remainingInner = inner
          .replace(/['"]application\/ld\+json['"]\s*:\s*(?:\[[\s\S]*?\]|JSON\.stringify\([\s\S]*?\))\s*,?/, '')
          .trim();
        if (!remainingInner) {
          let endRm = bClose + 1;
          while (endRm < metaPart.length && (metaPart[endRm] === ',' || metaPart[endRm] === ' ' || metaPart[endRm] === '\r' || metaPart[endRm] === '\n')) {
            if (metaPart[endRm] === '\n') { endRm++; break; }
            endRm++;
          }
          metaPart = metaPart.slice(0, otherStartSpaced) + metaPart.slice(endRm);
          removedOther = true;
        }
      }
    }
  }

  if (!removedOther || !ldArg) {
    skipped.push({ file, reason: 'could not parse other block' });
    continue;
  }

  // Extract all schema const declarations inside generateMetadata
  const metaFnIdx = metaPart.indexOf('export async function generateMetadata');
  const metaHeader = metaPart.slice(0, metaFnIdx);
  let metaFnBody = metaPart.slice(metaFnIdx);

  const schemaStmts = extractConstSchemaStatements(metaFnBody);
  const keptForPage = [];
  const droppedNames = new Set();

  for (const stmt of schemaStmts) {
    const isFaq = /faqSchema/i.test(stmt.name);
    // Drop duplicate faqSchema on CalculatorPageLayout pages (it renders FAQPage automatically)
    if (usesCalcLayout && isFaq) {
      droppedNames.add(stmt.name);
    } else {
      keptForPage.push(stmt);
    }
  }

  // Remove extracted schema statements from metaFnBody (only if we actually keep/drop them)
  for (const stmt of schemaStmts) {
    metaFnBody = metaFnBody.replace(stmt.code, '');
  }

  // Determine exact variable names used inside ldArg
  let finalNames = [];
  if (ldArg.startsWith('[') && ldArg.endsWith(']')) {
    finalNames = ldArg.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean);
  } else if (/^\w+$/.test(ldArg)) {
    finalNames = [ldArg];
  } else {
    // e.g. ternary `faqSchema ? [articleSchema, faqSchema] : articleSchema`
    finalNames = keptForPage.map((s) => s.name);
  }

  finalNames = finalNames.filter((n) => !droppedNames.has(n));
  // Ensure every finalName exists in keptForPage
  finalNames = finalNames.filter((n) => keptForPage.some((s) => s.name === n));

  // If no schemas remain after dropping duplicate faqSchema, just save clean metaPart
  if (finalNames.length === 0) {
    // Still clean any CFP inside generateMetadata just in case
    const updated = cleanSchemaText(metaHeader + metaFnBody + pagePart);
    fs.writeFileSync(file, updated, 'utf8');
    migrated++;
    continue;
  }

  // Check which helper variables the kept schema code needs in Page
  const combinedSchemaCode = cleanSchemaText(keptForPage.map((s) => s.code).join(eol));
  const helperDecls = [];
  const retIdx = pagePart.indexOf('return (');
  const pageBeforeReturn = pagePart.slice(0, retIdx);
  const pageFromReturn = pagePart.slice(retIdx);

  if (/\bsiteUrl\b/.test(combinedSchemaCode) && !/\bconst siteUrl\b/.test(pageBeforeReturn)) {
    helperDecls.push(`  const siteUrl = process.env.SITE_URL || 'https://bharatsaver.com';`);
  }
  if (/\bpagePath\b/.test(combinedSchemaCode) && !/\bconst pagePath\b/.test(pageBeforeReturn)) {
    const m = metaFnBody.match(/const pagePath\s*=\s*([^;]+);/);
    if (m) helperDecls.push(`  const pagePath = ${m[1].trim()};`);
  }
  if (/\bpageUrl\b/.test(combinedSchemaCode) && !/\bconst pageUrl\b/.test(pageBeforeReturn)) {
    const m = metaFnBody.match(/const pageUrl\s*=\s*([^;]+);/);
    if (m) helperDecls.push(`  const pageUrl = ${m[1].trim()};`);
  }
  if (/\bogImageUrl\b/.test(combinedSchemaCode) && !/\bconst ogImageUrl\b/.test(pageBeforeReturn)) {
    const m = metaFnBody.match(/const ogImageUrl\s*=\s*([^;]+);/);
    if (m) helperDecls.push(`  const ogImageUrl = ${m[1].trim()};`);
  }
  // Handle pageDict vs dict naming mismatch
  let pageCodeInject = combinedSchemaCode;
  if (/\bpageDict\b/.test(pageCodeInject) && !/\bconst pageDict\b/.test(pageBeforeReturn) && /\bconst dict\b/.test(pageBeforeReturn)) {
    pageCodeInject = pageCodeInject.replace(/\bpageDict\b/g, 'dict');
  } else if (/\bdict\b/.test(pageCodeInject) && !/\bconst dict\b/.test(pageBeforeReturn) && /\bconst pageDict\b/.test(pageBeforeReturn)) {
    pageCodeInject = pageCodeInject.replace(/\bdict\b/g, 'pageDict');
  }
  // Check faqSection / howToSection / faqItems / howToSteps helper deps if referenced
  for (const depVar of ['faqSection', 'faqItems', 'howToSection', 'howToSteps', 'title', 'description']) {
    const rx = new RegExp(`\\b${depVar}\\b`);
    if (rx.test(pageCodeInject) && !new RegExp(`const\\s+${depVar}\\b`).test(pageBeforeReturn)) {
      const m = metaFnBody.match(new RegExp(`const\\s+${depVar}\\s*=[\\s\\S]*?;`));
      if (m) {
        let depLine = m[0];
        if (!/\bconst pageDict\b/.test(pageBeforeReturn) && /\bconst dict\b/.test(pageBeforeReturn)) {
          depLine = depLine.replace(/\bpageDict\b/g, 'dict');
        }
        helperDecls.push('  ' + depLine.trim());
      }
    }
  }

  // Handle conditional schemas (e.g. faqSchema ? ... : null)
  const expr = finalNames.length === 1
    ? finalNames[0]
    : `[${finalNames.join(', ')}].filter(Boolean)`;

  const scriptTag = `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(${expr}) }} />`;

  // Inject right after `return (` by wrapping top JSX element in a React Fragment <>...</>
  const openParen = pageFromReturn.indexOf('return (');
  const closeParen = pageFromReturn.lastIndexOf(');');
  if (openParen === -1 || closeParen === -1) {
    skipped.push({ file, reason: 'could not find return (...)' });
    continue;
  }

  const jsxInner = pageFromReturn.slice(openParen + 'return ('.length, closeParen);
  const newReturn = `return (${eol}    <>${eol}      ${scriptTag}${eol}${jsxInner}    </>${eol}  );${pageFromReturn.slice(closeParen + 2)}`;

  const injectBlock = `${eol}${helperDecls.join(eol)}${helperDecls.length ? eol : ''}${pageCodeInject}${eol}  `;
  const updatedPagePart = pageBeforeReturn + injectBlock + newReturn;

  const updated = metaHeader + cleanSchemaText(metaFnBody) + updatedPagePart;
  fs.writeFileSync(file, updated, 'utf8');
  migrated++;
}

console.log(`MIGRATED: ${migrated} / ${files.length}`);
if (skipped.length) console.log('SKIPPED:', skipped);
