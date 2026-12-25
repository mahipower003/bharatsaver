'use client';

import { useMemo, useState } from 'react';
import { ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type OptionType = 'level' | 'increasing';
type PptType = 'regular' | 'limited15' | 'limited10' | 'limited5' | 'single';

const SA_CHIPS = [20000000, 30000000, 50000000, 100000000]; // ₹2 Cr, ₹3 Cr, ₹5 Cr, ₹10 Cr

function formatInr(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function LicBimaKavachCalculator() {
  const [entryAge, setEntryAge] = useState<number>(35);
  const [policyTerm, setPolicyTerm] = useState<number>(45); // can go up to Age 100 - entryAge
  const [sumAssured, setSumAssured] = useState<number>(20000000); // Min ₹2 Crore
  const [option, setOption] = useState<OptionType>('level');
  const [pptType, setPptType] = useState<PptType>('regular');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [smoker, setSmoker] = useState<'no' | 'yes'>('no');
  const [quotedPremium, setQuotedPremium] = useState<string>('');

  const maxTerm = Math.max(10, 100 - entryAge);
  const effectiveTerm = Math.min(maxTerm, Math.max(10, policyTerm));
  const effectiveSa = Math.max(20000000, sumAssured);

  const result = useMemo(() => {
    const pptYears =
      pptType === 'single'
        ? 1
        : pptType === 'limited5'
        ? Math.min(5, effectiveTerm)
        : pptType === 'limited10'
        ? Math.min(10, effectiveTerm)
        : pptType === 'limited15'
        ? Math.min(15, effectiveTerm)
        : effectiveTerm;

    // Indicative high-SA calibrated annual/single benchmark (when user hasn't pasted exact LIC quote)
    const ageRatePerCr = 9200 * Math.pow(1.068, Math.max(0, entryAge - 25));
    const termFactor = 1 + (effectiveTerm - 30) * 0.024;
    const optionFactor = option === 'increasing' ? 1.42 : 1.0;
    const genderFactor = gender === 'female' ? 0.86 : 1.0;
    const smokerFactor = smoker === 'yes' ? 1.54 : 1.0;
    const highSaRebate = effectiveSa >= 50000000 ? 0.91 : 0.95;
    const baseRegularAnnual =
      (effectiveSa / 10000000) *
      ageRatePerCr *
      Math.max(0.6, termFactor) *
      optionFactor *
      genderFactor *
      smokerFactor *
      highSaRebate;

    const pptLoad =
      pptType === 'single'
        ? Math.min(effectiveTerm * 0.58, 12.5)
        : pptType === 'limited5'
        ? Math.min(effectiveTerm / 5, 4.1) * 0.82
        : pptType === 'limited10'
        ? Math.min(effectiveTerm / 10, 2.6) * 0.86
        : pptType === 'limited15'
        ? Math.min(effectiveTerm / 15, 2.0) * 0.9
        : 1.0;

    const indicativeQuote = Math.round(baseRegularAnnual * pptLoad);
    const parsed = Number(quotedPremium);
    const isExact = Number.isFinite(parsed) && parsed > 0;
    const payablePerInstallmentYear = isExact ? parsed : indicativeQuote;

    const totalOutgo = payablePerInstallmentYear * pptYears;
    const oldGstSavedPerYr = payablePerInstallmentYear * 0.18;
    const totalGstSaved = totalOutgo * 0.18;
    const peakCover = option === 'increasing' ? effectiveSa * 2 : effectiveSa;
    const maturityAge = entryAge + effectiveTerm;

    const milestones = [1, 5, 6, 10, 15, Math.min(25, effectiveTerm), effectiveTerm]
      .filter((v, idx, arr) => v <= effectiveTerm && arr.indexOf(v) === idx)
      .map((yr) => {
        const incSteps = option === 'increasing' && yr >= 6 ? Math.min(10, yr - 5) : 0;
        const cover = effectiveSa * (1 + 0.1 * incSteps);
        return {
          yr,
          age: entryAge + yr,
          cover,
          premiumDue: yr <= pptYears ? payablePerInstallmentYear : 0,
        };
      });

    return {
      pptYears,
      payablePerInstallmentYear,
      isExact,
      halfYearly: Math.round(payablePerInstallmentYear * 0.51),
      totalOutgo,
      oldGstSavedPerYr,
      totalGstSaved,
      peakCover,
      maturityAge,
      milestones,
    };
  }, [entryAge, effectiveTerm, effectiveSa, option, pptType, gender, smoker, quotedPremium]);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
                LIC Bima Kavach Calculator (Plan 887 · UIN: 512N360V01)
              </CardTitle>
              <CardDescription className="mt-1">
                ₹2 Crore+ High-Value Pure Term Cover up to Age 100 · Level vs 2× Increasing SA &amp; 0% GST.
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Min ₹2 Cr · Cover up to Age 100
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Sum Assured Chips */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="bk-sa" className="font-semibold">Basic Sum Assured (Min ₹2,00,00,000)</Label>
              <span className="text-sm font-bold text-primary">{formatInr(effectiveSa)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {SA_CHIPS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setSumAssured(val)}
                  className={`min-h-[38px] rounded-md border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                    effectiveSa === val ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/40 hover:bg-muted'
                  }`}
                >
                  ₹{val / 10000000} Cr
                </button>
              ))}
              <Input
                id="bk-sa"
                type="number"
                min={20000000}
                step={2500000}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || 20000000)}
                className="w-40 h-10 text-sm font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Entry Age (18–65)</Label>
                <span className="font-bold">{entryAge} years</span>
              </div>
              <Slider min={18} max={65} step={1} value={[entryAge]} onValueChange={(v) => setEntryAge(v[0])} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Policy Term (Up to Age 100)</Label>
                <span className="font-bold">{effectiveTerm} yrs (Cover till Age {result.maturityAge})</span>
              </div>
              <Slider min={10} max={maxTerm} step={1} value={[effectiveTerm]} onValueChange={(v) => setPolicyTerm(v[0])} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="font-semibold">Death Benefit Option</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOption('level')}
                  className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-semibold ${
                    option === 'level' ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                  }`}
                >
                  Option I: Level Cover
                </button>
                <button
                  type="button"
                  onClick={() => setOption('increasing')}
                  className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-semibold ${
                    option === 'increasing' ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                  }`}
                >
                  Option II: Increasing (2×)
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="font-semibold">Premium Paying Term (PPT)</Label>
              <div className="grid grid-cols-5 gap-1.5">
                {(
                  [
                    ['regular', 'Regular'],
                    ['limited15', '15 Yr'],
                    ['limited10', '10 Yr'],
                    ['limited5', '5 Yr'],
                    ['single', 'Single'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPptType(id)}
                    className={`min-h-[38px] rounded-md border px-1.5 py-1 text-[11px] font-semibold ${
                      pptType === id ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="font-semibold">Gender</Label>
              <div className="grid grid-cols-2 gap-2">
                {(['male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`min-h-[38px] rounded-md border text-xs font-semibold capitalize ${
                      gender === g ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="font-semibold">Smoking / Cotinine Status</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSmoker('no')}
                  className={`min-h-[38px] rounded-md border text-xs font-semibold ${
                    smoker === 'no' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-background hover:bg-muted'
                  }`}
                >
                  Non-Smoker
                </button>
                <button
                  type="button"
                  onClick={() => setSmoker('yes')}
                  className={`min-h-[38px] rounded-md border text-xs font-semibold ${
                    smoker === 'yes' ? 'bg-amber-600 text-white border-amber-600' : 'bg-background hover:bg-muted'
                  }`}
                >
                  Smoker
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bk-quote" className="font-semibold">Optional Exact LIC Quote (₹)</Label>
              <Input
                id="bk-quote"
                type="number"
                placeholder={`Indicative: ${result.payablePerInstallmentYear}`}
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
            <TrendingUp className="h-5 w-5 text-primary" />
            Plan 887 Protection Trajectory &amp; 0% GST Savings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl bg-primary/10 border border-primary/20 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">
                {pptType === 'single' ? 'Single Premium' : 'Annual Premium'} (0% GST)
              </p>
              <p className="text-lg sm:text-2xl font-extrabold text-primary mt-1">
                {formatInr(result.payablePerInstallmentYear)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {pptType === 'single' ? 'One-time outlay' : `Pay for ${result.pptYears} yrs`}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-blue-800 dark:text-blue-300">Peak Life Cover</p>
              <p className="text-lg sm:text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">
                {formatInr(result.peakCover)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {option === 'increasing' ? '200% reached by Year 15' : 'Level till Age ' + result.maturityAge}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">0% GST Saved</p>
              <p className="text-lg sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                {formatInr(result.totalGstSaved)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">vs old 18% term GST</p>
            </div>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 border p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">Total PPT Outgo</p>
              <p className="text-lg sm:text-2xl font-extrabold text-foreground mt-1">{formatInr(result.totalOutgo)}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {pptType !== 'single' ? `Half-Yearly: ${formatInr(result.halfYearly)} × 2` : 'URPV available anytime'}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="font-bold">Policy Year</TableHead>
                  <TableHead className="font-bold">Insured Age</TableHead>
                  <TableHead className="text-right font-bold">Premium Due (0% GST)</TableHead>
                  <TableHead className="text-right font-bold">Death Cover in Force</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.milestones.map((m) => (
                  <TableRow key={m.yr}>
                    <TableCell className="font-medium">Year {m.yr}</TableCell>
                    <TableCell>Age {m.age}</TableCell>
                    <TableCell className="text-right">{m.premiumDue > 0 ? formatInr(m.premiumDue) : '₹0 (Paid-Up PPT)'}</TableCell>
                    <TableCell className="text-right font-bold text-primary">{formatInr(m.cover)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Option II (+10% BSA/yr from Year 6 to Year 15 → 2× BSA), ₹2 Cr minimum cover, Age 100 max maturity, 5/10/15 Limited &amp; Single PPT, and 0% GST follow official LIC Bima Kavach (Plan 887, UIN 512N360V01) terms. Paste your official quote from <code>licindia.in</code> for exact underwriting pricing.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
