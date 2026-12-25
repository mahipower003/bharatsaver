'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator } from 'lucide-react';

// Approximate annual tabular base premium per ₹1,000 SA for LIC Jeevan Tarun (Plan 734 / 834)
// Term = 25 - Child Age, PPT = 20 - Child Age
const BASE_RATES_BY_OPTION: Record<string, Record<number, number>> = {
  '1': { 0: 42.5, 3: 50.8, 5: 57.6, 8: 71.2, 10: 84.5, 12: 103.8 }, // 0% SB, 100% Maturity
  '2': { 0: 44.1, 3: 52.6, 5: 59.8, 8: 73.9, 10: 87.6, 12: 107.4 }, // 5% SB, 75% Maturity
  '3': { 0: 45.8, 3: 54.6, 5: 62.1, 8: 76.8, 10: 90.9, 12: 111.2 }, // 10% SB, 50% Maturity
  '4': { 0: 47.6, 3: 56.8, 5: 64.5, 8: 79.8, 10: 94.3, 12: 115.1 }, // 15% SB, 25% Maturity
};

const SURVIVAL_OPTIONS = [
  { id: '1', label: 'Option 1: 0% Survival Benefit (100% SA + Bonus at Age 25)', sbPct: 0, matPct: 100 },
  { id: '2', label: 'Option 2: 5% SA/yr (Ages 20–24) + 75% SA + Bonus at Age 25', sbPct: 5, matPct: 75 },
  { id: '3', label: 'Option 3: 10% SA/yr (Ages 20–24) + 50% SA + Bonus at Age 25', sbPct: 10, matPct: 50 },
  { id: '4', label: 'Option 4: 15% SA/yr (Ages 20–24) + 25% SA + Bonus at Age 25', sbPct: 15, matPct: 25 },
];

