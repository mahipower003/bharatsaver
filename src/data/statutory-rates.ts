/**
 * statutory-rates.ts — Canonical Statutory Rate & Legal Threshold Registry for BharatSaver
 *
 * Single source of truth for FY 2026–27 (Tax Year 2026–27 under the Income-tax Act, 2025,
 * effective 1 April 2026), CBIC GST Notification No. 16/2025-Central Tax (Rate),
 * IRDAI Master Circular on Life Insurance Products (12 June 2024), and EPFO Gazette
 * Notification S.O. 5109(E) (effective 17 September 2026).
 */

export const STATUTORY_EFFECTIVE_META = {
  taxActLabel: 'Income-tax Act, 2025 (effective 1 April 2026; Tax Year 2026–27 / FY 2026–27)',
  legacyTaxActLabel: 'Income-tax Act, 1961 (up to FY 2025–26 / AY 2026–27)',
  lastVerifiedAt: '2026-12-25',
} as const;

/**
 * 1. GST ON INSURANCE — CBIC Notification No. 16/2025-Central Tax (Rate), effective 22 Sep 2025
 *    & Department of Financial Services (DFS) Clarification FAQs (5 Jan 2026)
 */
export const INSURANCE_GST_RATES = {
  effectiveDate: '2025-09-22',
  notificationCitation: 'CBIC Notification No. 16/2025-Central Tax (Rate), w.e.f. 22 September 2025',
  sourceUrl: 'https://cbic-gst.gov.in/',
  individualLifeBase: 0,
  individualLifeRenewal: 0,
  individualLifeSingle: 0,
  individualRiders: 0, // AD&DB, AB, Term Rider, PWB, Critical Illness on individual policies
  individualUlipCharges: 0,
  individualHealth: 0,
  revivalArrearPremium: 0, // Confirmed 0% per DFS FAQ dated 5 Jan 2026
  groupEmployerB2B: 0.18, // Employer B2B Group Term / Gratuity / Superannuation remains 18%
  historicalPreSep2025: {
    endowmentFirstYear: 0.045, // CGST Rule 32(4)(c): 25% taxable value × 18%
    endowmentRenewal: 0.0225, // 12.5% taxable value × 18%
    singlePremiumEndowment: 0.045, // Single-premium traditional endowments: 25% taxable value × 18%
    singlePremiumAnnuity: 0.018, // CGST Rule 32(4)(b): 10% taxable value × 18%
    termAndRidersAndUlipCharges: 0.18,
  },
} as const;

/**
 * 2. LIFE INSURANCE MATURITY / SURRENDER TAX EXEMPTION & DEDUCTIONS
 *    - Section 10(10D) of Income-tax Act, 1961 -> Section 11 read with Schedule II (Table: Sl. No. 2) of Income-tax Act, 2025
 *    - Section 80C -> Section 123 (Schedule XV) of Income-tax Act, 2025 (OLD TAX REGIME ONLY)
 *    - Section 194DA -> Section 393(1) of Income-tax Act, 2025 (2% TDS on net taxable payout >= ₹1,00,000 w.e.f. 1 Oct 2024)
 */
export const LIFE_INSURANCE_TAX_RULES = {
  nonUlipAnnualPremiumCap: 500000, // Policies issued on or after 1 April 2023 (CBDT Circular No. 15/2023, 16 Aug 2023)
  ulipAnnualPremiumCap: 250000, // ULIPs issued on or after 1 February 2021
  maxPremiumToSaRatioPost2012: 0.10, // 10% of Basic Sum Assured (15% for specified disability/disease u/s 80U/80DDB)
  singlePayEffectivePremiumToSaCap: 0.10, // Single-premium non-linked policies almost always exceed 10% of SA
  section80CCap: 150000,
  section80COldRegimeOnly: true,
  section80CMinHoldingYearsTraditional: 2, // Reversed if surrendered/terminated before 2 full years of premiums
  section80CMinHoldingYearsUlip: 5, // Reversed if discontinued before 5 years
  tdsRateSection194DA: 0.02, // 2% TDS on net income component (Payout minus Total Premiums Paid) w.e.f. 1 Oct 2024
  tdsThresholdSection194DA: 100000,
  citation2025Act:
    'Section 11 read with Schedule II (Sl. No. 2) & Section 123 (Old Tax Regime only) of the Income-tax Act, 2025 (formerly Section 10(10D) & Section 80C)',
  sourceUrl: 'https://incometaxindia.gov.in/',
} as const;

