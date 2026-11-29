'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, AlertTriangle } from 'lucide-react';

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function ScssCalculator() {
  const [deposit, setDeposit] = useState<number>(1500000);
  const [interestRate, setInterestRate] = useState<number>(8.2);
  const [extend3Years, setExtend3Years] = useState<boolean>(false);

  const result = useMemo(() => {
    const safeDeposit = Math.max(1000, Math.min(3000000, deposit || 1000));
    const safeRate = Math.max(1, Math.min(15, interestRate || 8.2));
    const tenureYears = extend3Years ? 8 : 5;
    const totalQuarters = tenureYears * 4;

    const annualInterest = (safeDeposit * safeRate) / 100;
    const quarterlyPayout = annualInterest / 4;
    const totalInterest = annualInterest * tenureYears;
    const totalPayout = safeDeposit + totalInterest;
    const exceedsTdsThreshold = annualInterest > 100000;

    return {
      safeDeposit,
      safeRate,
      tenureYears,
      totalQuarters,
      annualInterest,
      quarterlyPayout,
      totalInterest,
      totalPayout,
      exceedsTdsThreshold,
    };
  }, [deposit, interestRate, extend3Years]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              SCSS Deposit Inputs
            </CardTitle>
            <CardDescription>
              Invest ₹1,000 to ₹30,00,000 (in multiples of ₹1,000). Interest is paid every quarter.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="scss-deposit">Deposit Amount (Max ₹30,00,000)</Label>
              <Input
                id="scss-deposit"
                type="number"
                min={1000}
                max={3000000}
                step={50000}
                value={deposit}
                onChange={(e) => setDeposit(Number(e.target.value))}
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[500000, 1000000, 1500000, 3000000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setDeposit(amt)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      deposit === amt ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-muted'
                    }`}
                  >
                    ₹{amt / 100000} Lakh
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="scss-rate">Annual Interest Rate (% p.a.)</Label>
              <Input
                id="scss-rate"
                type="number"
                min={1}
                max={15}
                step={0.1}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
              />
            </div>

            <label className="flex items-center gap-2 text-sm cursor-pointer pt-1">
              <Checkbox checked={extend3Years} onCheckedChange={(c) => setExtend3Years(Boolean(c))} />
              <span>Extend account by 3 years after maturity (Total 8 Years)</span>
            </label>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">Quarterly Income &amp; Maturity Summary</CardTitle>
            <CardDescription>
              Paid on 1st April, 1st July, 1st October &amp; 1st January
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Quarterly Interest Payout
              </p>
              <p className="text-3xl font-extrabold text-primary mt-1">{formatINR(result.quarterlyPayout)}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Yearly Interest: <strong>{formatINR(result.annualInterest)}</strong> (~{formatINR(result.annualInterest / 12)}/mo equivalent)
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Total Interest ({result.tenureYears} Yrs)</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                  {formatINR(result.totalInterest)}
                </p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Total Cashflow (Principal + Interest)</p>
                <p className="text-lg font-bold text-foreground mt-1">{formatINR(result.totalPayout)}</p>
              </div>
            </div>

            {result.exceedsTdsThreshold && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-50/60 dark:bg-amber-950/30 p-3 text-xs flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Annual interest ({formatINR(result.annualInterest)}) crosses the ₹1,00,000 senior citizen TDS limit.
                  Submit <strong>Form 15H</strong> if your total taxable income is below the tax exemption limit.
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">SCSS Payout Comparison by Deposit Slab (at {result.safeRate}% p.a.)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Deposit Amount</TableHead>
                  <TableHead>Quarterly Payout</TableHead>
                  <TableHead>Yearly Interest</TableHead>
                  <TableHead>5-Year Total Interest</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[500000, 1000000, 1500000, 2000000, 3000000].map((amt) => {
                  const yr = (amt * result.safeRate) / 100;
                  return (
                    <TableRow key={amt} className={amt === result.safeDeposit ? 'bg-primary/5 font-medium' : ''}>
                      <TableCell>{formatINR(amt)}</TableCell>
                      <TableCell className="text-primary font-semibold">{formatINR(yr / 4)}</TableCell>
                      <TableCell>{formatINR(yr)}</TableCell>
                      <TableCell>{formatINR(yr * 5)}</TableCell>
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
