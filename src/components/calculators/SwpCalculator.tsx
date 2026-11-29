'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, AlertTriangle, CheckCircle2 } from 'lucide-react';

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function SwpCalculator() {
  const [corpus, setCorpus] = useState<number>(5000000);
  const [monthlyWithdrawal, setMonthlyWithdrawal] = useState<number>(35000);
  const [expectedReturn, setExpectedReturn] = useState<number>(9.0);
  const [inflationStepUp, setInflationStepUp] = useState<number>(5.0);
  const [tenureYears, setTenureYears] = useState<number>(20);

  const result = useMemo(() => {
    const safeCorpus = Math.max(100000, corpus || 100000);
    const safeStartWithdrawal = Math.max(1000, monthlyWithdrawal || 1000);
    const annualRate = Math.max(1, Math.min(20, expectedReturn || 9)) / 100;
    const monthlyRate = Math.pow(1 + annualRate, 1 / 12) - 1;
    const stepUp = Math.max(0, Math.min(15, inflationStepUp || 0)) / 100;
    const safeYears = Math.max(1, Math.min(40, tenureYears || 20));

    let balance = safeCorpus;
    let totalWithdrawn = 0;
    let depletedYear: number | null = null;
    const yearlyRows: { year: number; monthlyAmt: number; yearlyWithdrawn: number; closingBalance: number }[] = [];

    for (let yr = 1; yr <= safeYears; yr++) {
      const currentMonthly = safeStartWithdrawal * Math.pow(1 + stepUp, yr - 1);
      let yrWithdrawn = 0;

      for (let m = 1; m <= 12; m++) {
        if (balance <= 0) break;
        balance = balance * (1 + monthlyRate);
        const actualPull = Math.min(balance, currentMonthly);
        balance -= actualPull;
        yrWithdrawn += actualPull;
        totalWithdrawn += actualPull;
        if (balance <= 0 && depletedYear === null) {
          depletedYear = yr;
        }
      }

      if (yr === 1 || yr % 5 === 0 || yr === safeYears || depletedYear === yr) {
        yearlyRows.push({
          year: yr,
          monthlyAmt: currentMonthly,
          yearlyWithdrawn: yrWithdrawn,
          closingBalance: Math.max(0, balance),
        });
      }
      if (balance <= 0) break;
    }

    const totalGainEarned = Math.max(0, balance + totalWithdrawn - safeCorpus);

    return {
      safeCorpus,
      safeYears,
      finalBalance: Math.max(0, balance),
      totalWithdrawn,
      totalGainEarned,
      depletedYear,
      yearlyRows,
    };
  }, [corpus, monthlyWithdrawal, expectedReturn, inflationStepUp, tenureYears]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              SWP Withdrawal Inputs
            </CardTitle>
            <CardDescription>
              Test whether your mutual fund corpus survives rising monthly withdrawals.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="swp-corpus">Starting Corpus (₹)</Label>
                <Input
                  id="swp-corpus"
                  type="number"
                  min={100000}
                  step={100000}
                  value={corpus}
                  onChange={(e) => setCorpus(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="swp-monthly">Monthly Withdrawal (₹)</Label>
                <Input
                  id="swp-monthly"
                  type="number"
                  min={1000}
                  step={2500}
                  value={monthlyWithdrawal}
                  onChange={(e) => setMonthlyWithdrawal(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label htmlFor="swp-ret">Return (% p.a.)</Label>
                <Input
                  id="swp-ret"
                  type="number"
                  min={1}
                  max={20}
                  step={0.5}
                  value={expectedReturn}
                  onChange={(e) => setExpectedReturn(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="swp-inf">Inflation Hike (%)</Label>
                <Input
                  id="swp-inf"
                  type="number"
                  min={0}
                  max={15}
                  step={0.5}
                  value={inflationStepUp}
                  onChange={(e) => setInflationStepUp(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="swp-yrs">Tenure (Yrs)</Label>
                <Input
                  id="swp-yrs"
                  type="number"
                  min={1}
                  max={40}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">SWP Projection ({result.safeYears} Years)</CardTitle>
            <CardDescription>
              {inflationStepUp > 0
                ? `Monthly withdrawal steps up by ${inflationStepUp}% every year`
                : 'Flat monthly withdrawal (0% inflation step-up)'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.depletedYear ? (
              <div className="rounded-xl border border-red-500/40 bg-red-50/70 dark:bg-red-950/30 p-4 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm text-red-800 dark:text-red-300">
                    Corpus Runs Out in Year {result.depletedYear}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Reduce your starting withdrawal or inflation step-up so your money lasts all {result.safeYears} years.
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm text-emerald-800 dark:text-emerald-300">
                    Corpus Survives All {result.safeYears} Years
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Remaining balance after {result.safeYears} years: <strong>{formatINR(result.finalBalance)}</strong>
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg bg-background p-3 border">
                <p className="text-xs text-muted-foreground">Starting Corpus</p>
                <p className="text-base font-bold mt-0.5">{formatINR(result.safeCorpus)}</p>
              </div>
              <div className="rounded-lg bg-background p-3 border">
                <p className="text-xs text-muted-foreground">Total Withdrawn</p>
                <p className="text-base font-bold text-primary mt-0.5">{formatINR(result.totalWithdrawn)}</p>
              </div>
              <div className="rounded-lg bg-background p-3 border">
                <p className="text-xs text-muted-foreground">Remaining Balance</p>
                <p className="text-base font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                  {formatINR(result.finalBalance)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">SWP Withdrawal &amp; Corpus Milestones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Year</TableHead>
                  <TableHead>Monthly Payout</TableHead>
                  <TableHead>Withdrawn in Year</TableHead>
                  <TableHead>Closing Corpus</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.yearlyRows.map((row) => (
                  <TableRow key={row.year}>
                    <TableCell className="font-medium">Year {row.year}</TableCell>
                    <TableCell>{formatINR(row.monthlyAmt)}/mo</TableCell>
                    <TableCell>{formatINR(row.yearlyWithdrawn)}</TableCell>
                    <TableCell className="font-semibold text-primary">{formatINR(row.closingBalance)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