export interface Section10_10DEvaluation {
  isMaturityTaxFree: boolean;
  exceedsHighValueCap: boolean;
  exceedsTenPercentSaRule: boolean;
  applicableCap: number;
  estimatedTaxableGain: number;
  estimatedTds2Pct: number;
   estimatedSlabTax30PctWithCess: number;
  badgeLabel: string;
  explanation: string;
}

export function evaluateSection10_10D({
  annualizedPremium,
  basicSumAssured,
  totalPremiumPaid,
  projectedMaturityOrPayout,
  isUlip = false,
  isSinglePay = false,
}: {
  annualizedPremium: number;
  basicSumAssured: number;
  totalPremiumPaid: number;
  projectedMaturityOrPayout: number;
  isUlip?: boolean;
  isSinglePay?: boolean;
}): Section10_10DEvaluation {
  const applicableCap = isUlip
    ? LIFE_INSURANCE_TAX_RULES.ulipAnnualPremiumCap
    : LIFE_INSURANCE_TAX_RULES.nonUlipAnnualPremiumCap;

  // Single-premium policies are tested on the single premium paid in that year
  // (a single premium above ₹5L non-ULIP / ₹2.5L ULIP also fails the annual aggregate cap).
  const exceedsHighValueCap = annualizedPremium > applicableCap;
  const exceedsTenPercentSaRule =
    basicSumAssured > 0 && annualizedPremium > basicSumAssured * LIFE_INSURANCE_TAX_RULES.maxPremiumToSaRatioPost2012;

  const isMaturityTaxFree = !exceedsHighValueCap && !exceedsTenPercentSaRule;
  const netGain = Math.max(0, projectedMaturityOrPayout - totalPremiumPaid);
  const estimatedTaxableGain = isMaturityTaxFree ? 0 : netGain;
  const estimatedTds2Pct =
    !isMaturityTaxFree && projectedMaturityOrPayout >= LIFE_INSURANCE_TAX_RULES.tdsThresholdSection194DA
      ? Math.round(estimatedTaxableGain * LIFE_INSURANCE_TAX_RULES.tdsRateSection194DA)
      : 0;
  const estimatedSlabTax30PctWithCess = isMaturityTaxFree
    ? 0
    : Math.round(estimatedTaxableGain * (isUlip ? 0.125 * 1.04 : 0.30 * 1.04));

  let badgeLabel = 'Sec 10(10D) / Sec 11 Tax-Free Eligible';
  let explanation =
    'Annual premium is within ₹' +
    (applicableCap / 100000).toFixed(1).replace('.0', '') +
    ' Lakh and ≤ 10% of Basic Sum Assured. Maturity payout qualifies for tax exemption (assuming aggregate premiums across all eligible policies placed since ' +
    (isUlip ? '1 Feb 2021' : '1 Apr 2023') +
    ' stay within the cap). Death claims remain 100% tax-free without any cap.';

  if (exceedsHighValueCap && exceedsTenPercentSaRule) {
    badgeLabel = 'Taxable Maturity (>₹' + (applicableCap / 100000).toFixed(1).replace('.0', '') + 'L Cap & >10% SA)';
    explanation = `Annual premium exceeds both the ₹${applicableCap.toLocaleString('en-IN')}/yr statutory cap and 10% of Basic Sum Assured. Net maturity gain of ₹${Math.round(estimatedTaxableGain).toLocaleString('en-IN')} is taxable (${isUlip ? 'capital gains u/s 45(1B)' : 'at income-tax slab rates u/s 56(2)(xiii)'}) with 2% TDS on net gain (₹${estimatedTds2Pct.toLocaleString('en-IN')}). Nominee death payout remains 100% tax-free.`;
  } else if (exceedsHighValueCap) {
    badgeLabel = 'Taxable Maturity (>₹' + (applicableCap / 100000).toFixed(1).replace('.0', '') + 'L Annual Cap)';
    explanation = `Annual premium exceeds the ₹${applicableCap.toLocaleString('en-IN')}/yr limit (${LIFE_INSURANCE_TAX_RULES.citation2025Act}). Net maturity gain of ₹${Math.round(estimatedTaxableGain).toLocaleString('en-IN')} is taxable (${isUlip ? 'as capital gains' : 'at your income-tax slab rate — ~₹' + estimatedSlabTax30PctWithCess.toLocaleString('en-IN') + ' at 30% + 4% cess'}) with 2% TDS u/s 194DA (₹${estimatedTds2Pct.toLocaleString('en-IN')}). Death benefit remains 100% tax-free.`;
  } else if (exceedsTenPercentSaRule) {
    badgeLabel = 'Taxable Maturity (Premium > 10% of SA)';
    explanation = `Premium exceeds 10% of Basic Sum Assured (${isSinglePay ? 'standard for single-premium policies' : 'short-PPT high-premium ratio'}). Maturity gain of ₹${Math.round(estimatedTaxableGain).toLocaleString('en-IN')} is taxable at slab rate with 2% TDS on net income component u/s 194DA (₹${estimatedTds2Pct.toLocaleString('en-IN')}). Death benefit remains 100% tax-free.`;
  }

  return {
    isMaturityTaxFree,
    exceedsHighValueCap,
    exceedsTenPercentSaRule,
    applicableCap,
    estimatedTaxableGain,
    estimatedTds2Pct,
    estimatedSlabTax30PctWithCess,
    badgeLabel,
    explanation,
  };
}

