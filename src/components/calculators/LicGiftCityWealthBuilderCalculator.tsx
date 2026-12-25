'use client';

import { useMemo, useState } from 'react';
import { Globe, ShieldCheck, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type UsdFund = 'growth' | 'balanced' | 'secured' | 'bond';

const FUNDS: Record<UsdFund, { name: string; allocationNote: string; defaultFmcPct: number }> = {
  growth: { name: 'Growth USD Fund', allocationNote: 'Global / IFSC Equity-oriented growth', defaultFmcPct: 1.35 },
  balanced: { name: 'Balanced USD Fund', allocationNote: 'Balanced USD Equity + Debt mix', defaultFmcPct: 1.25 },
  secured: { name: 'Secured USD Fund', allocationNote: 'Conservative USD Income + Equity tilt', defaultFmcPct: 1.15 },
  bond: { name: 'Bond USD Fund', allocationNote: 'Fixed-income USD Sovereign / Corporate Debt', defaultFmcPct: 1.0 },
};

function formatUsd(val: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

function formatInr(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function LicGiftCityWealthBuilderCalculator() {
  const [annualUsdPremium, setAnnualUsdPremium] = useState<number>(10000); // $10,000/yr
  const [policyTerm, setPolicyTerm] = useState<number>(15);
  const [fund, setFund] = useState<UsdFund>('growth');
  const [spotUsdInr, setSpotUsdInr] = useState<number>(85.5);
  const [annualInrDepreciationPct, setAnnualInrDepreciationPct] = useState<number>(2.5);
  const [estTotalAnnualDragPct, setEstTotalAnnualDragPct] = useState<number>(1.65);

  const result = useMemo(() => {
    const ap = Math.max(1000, annualUsdPremium);
    const basicSaUsd = ap * 7; // 7x Annualized USD Premium
    const totalPaidUsd = ap * policyTerm;
    const futureFx = spotUsdInr * Math.pow(1 + annualInrDepreciationPct / 100, policyTerm);

    const projectCorpus = (grossPct: number) => {
      const netRate = (grossPct - estTotalAnnualDragPct) / 100;
      let fv = 0;
      for (let y = 1; y <= policyTerm; y++) {
        fv = (fv + ap) * (1 + netRate);
      }
      return Math.max(0, Math.round(fv));
    };

    const usd4 = projectCorpus(4);
    const usd7 = projectCorpus(7);
    const usd9 = projectCorpus(9);

    return {
      ap,
      basicSaUsd,
      totalPaidUsd,
      futureFx,
      usd4,
      usd7,
      usd9,
      inrEquivAt7: Math.round(usd7 * futureFx),
      totalPaidSpotInr: Math.round(totalPaidUsd * spotUsdInr),
    };
  }, [annualUsdPremium, policyTerm, spotUsdInr, annualInrDepreciationPct, estTotalAnnualDragPct]);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary shrink-0" />
                LIC GIFT City Wealth Builder Plus Calculator (UIN: IIOLIC001V01202526)
              </CardTitle>
              <CardDescription className="mt-1">
                USD-Denominated Regular-Premium ULIP via LIC International Insurance Office (IFSCA, GIFT City SEZ).
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 dark:bg-blue-950/60 border border-blue-300 dark:border-blue-800 px-3 py-1 text-xs font-semibold text-blue-800 dark:text-blue-300">
              <Sparkles className="h-3.5 w-3.5" />
              100% USD Policy · IFSCA Regulated
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <Label htmlFor="gc-prem" className="font-semibold">Annualized Premium (USD $)</Label>
                <span className="text-sm font-bold text-primary">{formatUsd(result.ap)} / yr</span>
              </div>
              <Input
                id="gc-prem"
                type="number"
                min={1000}
                step={1000}
                value={annualUsdPremium}
                onChange={(e) => setAnnualUsdPremium(Number(e.target.value) || 5000)}
              />
              <p className="text-[11px] text-muted-foreground">
                Basic Life Cover (7× AP): <strong>{formatUsd(result.basicSaUsd)}</strong>
              </p>
            </div>

            <div className="space-y-1.5">
              <Label className="font-semibold">USD Unit-Linked Fund Selection</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(Object.keys(FUNDS) as UsdFund[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setFund(k);
                      setEstTotalAnnualDragPct(Number((FUNDS[k].defaultFmcPct + 0.3).toFixed(2)));
                    }}
                    className={`min-h-[38px] rounded-md border px-2 py-1 text-[11px] font-semibold capitalize ${
                      fund === k ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                    }`}
                  >
                    {k} USD
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">{FUNDS[fund].allocationNote}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Policy Term</Label>
                <span className="font-bold">{policyTerm} years</span>
              </div>
              <Slider min={10} max={25} step={1} value={[policyTerm]} onValueChange={(v) => setPolicyTerm(v[0])} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Spot USD/INR &amp; Drift</Label>
                <span className="font-bold">₹{spotUsdInr} (+{annualInrDepreciationPct}%/yr)</span>
              </div>
              <Slider
                min={0}
                max={4}
                step={0.5}
                value={[annualInrDepreciationPct]}
                onValueChange={(v) => setAnnualInrDepreciationPct(v[0])}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Assumed Total Fee Drag</Label>
                <span className="font-bold">{estTotalAnnualDragPct.toFixed(2)}%/yr</span>
              </div>
              <Slider
                min={0.8}
                max={2.8}
                step={0.05}
                value={[estTotalAnnualDragPct]}
                onValueChange={(v) => setEstTotalAnnualDragPct(v[0])}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-emerald-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            Projected USD Fund Corpus &amp; Currency-Hedged INR Value
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 border p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">Total Paid (USD)</p>
              <p className="text-lg sm:text-2xl font-extrabold text-foreground mt-1">{formatUsd(result.totalPaidUsd)}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">7× Cover: {formatUsd(result.basicSaUsd)}</p>
            </div>
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-blue-800 dark:text-blue-300">At 4% USD Gross</p>
              <p className="text-lg sm:text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">
                {formatUsd(result.usd4)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Conservative USD yield</p>
            </div>
            <div className="rounded-xl bg-primary/10 border border-primary/20 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">At 7% USD Gross</p>
              <p className="text-lg sm:text-2xl font-extrabold text-primary mt-1">{formatUsd(result.usd7)}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Balanced USD growth</p>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">At 9% USD Gross</p>
              <p className="text-lg sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                {formatUsd(result.usd9)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                INR equiv @7%: {formatInr(result.inrEquivAt7)}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="font-bold">GIFT City Feature</TableHead>
                  <TableHead className="font-bold">Wealth Builder Plus (IIOLIC001V01202526)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Regulator &amp; Currency</TableCell>
                  <TableCell>IFSCA (GIFT City IFSC SEZ, Gandhinagar) · 100% US Dollars (USD)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Eligible Buyers</TableCell>
                  <TableCell>NRIs, OCIs/FNIOs, Foreign Nationals &amp; Resident Indians (via RBI LRS $250k/yr cap)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Liquidity &amp; Switches</TableCell>
                  <TableCell>5-year lock-in for partial withdrawals · 4 USD funds (Bond, Secured, Balanced, Growth)</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Note: Market-linked USD returns are non-guaranteed. Check your exact Key Features Document (KFD) and Benefit Illustration from LIC&apos;s GIFT City IIO branch for exact age-specific mortality and allocation fee schedules.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
