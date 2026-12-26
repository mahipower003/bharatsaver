# GSC Query-Level Re-Baseline Tracker (Dec 2026 Metadata Batch)

Last baseline refresh: **2026-12-26**  
Property: `sc-domain:bharatsaver.com`  
Primary baseline window: **2026-12-15 to 2026-12-24** (latest complete 10-day GSC window available)  
Comparison windows: prior 10 days (`2026-12-05` to `2026-12-14`) and quarter (`2026-09-25` to `2026-12-24`).

## Rules for this evaluation window

1. **Do not rewrite titles, H1s, or meta descriptions again on evaluated pages during the evaluation window.** One metadata change is being tested; repeated rewrites destroy attribution.
2. **Compare query-level positions/CTR**, not page-average positions. Page averages mix long-tail noise with head queries.
3. **Set T0 from actual indexing, not commit time.** After deployment, verify the last crawl date in GSC URL Inspection for each changed URL. Use the latest crawl date as T0.
4. **Checkpoints:** earliest read at **T0 + 14 days**; primary decision at **T0 + 28 days**. Use complete GSC days only and allow for the usual 2–3 day reporting lag.
5. Exception to the freeze: fix only a factual error, broken canonical/robots/hreflang, or encoding regression. Document any exception in this file.
6. For each page, re-pull the GSC query-filtered page report:
   - `breakdown=query&page=!` + encoded page URL
   - Example: `https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Abharatsaver.com&start_date=YYYYMMDD&end_date=YYYYMMDD&breakdown=query&page=!https%3A%2F%2Fbharatsaver.com%2Fen%2Flic-term-insurance`
7. Record the new window's **impressions, clicks, CTR and position** for the named primary queries and compare against the frozen numbers below. Keep page-level totals only as secondary context.

## Changes under test

| Page | Change made | Files |
|---|---|---|
| `/en/lic-term-insurance` | Exact `1 Crore` + `Premium Calculator` title/H1 alignment; shorter 2026 description | `src/dictionaries/en/lic-term-insurance.json` |
| `/en/retirement-corpus-calculator` | Exact `Retirement Calculator` title/H1/description test | `src/dictionaries/en/retirement-corpus-calculator.json` |
| `/en/lic-child-plan` | Replaced hardcoded 2025 title/description with dictionary-driven 2026 metadata | `src/app/[lang]/lic-child-plan/page.tsx`, `src/dictionaries/en/lic-child-plan.json` |
| `/en/ups-pension-calculator` | Removed stale `2025` from description (title was already 2026) | `src/dictionaries/en/ups-pension-calculator.json` |
| `/en`,`/mr`,`/hi`,`/ta`,`/te` `/lic-premium-calculator` | Wired localized dictionary `meta_title` / `meta_description` into `generateMetadata` | `src/app/[lang]/lic-premium-calculator/page.tsx` |

## Frozen baseline — page totals (context only)

| Page | Current 10d (clicks / imps / CTR / pos) | Prior 10d | Quarter |
|---|---|---|---|
| `/en/lic-term-insurance` | 6 / 1,911 / 0.3% / 13.6 | 2 / 1,169 / 0.2% / 24.5 | 12 / 5,148 / 0.2% / 26.3 |
| `/en/retirement-corpus-calculator` | 0 / 779 / 0% / 17.8 | 0 / 444 / 0% / 26.5 | 3 / 2,708 / 0.1% / 29.1 |
| `/en/lic-child-plan` | 4 / 447 / 0.9% / 10.1 | 0 / 101 / 0% / 13.4 | 4 / 548 / 0.7% / 10.7 |
| `/en/ups-pension-calculator` | 1 / 82 / 1.2% / 10.6 | 0 / 113 / 0% / 17.1 | 7 / 757 / 0.9% / 15.7 |
| `/en/lic-premium-calculator` | 26 / 3,530 / 0.7% / 8.9 | 24 / 2,907 / 0.8% / 9.8 | 67 / 8,682 / 0.8% / 11.4 |
| `/mr/lic-premium-calculator` | 3 / 492 / 0.6% / 10.2 | — | 3 / 497 / 0.6% / 10.6 |
| `/hi/lic-premium-calculator` | 0 / 432 / 0% / 12.0 | 1 / 293 / 0.3% / 13.6 | 3 / 2,086 / 0.1% / 19.7 |
| `/ta/lic-premium-calculator` | 1 / 33 / 3.0% / 12.8 | 0 / 44 / 0% / 28.1 | 2 / 472 / 0.4% / 13.0 |
| `/te/lic-premium-calculator` | 0 / 69 / 0% / 30.0 | 0 / 542 / 0% / 30.7 | 6 / 4,913 / 0.1% / 36.2 |

## Frozen baseline — primary query-level metrics

### 1. `/en/lic-term-insurance` (highest-priority page-2 cluster)

Current 10-day top queries:

