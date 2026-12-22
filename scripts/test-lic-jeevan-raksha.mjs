import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.resolve('src/lib/lic-jeevan-raksha.ts');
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
  calculateJeevanRaksha,
  getJrTermBounds,
  isValidJrSa,
} = mod.exports;

// 1. SA multiples: ₹5L–₹7L in ₹50k steps, >₹7L–₹24L in ₹1L steps
assert.equal(isValidJrSa(450000), false);
assert.equal(isValidJrSa(500000), true);
assert.equal(isValidJrSa(650000), true);
assert.equal(isValidJrSa(750000), false); // > ₹7L requires ₹1L steps!
assert.equal(isValidJrSa(1000000), true);
assert.equal(isValidJrSa(2400000), true);
assert.equal(isValidJrSa(2500000), false); // cap is ₹24L!

// 2. Term bounds & entry/maturity caps (18-45 entry, 33-60 maturity)
assert.deepEqual(getJrTermBounds(18, 'regular'), { minTerm: 15, maxTerm: 42, valid: true });
assert.deepEqual(getJrTermBounds(45, 'regular'), { minTerm: 15, maxTerm: 15, valid: true });
assert.deepEqual(getJrTermBounds(45, 'limited15'), { minTerm: 20, maxTerm: 15, valid: false });

// 3. Online sale rebate: 7.50% (Reg/Ltd) & 3.00% (Single)
const onReg = calculateJeevanRaksha({
  entryAge: 30,
  pptType: 'regular',
  policyTerm: 25,
  sumAssured: 1000000,
  channel: 'online',
  offlineTabularPremium: 6000,
});
assert.equal(onReg.onlineRebatePct, 7.5);
assert.equal(onReg.onlineRebateSavingsPerYr, 450);
assert.equal(onReg.annualBaseAfterRebate, 5550);
assert.equal(onReg.onlineRebateSavingsTotal, 450 * 25); // ₹11,250
assert.equal(onReg.gstAmount, 0);
assert.equal(onReg.riderAllowed, true);
assert.equal(onReg.riderMaxSaBy3xRule, 3000000); // 3x ₹10L
assert.equal(onReg.riderMaxAnnualPremium, Math.round(5550 * 0.3));
assert.equal(onReg.urpvMinYearsPaid, null);

const onSingle = calculateJeevanRaksha({
  entryAge: 30,
  pptType: 'single',
  policyTerm: 20,
  sumAssured: 2400000,
  channel: 'online',
  mode: 'half-yearly', // must coerce to yearly
  offlineTabularPremium: 80000,
});
assert.equal(onSingle.mode, 'yearly');
assert.equal(onSingle.onlineRebatePct, 3);
assert.equal(onSingle.annualBaseAfterRebate, 77600);
assert.equal(onSingle.riderAllowed, false);
assert.equal(onSingle.deathMultipleFloor, Math.round(77600 * 1.25));
assert.equal(onSingle.urpvMinYearsPaid, 0);

// 4. Half-yearly loading (+2% / 2) & installment gate (₹5k M)
const hy = calculateJeevanRaksha({
  entryAge: 30,
  pptType: 'limited10',
  policyTerm: 25,
  sumAssured: 500000,
  channel: 'offline',
  mode: 'half-yearly',
  offlineTabularPremium: 5000,
  installmentYears: 15,
  installmentFreq: 'monthly',
});
assert.equal(hy.installmentPremium, Math.round((5000 * 1.02) / 2)); // ₹2,550
assert.equal(hy.urpvMinYearsPaid, 3);
assert.equal(hy.installmentResult.principalPerInstallment, Math.round(500000 / 180)); // ₹2,778 < ₹5,000!
assert.equal(hy.installmentResult.eligible, false);

const okInst = calculateJeevanRaksha({
  entryAge: 30,
  pptType: 'regular',
  policyTerm: 25,
  sumAssured: 2400000,
  channel: 'offline',
  offlineTabularPremium: 12000,
  installmentYears: 10,
  installmentFreq: 'monthly',
});
assert.equal(okInst.installmentResult.principalPerInstallment, 20000);
assert.equal(okInst.installmentResult.eligible, true);

console.log('PASS: all lic-jeevan-raksha.ts unit tests succeeded (SA steps, 7.5%/3% rebate, 3x rider, HY +2%, inst gate)');
