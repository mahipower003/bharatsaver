'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator } from 'lucide-react';

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function NscCalculator() {
  const [investment, setInvestment] = useState<number>(150000);
  const [interestRate, setInterestRate] = useState<number>(7.7);

  const result = useMemo(() => {
    const safePrincipal = Math.max(1000, investment || 1000);
    const safeRate = Math.max(1, Math.min(15, interestRate || 7.7));
    const r = safeRate / 100;

    let balance = safePrincipal;
    const schedule = [];
    for (let yr = 1; yr <= 5; yr++) {
      const interest = balance * r;
      const closing = balance + interest;
      schedule.push({
        year: yr,
        opening: balance,
        interest,
        closing,
        sec80cNote:
          yr === 1
            ? 'Eligible (Principal under 80C)'
            : yr <= 4
              ? 'Eligible (Deemed reinvested under 80C)'
              : 'Not eligible (Paid out & taxable)',
      });
      balance = closing;
    }

    const totalInterest = balance - safePrincipal;
    return {
      safePrincipal,
      safeRate,
      maturityAmount: balance,
      totalInterest,
      schedule,
    };
  }, [investment, interestRate]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              NSC (VIII Issue) Inputs
            </CardTitle>
            <CardDescription>
              5-year fixed tenure, compounded annually. Min ₹1,000, no upper limit.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nsc-amount">Lump-Sum Investment (₹)</Label>
              <Input
                id="nsc-amount"
                type="number"
                min={1000}
                step={10000}
                value={investment}
                onChange={(e) => setInvestment(Number(e.target.value))}
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[50000, 100000, 150000, 500000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setInvestment(amt)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      investment === amt ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-muted'
                    }`}
                  >
                    {formatINR(amt)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nsc-rate">Annual Interest Rate (% p.a.)</Label>
              <Input
                id="nsc-rate"
                type="number"
                min={1}
                max={15}
                step={0.1}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">NSC Maturity Summary (5 Years)</CardTitle>
            <CardDescription>
              Compounded annually at {result.safeRate}% p.a. — zero TDS deducted
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Maturity Amount After 5 Years
              </p>
              <p className="text-3xl font-extrabold text-primary mt-1">{formatINR(result.maturityAmount)}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Invested Principal</p>
                <p className="text-lg font-bold text-foreground mt-1">{formatINR(result.safePrincipal)}</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Total Interest Earned</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                  +{formatINR(result.totalInterest)}
                </p>
              </div>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Under the Old Tax Regime, Year 1 principal plus Years 2–4 reinvested interest qualify for Section 80C
              (within the ₹1.5 Lakh cap). Year 5 interest is taxable without 80C deduction.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Year-Wise NSC Interest &amp; Section 80C Tax Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Year</TableHead>
                  <TableHead>Opening Balance</TableHead>
                  <TableHead>Interest ({result.safeRate}%)</TableHead>
                  <TableHead>Closing Balance</TableHead>
                  <TableHead>Section 80C Status (Old Regime)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.schedule.map((row) => (
                  <TableRow key={row.year}>
                    <TableCell className="font-medium">Year {row.year}</TableCell>
                    <TableCell>{formatINR(row.opening)}</TableCell>
                    <TableCell className="text-emerald-700 dark:text-emerald-400 font-medium">
                      +{formatINR(row.interest)}
                    </TableCell>
                    <TableCell className="font-semibold">{formatINR(row.closing)}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{row.sec80cNote}</TableCell>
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