/**
 * 3. EPFO STATUTORY WAGE CEILING — Ministry of Labour & Employment Gazette S.O. 5109(E)
 *    Effective 17 September 2026 & EPFO Operational Circular dated 28 September 2026
 */
export const EPFO_STATUTORY_2026 = {
  effectiveDate: '2026-09-17',
  citation:
    'Ministry of Labour & Employment Gazette Notification S.O. 5109(E) (w.e.f. 17 Sep 2026) & EPFO Circular dated 28 Sep 2026',
  sourceUrl: 'https://www.epfindia.gov.in/',
  currentInterestRatePct: 8.25,
  wageCeilingPostSep2026: 25000,
  wageCeilingHistoricalPreSep2026: 15000,
  employeeContributionRate: 0.12, // Max statutory capped = ₹3,000/mo at ₹25k
  employerTotalRate: 0.12,
  employerEpsRate: 0.0833, // Max statutory EPS = ₹2,083/mo at ₹25k (was ₹1,250/mo at ₹15k)
  maxEpsMonthlyPostSep2026: 2083, // Math.round(25000 * 0.0833) = 2083 (₹2,082.50 rounded per EPFO table)
  maxEpsMonthlyPreSep2026: 1250,
  maxEdliMonthlyPostSep2026: 125, // 0.50% of ₹25,000
  maxEdliMonthlyPreSep2026: 75, // 0.50% of ₹15,000
  govtEpsSubsidyWageCap: 15000, // Central Govt 1.16% subsidy remains capped at ₹15,000/mo (₹174/mo)
  taxFreeEmployeeAnnualContributionCap: 250000, // Non-govt employees (₹5,00,000 if no employer contribution)
} as const;

