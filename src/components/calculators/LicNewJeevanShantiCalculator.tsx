'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShieldCheck, Info } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

function formatINR(val: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function LicNewJeevanShantiCalculator() {
  const [entryAge, setEntryAge] = useState<number>(50);
  const [purchasePrice, setPurchasePrice] = useState<number>(1000000);
  const [defermentYears, setDefermentYears] = useState<number>(5);
  const [annuityOption, setAnnuityOption] = useState<'single' | 'joint'>('single');
  const [payoutMode, setPayoutMode] = useState<'yearly' | 'half-yearly' | 'quarterly' | 'monthly'>('monthly');

  const results = useMemo(() => {
    const age = Math.max(30, Math.min(79, Number.isFinite(entryAge) ? entryAge : 50));
    const price = Math.max(150000, Number.isFinite(purchasePrice) ? purchasePrice : 1000000);
    const deferment = Math.max(1, Math.min(5, Number.isFinite(defermentYears) ? defermentYears : 5));

    // Illustrative base annuity rate (% of Purchase Price per annum) before incentive
    // Reflects Plan 758 (1 to 5 year deferment) structure: higher deferment & age increase rate; Joint Life is slightly lower.
    const baseRate = annuityOption === 'single' ? 6.18 : 5.95;
    const defermentStep = deferment * 0.48;
    const ageStep = Math.max(0, age - 45) * 0.045;
    const highPurchaseIncentive =
      price >= 2500000 ? 0.55 : price >= 1000000 ? 0.42 : price >= 500000 ? 0.25 : 0;

    const effectiveAnnualRatePct = Math.min(11.5, baseRate + defermentStep + ageStep + highPurchaseIncentive);
    const annualAnnuity = (price * effectiveAnnualRatePct) / 100;

    // LIC modal conversion factors (approx 98% half-yearly, 97% quarterly, 96% monthly of annual/N)
    const modalFactor = payoutMode === 'yearly' ? 1 : payoutMode === 'half-yearly' ? 0.98 : payoutMode === 'quarterly' ? 0.97 : 0.96;
    const periods = payoutMode === 'yearly' ? 1 : payoutMode === 'half-yearly' ? 2 : payoutMode === 'quarterly' ? 4 : 12;
    const periodicPension = (annualAnnuity * modalFactor) / periods;
    const minimumDeathBenefit = price * 1.05;
    const vestingAge = age + deferment;

    return {
      age,
      price,
      deferment,
      vestingAge,
      effectiveAnnualRatePct: effectiveAnnualRatePct.toFixed(2),
      annualAnnuity,
      periodicPension,
      minimumDeathBenefit,
      incentiveApplied: highPurchaseIncentive,
    };
  }, [entryAge, purchasePrice, defermentYears, annuityOption, payoutMode]);

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <CardTitle className="text-xl">LIC New Jeevan Shanti (Plan 758 / 858) Calculator</CardTitle>
          </div>
          <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-mono font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
            Active UIN: 512N338V08
          </span>
        </div>
        <CardDescription>
          Estimate guaranteed lifelong pension after a 1–5 year deferment period for Single Life (Option 1) or Joint Life (Option 2) under active Plan 758 (UIN: 512N338V08).
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="space-y-2 lg:col-span-2">
            <Label htmlFor="njs-price">Single Purchase Price (₹)</Label>
            <Input
              id="njs-price"
              type="number"
              min={150000}
              step={50000}
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(Number(e.target.value))}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[500000, 1000000, 2500000, 5000000].map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={purchasePrice === preset ? 'default' : 'outline'}
                  className="h-7 px-2 text-xs"
                  onClick={() => setPurchasePrice(preset)}
                >
                  ₹{preset / 100000}L
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="njs-age">Entry Age (30–79)</Label>
            <Input
              id="njs-age"
              type="number"
              min={30}
              max={79}
              value={entryAge}
              onChange={(e) => setEntryAge(Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="njs-def">Deferment Period</Label>
            <Select value={String(defermentYears)} onValueChange={(v) => setDefermentYears(Number(v))}>
              <SelectTrigger id="njs-def">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5].map((y) => (
                  <SelectItem key={y} value={String(y)}>
                    {y} {y === 1 ? 'Year' : 'Years'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="njs-mode">Pension Mode</Label>
            <Select value={payoutMode} onValueChange={(v: 'yearly' | 'half-yearly' | 'quarterly' | 'monthly') => setPayoutMode(v)}>
              <SelectTrigger id="njs-mode">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="quarterly">Quarterly</SelectItem>
                <SelectItem value="half-yearly">Half-Yearly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={annuityOption === 'single' ? 'default' : 'outline'}
            onClick={() => setAnnuityOption('single')}
          >
            Option 1: Deferred Annuity for Single Life
          </Button>
          <Button
            type="button"
            variant={annuityOption === 'joint' ? 'default' : 'outline'}
            onClick={() => setAnnuityOption('joint')}
          >
            Option 2: Deferred Annuity for Joint Life
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-lg bg-primary/10 border border-primary/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">Est. {payoutMode} Pension</p>
            <p className="text-2xl font-bold text-primary mt-1">{formatINR(results.periodicPension)}</p>
            <p className="text-xs text-muted-foreground mt-1">Starts at age {results.vestingAge} for life</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Est. Annual Pension</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.annualAnnuity)}</p>
            <p className="text-xs text-muted-foreground mt-1">Approx. {results.effectiveAnnualRatePct}% p.a.</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Purchase Price Incentive</p>
            <p className="text-2xl font-bold mt-1">+{results.incentiveApplied.toFixed(2)}%</p>
            <p className="text-xs text-muted-foreground mt-1">{results.price >= 500000 ? 'High-purchase slab applied' : 'Available from ₹5L+'}</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Death Benefit Floor</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.minimumDeathBenefit)}</p>
            <p className="text-xs text-muted-foreground mt-1">Min. 105% of Purchase Price</p>
          </div>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            Illustrative estimate based on LIC Plan 758 (UIN: 512N338V08, deferment 1–5 years; 0% GST effective 22 September 2025). Actual annuity rates depend on LIC&apos;s prevailing rate table on the date of policy purchase. Minimum annuity payout is ₹12,000 per year.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