function getRateForAge(childAge: number, optionId: string): number {
  const map = BASE_RATES_BY_OPTION[optionId] || BASE_RATES_BY_OPTION['2'];
  const ages = Object.keys(map).map(Number).sort((a, b) => a - b);
  const clamped = Math.max(ages[0], Math.min(ages[ages.length - 1], childAge));
  for (let i = 0; i < ages.length; i++) {
    if (clamped <= ages[i]) return map[ages[i]];
  }
  return map[ages[ages.length - 1]];
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function LicJeevanTarunCalculator() {
  const [childAge, setChildAge] = useState<number>(4);
  const [sumAssured, setSumAssured] = useState<number>(1000000);
  const [optionId, setOptionId] = useState<string>('2');
  const [pwbRider, setPwbRider] = useState<boolean>(true);

  const result = useMemo(() => {
    const safeAge = Math.max(0, Math.min(12, childAge || 0));
    const policyTerm = 25 - safeAge;
    const ppt = 20 - safeAge;
    const safeSA = Math.max(200000, sumAssured || 200000);
    const selectedOpt = SURVIVAL_OPTIONS.find((o) => o.id === optionId) || SURVIVAL_OPTIONS[1];

    const baseRate = getRateForAge(safeAge, optionId);
    const saRebate = safeSA >= 1000000 ? 2.5 : safeSA >= 500000 ? 1.5 : 0;
    const pwbRate = pwbRider ? 1.8 : 0;
    const netRate = Math.max(15, baseRate - saRebate + pwbRate);

    const annualBase = Math.round((safeSA / 1000) * netRate * 0.98);
    // 0% GST on eligible individual life insurance policies effective 22 September 2025
    const firstYearPremium = annualBase;
    const renewalPremium = annualBase;
    const totalPremiumPaid = firstYearPremium + renewalPremium * Math.max(0, ppt - 1);

    // Survival benefits (ages 20, 21, 22, 23, 24)
    const annualSurvivalBenefit = (safeSA * selectedOpt.sbPct) / 100;
    const totalSurvivalBenefits = annualSurvivalBenefit * 5;

    // Bonus rates for Plan 734/834 (~₹43-47/1000 SRB + FAB)
    const srbRate = (policyTerm >= 20 ? 46 : 42) + (safeSA >= 500000 ? 1 : 0);
    const fabRate = policyTerm >= 20 ? 350 : policyTerm >= 15 ? 150 : 0;
    const totalSrb = (safeSA / 1000) * srbRate * policyTerm;
    const totalFab = (safeSA / 1000) * fabRate;

    const maturityBase = (safeSA * selectedOpt.matPct) / 100;
    const maturityPayoutAt25 = maturityBase + totalSrb + totalFab;
    const totalAllPayouts = totalSurvivalBenefits + maturityPayoutAt25;

    return {
      safeAge,
      policyTerm,
      ppt,
      safeSA,
      selectedOpt,
      firstYearPremium,
      renewalPremium,
      totalPremiumPaid,
      annualSurvivalBenefit,
      totalSurvivalBenefits,
      maturityBase,
      totalSrb,
      totalFab,
      maturityPayoutAt25,
      totalAllPayouts,
    };
  }, [childAge, sumAssured, optionId, pwbRider]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              Jeevan Tarun (Plan 734 / 834) Inputs
            </CardTitle>
            <CardDescription>
              Active Plan 734 (<strong>UIN: 512N299V03</strong>) · Matures at child&apos;s age <strong>25</strong>; premiums stop at age <strong>20</strong>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="jt-age">Child&apos;s Age (0–12 Yrs)</Label>
                <Input
                  id="jt-age"
                  type="number"
                  min={0}
                  max={12}
                  value={childAge}
                  onChange={(e) => setChildAge(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jt-sa">Basic Sum Assured (Min ₹2L)</Label>
                <Input
                  id="jt-sa"
                  type="number"
                  min={200000}
                  step={50000}
                  value={sumAssured}
                  onChange={(e) => setSumAssured(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="rounded-lg bg-muted/50 px-3 py-2 text-sm flex justify-between">
              <span>Term: <strong>{result.policyTerm} yrs</strong></span>
              <span>PPT: <strong>{result.ppt} yrs</strong> (5 premium-free yrs)</span>
            </div>

            <div className="space-y-2">
              <Label htmlFor="jt-option">Survival Benefit Option (Ages 20–24)</Label>
              <Select value={optionId} onValueChange={setOptionId}>
                <SelectTrigger id="jt-option">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SURVIVAL_OPTIONS.map((opt) => (
                    <SelectItem key={opt.id} value={opt.id}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <label className="flex items-center gap-2 text-sm cursor-pointer pt-1">
              <Checkbox checked={pwbRider} onCheckedChange={(c) => setPwbRider(Boolean(c))} />
              <span>Include Premium Waiver Benefit (PWB) Rider for Parent</span>
            </label>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">Premium &amp; Payout Summary</CardTitle>
            <CardDescription>
              Child Age {result.safeAge} | Pay till Age 20 | Matures at Age 25
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">1st Year Annual Premium (0% GST)</p>
                <p className="text-xl font-bold text-primary mt-1">{formatINR(result.firstYearPremium)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">~{formatINR(result.firstYearPremium / 12)}/mo</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">2nd+ Year Premium (0% GST)</p>
                <p className="text-xl font-bold text-foreground mt-1">{formatINR(result.renewalPremium)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Total Paid: {formatINR(result.totalPremiumPaid)}</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">College Payout (Ages 20–24)</p>
                <p className="text-lg font-bold text-foreground mt-1">
                  {result.annualSurvivalBenefit > 0 ? `${formatINR(result.annualSurvivalBenefit)}/yr` : '₹0 (Option 1)'}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">5-yr total: {formatINR(result.totalSurvivalBenefits)}</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Maturity at Age 25</p>
                <p className="text-lg font-bold text-foreground mt-1">{formatINR(result.maturityPayoutAt25)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{result.selectedOpt.matPct}% SA + Bonus + FAB</p>
              </div>
            </div>

            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Combined Tax-Free Payout (Ages 20–25)
              </p>
              <p className="text-3xl font-extrabold text-primary mt-1">{formatINR(result.totalAllPayouts)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Compare All 4 Jeevan Tarun Payout Options (for {formatINR(result.safeSA)} SA)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Option</TableHead>
                  <TableHead>Ages 20–24 (Yearly)</TableHead>
                  <TableHead>5-Yr Survival Total</TableHead>
                  <TableHead>At Age 25 (Maturity Base + Bonus)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {SURVIVAL_OPTIONS.map((opt) => {
                  const sbYr = (result.safeSA * opt.sbPct) / 100;
                  const matAt25 = (result.safeSA * opt.matPct) / 100 + result.totalSrb + result.totalFab;
                  return (
                    <TableRow key={opt.id} className={opt.id === optionId ? 'bg-primary/5 font-medium' : ''}>
                      <TableCell>Option {opt.id}</TableCell>
                      <TableCell>{opt.sbPct}% ({formatINR(sbYr)}/yr)</TableCell>
                      <TableCell>{formatINR(sbYr * 5)}</TableCell>
                      <TableCell>{opt.matPct}% SA + Bonus = <strong>{formatINR(matAt25)}</strong></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