/**
 * 4. HRA EXEMPTION — Rule 279 of Draft/Notified Income-tax Rules, 2026 (notified 20 March 2026,
 *    effective 1 April 2026 for Tax Year 2026–27; replacing Rule 2A of Income-tax Rules, 1962)
 */
export const HRA_STATUTORY_2026 = {
  effectiveDate: '2026-04-01',
  citation:
    'Rule 279 of the Income-tax Rules, 2026 (effective 1 April 2026, Tax Year 2026–27; replacing Rule 2A) read with Section 11 / Old Tax Regime',
  sourceUrl: 'https://incometaxindia.gov.in/',
  metros50PctTaxYear2026_27: [
    'Mumbai',
    'Delhi',
    'Kolkata',
    'Chennai',
    'Bengaluru',
    'Hyderabad',
    'Pune',
    'Ahmedabad',
  ] as const,
  metros50PctHistoricalFY2025_26: ['Mumbai', 'Delhi', 'Kolkata', 'Chennai'] as const,
  nonMetroNotable40PctCities: ['Gurugram', 'Noida', 'Ghaziabad', 'Faridabad', 'Jaipur', 'Kochi', 'Chandigarh'] as const,
  metroRate: 0.50,
  nonMetroRate: 0.40,
  landlordPanAnnualRentThreshold: 100000,
} as const;

/**
 * 5. PERSONAL INCOME TAX — Tax Year 2026–27 (FY 2026–27 / AY 2027–28)
 *    Section 202 of the Income-tax Act, 2025 (formerly Section 115BAC) vs Old Tax Regime
 */
export const INCOME_TAX_2026_27 = {
  citation:
    'Section 202 (Default New Tax Regime), Section 157 (Rebate up to ₹60,000), and Schedule XV (Old Tax Regime deductions) of the Income-tax Act, 2025 — Tax Year 2026–27',
  sourceUrl: 'https://incometaxindia.gov.in/',
  cessRate: 0.04,
  newRegime: {
    standardDeductionSalaried: 75000,
    rebateIncomeCeiling: 1200000, // ₹12,75,000 gross salary for salaried individuals
    maxRebate87A: 60000,
    employerNps80CCD2MaxPctPrivate: 0.14, // 14% of Basic+DA allowed under New Regime
    slabs: [
      { upTo: 400000, rate: 0 },
      { upTo: 800000, rate: 0.05 },
      { upTo: 1200000, rate: 0.10 },
      { upTo: 1600000, rate: 0.15 },
      { upTo: 2000000, rate: 0.20 },
      { upTo: 2400000, rate: 0.25 },
      { upTo: Infinity, rate: 0.30 },
    ],
  },
  oldRegime: {
    standardDeductionSalaried: 50000,
    rebateIncomeCeiling: 500000,
    maxRebate87A: 12500,
    slabsBelow60: [
      { upTo: 250000, rate: 0 },
      { upTo: 500000, rate: 0.05 },
      { upTo: 1000000, rate: 0.20 },
      { upTo: Infinity, rate: 0.30 },
    ],
    slabsSenior60To79: [
      { upTo: 300000, rate: 0 },
      { upTo: 500000, rate: 0.05 },
      { upTo: 1000000, rate: 0.20 },
      { upTo: Infinity, rate: 0.30 },
    ],
    slabsSuperSenior80Plus: [
      { upTo: 500000, rate: 0 },
      { upTo: 1000000, rate: 0.20 },
      { upTo: Infinity, rate: 0.30 },
    ],
  },
} as const;

/**
 * Computes exact slab tax + Section 87A / Section 157 rebate + marginal relief + 4% Health & Education Cess
 * for Tax Year 2026–27 (FY 2026–27).
 */
