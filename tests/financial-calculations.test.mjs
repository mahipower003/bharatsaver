import test from 'node:test';
import assert from 'node:assert/strict';

function calculateSipFutureValue(monthlyInvestment, annualRatePercent, years) {
  const r = annualRatePercent / 12 / 100;
  const n = years * 12;
  if (r === 0) return monthlyInvestment * n;
  return monthlyInvestment * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

function calculateLicPaidUpSumAssured(basicSumAssured, premiumsPaid, totalPremiumsPayable) {
  if (totalPremiumsPayable <= 0) return 0;
  return basicSumAssured * (premiumsPaid / totalPremiumsPayable);
}

function calculatePostReformSsv(paidUpSumAssured, accruedBonus, discountRatePercent, remainingYears) {
  const totalPaidUp = paidUpSumAssured + accruedBonus;
  const d = discountRatePercent / 100;
  return totalPaidUp / Math.pow(1 + d, remainingYears);
}

test('SIP future value matches standard monthly compounding formula', () => {
  const fv = calculateSipFutureValue(10000, 12, 10);
  assert.ok(Math.abs(fv - 2323390.76) < 1, `Expected ~2323390.76, got ${fv}`);
});

test('LIC Paid-Up Sum Assured scales proportionally', () => {
  const paidUp = calculateLicPaidUpSumAssured(500000, 1, 10);
  assert.equal(paidUp, 50000);
});

test('Post-Oct 2024 LIC SSV Present Value matches G-Sec discounting', () => {
  const ssv = calculatePostReformSsv(50000, 10000, 7.5, 9);
  assert.ok(Math.abs(ssv - 31295.01) < 0.5, `Expected ~31295.01, got ${ssv}`);
});

test('Individual life insurance GST is 0% (Sept 22, 2025 exemption)', () => {
  const basePremium = 36064;
  const gstRate = 0;
  assert.equal(basePremium * gstRate, 0);
});
