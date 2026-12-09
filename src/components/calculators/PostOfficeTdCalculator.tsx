'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Landmark, Info } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const TD_RATES: Record<number, number> = {
  1: 6.9,
  2: 7.0,
  3: 7.1,
  5: 7.5,
};

function formatINR(val: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function PostOfficeTdCalculator() {
  const [principal, setPrincipal] = useState<number>(500000);
  const [tenure, setTenure] = useState<1 | 2 | 3 | 5>(5);
  const [customRate, setCustomRate] = useState<number>(7.5);

  const handleTenureChange = (nextTenure: 1 | 2 | 3 | 5) => {
    setTenure(nextTenure);
    setCustomRate(TD_RATES[nextTenure]);
  };

  const results = useMemo(() => {
    const p = Math.max(1000, Number.isFinite(principal) ? principal : 500000);
    const rate = Math.max(1, Math.min(15, Number.isFinite(customRate) ? customRate : TD_RATES[tenure])) / 100;

    // Official Post Office TD: Interest compounded quarterly, PAID OUT ANNUALLY
    const effectiveAnnualYield = Math.pow(1 + rate / 4, 4) - 1;
    const annualInterestPayout = p * effectiveAnnualYield;
    const totalInterestPaidOut = annualInterestPayout * tenure;
    const totalCashReceivedWithPrincipal = p + totalInterestPaidOut;

    // For comparison: if interest were left compounded without annual payout
    const hypotheticalCompoundedMaturity = p * Math.pow(1 + rate / 4, 4 * tenure);

    return {
      p,
      tenure,
      effectiveYieldPct: (effectiveAnnualYield * 100).toFixed(2),
      annualInterestPayout,
      totalInterestPaidOut,
      totalCashReceivedWithPrincipal,
      hypotheticalCompoundedMaturity,
      is80cEligible: tenure === 5,
    };
  }, [principal, tenure, customRate]);

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <div className="flex items-center gap-2">
          <Landmark className="h-5 w-5 text-primary" />
          <CardTitle className="text-xl">Post Office Time Deposit (TD) Calculator</CardTitle>
        </div>
        <CardDescription>
          Calculate annual interest payouts (quarterly compounded, paid yearly) and total return across 1, 2, 3, and 5-year India Post TD accounts.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="potd-amt">Deposit Amount (Min ₹1,000, multiples of ₹100)</Label>
            <Input
              id="potd-amt"
              type="number"
              min={1000}
              step={1000}
              value={principal}
              onChange={(e) => setPrincipal(Number(e.target.value))}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[100000, 500000, 1000000, 1500000].map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={principal === preset ? 'default' : 'outline'}
                  className="h-7 px-2 text-xs"
                  onClick={() => setPrincipal(preset)}
                >
                  ₹{preset / 100000}L
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="potd-tenure">TD Tenure</Label>
            <Select value={String(tenure)} onValueChange={(v) => handleTenureChange(Number(v) as 1 | 2 | 3 | 5)}>
              <SelectTrigger id="potd-tenure">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1-Year TD (6.9% p.a.)</SelectItem>
                <SelectItem value="2">2-Year TD (7.0% p.a.)</SelectItem>
                <SelectItem value="3">3-Year TD (7.1% p.a.)</SelectItem>
                <SelectItem value="5">5-Year TD (7.5% p.a. — Sec 80C)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="potd-rate">Interest Rate (% p.a.)</Label>
            <Input
              id="potd-rate"
              type="number"
              min={1}
              max={15}
              step={0.1}
              value={customRate}
              onChange={(e) => setCustomRate(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">Effective annual yield: {results.effectiveYieldPct}% p.a.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-lg bg-primary/10 border border-primary/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">Annual Interest Payout</p>
            <p className="text-2xl font-bold text-primary mt-1">{formatINR(results.annualInterestPayout)}</p>
            <p className="text-xs text-muted-foreground mt-1">Credited to SB account every year</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Total Interest ({results.tenure} Yrs)</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.totalInterestPaidOut)}</p>
            <p className="text-xs text-muted-foreground mt-1">{results.tenure} annual payouts</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Total Cash Received</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.totalCashReceivedWithPrincipal)}</p>
            <p className="text-xs text-muted-foreground mt-1">Principal + {results.tenure} yr interest</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Section 80C Tax Status</p>
            <p className="text-lg font-bold mt-1">{results.is80cEligible ? 'Eligible (Up to ₹1.5L)' : 'Not Eligible'}</p>
            <p className="text-xs text-muted-foreground mt-1">Only 5-Yr TD qualifies (Old Regime)</p>
          </div>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            Important India Post TD Rule: Interest is calculated quarterly but <strong>paid out annually</strong> (not retained in the TD account unless you separately invest those payouts into an RD or SB). Leaving interest uncompounded yields {formatINR(results.totalInterestPaidOut)} total interest, whereas hypothetical full reinvestment would equal {formatINR(results.hypotheticalCompoundedMaturity - results.p)}.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
