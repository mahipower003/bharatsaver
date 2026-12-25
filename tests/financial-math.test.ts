import test from 'node:test';
import assert from 'node:assert/strict';

import {
  INSURANCE_GST_RATES,
  LIFE_INSURANCE_TAX_RULES,
  EPFO_STATUTORY_2026,
  HRA_STATUTORY_2026,
  INCOME_TAX_2026_27,
  CAPITAL_GAINS_EQUITY_2026,
  evaluateSection10_10D,
  computeIncomeTax2026_27,
} from '../src/data/statutory-rates';
import {
  SURRENDER_PLAN_SPECS,
  calculateLicSurrenderValue,
} from '../src/hooks/use-lic-surrender-calculator';
import { calculators } from '../src/data/calculators';
import { CATEGORIES } from '../src/lib/categories';
import sitemap from '../src/app/sitemap';
import { TIER_C_NOINDEX_REGIONAL_ROUTES, TIER_B_GSC_PROTECTED_ROUTES } from '../src/lib/locale-readiness';

test('CBIC Notification 16/2025: 0% GST across all individual life, rider, ULIP & health policies', () => {
  assert.equal(INSURANCE_GST_RATES.individualLifeBase, 0);
  assert.equal(INSURANCE_GST_RATES.individualLifeRenewal, 0);
  assert.equal(INSURANCE_GST_RATES.individualLifeSingle, 0);
  assert.equal(INSURANCE_GST_RATES.individualRiders, 0);
  assert.equal(INSURANCE_GST_RATES.individualUlipCharges, 0);
  assert.equal(INSURANCE_GST_RATES.individualHealth, 0);
  assert.equal(INSURANCE_GST_RATES.revivalArrearPremium, 0);
  assert.equal(INSURANCE_GST_RATES.groupEmployerB2B, 0.18);
});

test('Section 10(10D) / Section 11 & 2% TDS u/s 194DA boundary conditions', () => {
  // 1. Standard ₹10L Sum Assured, ₹47k/yr premium -> 100% tax-free
  const standard = evaluateSection10_10D({
    annualizedPremium: 47000,
    basicSumAssured: 1000000,
    totalPremiumPaid: 752000,
    projectedMaturityOrPayout: 2625000,
  });
  assert.equal(standard.isMaturityTaxFree, true);
  assert.equal(standard.estimatedTaxableGain, 0);
  assert.equal(standard.estimatedTds2Pct, 0);

  // 2. HNI ₹1 Crore Jeevan Labh at ₹4,22,000/yr (<= ₹5L cap & <= 10% SA) -> tax-free
  const hniUnder5L = evaluateSection10_10D({
    annualizedPremium: 422000,
    basicSumAssured: 10000000,
    totalPremiumPaid: 6752000,
    projectedMaturityOrPayout: 26250000,
  });
  assert.equal(hniUnder5L.isMaturityTaxFree, true);

  // 3. High-value Non-ULIP > ₹5,00,000/yr -> taxable gain + 2% TDS on net income component
  const above5L = evaluateSection10_10D({
    annualizedPremium: 540000,
    basicSumAssured: 10000000,
    totalPremiumPaid: 8100000,
    projectedMaturityOrPayout: 21500000,
  });
  assert.equal(above5L.isMaturityTaxFree, false);
  assert.equal(above5L.exceedsHighValueCap, true);
  assert.equal(above5L.exceedsTenPercentSaRule, false);
  assert.equal(above5L.estimatedTaxableGain, 13400000);
  assert.equal(above5L.estimatedTds2Pct, Math.round(13400000 * 0.02));

  // 4. ULIP > ₹2,50,000/yr -> taxable
  const ulipAbove250k = evaluateSection10_10D({
    annualizedPremium: 300000,
    basicSumAssured: 3000000,
    totalPremiumPaid: 3000000,
    projectedMaturityOrPayout: 5200000,
    isUlip: true,
  });
  assert.equal(ulipAbove250k.isMaturityTaxFree, false);
  assert.equal(ulipAbove250k.applicableCap, 250000);

  // 5. Single-premium endowment (₹4,50,000 on ₹10L SA -> 45% > 10% SA even though <= ₹5L)
  const singlePay = evaluateSection10_10D({
    annualizedPremium: 450000,
    basicSumAssured: 1000000,
    totalPremiumPaid: 450000,
    projectedMaturityOrPayout: 1450000,
    isSinglePay: true,
  });
  assert.equal(singlePay.isMaturityTaxFree, false);
  assert.equal(singlePay.exceedsTenPercentSaRule, true);
  assert.equal(singlePay.estimatedTds2Pct, Math.round(1000000 * 0.02));
});

