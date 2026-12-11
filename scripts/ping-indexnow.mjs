#!/usr/bin/env node
/**
 * Submit updated BharatSaver URLs to IndexNow (Bing, Yandex, DuckDuckGo, Seznam, Naver).
 * Usage:
 *   node scripts/ping-indexnow.mjs                 # pings the 10 latest calculator slugs across /en/
 *   node scripts/ping-indexnow.mjs --all           # pings all slugs from src/data/calculators.ts across all 5 locales
 */

import fs from 'node:fs';
import path from 'node:path';

const HOST = 'bharatsaver.com';
const KEY = 'e4c9a1b84f2d47b3a91c6e8d52f0b741';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const LATEST_SLUGS = [
  'post-office-rd-calculator',
  'post-office-td-calculator',
  'gratuity-calculator',
  'hra-exemption-calculator',
  'lic-bima-ratna-calculator',
  'lic-bima-jyoti-calculator',
  'lic-jeevan-azad-calculator',
  'lic-new-jeevan-shanti-calculator',
  'lic-jeevan-saral-calculator',
  'lic-revival-late-fee-calculator',
];

const LOCALES = ['en', 'hi', 'mr', 'ta', 'te'];

function getAllSlugs() {
  const file = fs.readFileSync(path.join(process.cwd(), 'src/data/calculators.ts'), 'utf8');
  return [...file.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]);
}

const isAll = process.argv.includes('--all');
const slugs = isAll ? getAllSlugs() : LATEST_SLUGS;
const urlList = isAll
  ? LOCALES.flatMap((lang) => slugs.map((s) => `https://${HOST}/${lang}/${s}`))
  : LOCALES.flatMap((lang) => slugs.map((s) => `https://${HOST}/${lang}/${s}`));

async function main() {
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  console.log(`Submitting ${urlList.length} URLs to IndexNow...`);
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  console.log(`IndexNow response: ${res.status} ${res.statusText}`);
  if (text) console.log(text);

  if (!res.ok) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
