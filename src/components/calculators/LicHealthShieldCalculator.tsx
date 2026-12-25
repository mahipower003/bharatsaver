'use client';

import { useMemo, useState } from 'react';
import { HeartPulse, ShieldCheck, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const IDB_OPTIONS = [2500, 3000, 4000, 5000, 7500, 10000];

function formatInr(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function LicHealthShieldCalculator() {
  const [piAge, setPiAge] = useState<number>(35);
  const [familyMembers, setFamilyMembers] = useState<number>(2); // 1=Self, 2=Self+Spouse, 3=+1 Child, 4=+2 Children
  const [idb, setIdb] = useState<number>(5000); // ₹2,500 to ₹10,000 (step ₹500)
  const [ncbBlocks, setNcbBlocks] = useState<number>(1); // Every 3 consecutive claim-free years => +10% of IDB
  const [generalWardDays, setGeneralWardDays] = useState<number>(4);
  const [icuDays, setIcuDays] = useState<number>(2);
  const [surgeryCategoryPct, setSurgeryCategoryPct] = useState<number>(60); // % of MSB Sum Assured (100 x ADB)
  const [quotedAnnualPremium, setQuotedAnnualPremium] = useState<string>('');

  const result = useMemo(() => {
    const clampedIdb = Math.min(10000, Math.max(2500, Math.round(idb / 500) * 500));
    const ncbAdditionPerDay = clampedIdb * 0.1 * ncbBlocks;
    const adb = clampedIdb + ncbAdditionPerDay; // Applicable Daily Benefit
    const icuDaily = adb * 2;
    const msbPoolPerLife = adb * 100; // Major Surgical Benefit Sum Assured = 100 x ADB

    const generalWardPayout = generalWardDays * adb;
    const icuPayout = icuDays * icuDaily;
    const surgeryPayout = msbPoolPerLife * (surgeryCategoryPct / 100);
    const simulatedClaimCash = generalWardPayout + icuPayout + surgeryPayout;

    // Indicative premium if user has not entered exact branch/portal quote
    const ageFactor = 1 + Math.max(0, piAge - 25) * 0.028;
    const memberMultiplier = familyMembers === 1 ? 1 : familyMembers === 2 ? 1.82 : familyMembers === 3 ? 2.2 : 2.55;
    const indicativeAnnual = Math.round((clampedIdb / 1000) * 1450 * ageFactor * memberMultiplier);
    const parsedQuote = Number(quotedAnnualPremium);
    const isExactQuote = Number.isFinite(parsedQuote) && parsedQuote > 0;
    const annualPremium = isExactQuote ? parsedQuote : indicativeAnnual;

    const oldGst18 = annualPremium * 0.18;
    const fifteenYearOutlay = annualPremium * 15;
    const fifteenYearGstSaved = oldGst18 * 15;
    const max80DCap = piAge >= 60 ? 50000 : 25000;
    const eligible80D = Math.min(annualPremium, max80DCap);
    const taxSaved30Slab = eligible80D * 0.312;

    const ncbTimeline = [0, 1, 2, 3, 4].map((blk) => {
      const dayBenefit = clampedIdb * (1 + 0.1 * blk);
      return {
        years: blk === 0 ? 'Year 1–3 (Base)' : `After ${blk * 3} Claim-Free Yrs`,
        adb: dayBenefit,
        icu: dayBenefit * 2,
        msb: dayBenefit * 100,
      };
    });

    return {
      clampedIdb,
      ncbAdditionPerDay,
      adb,
      icuDaily,
      msbPoolPerLife,
      generalWardPayout,
      icuPayout,
      surgeryPayout,
      simulatedClaimCash,
      annualPremium,
      isExactQuote,
      oldGst18,
      fifteenYearOutlay,
      fifteenYearGstSaved,
      eligible80D,
      taxSaved30Slab,
      ncbTimeline,
    };
  }, [piAge, familyMembers, idb, ncbBlocks, generalWardDays, icuDays, surgeryCategoryPct, quotedAnnualPremium]);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <HeartPulse className="h-5 w-5 text-primary shrink-0" />
                LIC Health Shield Calculator (Plan 907 · UIN: 512N369V01)
              </CardTitle>
              <CardDescription className="mt-1">
                Simulate fixed Hospital Cash, 2× ICU Cash, 100× Major Surgical Pool, No-Claim step-ups &amp; 0% GST.
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              0% GST (Down from 18%)
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Initial Daily Benefit (IDB) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="font-semibold">Initial Daily Benefit (IDB per Insured)</Label>
              <span className="text-sm font-bold text-primary">{formatInr(result.clampedIdb)} / day</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {IDB_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setIdb(opt)}
                  className={`min-h-[38px] rounded-md border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                    result.clampedIdb === opt ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/40 hover:bg-muted'
                  }`}
                >
                  {formatInr(opt)}/day
                </button>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Official IDB band: ₹2,500 to ₹10,000/day in multiples of ₹500 (sets Major Surgical Pool = 100 × ADB).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Principal Insured Entry Age</Label>
                <span className="font-bold">{piAge} yrs (Fixed 15-Yr Term)</span>
              </div>
              <Slider min={18} max={65} step={1} value={[piAge]} onValueChange={(v) => setPiAge(v[0])} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">3-Yr Claim-Free NCB Blocks (+10% IDB each)</Label>
                <span className="font-bold">{ncbBlocks} blocks (+{ncbBlocks * 10}% IDB)</span>
              </div>
              <Slider min={0} max={4} step={1} value={[ncbBlocks]} onValueChange={(v) => setNcbBlocks(v[0])} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="font-semibold">Lives Covered Under Policy</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { n: 1, label: 'Self Only' },
                  { n: 2, label: 'Self + Spouse' },
                  { n: 3, label: '+ 1 Child' },
                  { n: 4, label: '+ 2 Children' },
                ].map((m) => (
                  <button
                    key={m.n}
                    type="button"
                    onClick={() => setFamilyMembers(m.n)}
                    className={`min-h-[38px] rounded-md border px-2 py-1 text-xs font-semibold transition-colors ${
                      familyMembers === m.n ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="hs-quote" className="font-semibold">
                Optional: Enter Official LIC Annual Quote (₹)
              </Label>
              <Input
                id="hs-quote"
                type="number"
                min={1000}
                placeholder={`Indicative: ${result.annualPremium}`}
                value={quotedAnnualPremium}
                onChange={(e) => setQuotedAnnualPremium(e.target.value)}
              />
            </div>
          </div>

          {/* Claim Scenario Simulator */}
          <div className="rounded-xl border bg-muted/30 p-4 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-foreground">
              Simulate Fixed-Benefit Claim Event (Paid On Top of Regular Mediclaim)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <Label>General Ward Days (1× ADB)</Label>
                  <span className="font-bold">{generalWardDays} days</span>
                </div>
                <Slider min={0} max={20} step={1} value={[generalWardDays]} onValueChange={(v) => setGeneralWardDays(v[0])} />
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <Label>ICU Stay Days (2× ADB)</Label>
                  <span className="font-bold">{icuDays} days</span>
                </div>
                <Slider min={0} max={15} step={1} value={[icuDays]} onValueChange={(v) => setIcuDays(v[0])} />
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <Label>Surgical Category (% of MSB)</Label>
                  <span className="font-bold">{surgeryCategoryPct}%</span>
                </div>
                <Slider min={0} max={100} step={10} value={[surgeryCategoryPct]} onValueChange={(v) => setSurgeryCategoryPct(v[0])} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Output Card */}
      <Card className="shadow-lg border-emerald-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            Plan 907 Benefit Pool &amp; Simulated Cash Payout
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl bg-primary/10 border border-primary/20 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">Applicable Daily (ADB)</p>
              <p className="text-lg sm:text-2xl font-extrabold text-primary mt-1">{formatInr(result.adb)}/day</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">ICU: {formatInr(result.icuDaily)}/day (2×)</p>
            </div>
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-blue-800 dark:text-blue-300">Major Surgical Pool</p>
              <p className="text-lg sm:text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">
                {formatInr(result.msbPoolPerLife)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">100 × ADB per insured</p>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">Simulated Claim Cash</p>
              <p className="text-lg sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                {formatInr(result.simulatedClaimCash)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Ward {formatInr(result.generalWardPayout)} + ICU {formatInr(result.icuPayout)} + MSB {formatInr(result.surgeryPayout)}
              </p>
            </div>
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">
                {result.isExactQuote ? 'Your Annual Quote' : 'Indicative Premium'}
              </p>
              <p className="text-lg sm:text-2xl font-extrabold text-amber-700 dark:text-amber-400 mt-1">
                {formatInr(result.annualPremium)}/yr
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                0% GST saves {formatInr(result.oldGst18)}/yr · 80D saves up to {formatInr(result.taxSaved30Slab)}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="font-bold">No-Claim Benefit (NCB) Milestone</TableHead>
                  <TableHead className="text-right font-bold">General Ward (1× ADB)</TableHead>
                  <TableHead className="text-right font-bold">ICU Cash (2× ADB)</TableHead>
                  <TableHead className="text-right font-bold">Major Surgical Pool (100×)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.ncbTimeline.map((row) => (
                  <TableRow key={row.years}>
                    <TableCell className="font-medium">{row.years}</TableCell>
                    <TableCell className="text-right">{formatInr(row.adb)}/day</TableCell>
                    <TableCell className="text-right">{formatInr(row.icu)}/day</TableCell>
                    <TableCell className="text-right font-bold text-primary">{formatInr(row.msb)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Benefit formulas (IDB ₹2,500–₹10,000, +10% IDB every 3 claim-free years, 2× ICU, 100× ADB Major Surgical Sum Assured, 15-year fixed term, and 0% GST eff. 22 Sep 2025) follow LIC&apos;s Health Shield (Plan 907, UIN 512N369V01) rules. Enter your official LIC quote above for exact premium &amp; 80D tax math.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
