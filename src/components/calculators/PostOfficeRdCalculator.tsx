'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Landmark, Info } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

function formatINR(val: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function PostOfficeRdCalculator() {
  const [monthlyDeposit, setMonthlyDeposit] = useState<number>(5000);
  const [tenureYears, setTenureYears] = useState<number>(5);
  const [interestRate, setInterestRate] = useState<number>(6.7);

  const results = useMemo(() => {
    const p = Math.max(100, Math.round((Number.isFinite(monthlyDeposit) ? monthlyDeposit : 5000) / 10) * 10);
    const years = tenureYears === 10 ? 10 : 5;
    const months = years * 12;
    const r = Math.max(1, Math.min(15, Number.isFinite(interestRate) ? interestRate : 6.7)) / 100;

    // Quarterly compounding on each monthly installment over remaining months
    let maturityValue = 0;
    for (let m = 0; m < months; m++) {
      const remainingMonths = months - m;
      maturityValue += p * Math.pow(1 + r / 4, (4 * remainingMonths) / 12);
    }

    const totalDeposited = p * months;
    const totalInterest = maturityValue - totalDeposited;

    // Premature closure after 3 years (36 months) attracts Post Office SB rate (~4% p.a. simple interest)
    const months3Yr = 36;
    const deposit3Yr = p * months3Yr;
    const simpleInterest3Yr = p * ((months3Yr * (months3Yr + 1)) / 2) * (0.04 / 12);
    const premature3YrValue = deposit3Yr + simpleInterest3Yr;

    return {
      p,
      years,
      months,
      totalDeposited,
      totalInterest,
      maturityValue,
      premature3YrValue,
      deposit3Yr,
    };
  }, [monthlyDeposit, tenureYears, interestRate]);

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <div className="flex items-center gap-2">
          <Landmark className="h-5 w-5 text-primary" />
          <CardTitle className="text-xl">Post Office RD Calculator (6.7% p.a.)</CardTitle>
        </div>
        <CardDescription>
          Calculate 5-year (60 months) or 10-year extended India Post Recurring Deposit maturity with quarterly compounding.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="pord-amt">Monthly Deposit (Min ₹100, multiples of ₹10)</Label>
            <Input
              id="pord-amt"
              type="number"
              min={100}
              step={100}
              value={monthlyDeposit}
              onChange={(e) => setMonthlyDeposit(Number(e.target.value))}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[1000, 5000, 10000, 25000].map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={monthlyDeposit === preset ? 'default' : 'outline'}
                  className="h-7 px-2 text-xs"
                  onClick={() => setMonthlyDeposit(preset)}
                >
                  ₹{preset.toLocaleString('en-IN')}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pord-tenure">Deposit Tenure</Label>
            <Select value={String(tenureYears)} onValueChange={(v) => setTenureYears(Number(v))}>
              <SelectTrigger id="pord-tenure">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 Years (60 Months Standard)</SelectItem>
                <SelectItem value="10">10 Years (5+5 Yr Extension)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pord-rate">Interest Rate (% p.a. Quarterly Compounded)</Label>
            <Input
              id="pord-rate"
              type="number"
              min={1}
              max={15}
              step={0.1}
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">Official India Post RD rate: 6.7% p.a.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-lg bg-primary/10 border border-primary/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">Estimated Maturity Value</p>
            <p className="text-2xl font-bold text-primary mt-1">{formatINR(results.maturityValue)}</p>
            <p className="text-xs text-muted-foreground mt-1">After {results.months} monthly deposits</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Total Amount Deposited</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.totalDeposited)}</p>
            <p className="text-xs text-muted-foreground mt-1">{formatINR(results.p)}/mo × {results.months}</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Total Interest Earned</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.totalInterest)}</p>
            <p className="text-xs text-muted-foreground mt-1">Taxable at your income slab</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">3-Yr Premature Closure Value</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.premature3YrValue)}</p>
            <p className="text-xs text-muted-foreground mt-1">At 4.0% p.a. SB interest rate</p>
          </div>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            India Post RD currently pays 6.7% p.a. compounded quarterly. Missed deposits attract a ₹1 per ₹100 denomination default fee per month, and more than 4 consecutive defaults discontinue the account unless revived within 2 months.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