export function computeIncomeTax2026_27(
  taxableIncome: number,
  age: number,
  regime: 'new' | 'old'
): { slabTax: number; rebate: number; marginalRelief: number; taxAfterRelief: number; cess: number; totalTax: number } {
  const safeIncome = Math.max(0, Math.round(taxableIncome));
  const slabs =
    regime === 'new'
      ? INCOME_TAX_2026_27.newRegime.slabs
      : age >= 80
      ? INCOME_TAX_2026_27.oldRegime.slabsSuperSenior80Plus
      : age >= 60
      ? INCOME_TAX_2026_27.oldRegime.slabsSenior60To79
      : INCOME_TAX_2026_27.oldRegime.slabsBelow60;

  let remaining = safeIncome;
  let prevLimit = 0;
  let slabTax = 0;

  for (const s of slabs) {
    if (remaining <= 0) break;
    const width = s.upTo - prevLimit;
    const chunk = Math.min(remaining, width);
    slabTax += chunk * s.rate;
    remaining -= chunk;
    prevLimit = s.upTo;
  }

  slabTax = Math.round(slabTax);
  let rebate = 0;
  let marginalRelief = 0;

  if (regime === 'old') {
    if (safeIncome <= INCOME_TAX_2026_27.oldRegime.rebateIncomeCeiling) {
      rebate = Math.min(slabTax, INCOME_TAX_2026_27.oldRegime.maxRebate87A);
    }
  } else {
    const ceiling = INCOME_TAX_2026_27.newRegime.rebateIncomeCeiling;
    if (safeIncome <= ceiling) {
      rebate = Math.min(slabTax, INCOME_TAX_2026_27.newRegime.maxRebate87A);
    } else {
      // Statutory Marginal Relief u/s 87A / Section 157 when taxable income slightly exceeds ₹12,00,000:
      // Tax payable cannot exceed the excess income above ₹12,00,000 (up to ~₹12,75,000 taxable income)
      const excessOver12L = safeIncome - ceiling;
      if (slabTax > excessOver12L) {
        marginalRelief = slabTax - excessOver12L;
      }
    }
  }

  const taxAfterRelief = Math.max(0, slabTax - rebate - marginalRelief);
  const cess = Math.round(taxAfterRelief * INCOME_TAX_2026_27.cessRate);
  return {
    slabTax,
    rebate,
    marginalRelief,
    taxAfterRelief,
    cess,
    totalTax: taxAfterRelief + cess,
  };
}

/**
 * 6. CAPITAL GAINS ON EQUITY / EQUITY MUTUAL FUNDS — Finance (No. 2) Act, 2024 & Income-tax Act, 2025
 *    Section 112A -> Section 198 (LTCG) & Section 111A -> Section 196 (STCG)
 */
export const CAPITAL_GAINS_EQUITY_2026 = {
  effectiveDate: '2024-07-23',
  citation: 'Section 198 (formerly Section 112A) & Section 196 (formerly Section 111A) of the Income-tax Act, 2025',
  sourceUrl: 'https://incometaxindia.gov.in/',
  ltcgRate: 0.125, // 12.5% without indexation
  ltcgAnnualExemptionLimit: 125000, // ₹1.25 Lakh per financial year
  stcgRate: 0.20, // 20% for holdings <= 12 months
} as const;

/**
 * 7. SMALL SAVINGS & SURRENDER BENCHMARKS (Q3/Q4 FY 2026–27)
 */
export const SAVINGS_BENCHMARKS_2026 = {
  reviewQuarterLabel: 'Q3 FY 2026–27',
  nextReviewDue: '2026-12-31',
  sourceUrl: 'https://dea.gov.in/',
  irdaiSourceUrl: 'https://irdai.gov.in/',
  ppfRatePct: 7.1,
  ssyRatePct: 8.2,
  scssRatePct: 8.2,
  pomisRatePct: 7.4,
  nscRatePct: 7.7,
  kvpRatePct: 7.5, // 115 months doubling
  irdaiSsvTenYearGsecYieldPct: 6.85, // Reference 10-yr G-Sec yield
  irdaiSsvMaxSpreadBps: 50, // IRDAI Master Circular dated 12 June 2024 allows max +50 bps over 10-yr G-Sec
} as const;
