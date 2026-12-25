'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, AlertTriangle } from 'lucide-react';
import { evaluateSection10_10D } from '@/data/statutory-rates';

// Approximate annual tabular premium per ₹1,000 SA for LIC New Money Back 20 Years (Plan 720 / 920)
// Fixed Term: 20 Years, Fixed PPT: 15 Years
const MONEY_BACK_20_RATES: Record<number, number> = {
  13: 75.2, 20: 76.1, 25: 76.8, 30: 77.9, 35: 79.8, 40: 82.9, 45: 87.8, 50: 94.5,
};

function getRate(age: number): number {
  const ages = Object.keys(MONEY_BACK_20_RATES).map(Number).sort((a, b) => a - b);
  const clamped = Math.max(ages[0], Math.min(ages[ages.length - 1], age));
  for (let i = 0; i < ages.length; i++) {
    if (clamped <= ages[i]) return MONEY_BACK_20_RATES[ages[i]];
  }
  return MONEY_BACK_20_RATES[ages[ages.length - 1]];
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function LicMoneyBack20Calculator() {
  const [age, setAge] = useState<number>(30);
  const [sumAssured, setSumAssured] = useState<number>(500000);

  const result = useMemo(() => {
    const safeAge = Math.max(13, Math.min(50, age || 30));
    const safeSA = Math.max(200000, sumAssured || 200000);
    const term = 20;
    const ppt = 15;

    const baseRate = getRate(safeAge);
    const saRebate = safeSA >= 1000000 ? 2.5 : safeSA >= 500000 ? 1.5 : 0;
    const netRate = Math.max(20, baseRate - saRebate);

    const annualBase = Math.round((safeSA / 1000) * netRate * 0.98);
    // 0% GST on individual life policies w.e.f. 22 Sep 2025 (CBIC Notification No. 16/2025)
    const firstYearTotal = annualBase;
    const renewalYearTotal = annualBase;
    const totalPremiumPaid = firstYearTotal + renewalYearTotal * (ppt - 1);

    // Survival Benefits: 20% at Yr 5, 20% at Yr 10, 20% at Yr 15
    const survivalPayoutEach = safeSA * 0.2;
    const totalSurvival = survivalPayoutEach * 3; // 60% of Basic SA

    // Maturity at Year 20: 40% of Basic SA + SRB (~₹39/1000 * 20 yrs) + FAB (~₹150/1000)
    const maturityBase = safeSA * 0.4;
    const srbRate = 39 + (safeSA >= 500000 ? 1 : 0);
    const totalSrb = (safeSA / 1000) * srbRate * term;
    const totalFab = (safeSA / 1000) * 150;
    const maturityAt20 = maturityBase + totalSrb + totalFab;
    const totalAllPayouts = totalSurvival + maturityAt20;
    const taxEval = evaluateSection10_10D({
      annualizedPremium: firstYearTotal,
      basicSumAssured: safeSA * 1.25, // Death Sum Assured on Plan 720 is 125% of Basic SA
      totalPremiumPaid,
      projectedMaturityOrPayout: totalAllPayouts,
    });

    return {
      safeAge,
      safeSA,
      firstYearTotal,
      renewalYearTotal,
      totalPremiumPaid,
      survivalPayoutEach,
      totalSurvival,
      maturityBase,
      totalSrb,
      totalFab,
      maturityAt20,
      totalAllPayouts,
      taxEval,
    };
  }, [age, sumAssured]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              LIC Money Back 20 Yrs (Plan 720 / 920)
            </CardTitle>
            <CardDescription>
              Fixed 20-year term with <strong>15-year PPT</strong> (last 5 years premium-free).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mb-age">Entry Age (13–50 Yrs)</Label>
              <Input
                id="mb-age"
                type="number"
                min={13}
                max={50}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mb-sa">Basic Sum Assured (Min ₹2,00,000)</Label>
              <Input
                id="mb-sa"
                type="number"
                min={200000}
                step={50000}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value))}
              />
            </div>

            <div className="rounded-lg bg-muted/50 px-3 py-2 text-sm flex justify-between">
              <span>Term: <strong>20 Years</strong></span>
              <span>Pay Premiums: <strong>15 Years</strong></span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">Premium &amp; Payout Summary</CardTitle>
            <CardDescription>
              60% paid in 3 survival installments + 40% &amp; bonuses at Year 20
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">1st Year Premium (0% GST)</p>
                <p className="text-xl font-bold text-primary mt-1">{formatINR(result.firstYearTotal)}</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">2nd+ Year Premium (0% GST)</p>
                <p className="text-xl font-bold text-foreground mt-1">{formatINR(result.renewalYearTotal)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Total Paid: {formatINR(result.totalPremiumPaid)}</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Each Money-Back (Yrs 5, 10, 15)</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                  {formatINR(result.survivalPayoutEach)}
                </p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Year 20 Maturity (40% + Bonus)</p>
                <p className="text-lg font-bold text-foreground mt-1">{formatINR(result.maturityAt20)}</p>
              </div>
            </div>

            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {result.taxEval.isMaturityTaxFree
                  ? 'Total Cashflow (Survival + Maturity · Sec 10(10D) Eligible)'
                  : 'Total Cashflow (Survival + Maturity · Taxable · Fails Sec 10(10D))'}
              </p>
              <p className="text-3xl font-extrabold text-primary mt-1">{formatINR(result.totalAllPayouts)}</p>
            </div>

            {!result.taxEval.isMaturityTaxFree && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-50/60 dark:bg-amber-950/30 p-3 text-xs flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{result.taxEval.explanation}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">20-Year Money Back Payout Schedule</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Milestone</TableHead>
                <TableHead>Payout Rule</TableHead>
                <TableHead>Estimated Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">End of Year 5</TableCell>
                <TableCell>20% of Basic Sum Assured (Survival Benefit 1)</TableCell>
                <TableCell className="font-semibold text-emerald-700 dark:text-emerald-400">{formatINR(result.survivalPayoutEach)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">End of Year 10</TableCell>
                <TableCell>20% of Basic Sum Assured (Survival Benefit 2)</TableCell>
                <TableCell className="font-semibold text-emerald-700 dark:text-emerald-400">{formatINR(result.survivalPayoutEach)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">End of Year 15</TableCell>
                <TableCell>20% of Basic Sum Assured (Survival Benefit 3 + Last Premium Year)</TableCell>
                <TableCell className="font-semibold text-emerald-700 dark:text-emerald-400">{formatINR(result.survivalPayoutEach)}</TableCell>
              </TableRow>
              <TableRow className="bg-primary/5 font-bold">
                <TableCell>End of Year 20 (Maturity)</TableCell>
                <TableCell>40% SA ({formatINR(result.maturityBase)}) + Bonus ({formatINR(result.totalSrb + result.totalFab)})</TableCell>
                <TableCell className="text-primary">{formatINR(result.maturityAt20)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
