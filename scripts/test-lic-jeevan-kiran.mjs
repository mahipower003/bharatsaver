import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-jeevan-kiran.ts');
const source = fs.readFileSync(srcPath, 'utf8');
const transpiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;

const mod = { exports: {} };
new Function('exports', 'module', transpiled)(mod.exports, mod);

const {
  calculateJeevanKiran,
  getJeevanKiranTermBounds,
  isValidJeevanKiranSa,
} = mod.exports;

// 1. Term bounds & SA validation
assert.deepEqual(getJeevanKiranTermBounds(18), { minTerm: 10, maxTerm: 40, valid: true });
assert.deepEqual(getJeevanKiranTermBounds(65), { minTerm: 10, maxTerm: 15, valid: true });
assert.equal(isValidJeevanKiranSa(1400000), false);
assert.equal(isValidJeevanKiranSa(1500000), true);
assert.equal(isValidJeevanKiranSa(1550000), false);
assert.equal(isValidJeevanKiranSa(5000000), true);

// 2. Regular Pay maturity, historical GST (4.5% Yr1 + 2.25% Yr2), 0% GST renewals, BTID
const reg = calculateJeevanKiran({
  pptType: 'regular',
  entryAge: 30,
  policyTerm: 25,
  sumAssured: 5000000,
  jeevanKiranBasePremium: 28000,
  pureTermBasePremium: 11500,
  alternativeReturnPct: 7.1,
  inflationPct: 6,
  issueYear: 2024,
  historicalGstYearsPaid: 2,
  riderAnnualPremium: 2500,
});
assert.equal(reg.status, 'WITHDRAWN');
assert.equal(reg.withdrawnDate, '2025-01-01');
assert.equal(reg.totalRopBasePaid, 28000 * 25); // ₹7,00,000
assert.equal(reg.guaranteedMaturityBenefit, 700000); // riders & GST excluded!
assert.equal(reg.totalRiderPaidUnrefunded, 2500 * 25); // ₹62,500
assert.equal(reg.historicalGstPaidUnrefunded, Math.round(28000 * 0.045) + Math.round(28000 * 0.0225)); // 1260 + 630 = 1890
assert.equal(reg.futureGstSavedPerRenewal, 630);
assert.equal(reg.futureGstSavedTotal, 630 * 23); // ₹14,490
assert.equal(reg.loanAvailable, false);
assert.equal(reg.surrenderMinYears, 2);
assert.ok(reg.btidCorpusAtMaturity > reg.guaranteedMaturityBenefit, 'BTID at 7.1% must beat 0% ROP');
assert.ok(reg.realMaturityValue < 200000, '25Y inflation at 6% erodes ₹7L dramatically');
assert.equal(reg.settlementAnnualPrincipalFloor, 140000); // ₹7L / 5 yrs

// 3. Single Premium death floor (125% SP) & upfront BTID
const sg = calculateJeevanKiran({
  pptType: 'single',
  entryAge: 40,
  policyTerm: 20,
  sumAssured: 1500000,
  jeevanKiranBasePremium: 300000,
  pureTermBasePremium: 120000,
  alternativeReturnPct: 10,
  inflationPct: 6,
  issueYear: 2024,
});
assert.equal(sg.guaranteedMaturityBenefit, 300000);
assert.equal(sg.deathMultipleFloor, 375000); // 125% x 3L
assert.equal(sg.historicalGstPaidUnrefunded, Math.round(300000 * 0.045)); // ₹13,500
assert.equal(sg.futureGstSavedTotal, 0);
assert.equal(sg.surrenderMinYears, 0);
assert.equal(sg.btidCorpusAtMaturity, Math.round(180000 * Math.pow(1.1, 20)));

// 4. 5-year settlement with positive interest rate exceeds principal-only floor
const sr = calculateJeevanKiran({
  pptType: 'regular',
  entryAge: 30,
  policyTerm: 20,
  sumAssured: 2500000,
  jeevanKiranBasePremium: 20000,
  pureTermBasePremium: 8000,
  settlementRatePct: 6,
});
assert.ok(sr.settlementAnnualEstWithRate > sr.settlementAnnualPrincipalFloor);
assert.ok(sr.settlementMonthlyEstWithRate * 12 > sr.settlementAnnualPrincipalFloor);

console.log('PASS: all lic-jeevan-kiran.ts unit tests succeeded (WITHDRAWN, GST 4.5%/2.25%->0%, BTID, 5Y settlement, 125% SP)');