test('Tax Year 2026-27 (AY 2027-28): 7 slabs, ₹12L rebate & marginal relief accuracy', () => {
  assert.equal(INCOME_TAX_2026_27.newRegime.standardDeductionSalaried, 75000);
  assert.equal(INCOME_TAX_2026_27.oldRegime.standardDeductionSalaried, 50000);

  // ₹12,00,000 taxable income (₹12.75L gross salaried) -> ₹60,000 slab tax offset by ₹60,000 rebate = ₹0
  const at12L = computeIncomeTax2026_27(1200000, 32, 'new');
  assert.equal(at12L.slabTax, 60000);
  assert.equal(at12L.rebate, 60000);
  assert.equal(at12L.totalTax, 0);

  // Marginal relief at ₹12,10,000 taxable income: slabTax = ₹61,500, capped at excess ₹10,000 + 4% cess = ₹10,400
  const at12_10L = computeIncomeTax2026_27(1210000, 32, 'new');
  assert.equal(at12_10L.slabTax, 61500);
  assert.equal(at12_10L.marginalRelief, 51500);
  assert.equal(at12_10L.taxAfterRelief, 10000);
  assert.equal(at12_10L.cess, 400);
  assert.equal(at12_10L.totalTax, 10400);

  // ₹24,00,000 taxable income in New Regime -> 0 + 20k + 40k + 60k + 80k + 100k = ₹3,00,000 + 4% cess = ₹3,12,000
  const at24L = computeIncomeTax2026_27(2400000, 35, 'new');
  assert.equal(at24L.slabTax, 300000);
  assert.equal(at24L.totalTax, 312000);

  // Old Regime at ₹5,00,000 taxable -> ₹0 after ₹12,500 rebate
  const oldAt5L = computeIncomeTax2026_27(500000, 40, 'old');
  assert.equal(oldAt5L.totalTax, 0);
});

test('EPFO S.O. 5109(E) ₹25,000 ceiling, HRA Rule 279 8-Metros & Equity LTCG 12.5%', () => {
  assert.equal(EPFO_STATUTORY_2026.wageCeilingPostSep2026, 25000);
  assert.equal(EPFO_STATUTORY_2026.maxEpsMonthlyPostSep2026, 2083);
  assert.equal(EPFO_STATUTORY_2026.currentInterestRatePct, 8.25);

  assert.equal(HRA_STATUTORY_2026.metros50PctTaxYear2026_27.length, 8);
  for (const metro of ['Bengaluru', 'Hyderabad', 'Pune', 'Ahmedabad', 'Mumbai', 'Delhi', 'Kolkata', 'Chennai']) {
    assert.ok(HRA_STATUTORY_2026.metros50PctTaxYear2026_27.includes(metro as any));
  }
  assert.equal(HRA_STATUTORY_2026.metroRate, 0.50);
  assert.equal(HRA_STATUTORY_2026.nonMetroRate, 0.40);

  assert.equal(CAPITAL_GAINS_EQUITY_2026.ltcgRate, 0.125);
  assert.equal(CAPITAL_GAINS_EQUITY_2026.ltcgAnnualExemptionLimit, 125000);
  assert.equal(LIFE_INSURANCE_TAX_RULES.section80CMinHoldingYearsTraditional, 2);
});

