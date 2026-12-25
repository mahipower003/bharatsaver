'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Calculator, AlertTriangle } from 'lucide-react';
import { evaluateSection10_10D } from '@/data/statutory-rates';

// Approximate annual tabular base rate per ₹1,000 SA for LIC New Endowment (Plan 714 / 914)
const ENDOWMENT_RATES: Record<number, Record<number, number>> = {
  12: { 20: 84.5, 25: 84.9, 30: 85.6, 35: 86.9, 40: 89.2, 45: 93.1, 50: 99.0 },
  15: { 20: 66.8, 25: 67.3, 30: 68.1, 35: 69.5, 40: 72.1, 45: 76.2, 50: 82.4 },
  20: { 20: 48.2, 25: 48.8, 30: 49.7, 35: 51.4, 40: 54.3, 45: 58.9, 50: 65.5 },
  25: { 20: 37.8, 25: 38.5, 30: 39.6, 35: 41.6, 40: 44.8, 45: 49.9, 50: 56.8 },
  30: { 20: 31.2, 25: 32.0, 30: 33.3, 35: 35.6, 40: 39.2, 45: 44.6, 50: 44.6 },
};

function getRate(age: number, term: number): number {
  const terms = Object.keys(ENDOWMENT_RATES).map(Number).sort((a, b) => a - b);
  const nearestTerm = terms.reduce((p, c) => (Math.abs(c - term) < Math.abs(p - term) ? c : p));
  const map = ENDOWMENT_RATES[nearestTerm];
  const ages = Object.keys(map).map(Number).sort((a, b) => a - b);
  const clamped = Math.max(ages[0], Math.min(ages[ages.length - 1], age));
  for (let i = 0; i < ages.length; i++) {
    if (clamped <= ages[i]) return map[ages[i]];
  }
  return map[ages[ages.length - 1]];
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function LicNewEndowmentCalculator() {
  const [age, setAge] = useState<number>(30);
  const [term, setTerm] = useState<number>(20);
  const [sumAssured, setSumAssured] = useState<number>(500000);
  const [addbRider, setAddbRider] = useState<boolean>(false);

  const result = useMemo(() => {
    const safeAge = Math.max(8, Math.min(55, age || 30));
    const maxTerm = Math.min(35, 75 - safeAge);
    const safeTerm = Math.max(12, Math.min(maxTerm, term || 20));
    const safeSA = Math.max(200000, sumAssured || 200000);

    const baseRate = getRate(safeAge, safeTerm);
    const saRebate = safeSA >= 1000000 ? 2.5 : safeSA >= 500000 ? 1.5 : 0;
    const netRate = Math.max(15, baseRate - saRebate + (addbRider ? 1.0 : 0));

    const annualBase = Math.round((safeSA / 1000) * netRate * 0.98);
    // 0% GST on individual life & rider premiums w.e.f. 22 Sep 2025 (CBIC Notification No. 16/2025)
    const firstYearTotal = annualBase;
    const renewalYearTotal = annualBase;
    const totalPremiumPaid = firstYearTotal + renewalYearTotal * (safeTerm - 1);

    // SRB (~₹38-45/1000) + FAB
    const srbRate = (safeTerm >= 20 ? 42 : safeTerm >= 15 ? 39 : 36) + (safeSA >= 500000 ? 1 : 0);
    const fabRate = safeTerm >= 25 ? 450 : safeTerm >= 20 ? 150 : safeTerm >= 15 ? 50 : 0;
    const totalSrb = (safeSA / 1000) * srbRate * safeTerm;
    const totalFab = (safeSA / 1000) * fabRate;
    const maturityAmount = safeSA + totalSrb + totalFab;
    const minDeathCover = Math.max(safeSA * 1.25, annualBase * 7);
    const taxEval = evaluateSection10_10D({
      annualizedPremium: firstYearTotal,
      basicSumAssured: safeSA,
      totalPremiumPaid,
      projectedMaturityOrPayout: maturityAmount,
    });

    return {
      safeAge,
      safeTerm,
      safeSA,
      firstYearTotal,
      renewalYearTotal,
      totalPremiumPaid,
      srbRate,
      totalSrb,
      totalFab,
      maturityAmount,
      minDeathCover,
      taxEval,
    };
  }, [age, term, sumAssured, addbRider]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calculator className="h-5 w-5 text-primary" />
            LIC New Endowment (Plan 714 / 914) Inputs
          </CardTitle>
          <CardDescription>
            Regular-pay endowment plan: Policy Term equals Premium Paying Term (12–35 years).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ne-age">Age (8–55 Yrs)</Label>
              <Input
                id="ne-age"
                type="number"
                min={8}
                max={55}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ne-term">Policy Term (12–35 Yrs)</Label>
              <Input
                id="ne-term"
                type="number"
                min={12}
                max={Math.min(35, 75 - Math.max(8, Math.min(55, age || 30)))}
                value={term}
                onChange={(e) => setTerm(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ne-sa">Basic Sum Assured (Min ₹2,00,000)</Label>
            <Input
              id="ne-sa"
              type="number"
              min={200000}
              step={50000}
              value={sumAssured}
              onChange={(e) => setSumAssured(Number(e.target.value))}
            />
          </div>

          <label className="flex items-center gap-2 text-sm cursor-pointer pt-1">
            <Checkbox checked={addbRider} onCheckedChange={(c) => setAddbRider(Boolean(c))} />
            <span>Include Accidental Death &amp; Disability Benefit (ADDB) Rider</span>
          </label>
        </CardContent>
      </Card>

      <Card className="bg-muted/30 border-primary/20">
        <CardHeader>
          <CardTitle className="text-lg">Estimated Premium &amp; Maturity</CardTitle>
          <CardDescription>
            Age {result.safeAge} | Term &amp; PPT: {result.safeTerm} Years
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-background p-3.5 border">
              <p className="text-xs text-muted-foreground">1st Year Premium (0% GST)</p>
              <p className="text-xl font-bold text-primary mt-1">{formatINR(result.firstYearTotal)}</p>
              <p className="text-xs text-muted-foreground mt-0.5">~{formatINR(result.firstYearTotal / 12)}/mo</p>
            </div>
            <div className="rounded-lg bg-background p-3.5 border">
              <p className="text-xs text-muted-foreground">2nd+ Year Premium (0% GST)</p>
              <p className="text-xl font-bold text-foreground mt-1">{formatINR(result.renewalYearTotal)}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Total Paid: {formatINR(result.totalPremiumPaid)}</p>
            </div>
            <div className="rounded-lg bg-background p-3.5 border">
              <p className="text-xs text-muted-foreground">Vested SRB + FAB (at ₹{result.srbRate}/1k)</p>
              <p className="text-lg font-bold text-foreground mt-1">{formatINR(result.totalSrb + result.totalFab)}</p>
            </div>
            <div className="rounded-lg bg-background p-3.5 border">
              <p className="text-xs text-muted-foreground">Base Death Cover (125% SA)</p>
              <p className="text-lg font-bold text-foreground mt-1">{formatINR(result.minDeathCover)}</p>
            </div>
          </div>

          <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 text-center">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {result.taxEval.isMaturityTaxFree
                ? `Estimated Maturity (Year ${result.safeTerm} · Sec 10(10D) Eligible)`
                : `Estimated Maturity (Year ${result.safeTerm} · Taxable Gain)`}
            </p>
            <p className="text-3xl font-extrabold text-primary mt-1">{formatINR(result.maturityAmount)}</p>
          </div>

          <div className="rounded-lg border p-3 text-xs text-muted-foreground space-y-1">
            {!result.taxEval.isMaturityTaxFree && (
              <p className="text-amber-700 dark:text-amber-300 font-medium flex items-start gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>{result.taxEval.explanation}</span>
              </p>
            )}
            <p>
              <strong>Tax Note:</strong> 0% GST w.e.f. 22 Sep 2025. Section 80C / Sec 123 deduction (up to ₹1.5L/yr) applies under the <strong>Old Tax Regime only</strong>; Section 10(10D) / Sec 11 tax-free maturity requires aggregate non-ULIP premiums ≤ ₹5,00,000/yr and ≤ 10% of Sum Assured.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