| Query | Impressions | Clicks | CTR | Position |
|---|---:|---:|---:|---:|
| `lic term insurance 1 crore premium calculator` | 118 | 0 | 0% | 10.8 |
| `lic term insurance plan 1 crore premium calculator` | 60 | 0 | 0% | 10.7 |
| `lic term insurance` | 60 | 0 | 0% | 16.1 |
| `lic term plan calculator` | 40 | 0 | 0% | 18.7 |
| `lic term insurance 1 crore calculator` | 37 | 1 | 2.7% | 13.2 |
| `lic term insurance 1 crore` | 24 | 0 | 0% | 14.9 |

Primary success signal at T0 + 28 days: the three `1 crore ... premium calculator` queries combined improve from 215 impressions / 1 click and average positions 10.7–13.2 into stronger CTR/clicks, with at least one of the head variants ranking in the top 10.

Stop signal: after 28 full days of indexing, the cluster remains at 0 clicks on the two largest queries and does not improve position/CTR versus baseline. Do not rewrite again; treat as authority/content/competition gap.

### 2. `/en/retirement-corpus-calculator` (exact-match CTR test)

| Query | Current 10d | Prior 10d | Quarter |
|---|---|---|---|
| `retirement calculator` | 438 imps / 0 clicks / pos 7.6 | 37 / 0 / 6.5 | 486 / 0 / 7.6 |
| `retirement calculator india` | 34 / 0 / 50.6 | 34 / 0 / 53.7 | 121 / 1 / 50.6 |
| `retirement corpus calculator` | 18 / 0 / 39.8 | 22 / 0 / 54.8 | 240 / 0 / 41.8 |

Primary success signal: clicks on `retirement calculator` move above zero, or page CTR improves meaningfully over the 0% baseline.

**Explicit stop condition:** if after 28 full days from T0 there are at least 150 impressions on `retirement calculator` and it still has 0 clicks, OR page CTR remains below 0.5%, stop the metadata experiment. Treat as a zero-click SERP feature/intent gap and move to content/tool differentiation instead of another title rewrite.

### 3. `/en/lic-child-plan`

| Query | Current 10d | Quarter |
|---|---|---|
| `lic child plan` | 13 imps / 0 clicks / pos 21.9 | 18 / 0 / 21.9 |
| `lic child plan calculator` | 6 / 3 clicks / 50% / pos 9.8 | 6 / 3 / 50% / 9.8 |
| `child money back plan calculator` | 5 / 0 / pos 15.0 | 8 / 0 / 15.0 |

Evaluate metadata freshness/CTR; do not expect page-1 movement on `lic child plan` from metadata alone at position 21.9. Stop signal: no CTR change after 28 days.

### 4. `/en/ups-pension-calculator` (low-volume cleanup)

| Query | Current 10d | Quarter |
|---|---|---|
| `ups calculator` | 4 imps / 0 clicks / pos 7.5 | 71 / 2 / pos 21.1 |
| `ups pension calculator` | 1 / 0 / pos 10.0 | 33 / 2 / 20.5 |
| `ups calculator pension` | 2 / 0 / pos 4.0 | 14 / 0 / 23.7 |

Observe only; sample is too small for a near-term CTR decision. No further title edits.

### 5. `/lic-premium-calculator` locale metadata fix

| Page | Primary query | Current 10d | Quarter |
|---|---|---|---|
| `/en/lic-premium-calculator` | `lic calculator` | 774 imps / 3 clicks / 0.4% / pos 7.7 | — |
| `/en/lic-premium-calculator` | `lic premium calculator` | 446 / 3 / 0.7% / pos 10.0 | — |
| `/mr/lic-premium-calculator` | `lic premium calculator` | 258 / 2 / 0.8% / pos 9.0 | — |
| `/hi/lic-premium-calculator` | `जीवन लक्ष्य प्रीमियम कैलकुलेटर` | 10 / 0 / 0% / pos 4.1 | — |
| `/hi/lic-premium-calculator` | `जीवन आनंद पॉलिसी कैलकुलेटर` | 12 / 0 / 0% / pos 6.8 | — |

Primary signal: localized snippets appear (verify via live HTML after deploy) and locale-page CTR improves without harming English-page CTR. `/ta` and `/te` volume is too small for near-term statistical confidence; inspect only.

## Re-baseline result log (fill at checkpoints)

| Checkpoint | Date | Window | Page | Primary query | Imps | Clicks | CTR | Pos | Decision |
|---|---|---|---|---:|---:|---:|---:|---|
| T0 + 14d | | | | | | | | | Observe only |
| T0 + 28d | | | | | | | | | Keep / Revert / Stop metadata work |

## Outcome rules

- **Keep** metadata when primary query CTR/clicks improve and page impressions do not collapse.
- **Stop metadata iteration** when the explicit stop conditions above are met; escalate to content, internal linking or authority work instead.
- **Revert** only if a page loses meaningful visibility or clicks relative to baseline and the regression persists at T0 + 28 days.
- Record every decision in the log table before starting another change to the same page.
