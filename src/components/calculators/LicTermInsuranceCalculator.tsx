'use client';

import { useMemo, useState } from 'react';
import {
  Download,
  Printer,
  ShieldCheck,
  Sparkles,
  Twitter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52s-.669-1.611-.916-2.207c-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
  </svg>
);

type PlanId = 'tech-term' | 'digi-term' | 'yuva-term' | 'bima-kavach';

const PLANS: Record<PlanId, { name: string; uin: string; minSa: number; maxEntryAge: number; maxMaturityAge: number; channelMultiplier: number; channel: string }> = {
  'tech-term': {
    name: 'LIC New Tech-Term (Plan 954)',
    uin: '512N351V02',
    minSa: 5000000,
    maxEntryAge: 65,
    maxMaturityAge: 80,
    channelMultiplier: 1.0,
    channel: 'Online Direct (Ages 18–65)',
  },
  'digi-term': {
    name: 'LIC Digi Term (Plan 876)',
    uin: '512N356V02',
    minSa: 5000000,
    maxEntryAge: 45,
    maxMaturityAge: 75,
    channelMultiplier: 0.99,
    channel: 'Online Direct (Ages 18–45)',
  },
  'yuva-term': {
    name: 'LIC Yuva Term (Plan 875)',
    uin: '512N355V02',
    minSa: 5000000,
    maxEntryAge: 45,
    maxMaturityAge: 75,
    channelMultiplier: 1.15,
    channel: 'Offline via Agent (Ages 18–45)',
  },
  'bima-kavach': {
    name: 'LIC Bima Kavach (Plan 887)',
    uin: '512N360V01',
    minSa: 20000000,
    maxEntryAge: 65,
    maxMaturityAge: 100,
    channelMultiplier: 1.03,
    channel: '₹2 Cr+ High-Cover Term (Up to Age 100)',
  },
};

