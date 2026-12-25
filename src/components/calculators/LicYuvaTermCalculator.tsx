'use client';

import { useMemo, useState } from 'react';
import { ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  OFFICIAL_BROCHURE_SAMPLES_50L_20Y,
  type DigiTermOption,
  type DigiTermPptType,
} from '@/lib/lic-digi-term';

const SA_CHIPS = [5000000, 10000000, 20000000, 50000000];

function formatInr(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function LicYuvaTermCalculator() {
  const [entryAge, setEntryAge] = useState<number>(30);
  const [policyTerm, setPolicyTerm] = useState<number>(25);
  const [sumAssured, setSumAssured] = useState<number>(10000000);
  const [option, setOption] = useState<DigiTermOption>('level');
  const [pptType, setPptType] = useState<DigiTermPptType>('regular');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [smoker, setSmoker] = useState<'no' | 'yes'>('no');
  const [quotedPremium, setQuotedPremium] = useState<string>('');

  const minTerm = pptType === 'limited15' ? 20 : 15;
  const maxTerm = Math.max(minTerm, Math.min(40, 75 - entryAge));
  const effectiveTerm = Math.min(maxTerm, Math.max(minTerm, policyTerm));
  const effectiveSa = Math.max(5000000, sumAssured);

  const result = useMemo(() => {
    const pptYears =
      pptType === 'single' ? 1 : pptType === 'limited10' ? 10 : pptType === 'limited15' ? 15 : effectiveTerm;

    // Interpolate from verified Digi Term 876 official 50L/20Y anchors, then apply offline agent channel factor (~+14%)
    const samples = OFFICIAL_BROCHURE_SAMPLES_50L_20Y[option];
    let digiBase50L20Y: number;
    if (entryAge <= 20) {
      digiBase50L20Y = samples[20][pptType];
    } else if (entryAge <= 30) {
      const t = (entryAge - 20) / 10;
      digiBase50L20Y = samples[20][pptType] + t * (samples[30][pptType] - samples[20][pptType]);
    } else if (entryAge <= 40) {
      const t = (entryAge - 30) / 10;
      digiBase50L20Y = samples[30][pptType] + t * (samples[40][pptType] - samples[30][pptType]);
    } else {
      digiBase50L20Y = samples[40][pptType] * Math.pow(1.08, entryAge - 40);
    }

    const saScale = (effectiveSa / 5000000) * (effectiveSa >= 20000000 ? 0.93 : effectiveSa >= 10000000 ? 0.96 : 1.0);
    const termScale = 1 + (effectiveTerm - 20) * 0.024;
    const genderScale = gender === 'female' ? 0.87 : 1.0;
    const smokerScale = smoker === 'yes' ? 1.52 : 1.0;

    const online876Est = Math.round(digiBase50L20Y * saScale * Math.max(0.75, termScale) * genderScale * smokerScale);
    const offline875Est = Math.round(online876Est * 1.14);

    const parsed = Number(quotedPremium);
    const isExact = Number.isFinite(parsed) && parsed > 0;
    const yuvaAnnualOrSingle = isExact ? parsed : offline875Est;
    const halfYearly = Math.round(yuvaAnnualOrSingle * 0.51);
    const totalOutgo = yuvaAnnualOrSingle * pptYears;
    const gstSaved = totalOutgo * 0.18;
    const online876DiffOverPpt = Math.max(0, (yuvaAnnualOrSingle - online876Est) * pptYears);
    const peakCover = option === 'increasing' ? effectiveSa * 2 : effectiveSa;

    return {
      pptYears,
      yuvaAnnualOrSingle,
      online876Est,
      isExact,
      halfYearly,
      totalOutgo,
      gstSaved,
      online876DiffOverPpt,
      peakCover,
      maturityAge: entryAge + effectiveTerm,
    };
  }, [entryAge, effectiveTerm, effectiveSa, option, pptType, gender, smoker, quotedPremium]);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <Users className="h-5 w-5 text-primary shrink-0" />
                LIC Yuva Term Calculator (Plan 875 · Active UIN: 512N355V02)
              </CardTitle>
              <CardDescription className="mt-1">
                Active Offline Agent-Assisted Term Plan for Ages 18–45 · Compare vs Online Digi Term (876) &amp; 0% GST.
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Ages 18–45 · 0% GST
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="yt-sa" className="font-semibold">Basic Sum Assured (₹50L to ₹5 Cr+)</Label>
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
                id="yt-sa"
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
                <Label className="font-semibold">Entry Age (18–45 years)</Label>
                <span className="font-bold">{entryAge} years</span>
              </div>
              <Slider min={18} max={45} step={1} value={[entryAge]} onValueChange={(v) => setEntryAge(v[0])} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Policy Term ({minTerm}–{maxTerm} yrs, Max Age 75)</Label>
                <span className="font-bold">{effectiveTerm} yrs (Till Age {result.maturityAge})</span>
              </div>
              <Slider min={minTerm} max={maxTerm} step={1} value={[effectiveTerm]} onValueChange={(v) => setPolicyTerm(v[0])} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="font-semibold">Death Benefit Option</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOption('level')}
                  className={`min-h-[38px] rounded-md border text-xs font-semibold ${
                    option === 'level' ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                  }`}
                >
                  Option I: Level Cover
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
              <Label className="font-semibold">Premium Paying Term (PPT)</Label>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    ['regular', 'Regular'],
                    ['limited15', '15 Yrs'],
                    ['limited10', '10 Yrs'],
                    ['single', 'Single'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPptType(id)}
                    className={`min-h-[38px] rounded-md border text-[11px] font-semibold ${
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
              <Label className="font-semibold">Tobacco / Smoking</Label>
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
              <Label htmlFor="yt-quote" className="font-semibold">Optional Agent Quote (₹)</Label>
              <Input
                id="yt-quote"
                type="number"
                placeholder={`Indicative: ${result.yuvaAnnualOrSingle}`}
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
            Yuva Term (875 Offline) vs Digi Term (876 Online) Comparison
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl bg-primary/10 border border-primary/20 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">Yuva Term 875 (Offline)</p>
              <p className="text-lg sm:text-2xl font-extrabold text-primary mt-1">{formatInr(result.yuvaAnnualOrSingle)}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {pptType === 'single' ? 'Single Pay · 0% GST' : `Half-Yearly: ${formatInr(result.halfYearly)}`}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">Digi Term 876 (Online Twin)</p>
              <p className="text-lg sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                ~{formatInr(result.online876Est)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Saves ~{formatInr(result.online876DiffOverPpt)} over PPT
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-blue-800 dark:text-blue-300">Peak Life Cover</p>
              <p className="text-lg sm:text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">
                {formatInr(result.peakCover)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Till Age {result.maturityAge}</p>
            </div>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 border p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">0% GST Savings</p>
              <p className="text-lg sm:text-2xl font-extrabold text-foreground mt-1">{formatInr(result.gstSaved)}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">vs old 18% term GST</p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="font-bold">Rule Head</TableHead>
                  <TableHead className="font-bold">Yuva Term (Plan 875)</TableHead>
                  <TableHead className="font-bold">Digi Term (Plan 876)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Active UIN</TableCell>
                  <TableCell>512N355V02 (Offline via Agent/Branch)</TableCell>
                  <TableCell>512N356V02 (Online Direct at licindia.in)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Benefits &amp; Eligibility</TableCell>
                  <TableCell>Ages 18–45 · ₹50L–₹5 Cr+ · Level / 2× Increasing</TableCell>
                  <TableCell>Identical product benefits, lower online rate</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Early Surrender (URPV)</TableCell>
                  <TableCell colSpan={2}>
                    Regular Pay: ₹0 · Limited Pay (10/15Y): after 3 full years · Single Pay: anytime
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
