'use client';

import { useMemo, useState } from 'react';
import { Landmark, SearchCheck, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

function formatInr(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function LicUnclaimedCheckerTool() {
  const currentYear = 2026;
  const [dueYear, setDueYear] = useState<number>(2018);
  const [principalDue, setPrincipalDue] = useState<number>(250000);
  const [assumedInterestPct, setAssumedInterestPct] = useState<number>(4.5);

  const result = useMemo(() => {
    const yearsElapsed = Math.max(0.5, currentYear - dueYear);
    const inScwf = yearsElapsed >= 10;
    const past35YrEscheat = yearsElapsed >= 35; // 10 yrs with insurer + 25 yrs in SCWF
    const yearsRemainingToClaim = Math.max(0, 35 - yearsElapsed);

    // IRDAI mandates insurers credit interest (at savings/FD benchmark rate, typically ~4%-5.5%) on unclaimed policyholder funds
    const estWithInterest = Math.round(principalDue * Math.pow(1 + assumedInterestPct / 100, Math.min(yearsElapsed, 25)));
    const estAccruedInterest = Math.max(0, estWithInterest - principalDue);

    return {
      yearsElapsed,
      inScwf,
      past35YrEscheat,
      yearsRemainingToClaim,
      estWithInterest,
      estAccruedInterest,
    };
  }, [dueYear, principalDue, assumedInterestPct]);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
            <SearchCheck className="h-5 w-5 text-primary shrink-0" />
            LIC Unclaimed Amount Interest &amp; SCWF Status Estimator
          </CardTitle>
          <CardDescription>
            Check whether an old unclaimed LIC maturity, survival, or death payout sits with LIC or the Senior Citizens&apos; Welfare Fund (SCWF), and estimate accrued IRDAI interest.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Year Payout Became Due</Label>
                <span className="font-bold">{dueYear} ({result.yearsElapsed} yrs ago)</span>
              </div>
              <Slider min={1992} max={2026} step={1} value={[dueYear]} onValueChange={(v) => setDueYear(v[0])} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="unc-amt" className="font-semibold">Estimated Unclaimed Principal (₹)</Label>
              <Input
                id="unc-amt"
                type="number"
                min={5000}
                step={10000}
                value={principalDue}
                onChange={(e) => setPrincipalDue(Number(e.target.value) || 0)}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Benchmark Unclaimed Interest</Label>
                <span className="font-bold">{assumedInterestPct.toFixed(1)}% p.a.</span>
              </div>
              <Slider min={3.5} max={6.5} step={0.25} value={[assumedInterestPct]} onValueChange={(v) => setAssumedInterestPct(v[0])} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-emerald-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <Landmark className="h-5 w-5 text-emerald-600" />
            Custody Status &amp; Estimated Recoverable Value
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-primary/10 border border-primary/20 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">Current Fund Custody</p>
              <p className="text-sm sm:text-base font-extrabold text-primary mt-1">
                {result.past35YrEscheat
                  ? '35-Yr Window Elapsed'
                  : result.inScwf
                  ? 'Govt. SCWF (Claim via LIC)'
                  : 'Held Directly by LIC'}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {result.past35YrEscheat
                  ? 'Check branch archival exception'
                  : `${result.yearsRemainingToClaim} yrs left in statutory window`}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">Est. Recoverable Total</p>
              <p className="text-lg sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                {formatInr(result.estWithInterest)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Includes ~{formatInr(result.estAccruedInterest)} mandatory interest
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-blue-800 dark:text-blue-300">Fee to Recover</p>
              <p className="text-lg sm:text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1 flex items-center justify-center gap-1">
                <ShieldCheck className="h-5 w-5" /> ₹0 Official Fee
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Never pay 10%–20% commission callers!</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
