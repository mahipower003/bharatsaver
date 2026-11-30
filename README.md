# BharatSaver (`bharatsaver.com`)

Multilingual (`en`, `hi`, `mr`, `ta`, `te`) Indian personal finance, LIC insurance, Post Office small savings, and retirement calculator platform built with Next.js 15 App Router, TypeScript, and Tailwind CSS.

## Local Development

```bash
npm install
npm run dev
```

## Verification & Quality Gates

Run the same checks used by GitHub Actions before pushing:

```bash
npm ci
npm run typecheck
npm run build
```

The production build performs Next.js validation with TypeScript build errors no longer ignored. ESLint is not currently installed in the lockfile, so the CI job is deliberately labelled Typecheck & Production Build rather than claiming to run lint.

## Architecture Highlights
- **Routes:** `src/app/[lang]/` (SSG across 5 locales via `generateStaticParams`)
- **Registry & Sitemap:** `src/data/calculators.ts`, `src/lib/categories.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`
- **SEO Utilities:** `src/lib/seo.ts` (`buildAlternates`, `buildOpenGraph`, `buildTwitterCard`)
- **Deployment:** Vercel (`bom1` Mumbai serverless execution region)
