'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator } from 'lucide-react';

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function PomisCalculator() {
  const [accountType, setAccountType] = useState<'single' | 'joint'>('single');
  const [deposit, setDeposit] = useState<number>(900000);
  const [interestRate, setInterestRate] = useState<number>(7.4);

  const maxLimit = accountType === 'single' ? 900000 : 1500000;

  const handleAccountTypeChange = (val: 'single' | 'joint') => {
    setAccountType(val);
    const newMax = val === 'single' ? 900000 : 1500000;
    if (deposit > newMax) setDeposit(newMax);
    else if (val === 'joint' && deposit === 900000) setDeposit(1500000);
  };

  const result = useMemo(() => {
    const safeDeposit = Math.max(1000, Math.min(maxLimit, deposit || 1000));
    const safeRate = Math.max(1, Math.min(15, interestRate || 7.4));

    const annualInterest = (safeDeposit * safeRate) / 100;
    const monthlyIncome = annualInterest / 12;
    const totalInterest5Yrs = annualInterest * 5;
    const totalCashflow = safeDeposit + totalInterest5Yrs;

    // Compare against SCSS (8.2%) and Bank FD (7.0%) monthly equivalent
    const scssMonthlyEquiv = (safeDeposit * 0.082) / 12;
    const bankFdMonthly = (safeDeposit * 0.07) / 12;

    return {
      safeDeposit,
      safeRate,
      monthlyIncome,
      annualInterest,
      totalInterest5Yrs,
      totalCashflow,
      scssMonthlyEquiv,
      bankFdMonthly,
    };
  }, [deposit, interestRate, maxLimit]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              Post Office MIS (POMIS) Inputs
            </CardTitle>
            <CardDescription>
              5-year lock-in. Cap is ₹9 Lakh for Single and ₹15 Lakh for Joint accounts.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pomis-type">Account Holding Type</Label>
              <Select value={accountType} onValueChange={(v) => handleAccountTypeChange(v as 'single' | 'joint')}>
                <SelectTrigger id="pomis-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">Single Account (Max ₹9,00,000)</SelectItem>
                  <SelectItem value="joint">Joint Account (Max ₹15,00,000)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pomis-deposit">Investment Amount (Max {formatINR(maxLimit)})</Label>
              <Input
                id="pomis-deposit"
                type="number"
                min={1000}
                max={maxLimit}
                step={50000}
                value={deposit}
                onChange={(e) => setDeposit(Number(e.target.value))}
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {(accountType === 'single' ? [300000, 500000, 900000] : [500000, 900000, 1500000]).map((amt) => (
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
              <Label htmlFor="pomis-rate">Interest Rate (% p.a.)</Label>
              <Input
                id="pomis-rate"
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
            <CardTitle className="text-lg">Monthly Income &amp; 5-Year Payout</CardTitle>
            <CardDescription>
              Zero TDS by Post Office (interest is still taxable per your slab)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Fixed Monthly Income
              </p>
              <p className="text-3xl font-extrabold text-primary mt-1">{formatINR(result.monthlyIncome)} / mo</p>
              <p className="text-xs text-muted-foreground mt-1">
                Yearly Income: <strong>{formatINR(result.annualInterest)}</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Total 5-Year Interest</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                  {formatINR(result.totalInterest5Yrs)}
                </p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Total Received (Principal + Int.)</p>
                <p className="text-lg font-bold text-foreground mt-1">{formatINR(result.totalCashflow)}</p>
              </div>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Your full <strong>{formatINR(result.safeDeposit)}</strong> principal is returned after 5 years. If closed
              between Year 1–3, a 2% penalty applies; between Year 3–5, 1% applies.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            POMIS vs SCSS vs Bank FD — Monthly Income on {formatINR(result.safeDeposit)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Scheme</TableHead>
                  <TableHead>Rate (% p.a.)</TableHead>
                  <TableHead>Monthly Income Equivalent</TableHead>
                  <TableHead>Who Can Open</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="bg-primary/5 font-medium">
                  <TableCell>Post Office MIS (POMIS)</TableCell>
                  <TableCell>{result.safeRate}%</TableCell>
                  <TableCell className="text-primary font-semibold">{formatINR(result.monthlyIncome)}/mo</TableCell>
                  <TableCell>Any resident Indian (18+ or minor via guardian)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Senior Citizen Savings Scheme (SCSS)</TableCell>
                  <TableCell>8.2%</TableCell>
                  <TableCell className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    {formatINR(result.scssMonthlyEquiv)}/mo (paid quarterly)
                  </TableCell>
                  <TableCell>Age 60+ (or 55+ retirees)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Typical Bank Monthly Income FD</TableCell>
                  <TableCell>7.0%</TableCell>
                  <TableCell>{formatINR(result.bankFdMonthly)}/mo</TableCell>
                  <TableCell>Anyone (subject to bank TDS rules)</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
