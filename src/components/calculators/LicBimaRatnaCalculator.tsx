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

export function LicBimaRatnaCalculator() {
  const [sumAssured, setSumAssured] = useState<number>(1000000);
  const [policyTerm, setPolicyTerm] = useState<15 | 20 | 25>(20);
  const [entryAge, setEntryAge] = useState<number>(30);

  const results = useMemo(() => {
    const sa = Math.max(500000, Math.round((Number.isFinite(sumAssured) ? sumAssured : 1000000) / 25000) * 25000);
    const term = policyTerm;
    const ppt = term - 4; // 11 yrs for 15yr, 16 yrs for 20yr, 21 yrs for 25yr
    const age = Math.max(0, Math.min(55, Number.isFinite(entryAge) ? entryAge : 30));

    // Exact Guaranteed Additions schedule:
    // Yr 1-5: ₹50/1000 | Yr 6-10: ₹55/1000 | Yr 11-25: ₹60/1000
    const units = sa / 1000;
    const gaYr1to5 = units * 50 * 5;
    const gaYr6to10 = units * 55 * 5;
    const gaYr11plus = units * 60 * (term - 10);
    const totalGA = gaYr1to5 + gaYr6to10 + gaYr11plus;

    // Survival Benefits: 25% of Basic SA paid twice before maturity
    const survivalEach = sa * 0.25;
    const survivalYears = term === 15 ? '13th & 14th' : term === 20 ? '18th & 19th' : '23rd & 24th';
    const totalSurvivalPaid = survivalEach * 2;

    // Final Maturity Benefit: remaining 50% of Basic SA + Total Accrued Guaranteed Additions
    const maturityLumpSum = sa * 0.5 + totalGA;
    const totalGuaranteedCashflow = totalSurvivalPaid + maturityLumpSum;

    // Indicative tabular premium approximation per ₹1,000 SA (varies by age and term)
    const baseRate = term === 15 ? 104 : term === 20 ? 80 : 66;
    const ageAdj = 1 + Math.max(0, age - 25) * 0.005;
    const saRebate = sa >= 1500000 ? 0.96 : sa >= 1000000 ? 0.98 : 1.0;
    const approxAnnualPremium = Math.round(units * baseRate * ageAdj * saRebate);
    const totalPremiumPaid = approxAnnualPremium * ppt;
    const minDeathSumAssured = Math.max(sa * 1.25, approxAnnualPremium * 7);

    return {
      sa,
      term,
      ppt,
      totalGA,
      survivalEach,
      survivalYears,
      totalSurvivalPaid,
      maturityLumpSum,
      totalGuaranteedCashflow,
      approxAnnualPremium,
      totalPremiumPaid,
      minDeathSumAssured,
    };
  }, [sumAssured, policyTerm, entryAge]);

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <CardTitle className="text-xl">LIC Bima Ratna (Plan 864 / 764) Servicing Calculator</CardTitle>
          </div>
          <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            Withdrawn / Legacy Plan · Existing Policyholders
          </span>
        </div>
        <CardDescription>
          Bima Ratna (864 / 764, UIN: 512N345V02) is withdrawn for new sales — existing bonds continue earning full step-up Guaranteed Additions (₹50 / ₹55 / ₹60 per ₹1,000 SA) &amp; dual 25% survival payouts. New buyers can compare active{' '}
          <a href="lic-nav-jeevan-shree-calculator" className="text-primary font-semibold underline">
            Nav Jeevan Shree (912)
          </a>{' '}
          or{' '}
          <a href="lic-bima-jyoti-calculator" className="text-primary font-semibold underline">
            New Bima Jyoti (890)
          </a>.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="br-sa">Basic Sum Assured (Min ₹5,00,000)</Label>
            <Input
              id="br-sa"
              type="number"
              min={500000}
              step={25000}
              value={sumAssured}
              onChange={(e) => setSumAssured(Number(e.target.value))}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[500000, 1000000, 1500000, 2500000].map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={sumAssured === preset ? 'default' : 'outline'}
                  className="h-7 px-2 text-xs"
                  onClick={() => setSumAssured(preset)}
                >
                  ₹{preset / 100000}L
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="br-term">Policy Term & PPT</Label>
            <Select value={String(policyTerm)} onValueChange={(v) => setPolicyTerm(Number(v) as 15 | 20 | 25)}>
              <SelectTrigger id="br-term">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 Years (Pay 11 Yrs)</SelectItem>
                <SelectItem value="20">20 Years (Pay 16 Yrs)</SelectItem>
                <SelectItem value="25">25 Years (Pay 21 Yrs)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="br-age">Entry Age (Years)</Label>
            <Input
              id="br-age"
              type="number"
              min={0}
              max={55}
              value={entryAge}
              onChange={(e) => setEntryAge(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">PPT = Policy Term minus 4 years</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-lg bg-primary/10 border border-primary/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">Final Maturity Payout (Yr {results.term})</p>
            <p className="text-2xl font-bold text-primary mt-1">{formatINR(results.maturityLumpSum)}</p>
            <p className="text-xs text-muted-foreground mt-1">50% SA + {formatINR(results.totalGA)} GA</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Survival Payouts (2 × 25%)</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.totalSurvivalPaid)}</p>
            <p className="text-xs text-muted-foreground mt-1">{formatINR(results.survivalEach)} each in Yr {results.survivalYears}</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Total Guaranteed Benefits</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.totalGuaranteedCashflow)}</p>
            <p className="text-xs text-muted-foreground mt-1">Survival + Maturity payouts combined</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Approx. Annual Premium</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.approxAnnualPremium)}</p>
            <p className="text-xs text-muted-foreground mt-1">For {results.ppt} yrs (excl. GST); Min Death SA {formatINR(results.minDeathSumAssured)}</p>
          </div>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            Guaranteed Additions (₹50/₹55/₹60 per ₹1,000 SA) and dual 25% Survival Benefits are exact contractual amounts under LIC Bima Ratna (UIN: 512N345V02). Annual premium shown is an indicative illustration excluding GST; confirm exact age-specific tabular premium with LIC before purchase.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
