'use client';

import { useMemo, useState } from 'react';
import { Home, ShieldCheck, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const SCHEDULE_RATES = [6, 7, 8, 9, 10, 11, 12] as const;
type ScheduleRate = (typeof SCHEDULE_RATES)[number];
type CreditPpt = 'single' | 'limited5' | 'limited10' | 'limited15';

function formatInr(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

/**
 * Exact equated annual loan amortization outstanding factor at start of Policy Year t (1..T)
 * SA_t = BSA * ((1 + i)^T - (1 + i)^(t - 1)) / ((1 + i)^T - 1)
 */
function outstandingCoverAtYear(bsa: number, term: number, annualRatePct: number, year: number): number {
  if (year <= 1) return bsa;
  if (year > term) return 0;
  const i = annualRatePct / 100;
  const powT = Math.pow(1 + i, term);
  const powPrev = Math.pow(1 + i, year - 1);
  return Math.round((bsa * (powT - powPrev)) / (powT - 1));
}

export function LicCreditLifeCalculator({ planNo }: { planNo: '877' | '878' }) {
  const isOnline = planNo === '878';
  const uin = isOnline ? '512N358V01' : '512N357V01';
  const planTitle = isOnline ? "LIC Digi Credit Life (Plan 878)" : "LIC Yuva Credit Life (Plan 877)";

  const [entryAge, setEntryAge] = useState<number>(32);
  const [policyTerm, setPolicyTerm] = useState<number>(20);
  const [loanAmount, setLoanAmount] = useState<number>(5000000); // ₹50 Lakh standard min
  const [scheduleRate, setScheduleRate] = useState<ScheduleRate>(9);
  const [actualLoanRate, setActualLoanRate] = useState<number>(8.75);
  const [ppt, setPpt] = useState<CreditPpt>('limited10');
  const [quotedPremium, setQuotedPremium] = useState<string>('');

  const minTerm = ppt === 'limited15' ? 25 : ppt === 'limited10' ? 15 : ppt === 'limited5' ? 10 : 5;
  const maxTerm = Math.max(minTerm, Math.min(30, 75 - entryAge));
  const effectiveTerm = Math.min(maxTerm, Math.max(minTerm, policyTerm));
  const effectiveBsa = Math.max(2000000, loanAmount);

  const result = useMemo(() => {
    const pptYears = ppt === 'single' ? 1 : ppt === 'limited5' ? 5 : ppt === 'limited10' ? 10 : 15;

    // Decreasing cover costs ~35-40% less than level term because average risk exposure is ~55-60% of initial BSA
    const ageBasePer50L = 3100 * Math.pow(1.068, Math.max(0, entryAge - 25));
    const channelMult = isOnline ? 1.0 : 1.13;
    const termMult = Math.max(0.55, 1 + (effectiveTerm - 20) * 0.022);
    const rateMult = 1 + (scheduleRate - 8) * 0.018; // Higher interest schedule decays slower early on
    const totalActuarialCost = (effectiveBsa / 5000000) * ageBasePer50L * effectiveTerm * 0.62 * channelMult * termMult * rateMult;

    const indicative =
      ppt === 'single'
        ? Math.round(totalActuarialCost * 0.76)
        : Math.round((totalActuarialCost * 0.86) / pptYears);

    const parsed = Number(quotedPremium);
    const isExact = Number.isFinite(parsed) && parsed > 0;
    const annualOrSingle = isExact ? parsed : indicative;
    const totalOutgo = annualOrSingle * pptYears;
    const gstSaved = totalOutgo * 0.18;

    const sampleYears = Array.from(
      new Set([1, 3, 5, Math.round(effectiveTerm / 2), Math.max(1, effectiveTerm - 3), effectiveTerm])
    )
      .filter((y) => y >= 1 && y <= effectiveTerm)
      .sort((a, b) => a - b);

    const rows = sampleYears.map((yr) => {
      const policyCover = outstandingCoverAtYear(effectiveBsa, effectiveTerm, scheduleRate, yr);
      const estLoanBalance = outstandingCoverAtYear(effectiveBsa, effectiveTerm, actualLoanRate, yr);
      const cushion = policyCover - estLoanBalance;
      return { yr, policyCover, estLoanBalance, cushion };
    });

    const hasShortfall = rows.some((r) => r.cushion < -5000);

    return {
      pptYears,
      annualOrSingle,
      totalOutgo,
      gstSaved,
      rows,
      hasShortfall,
      maturityAge: entryAge + effectiveTerm,
    };
  }, [entryAge, effectiveTerm, effectiveBsa, scheduleRate, actualLoanRate, ppt, quotedPremium, isOnline]);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <Home className="h-5 w-5 text-primary shrink-0" />
                {planTitle} Calculator (UIN: {uin})
              </CardTitle>
              <CardDescription className="mt-1">
                {isOnline ? 'Online Direct' : 'Offline Agent/Branch'} Decreasing Loan-Protection Term Schedule (6%–12% Rate) &amp; 0% GST.
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              {isOnline ? 'Online Direct · 0% GST' : 'Offline Channel · 0% GST'}
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <Label htmlFor="cl-sa" className="font-semibold">Initial Loan / Basic Sum Assured (₹)</Label>
                <span className="text-sm font-bold text-primary">{formatInr(effectiveBsa)}</span>
              </div>
              <Input
                id="cl-sa"
                type="number"
                min={2000000}
                step={500000}
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value) || 5000000)}
              />
              <p className="text-[11px] text-muted-foreground">Standard min ₹50,00,000 (up to ₹5 Cr+).</p>
            </div>

            <div className="space-y-1.5">
              <Label className="font-semibold">Policy Risk-Cover Schedule Interest Rate</Label>
              <div className="grid grid-cols-7 gap-1">
                {SCHEDULE_RATES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setScheduleRate(r)}
                    className={`min-h-[38px] rounded-md border text-xs font-bold ${
                      scheduleRate === r ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                    }`}
                  >
                    {r}%
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">Pick ≥ your actual bank loan rate so cover never trails loan balance.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Entry Age (18–45)</Label>
                <span className="font-bold">{entryAge} yrs</span>
              </div>
              <Slider min={18} max={45} step={1} value={[entryAge]} onValueChange={(v) => setEntryAge(v[0])} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Loan / Policy Term ({minTerm}–{maxTerm}Y)</Label>
                <span className="font-bold">{effectiveTerm} yrs</span>
              </div>
              <Slider min={minTerm} max={maxTerm} step={1} value={[effectiveTerm]} onValueChange={(v) => setPolicyTerm(v[0])} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Your Bank Loan Interest %</Label>
                <span className="font-bold">{actualLoanRate.toFixed(2)}%</span>
              </div>
              <Slider min={6} max={13} step={0.25} value={[actualLoanRate]} onValueChange={(v) => setActualLoanRate(v[0])} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="font-semibold">Premium Paying Term (PPT)</Label>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    ['single', 'Single Pay'],
                    ['limited5', '5-Yr Pay'],
                    ['limited10', '10-Yr Pay'],
                    ['limited15', '15-Yr Pay'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPpt(id)}
                    className={`min-h-[38px] rounded-md border text-[11px] font-semibold ${
                      ppt === id ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cl-quote" className="font-semibold">Optional Exact LIC Quote (₹)</Label>
              <Input
                id="cl-quote"
                type="number"
                placeholder={`Indicative: ${result.annualOrSingle}`}
                value={quotedPremium}
                onChange={(e) => setQuotedPremium(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-emerald-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            Year-by-Year Decreasing Risk Cover vs Bank Loan Principal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {result.hasShortfall && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs font-medium text-amber-900 dark:text-amber-300">
              Warning: Your chosen policy schedule rate ({scheduleRate}%) is lower than your bank loan rate ({actualLoanRate}%), causing mid-term cover to dip slightly below outstanding principal. Choose {Math.min(12, Math.ceil(actualLoanRate))}% schedule rate instead!
            </div>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl bg-primary/10 border border-primary/20 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">
                {ppt === 'single' ? 'Single Premium' : `Annual (${result.pptYears}Y PPT)`}
              </p>
              <p className="text-lg sm:text-2xl font-extrabold text-primary mt-1">{formatInr(result.annualOrSingle)}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">0% GST applied</p>
            </div>
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-blue-800 dark:text-blue-300">Year 1 Death Cover</p>
              <p className="text-lg sm:text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">{formatInr(effectiveBsa)}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{scheduleRate}% Risk Schedule</p>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">0% GST Saved</p>
              <p className="text-lg sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                {formatInr(result.gstSaved)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">vs old 18% GST</p>
            </div>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 border p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">Total PPT Outlay</p>
              <p className="text-lg sm:text-2xl font-extrabold text-foreground mt-1">{formatInr(result.totalOutgo)}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Cover ends at Age {result.maturityAge}</p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="font-bold">Policy Year</TableHead>
                  <TableHead className="text-right font-bold">LIC Risk Cover ({scheduleRate}%)</TableHead>
                  <TableHead className="text-right font-bold">Est. Loan Balance ({actualLoanRate}%)</TableHead>
                  <TableHead className="text-right font-bold">Surplus / Gap</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.rows.map((r) => (
                  <TableRow key={r.yr}>
                    <TableCell className="font-medium">Year {r.yr}</TableCell>
                    <TableCell className="text-right font-bold text-primary">{formatInr(r.policyCover)}</TableCell>
                    <TableCell className="text-right">{formatInr(r.estLoanBalance)}</TableCell>
                    <TableCell
                      className={`text-right font-semibold ${
                        r.cushion >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {r.cushion >= 0 ? `+${formatInr(r.cushion)}` : formatInr(r.cushion)}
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
