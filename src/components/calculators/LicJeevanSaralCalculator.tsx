'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Info, ShieldCheck } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

function formatINR(val: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function LicJeevanSaralCalculator() {
  const [entryAge, setEntryAge] = useState<number>(35);
  const [policyTerm, setPolicyTerm] = useState<number>(20);
  const [monthlyPremium, setMonthlyPremium] = useState<number>(2000);
  const [completedYears, setCompletedYears] = useState<number>(12);
  const [loyaltyRatePct, setLoyaltyRatePct] = useState<number>(35);

  const results = useMemo(() => {
    const age = Math.max(12, Math.min(60, Number.isFinite(entryAge) ? entryAge : 35));
    const term = Math.max(10, Math.min(35, Number.isFinite(policyTerm) ? policyTerm : 20));
    const monthly = Math.max(250, Number.isFinite(monthlyPremium) ? monthlyPremium : 2000);
    const paidYears = Math.max(1, Math.min(term, Number.isFinite(completedYears) ? completedYears : 12));
    const loyaltyPct = Math.max(0, Math.min(100, Number.isFinite(loyaltyRatePct) ? loyaltyRatePct : 35));

    // Exact Death Sum Assured formula in LIC Plan 165 = 250 × Monthly Basic Premium
    const deathSumAssured = 250 * monthly;
    const annualPremium = monthly * 12;
    const totalPremiumsFullTerm = annualPremium * term;
    const premiumsPaidTillDate = annualPremium * paidYears;

    // Indicative Maturity Sum Assured (MSA) factor per ₹100 monthly premium (age-dependent in Plan 165!)
    // Younger ages (<40) get higher MSA per ₹100/mo; older ages (45+) see sharp drops in MSA table.
    const termFactor = term * 12;
    const ageDiscount = age <= 30 ? 1.05 : age <= 40 ? 0.92 : age <= 50 ? 0.68 : 0.45;
    const indicativeMSA = Math.round((monthly / 100) * termFactor * 100 * ageDiscount * (1 + (term - 10) * 0.025));

    const loyaltyAdditions = term >= 10 ? Math.round((indicativeMSA * loyaltyPct) / 100) : 0;
    const estimatedMaturity = indicativeMSA + loyaltyAdditions;

    // Surrender Value note (GSV = 30% of total premiums paid excluding 1st year premium & riders, after 3 full years)
    const gsv = paidYears >= 3 ? Math.max(0, Math.round((premiumsPaidTillDate - annualPremium) * 0.3)) : 0;

    return {
      age,
      term,
      monthly,
      paidYears,
      deathSumAssured,
      totalPremiumsFullTerm,
      premiumsPaidTillDate,
      indicativeMSA,
      loyaltyAdditions,
      estimatedMaturity,
      gsv,
      isOlderAgeWarning: age >= 42 && indicativeMSA < deathSumAssured,
    };
  }, [entryAge, policyTerm, monthlyPremium, completedYears, loyaltyRatePct]);

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <CardTitle className="text-xl">LIC Jeevan Saral (Plan 165) Existing Policy Calculator</CardTitle>
        </div>
        <CardDescription>
          Check Death Sum Assured (250× monthly premium), indicative Maturity Sum Assured + Loyalty Additions, and GSV surrender floor for existing policies.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        <Alert variant="destructive" className="bg-amber-50 text-amber-950 border-amber-300 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-800">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-xs">
            <strong>Plan Status Notice:</strong> LIC withdrew Jeevan Saral (Plan 165, UIN: 512N222V01) from new sales on <strong>December 31, 2014</strong>. This calculator is strictly for existing policyholders checking maturity, loyalty additions, or surrender options.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="space-y-2 lg:col-span-2">
            <Label htmlFor="js-monthly">Monthly Basic Premium (₹)</Label>
            <Input
              id="js-monthly"
              type="number"
              min={250}
              step={250}
              value={monthlyPremium}
              onChange={(e) => setMonthlyPremium(Number(e.target.value))}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[1000, 2000, 3000, 5000].map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={monthlyPremium === preset ? 'default' : 'outline'}
                  className="h-7 px-2 text-xs"
                  onClick={() => setMonthlyPremium(preset)}
                >
                  ₹{preset}/mo
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="js-age">Entry Age at Purchase</Label>
            <Input
              id="js-age"
              type="number"
              min={12}
              max={60}
              value={entryAge}
              onChange={(e) => setEntryAge(Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="js-term">Policy Term (10–35 Yrs)</Label>
            <Input
              id="js-term"
              type="number"
              min={10}
              max={35}
              value={policyTerm}
              onChange={(e) => setPolicyTerm(Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="js-paid">Years Paid So Far</Label>
            <Input
              id="js-paid"
              type="number"
              min={1}
              max={35}
              value={completedYears}
              onChange={(e) => setCompletedYears(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="js-la">Illustrative Loyalty Addition (% of MSA)</Label>
            <Input
              id="js-la"
              type="number"
              min={0}
              max={100}
              value={loyaltyRatePct}
              onChange={(e) => setLoyaltyRatePct(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">Eligible only after 10 completed policy years; declared at LIC&apos;s annual valuation.</p>
          </div>
          <div className="rounded-lg border p-3 bg-muted/30 text-xs flex items-center">
            For exact Maturity Sum Assured (MSA), check your original Jeevan Saral Policy Bond page 1. In Plan 165, Death Sum Assured is always 250× monthly premium, whereas MSA depends on your exact age at entry and term.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-lg bg-primary/10 border border-primary/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">Death Sum Assured (Exact)</p>
            <p className="text-2xl font-bold text-primary mt-1">{formatINR(results.deathSumAssured)}</p>
            <p className="text-xs text-muted-foreground mt-1">250 × ₹{results.monthly.toLocaleString('en-IN')}</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Indicative Maturity (MSA + LA)</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.estimatedMaturity)}</p>
            <p className="text-xs text-muted-foreground mt-1">MSA ~{formatINR(results.indicativeMSA)} + LA {formatINR(results.loyaltyAdditions)}</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Guaranteed Surrender Floor</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.gsv)}</p>
            <p className="text-xs text-muted-foreground mt-1">30% of premiums excl. Year 1</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Total Full-Term Premium</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.totalPremiumsFullTerm)}</p>
            <p className="text-xs text-muted-foreground mt-1">Paid till date ({results.paidYears}y): {formatINR(results.premiumsPaidTillDate)}</p>
          </div>
        </div>

        {results.isOlderAgeWarning && (
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription className="text-xs">
              Note for higher entry ages (40+): Because Plan 165 priced higher mortality costs directly out of the Maturity Sum Assured table, your MSA can be lower than total premiums paid before Loyalty Additions. Compare continuing till maturity vs LIC&apos;s Special Surrender Value (SSV) quote before deciding.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