test('LIC Surrender Value Engine: GSV/SSV realism, IRDAI 2024 1-Yr SSV, Money-Back & ULIP lock-in', () => {
  // 1. Default Plan 715 (₹10L SA, 20Y term, 5Y paid, ₹53,500 base prem, ₹2.25L bonus)
  const default715 = calculateLicSurrenderValue({
    plan: '715',
    basicSumAssured: 1000000,
    policyTerm: 20,
    premiumsPaid: 5,
    totalPremiumsPayable: 20,
    annualBasePremium: 53500,
    vestedBonus: 225000,
    survivalBenefitsReceived: 0,
    loanPrincipal: 0,
  });
  assert.equal(default715.totalBasePremiumsPaid, 267500);
  assert.equal(default715.paidUpSumAssured, 250000);
  assert.equal(default715.gsv.total, 181000);
  assert.ok(
    default715.grossSurrenderValue <= default715.totalBasePremiumsPaid,
    `Year 5 surrender (${default715.grossSurrenderValue}) must not exceed total premiums paid (${default715.totalBasePremiumsPaid})`
  );

  // 2. Active Plan 715 after 1 full year -> GSV = 0, SSV > 0 under IRDAI June 2024 Master Circular
  const yr1Active = calculateLicSurrenderValue({
    plan: '715',
    basicSumAssured: 1000000,
    policyTerm: 20,
    premiumsPaid: 1,
    totalPremiumsPayable: 20,
    annualBasePremium: 53500,
    vestedBonus: 45000,
    survivalBenefitsReceived: 0,
    loanPrincipal: 0,
  });
  assert.equal(yr1Active.gsv.total, 0);
  assert.ok(yr1Active.ssv > 0);
  assert.equal(yr1Active.winningMethod, 'SSV');
  assert.equal(yr1Active.taxNote.reverses80C, true);

  // 3. Pre-Oct 2024 Legacy Plan 915 after 1 year -> ineligible (requires 2 full years)
  const yr1Legacy = calculateLicSurrenderValue({
    plan: 'lic-jeevan-anand-calculator',
    basicSumAssured: 1000000,
    policyTerm: 20,
    premiumsPaid: 1,
    totalPremiumsPayable: 20,
    annualBasePremium: 54000,
    vestedBonus: 45000,
    survivalBenefitsReceived: 0,
    loanPrincipal: 0,
  });
  assert.equal(yr1Legacy.grossSurrenderValue, 0);
  assert.equal(yr1Legacy.winningMethod, 'INELIGIBLE');

  // 4. Money-Back Plan 720 deducts prior survival payouts
  const mbWithoutSb = calculateLicSurrenderValue({
    plan: 'new_money_back_20',
    basicSumAssured: 1000000,
    policyTerm: 20,
    premiumsPaid: 6,
    totalPremiumsPayable: 15,
    annualBasePremium: 75000,
    vestedBonus: 234000,
    survivalBenefitsReceived: 0,
    loanPrincipal: 0,
  });
  const mbWithSb = calculateLicSurrenderValue({
    plan: 'new_money_back_20',
    basicSumAssured: 1000000,
    policyTerm: 20,
    premiumsPaid: 6,
    totalPremiumsPayable: 15,
    annualBasePremium: 75000,
    vestedBonus: 234000,
    survivalBenefitsReceived: 200000,
    loanPrincipal: 0,
  });
  assert.ok(mbWithSb.grossSurrenderValue < mbWithoutSb.grossSurrenderValue);
  assert.equal(mbWithSb.netPaidUpSumAssuredAfterSb, 200000);

  // 5. Sweep all registered surrender plan specs for finite non-negative bounds
  for (const [planKey, spec] of Object.entries(SURRENDER_PLAN_SPECS)) {
    for (const yrs of [1, 3, 5, 10, 15]) {
      const res = calculateLicSurrenderValue({
        plan: planKey,
        basicSumAssured: 1000000,
        policyTerm: 20,
        premiumsPaid: yrs,
        totalPremiumsPayable: spec.category === 'single-premium' ? 1 : 15,
        annualBasePremium: 0, // exercise default premium estimator
        vestedBonus: yrs * 40000,
        survivalBenefitsReceived: 0,
        loanPrincipal: 0,
      });
      assert.ok(Number.isFinite(res.grossSurrenderValue) && res.grossSurrenderValue >= 0);
      if (spec.category !== 'ulip') {
        const ceiling = Math.max(res.totalBasePremiumsPaid, 1000000 + yrs * 40000);
        assert.ok(
          res.grossSurrenderValue <= ceiling,
          `Plan ${planKey} yr ${yrs} exceeded theoretical ceiling (${res.grossSurrenderValue} > ${ceiling})`
        );
      }
    }
  }
});

test('6-Pillar Canonical Registry & GSC-Gated Reciprocal Sitemap Invariants', () => {
  const indexable = calculators.filter((c) => !c.noindex);
  assert.equal(indexable.length, 98);
  assert.equal(CATEGORIES.length, 6);

  const seen = new Set<string>();
  let totalInPillars = 0;
  for (const cat of CATEGORIES) {
    totalInPillars += cat.slugs.length;
    for (const slug of cat.slugs) {
      assert.equal(seen.has(slug), false, `Duplicate pillar assignment for ${slug}`);
      seen.add(slug);
    }
  }
  assert.equal(totalInPillars, indexable.length);

  // Sitemap invariants
  const entries = sitemap();
  const urlSet = new Set(entries.map((e) => e.url));

  // Editorial policy must be present across all 5 locales
  assert.ok(urlSet.has('https://bharatsaver.com/en/editorial-policy'));
  assert.ok(urlSet.has('https://bharatsaver.com/hi/editorial-policy'));

  // Legacy noindex /lic-vs-sip must NOT appear in sitemap
  for (const loc of ['en', 'hi', 'mr', 'ta', 'te']) {
    assert.equal(urlSet.has(`https://bharatsaver.com/${loc}/lic-vs-sip`), false);
  }

  // Zero Tier C noindex regional routes in sitemap, and 100% Tier B protected routes (except noindex lic-vs-sip) present
  for (const tierCKey of TIER_C_NOINDEX_REGIONAL_ROUTES) {
    assert.equal(
      urlSet.has(`https://bharatsaver.com/${tierCKey}`),
      false,
      `Tier C noindex URL leaked into sitemap: ${tierCKey}`
    );
  }
  for (const tierBKey of TIER_B_GSC_PROTECTED_ROUTES) {
    if (tierBKey.endsWith('/lic-vs-sip')) continue;
    assert.equal(
      urlSet.has(`https://bharatsaver.com/${tierBKey}`),
      true,
      `Tier B GSC traffic-bearing URL missing from sitemap: ${tierBKey}`
    );
  }

  // Every alternate language link in sitemap must also exist in sitemap (100% reciprocal)
  for (const entry of entries) {
    const langs = entry.alternates?.languages ?? {};
    for (const [hreflang, targetUrl] of Object.entries(langs)) {
      assert.ok(
        urlSet.has(targetUrl as string),
        `Non-reciprocal hreflang (${hreflang} -> ${targetUrl}) on ${entry.url}`
      );
    }
  }
});
