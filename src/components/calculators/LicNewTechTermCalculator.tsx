'use client';

import { useMemo, useState } from 'react';
import { Laptop, ShieldCheck, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const SA_CHIPS = [5000000, 10000000, 15000000, 25000000];

const ANCHOR_1CR_30Y_NONSMOKER_MALE: [number, number][] = [
  [18, 6900],
  [20, 7400],
  [25, 9200],
  [30, 11800],
  [35, 16500],
  [40, 24500],
  [45, 36500],
  [50, 54000],
  [55, 79000],
  [60, 115000],
  [65, 162000],
];

function interpRate(age: number): number {
  const c = Math.max(18, Math.min(65, age));
  for (let i = 0; i < ANCHOR_1CR_30Y_NONSMOKER_MALE.length - 1; i++) {
    const [a0, r0] = ANCHOR_1CR_30Y_NONSMOKER_MALE[i];
    const [a1, r1] = ANCHOR_1CR_30Y_NONSMOKER_MALE[i + 1];
    if (c >= a0 && c <= a1) {
      return r0 + ((c - a0) / (a1 - a0)) * (r1 - r0);
    }
  }
  return 162000;
}

function formatInr(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function LicNewTechTermCalculator() {
  const [entryAge, setEntryAge] = useState<number>(32);
  const [policyTerm, setPolicyTerm] = useState<number>(30);
  const [sumAssured, setSumAssured] = useState<number>(10000000); // Min ₹50L
  const [option, setOption] = useState<'level' | 'increasing'>('level');
  const [pptMode, setPptMode] = useState<'regular' | 'limitedMinus5' | 'limitedMinus10' | 'single'>('regular');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [smoker, setSmoker] = useState<'no' | 'yes'>('no');
  const [installmentYears, setInstallmentYears] = useState<0 | 5 | 10 | 15>(0);
  const [quotedPremium, setQuotedPremium] = useState<string>('');

  const maxTerm = Math.max(10, Math.min(40, 80 - entryAge));
  const effectiveTerm = Math.max(10, Math.min(maxTerm, policyTerm));
  const effectiveSa = Math.max(5000000, sumAssured);

  const result = useMemo(() => {
    const pptYears =
      pptMode === 'single'
        ? 1
        : pptMode === 'limitedMinus10' && effectiveTerm >= 15
        ? effectiveTerm - 10
        : pptMode === 'limitedMinus5' && effectiveTerm >= 15
        ? effectiveTerm - 5
        : effectiveTerm;

    const base1Cr = interpRate(entryAge);
    const termMult = Math.max(0.55, 1 + (effectiveTerm - 30) * (effectiveTerm < 30 ? 0.023 : 0.028));
    const saUnits = effectiveSa / 10000000;
    const saRebate = effectiveSa >= 20000000 ? 0.94 : effectiveSa >= 10000000 ? 1.0 : 1.04;
    const genderMult = gender === 'female' ? 0.87 : 1.0;
    const smokerMult = smoker === 'yes' ? 1.52 : 1.0;
    const optMult = option === 'increasing' ? 1.38 : 1.0;
    const regularAnnual = base1Cr * saUnits * saRebate * termMult * genderMult * smokerMult * optMult;

    const pptMult =
      pptMode === 'single'
        ? Math.min(effectiveTerm * 0.54, 11.2)
        : pptYears < effectiveTerm
        ? (effectiveTerm / pptYears) * 0.88
        : 1.0;

    const indicative = Math.round(regularAnnual * pptMult);
    const parsed = Number(quotedPremium);
    const isExact = Number.isFinite(parsed) && parsed > 0;
    const annualOrSingle = isExact ? parsed : indicative;

    const halfYearly = Math.round(annualOrSingle * 0.51);
    const totalOutgo = annualOrSingle * pptYears;
    const gstSavedTotal = totalOutgo * 0.18;
    const offlineAgentSavingsTotal = Math.round(totalOutgo * 0.15);
    const peakCover = option === 'increasing' ? effectiveSa * 2 : effectiveSa;
    const approxMonthlyInstallmentPayout =
      installmentYears > 0 ? Math.round((peakCover * 1.12) / (installmentYears * 12)) : 0;

    return {
      pptYears,
      annualOrSingle,
      isExact,
      halfYearly,
      totalOutgo,
      gstSavedTotal,
      offlineAgentSavingsTotal,
      peakCover,
      coverEndAge: entryAge + effectiveTerm,
      approxMonthlyInstallmentPayout,
    };
  }, [entryAge, effectiveTerm, effectiveSa, option, pptMode, gender, smoker, installmentYears, quotedPremium]);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <Laptop className="h-5 w-5 text-primary shrink-0" />
                LIC New Tech-Term Calculator (Plan 954 · Active UIN: 512N351V02)
              </CardTitle>
              <CardDescription className="mt-1">
                Direct Online Pure Term Assurance for Ages 18–65 (Cover till Age 80) · ₹50L+ Cover · 0% GST.
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Online Direct · 0% GST
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="tt-sa" className="font-semibold">Basic Sum Assured (Min ₹50,00,000 · No Upper Cap)</Label>
              <span className="text-sm font-bold text-primary">{formatInr(effectiveSa)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {SA_CHIPS.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setSumAssured(v)}
                  className={`min-h-[38px] rounded-md border px-3 py-1.5 text-xs sm:text-sm font-semibold ${
                    effectiveSa === v ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/40 hover:bg-muted'
                  }`}
                >
                  {v >= 10000000 ? `₹${v / 10000000} Cr` : `₹${v / 100000}L`}
                </button>
              ))}
              <Input
                id="tt-sa"
                type="number"
                min={5000000}
                step={500000}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || 5000000)}
                className="w-36 h-10 text-sm font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Entry Age (18–65 yrs)</Label>
                <span className="font-bold">{entryAge} years</span>
              </div>
              <Slider min={18} max={65} step={1} value={[entryAge]} onValueChange={(v) => setEntryAge(v[0])} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Policy Term (10–40 yrs, Max Age 80)</Label>
                <span className="font-bold">{effectiveTerm} yrs (Till Age {result.coverEndAge})</span>
              </div>
              <Slider min={10} max={maxTerm} step={1} value={[effectiveTerm]} onValueChange={(v) => setPolicyTerm(v[0])} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="font-semibold">Cover Option</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOption('level')}
                  className={`min-h-[38px] rounded-md border text-xs font-semibold ${
                    option === 'level' ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                  }`}
                >
                  Option I: Level SA
                </button>
                <button
                  type="button"
                  onClick={() => setOption('increasing')}
                  className={`min-h-[38px] rounded-md border text-xs font-semibold ${
                    option === 'increasing' ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                  }`}
                >
                  Option II: Increasing (2×)
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="font-semibold">Premium Paying Term</Label>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    ['regular', 'Regular'],
                    ['limitedMinus5', 'Term − 5'],
                    ['limitedMinus10', 'Term − 10'],
                    ['single', 'Single'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPptMode(id)}
                    className={`min-h-[38px] rounded-md border px-1.5 py-1 text-[11px] font-semibold ${
                      pptMode === id ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="space-y-1.5">
              <Label className="font-semibold">Gender</Label>
              <div className="grid grid-cols-2 gap-1.5">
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
              <Label className="font-semibold">Tobacco / Cotinine</Label>
              <div className="grid grid-cols-2 gap-1.5">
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
              <Label className="font-semibold">Claim Payout Mode</Label>
              <div className="grid grid-cols-4 gap-1">
                {([0, 5, 10, 15] as const).map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setInstallmentYears(yr)}
                    className={`min-h-[38px] rounded-md border text-[11px] font-semibold ${
                      installmentYears === yr ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                    }`}
                  >
                    {yr === 0 ? 'Lump' : `${yr}Y`}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tt-quote" className="font-semibold">Exact Portal Quote (₹)</Label>
              <Input
                id="tt-quote"
                type="number"
                placeholder={`Est: ${result.annualOrSingle}`}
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
            Plan 954 Premium Summary &amp; Online Direct Advantage
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl bg-primary/10 border border-primary/20 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">
                {pptMode === 'single' ? 'Single Premium' : 'Yearly Premium'} (0% GST)
              </p>
              <p className="text-lg sm:text-2xl font-extrabold text-primary mt-1">{formatInr(result.annualOrSingle)}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {pptMode === 'single' ? 'One-time online payment' : `Half-Yearly: ${formatInr(result.halfYearly)}`}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-blue-800 dark:text-blue-300">Max Death Benefit</p>
              <p className="text-lg sm:text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">
                {formatInr(result.peakCover)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {installmentYears > 0
                  ? `~${formatInr(result.approxMonthlyInstallmentPayout)}/mo over ${installmentYears} yrs`
                  : '100% Tax-Free Lump Sum'}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">0% GST Saved</p>
              <p className="text-lg sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                {formatInr(result.gstSavedTotal)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Over {result.pptYears} PPT yrs (vs 18%)</p>
            </div>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 border p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">Total Outgo ({result.pptYears} Yrs)</p>
              <p className="text-lg sm:text-2xl font-extrabold text-foreground mt-1">{formatInr(result.totalOutgo)}</p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                Direct online saves ~{formatInr(result.offlineAgentSavingsTotal)}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="font-bold">Suitability Check (Age {entryAge})</TableHead>
                  <TableHead className="font-bold">Plan 954 Rule</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Why pick 954 over Digi Term (876)?</TableCell>
                  <TableCell>
                    {entryAge > 45
                      ? 'You are above age 45 — Digi Term 876 caps entry at 45, so New Tech-Term 954 (ages 18–65, cover till 80) is your active online LIC term plan!'
                      : 'At age ≤ 45, compare both Tech-Term 954 (cover up to age 80) and Digi Term 876 (cover up to age 75) on licindia.in.'}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Why pick 954 over Bima Kavach (887)?</TableCell>
                  <TableCell>
                    {effectiveSa < 20000000
                      ? 'Bima Kavach 887 requires ₹2 Cr minimum cover — Plan 954 starts at ₹50 Lakh.'
                      : 'At ₹2 Cr+, also check Bima Kavach 887 if you want cover up to age 100 or Life Stage cover boosts.'}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
