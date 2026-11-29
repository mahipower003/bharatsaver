'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, Calendar } from 'lucide-react';

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function KvpCalculator() {
  const [investment, setInvestment] = useState<number>(100000);
  const [purchaseDate, setPurchaseDate] = useState<string>('2026-11-29');

  const result = useMemo(() => {
    const safePrincipal = Math.max(1000, investment || 1000);
    const interestRate = 7.5;
    const doublingMonths = 115; // 9 years and 7 months

    const maturityAmount = safePrincipal * 2;
    const totalInterest = safePrincipal;

    // Calculate exact maturity date (+115 months) and 2.5-year lock-in end date (+30 months)
    const start = new Date(purchaseDate || '2026-11-29');
    const maturityDate = new Date(start);
    maturityDate.setMonth(maturityDate.getMonth() + doublingMonths);

    const encashmentDate = new Date(start);
    encashmentDate.setMonth(encashmentDate.getMonth() + 30);

    const fmtDate = (d: Date) =>
      isNaN(d.getTime())
        ? '—'
        : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    // Year-by-year compounding at 7.5% p.a.
    const schedule = [];
    for (let yr = 1; yr <= 9; yr++) {
      const val = safePrincipal * Math.pow(1 + interestRate / 100, yr);
      schedule.push({
        label: `Year ${yr}`,
        value: val,
        interestEarned: val - safePrincipal,
      });
    }
    schedule.push({
      label: 'Month 115 (9 Yrs 7 Mos)',
      value: maturityAmount,
      interestEarned: totalInterest,
    });

    return {
      safePrincipal,
      interestRate,
      doublingMonths,
      maturityAmount,
      totalInterest,
      maturityDateStr: fmtDate(maturityDate),
      encashmentDateStr: fmtDate(encashmentDate),
      schedule,
    };
  }, [investment, purchaseDate]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              KVP (Kisan Vikas Patra) Inputs
            </CardTitle>
            <CardDescription>
              Official rate: <strong>7.5% p.a.</strong> (compounded annually). Doubles your money in{' '}
              <strong>115 months</strong> (9 yrs 7 mos).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="kvp-amount">Lump-Sum Investment (Min ₹1,000, No Cap)</Label>
              <Input
                id="kvp-amount"
                type="number"
                min={1000}
                step={10000}
                value={investment}
                onChange={(e) => setInvestment(Number(e.target.value))}
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[50000, 100000, 500000, 1000000].map((amt) => (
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
              <Label htmlFor="kvp-date">Purchase Date</Label>
              <Input
                id="kvp-date"
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">KVP Doubling Summary (2x Return)</CardTitle>
            <CardDescription>
              Rate locked at {result.interestRate}% p.a. on purchase date
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Doubled Maturity Value (115 Months)
              </p>
              <p className="text-3xl font-extrabold text-primary mt-1">{formatINR(result.maturityAmount)}</p>
              <p className="text-xs text-muted-foreground mt-1 flex items-center justify-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Maturity Date: <strong>{result.maturityDateStr}</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Total Interest Earned</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                  +{formatINR(result.totalInterest)}
                </p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Premature Exit Allowed From</p>
                <p className="text-sm font-bold text-foreground mt-1.5">{result.encashmentDateStr}</p>
                <p className="text-[11px] text-muted-foreground">(2.5-year lock-in)</p>
              </div>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              <strong>Tax Note:</strong> KVP has <em>no</em> Section 80C deduction on investment, and interest is
              taxable per your slab (though Post Office deducts zero TDS).
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Year-by-Year KVP Value Growth (at 7.5% p.a.)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Milestone</TableHead>
                  <TableHead>Accumulated Value</TableHead>
                  <TableHead>Interest Earned So Far</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.schedule.map((row, idx) => (
                  <TableRow key={row.label} className={idx === result.schedule.length - 1 ? 'bg-primary/5 font-bold' : ''}>
                    <TableCell>{row.label}</TableCell>
                    <TableCell className="text-primary">{formatINR(row.value)}</TableCell>
                    <TableCell className="text-emerald-700 dark:text-emerald-400">
                      +{formatINR(row.interestEarned)}
                    </TableCell>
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