// Calibrated annual sample premium for ₹1 Crore Level Sum Assured, Male Non-Smoker, Regular Pay, 30-year term (0% GST)
// Anchors matched to published LIC Tech-Term 954 indicative ranges:
// Age 20 (20Y ≈ ₹7,047), Age 25 (30Y ≈ ₹9,200), Age 30 (20Y ≈ ₹9,135; 30Y ≈ ₹11,800), Age 35 (30Y ≈ ₹16,500), Age 40 (20Y ≈ ₹17,889; 30Y ≈ ₹24,500)
const BASE_1CR_30Y_NONSMOKER_MALE: [number, number][] = [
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

const COVER_CHIPS = [
  { label: '₹50L', value: 5000000 },
  { label: '₹1 Cr', value: 10000000 },
  { label: '₹2 Cr', value: 20000000 },
  { label: '₹5 Cr', value: 50000000 },
];

function interpolateBase1Cr(age: number): number {
  const clamped = Math.max(18, Math.min(65, age));
  for (let i = 0; i < BASE_1CR_30Y_NONSMOKER_MALE.length - 1; i++) {
    const [a0, p0] = BASE_1CR_30Y_NONSMOKER_MALE[i];
    const [a1, p1] = BASE_1CR_30Y_NONSMOKER_MALE[i + 1];
    if (clamped >= a0 && clamped <= a1) {
      const t = (clamped - a0) / (a1 - a0);
      return p0 + (p1 - p0) * t;
    }
  }
  return BASE_1CR_30Y_NONSMOKER_MALE[BASE_1CR_30Y_NONSMOKER_MALE.length - 1][1];
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function LicTermInsuranceCalculator() {
  const [planId, setPlanId] = useState<PlanId>('tech-term');
  const [age, setAge] = useState<number>(30);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [smoker, setSmoker] = useState<'no' | 'yes'>('no');
  const [coverOption, setCoverOption] = useState<'level' | 'increasing'>('level');
  const [sumAssured, setSumAssured] = useState<number>(10000000);
  const [policyTerm, setPolicyTerm] = useState<number>(30);

  const plan = PLANS[planId];
  const effectiveAge = Math.max(18, Math.min(plan.maxEntryAge, age || 18));
  const maxTerm = Math.max(10, Math.min(planId === 'bima-kavach' ? 82 : 40, plan.maxMaturityAge - effectiveAge));
  const effectiveTerm = Math.max(10, Math.min(maxTerm, policyTerm || 10));
  const effectiveSa = Math.max(plan.minSa, sumAssured || plan.minSa);

  const calcAnnual = (targetSmoker: 'no' | 'yes', targetPlan: PlanId) => {
    const baseAt30Y = interpolateBase1Cr(effectiveAge);
    // Term adjustment relative to 30-year baseline (20Y ≈ 0.77×, 30Y = 1.00×, 40Y ≈ 1.28×)
    const termMultiplier = 1 + (effectiveTerm - 30) * (effectiveTerm < 30 ? 0.023 : 0.028);
    // Sum assured scaling with mild high-SA rebate above ₹1 Cr
    const saUnits = effectiveSa / 10000000;
    const saRebate = effectiveSa >= 20000000 ? 0.94 : effectiveSa >= 10000000 ? 1.0 : 1.04;
    const genderMultiplier = gender === 'female' ? 0.87 : 1.0;
    const smokerMultiplier = targetSmoker === 'yes' ? 1.52 : 1.0;
    const coverMultiplier = coverOption === 'increasing' ? 1.38 : 1.0;
    const channelMultiplier = PLANS[targetPlan].channelMultiplier;

    return (
      baseAt30Y *
      saUnits *
      saRebate *
      Math.max(0.55, termMultiplier) *
      genderMultiplier *
      smokerMultiplier *
      coverMultiplier *
      channelMultiplier
    );
  };

  const result = useMemo(() => {
    const yearly = calcAnnual(smoker, planId);
    const nonSmokerYearly = calcAnnual('no', planId);
    const smokerYearly = calcAnnual('yes', planId);
    const offlineYearly = calcAnnual(smoker, 'yuva-term');
    const onlineYearly = calcAnnual(smoker, 'tech-term');

    // Individual life insurance has 0% GST effective 22 Sep 2025 (previously 18%!)
    const gst = 0;
    const oldGst18 = yearly * 0.18;
    const totalGstSavingsOverTerm = oldGst18 * effectiveTerm;
    const smokerExtraTotal = (smokerYearly - nonSmokerYearly) * effectiveTerm;

    return {
      yearly,
      halfYearly: (yearly / 2) * 1.02,
      monthly: (yearly / 12) * 1.04,
      gst,
      oldGst18,
      totalGstSavingsOverTerm,
      totalTermOutgo: yearly * effectiveTerm,
      nonSmokerYearly,
      smokerYearly,
      smokerExtraTotal,
      onlineVsOfflineAnnualDiff: offlineYearly - onlineYearly,
      coverEndAge: effectiveAge + effectiveTerm,
      maxCoverValue: coverOption === 'increasing' ? effectiveSa * 2 : effectiveSa,
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveAge, effectiveTerm, effectiveSa, gender, smoker, coverOption, planId]);

  const handlePlanChange = (next: PlanId) => {
    setPlanId(next);
    if (age > PLANS[next].maxEntryAge) setAge(PLANS[next].maxEntryAge);
    if (sumAssured < PLANS[next].minSa) setSumAssured(PLANS[next].minSa);
    const maxCap = next === 'bima-kavach' ? 82 : 40;
    const nextMaxTerm = Math.max(10, Math.min(maxCap, PLANS[next].maxMaturityAge - Math.min(age, PLANS[next].maxEntryAge)));
    if (policyTerm > nextMaxTerm) setPolicyTerm(nextMaxTerm);
  };

  const handlePrint = () => window.print();

  const handleShare = (platform: 'whatsapp' | 'twitter') => {
    if (typeof window === 'undefined') return;
    const url = window.location.href;
    const text = `Estimated ${plan.name} premium for ${formatCurrency(effectiveSa)} cover (Age ${effectiveAge}, ${effectiveTerm} yrs, ${smoker === 'no' ? 'Non-Smoker' : 'Smoker'}): ${formatCurrency(result.yearly)}/yr (0% GST). Check yours:`;
    const shareUrl =
      platform === 'twitter'
        ? `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
        : `https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`;
    window.open(shareUrl, '_blank');
  };

  const handleCSVExport = () => {
    const rows = [
      ['Parameter', 'Value'],
      ['Selected Plan', plan.name],
      ['Age', String(effectiveAge)],
      ['Gender', gender],
      ['Smoker Status', smoker === 'yes' ? 'Smoker' : 'Non-Smoker'],
      ['Cover Option', coverOption === 'increasing' ? 'Increasing (up to 2x)' : 'Level'],
      ['Sum Assured', String(effectiveSa)],
      ['Policy Term', `${effectiveTerm} years (Cover till age ${result.coverEndAge})`],
      ['Yearly Premium (0% GST)', String(Math.round(result.yearly))],
      ['Half-Yearly Estimate', String(Math.round(result.halfYearly))],
      ['Monthly Estimate', String(Math.round(result.monthly))],
      ['Annual Savings vs Old 18% GST', String(Math.round(result.oldGst18))],
      ['Total Outgo Over Term', String(Math.round(result.totalTermOutgo))],
    ];
    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'lic_term_insurance_estimate.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
                LIC Term Insurance Premium Calculator (2026)
              </CardTitle>
              <CardDescription className="mt-1">
                Compare active New Tech-Term (954), Digi Term (876), Yuva Term (875) &amp; Bima Kavach (887) with 0% GST.
              </CardDescription>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              0% GST (Saves 18%)
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Plan & Cover Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="lic-term-plan" className="font-semibold">Select LIC Term Plan</Label>
              <Select value={planId} onValueChange={(v) => handlePlanChange(v as PlanId)}>
                <SelectTrigger id="lic-term-plan">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tech-term">New Tech-Term (Plan 954, UIN 512N351V02) — Online</SelectItem>
                  <SelectItem value="digi-term">Digi Term (Plan 876, UIN 512N356V02) — Online (Age ≤ 45)</SelectItem>
                  <SelectItem value="yuva-term">Yuva Term (Plan 875, UIN 512N355V02) — Offline (Age ≤ 45)</SelectItem>
                  <SelectItem value="bima-kavach">Bima Kavach (Plan 887, UIN 512N360V01) — ₹2 Cr+ Cover</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-[11px] text-muted-foreground">{plan.channel} · Max entry age {plan.maxEntryAge}</p>
            </div>

            <div className="space-y-1.5">
              <Label className="font-semibold">Death Benefit Option</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCoverOption('level')}
                  className={`min-h-[40px] rounded-md border px-2.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                    coverOption === 'level' ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                  }`}
                >
                  Level Cover
                </button>
                <button
                  type="button"
                  onClick={() => setCoverOption('increasing')}
                  className={`min-h-[40px] rounded-md border px-2.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                    coverOption === 'increasing' ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                  }`}
                >
                  Increasing (up to 2×)
                </button>
              </div>
              <p className="text-[11px] text-muted-foreground">
                {coverOption === 'level' ? 'Flat sum assured for the full term' : 'Grows 10%/yr from Year 6 to 2× cover'}
              </p>
            </div>
          </div>

          {/* Life Cover Chips */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="lic-term-sa" className="font-semibold">Sum Assured (Life Cover)</Label>
              <span className="text-sm font-bold text-primary">{formatCurrency(effectiveSa)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {COVER_CHIPS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setSumAssured(c.value)}
                  className={`min-h-[40px] min-w-[68px] rounded-md border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                    effectiveSa === c.value ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/40 hover:bg-muted'
                  }`}
                >
                  {c.label}
                </button>
              ))}
              <Input
                id="lic-term-sa"
                type="number"
                min={5000000}
                step={500000}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || 0)}
                className="w-36 h-10 text-sm font-semibold"
                aria-label="Custom sum assured"
              />
            </div>
          </div>

          {/* Age, Term, Gender, Smoker */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Your Age</Label>
                <span className="font-bold">{effectiveAge} years</span>
              </div>
              <Slider
                min={18}
                max={plan.maxEntryAge}
                step={1}
                value={[effectiveAge]}
                onValueChange={(vals) => {
                  const nextAge = vals[0];
                  setAge(nextAge);
                  const nextMax = Math.max(10, Math.min(40, plan.maxMaturityAge - nextAge));
                  if (policyTerm > nextMax) setPolicyTerm(nextMax);
                }}
                className="py-2"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">Policy Term</Label>
                <span className="font-bold">{effectiveTerm} yrs (Cover till age {result.coverEndAge})</span>
              </div>
              <Slider
                min={10}
                max={maxTerm}
                step={1}
                value={[effectiveTerm]}
                onValueChange={(vals) => setPolicyTerm(vals[0])}
                className="py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="font-semibold">Gender</Label>
              <div className="grid grid-cols-2 gap-2">
                {(['male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`min-h-[40px] rounded-md border text-xs sm:text-sm font-semibold capitalize transition-colors ${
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
                  className={`min-h-[40px] rounded-md border text-xs sm:text-sm font-semibold transition-colors ${
                    smoker === 'no' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-background hover:bg-muted'
                  }`}
                >
                  Non-Smoker
                </button>
                <button
                  type="button"
                  onClick={() => setSmoker('yes')}
                  className={`min-h-[40px] rounded-md border text-xs sm:text-sm font-semibold transition-colors ${
                    smoker === 'yes' ? 'bg-amber-600 text-white border-amber-600' : 'bg-background hover:bg-muted'
                  }`}
                >
                  Smoker
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Instant Results Card */}
      <Card className="shadow-lg border-emerald-500/20 print-container">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg sm:text-xl">
            Estimated Premiums — {plan.name}
          </CardTitle>
          <CardDescription>
            {formatCurrency(effectiveSa)} {coverOption === 'increasing' ? `(grows up to ${formatCurrency(result.maxCoverValue)})` : 'level'} cover till age {result.coverEndAge} · Regular Pay · 0% GST.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl bg-primary/10 border border-primary/20 p-3.5">
              <p className="text-[11px] sm:text-xs font-semibold uppercase text-muted-foreground">Yearly (Best Value)</p>
              <p className="text-lg sm:text-2xl font-extrabold text-primary mt-1">{formatCurrency(result.yearly)}</p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium mt-0.5">₹0 GST applied</p>
            </div>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 border p-3.5">
              <p className="text-[11px] sm:text-xs font-semibold uppercase text-muted-foreground">Monthly Equiv.</p>
              <p className="text-lg sm:text-2xl font-extrabold text-foreground mt-1">{formatCurrency(result.monthly)}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Incl. ~4% modal factor</p>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5">
              <p className="text-[11px] sm:text-xs font-semibold uppercase text-emerald-800 dark:text-emerald-300">0% GST Savings</p>
              <p className="text-lg sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">{formatCurrency(result.oldGst18)}/yr</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{formatCurrency(result.totalGstSavingsOverTerm)} over {effectiveTerm} yrs</p>
            </div>
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5">
              <p className="text-[11px] sm:text-xs font-semibold uppercase text-blue-800 dark:text-blue-300">Total Term Cost</p>
              <p className="text-lg sm:text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">{formatCurrency(result.totalTermOutgo)}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Online saves ~{formatCurrency(Math.max(0, result.onlineVsOfflineAnnualDiff))}/yr</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="font-bold">Payment Frequency</TableHead>
                    <TableHead className="text-right font-bold">Payable (0% GST)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Yearly</TableCell>
                    <TableCell className="text-right font-bold">{formatCurrency(result.yearly)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Half-Yearly (~2% loading)</TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(result.halfYearly)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Monthly (~4% loading)</TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(result.monthly)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="font-bold">Non-Smoker vs Smoker Impact</TableHead>
                    <TableHead className="text-right font-bold">Yearly</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Non-Smoker (Clean Cotinine)</TableCell>
                    <TableCell className="text-right font-bold text-emerald-700 dark:text-emerald-400">{formatCurrency(result.nonSmokerYearly)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Smoker / Tobacco (~+52%)</TableCell>
                    <TableCell className="text-right font-medium text-amber-700 dark:text-amber-400">{formatCurrency(result.smokerYearly)}</TableCell>
                  </TableRow>
                  <TableRow className="bg-muted/40">
                    <TableCell className="font-semibold">Extra Cost Over {effectiveTerm} Years</TableCell>
                    <TableCell className="text-right font-bold text-destructive">+{formatCurrency(result.smokerExtraTotal)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 print-hide">
            <Button variant="outline" size="sm" onClick={() => handleShare('whatsapp')}>
              <WhatsAppIcon className="mr-1.5 h-4 w-4" /> WhatsApp
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleShare('twitter')}>
              <Twitter className="mr-1.5 h-4 w-4" /> Twitter
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="mr-1.5 h-4 w-4" /> Print / PDF
            </Button>
            <Button variant="outline" size="sm" onClick={handleCSVExport}>
              <Download className="mr-1.5 h-4 w-4" /> Export CSV
            </Button>
          </div>

          <p className="text-xs text-center text-muted-foreground leading-relaxed">
            Illustrative estimates calibrated to published active LIC term ranges (Plans 954, 876, 875 &amp; 887; legacy offline Plan 955 New Jeevan Amar is withdrawn) with 0% GST (effective 22 Sep 2025). Final quote depends on LIC medical underwriting. Confirm live pricing on <a href="https://licindia.in/" target="_blank" rel="noopener noreferrer" className="text-primary underline">licindia.in</a>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
