'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Download,
  Info,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  BROCHURE_SAMPLE_AGES,
  calculateDigiTerm,
  getAllowedTermBounds,
  INSTALLMENT_MIN_THRESHOLD,
  OFFICIAL_BROCHURE_SAMPLES_50L_20Y,
  PLAN_876_MAX_ENTRY_AGE,
  PLAN_876_MIN_ENTRY_AGE,
  PLAN_876_MIN_SA,
  PLAN_876_PPT_CONFIG,
  PLAN_876_PPT_LIST,
  snapDigiTermSa,
  type DigiTermMode,
  type DigiTermOption,
  type DigiTermPptType,
  type InstallmentFrequency,
  type InstallmentYears,
} from '@/lib/lic-digi-term';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

const formatCrores = (val: number) => {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1).replace(/\.0$/, '')} L`;
  return formatINR(val);
};

const QUICK_SA = [5000000, 7500000, 10000000, 20000000, 50000000];
const INSTALLMENT_YEAR_OPTS: InstallmentYears[] = [5, 10, 15];
const INSTALLMENT_FREQ_OPTS: { id: InstallmentFrequency; label: string }[] = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'half-yearly', label: 'Half-Yearly' },
  { id: 'yearly', label: 'Yearly' },
];

export function LicDigiTermCalculator() {
  const [option, setOption] = useState<DigiTermOption>('level');
  const [pptType, setPptType] = useState<DigiTermPptType>('regular');
  const [entryAge, setEntryAge] = useState<number>(30);
  const [policyTerm, setPolicyTerm] = useState<number>(20);
  const [sumAssured, setSumAssured] = useState<number>(5000000);
  const [mode, setMode] = useState<DigiTermMode>('yearly');
  const [useCustomQuote, setUseCustomQuote] = useState<boolean>(false);
  const [customQuoteInput, setCustomQuoteInput] = useState<number>(11500);
  const [instYears, setInstYears] = useState<InstallmentYears>(10);
  const [instFreq, setInstFreq] = useState<InstallmentFrequency>('monthly');
  const [instRatePct, setInstRatePct] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const termBounds = useMemo(() => getAllowedTermBounds(entryAge, pptType), [entryAge, pptType]);

  const handleAgeChange = (nextAgeRaw: number) => {
    const nextAge = Math.min(PLAN_876_MAX_ENTRY_AGE, Math.max(PLAN_876_MIN_ENTRY_AGE, nextAgeRaw || PLAN_876_MIN_ENTRY_AGE));
    setEntryAge(nextAge);
    const nextBounds = getAllowedTermBounds(nextAge, pptType);
    if (policyTerm < nextBounds.minTerm) setPolicyTerm(nextBounds.minTerm);
    if (policyTerm > nextBounds.maxTerm) setPolicyTerm(nextBounds.maxTerm);
  };

  const handlePptChange = (nextPpt: DigiTermPptType) => {
    setPptType(nextPpt);
    const nextBounds = getAllowedTermBounds(entryAge, nextPpt);
    if (policyTerm < nextBounds.minTerm) setPolicyTerm(nextBounds.minTerm);
    if (policyTerm > nextBounds.maxTerm) setPolicyTerm(nextBounds.maxTerm);
    if (nextPpt === 'single') setMode('yearly');
  };

  const result = useMemo(
    () =>
      calculateDigiTerm({
        option,
        entryAge,
        pptType,
        policyTerm,
        sumAssured,
        mode,
        quotedAnnualPremium: useCustomQuote ? customQuoteInput : null,
        installmentYears: instYears,
        installmentFrequency: instFreq,
        illustrativeInstallmentRatePct: instRatePct,
        startYear: 2026,
      }),
    [option, entryAge, pptType, policyTerm, sumAssured, mode, useCustomQuote, customQuoteInput, instYears, instFreq, instRatePct]
  );

  const chartData = useMemo(() => {
    const rows = result.yearlySchedule;
    const keyYears = new Set([1, 5, 6, 10, 15, 20, 25, 30, 35, 40, result.policyTerm]);
    return rows
      .filter((r) => keyYears.has(r.policyYear))
      .map((r) => ({
        label: `Y${r.policyYear} (${r.age}y)`,
        'Level Cover': Math.round(r.levelCover / 100000),
        'Increasing Cover': Math.round(r.increasingCover / 100000),
      }));
  }, [result]);

  const handleReset = () => {
    setOption('level');
    setPptType('regular');
    setEntryAge(30);
    setPolicyTerm(20);
    setSumAssured(5000000);
    setMode('yearly');
    setUseCustomQuote(false);
    setCustomQuoteInput(11500);
    setInstYears(10);
    setInstFreq('monthly');
    setInstRatePct(0);
  };

  const handleLoadBrochureSample = (
    sampleOpt: DigiTermOption,
    sampleAge: number,
    samplePpt: DigiTermPptType
  ) => {
    setOption(sampleOpt);
    setEntryAge(sampleAge);
    setPptType(samplePpt);
    setPolicyTerm(20);
    setSumAssured(5000000);
    setMode('yearly');
    setUseCustomQuote(false);
  };

  const handleExportCsv = () => {
    const headers = [
      'Policy Year',
      'Calendar Year',
      'Age',
      'Level SA (INR)',
      'Increasing SA (INR)',
      'Active Cover (INR)',
      'Premium Paid (INR)',
      'Cumulative Paid (INR)',
      'Death Benefit Floor (INR)',
      'Effective Death Benefit (INR)',
    ];
    const rows = result.yearlySchedule.map((r) => [
      r.policyYear,
      r.calendarYear,
      r.age,
      r.levelCover,
      r.increasingCover,
      r.activeCover,
      r.premiumPaid,
      r.cumulativePaid,
      r.deathBenefitFloor,
      r.effectiveDeathBenefit,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-digi-term-876-${result.option}-${result.pptType}-pt${result.policyTerm}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const sourceTag = result.isUserQuote
      ? 'My licindia.in Quote'
      : result.isExactBrochureSample
        ? 'Official LIC Brochure Sample (₹50L/20Y Male Non-Smoker)'
        : `Reference Anchor (Age ${result.nearestBrochureAge}, ₹50L/20Y Male Non-Smoker)`;

    const summary = [
      `LIC's Digi Term (Plan 876, UIN: 512N356V02)`,
      `Option: ${result.option === 'level' ? 'Level SA (1×)' : 'Increasing SA (+10%/yr Y6–Y15 → 2×)'}`,
      `Age: ${result.entryAge} | Term: ${result.policyTerm}Y (to age ${result.maturityAge}) | PPT: ${PLAN_876_PPT_CONFIG[result.pptType].label}`,
      `Basic SA: ${formatINR(result.sumAssured)} | Peak Death Cover: ${formatINR(result.peakDeathBenefit)}`,
      `Premium Basis: ${sourceTag}`,
      `Payable (${result.pptType === 'single' ? 'Single' : result.mode}, 0% GST): ${formatINR(result.installmentPremium)}`,
      `Pre-Sep 2025 18% GST Saved (full PPT): ${formatINR(result.oldGstTotalSavings)}`,
      `Maturity Benefit: ₹0 (Pure Risk Term Plan)`,
      `Calculator: https://bharatsaver.com/en/lic-digi-term-calculator`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(summary)}`, '_blank', 'noopener,noreferrer');
    }
  };

  const isBrochureRefOnly = !result.isUserQuote && !result.isExactBrochureSample;

  return (
    <div id="top" className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <Badge
          variant="outline"
          className="border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          0% GST (down from 18% · eff. 22 Sep 2025)
        </Badge>
        <Badge
          variant="outline"
          className="border-sky-300 bg-sky-50 text-sky-800 dark:bg-sky-950/40 dark:text-sky-200"
        >
          Online-Only · Pure Risk Term
        </Badge>
        <Badge variant="outline">Plan 876 · UIN: 512N356V02</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Calculator className="h-5 w-5 text-primary shrink-0" />
              Digi Term 876 Inputs
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Entry 18–45 yrs · Min SA ₹50L · Max Maturity Age 75
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Death Benefit Option */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Death Benefit Option (Permanent)</legend>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'level', title: 'Option I: Level', sub: 'Constant 100% SA' },
                    { id: 'increasing', title: 'Option II: Increasing', sub: '+10%/yr Y6–Y15 (2×)' },
                  ] as const
                ).map((opt) => (
                  <Button
                    key={opt.id}
                    type="button"
                    size="sm"
                    variant={option === opt.id ? 'default' : 'outline'}
                    className="h-auto min-h-[48px] py-2 px-2 text-xs flex flex-col gap-0.5"
                    onClick={() => setOption(opt.id)}
                    aria-pressed={option === opt.id}
                  >
                    <span className="font-semibold">{opt.title}</span>
                    <span className="text-[10px] opacity-85 leading-tight text-center">{opt.sub}</span>
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* PPT Type */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Premium Paying Option</legend>
              <div className="grid grid-cols-2 gap-2">
                {PLAN_876_PPT_LIST.map((p) => (
                  <Button
                    key={p}
                    type="button"
                    size="sm"
                    variant={pptType === p ? 'default' : 'outline'}
                    className="min-h-[42px] text-xs"
                    onClick={() => handlePptChange(p)}
                    aria-pressed={pptType === p}
                  >
                    {PLAN_876_PPT_CONFIG[p].label}
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* Entry Age */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="dt-age" className="text-sm font-medium">
                  Entry Age (last birthday)
                </Label>
                <div className="flex items-center gap-1.5">
                  <Input
                    id="dt-age"
                    type="number"
                    min={PLAN_876_MIN_ENTRY_AGE}
                    max={PLAN_876_MAX_ENTRY_AGE}
                    value={entryAge}
                    onChange={(e) => handleAgeChange(Number(e.target.value))}
                    className="w-20 h-9 text-right text-sm font-semibold"
                  />
                  <span className="text-xs text-muted-foreground">yrs</span>
                </div>
              </div>
              <Slider
                value={[entryAge]}
                min={PLAN_876_MIN_ENTRY_AGE}
                max={PLAN_876_MAX_ENTRY_AGE}
                step={1}
                onValueChange={([v]) => handleAgeChange(v)}
                aria-label="Entry age slider"
              />
            </div>

            {/* Policy Term */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="dt-term" className="text-sm font-medium">
                  Policy Term ({termBounds.minTerm}–{termBounds.maxTerm} yrs)
                </Label>
                <div className="flex items-center gap-1.5">
                  <Input
                    id="dt-term"
                    type="number"
                    min={termBounds.minTerm}
                    max={termBounds.maxTerm}
                    value={policyTerm}
                    onChange={(e) => {
                      const val = Number(e.target.value) || termBounds.minTerm;
                      setPolicyTerm(Math.min(termBounds.maxTerm, Math.max(termBounds.minTerm, val)));
                    }}
                    className="w-20 h-9 text-right text-sm font-semibold"
                  />
                  <span className="text-xs text-muted-foreground">yrs</span>
                </div>
              </div>
              <Slider
                value={[policyTerm]}
                min={termBounds.minTerm}
                max={termBounds.maxTerm}
                step={1}
                onValueChange={([v]) => setPolicyTerm(v)}
                aria-label="Policy term slider"
              />
              <p className="text-[11px] text-muted-foreground">
                Cover lasts until age <strong>{result.maturityAge}</strong> (max age 75).
                {pptType === 'limited15' ? ' Limited 15Y requires min 20Y term.' : ''}
              </p>
            </div>

            {/* Basic Sum Assured */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="dt-sa" className="text-sm font-medium">
                  Basic Sum Assured
                </Label>
                <span className="text-xs font-semibold text-primary">{formatCrores(sumAssured)}</span>
              </div>
              <Input
                id="dt-sa"
                type="number"
                min={PLAN_876_MIN_SA}
                step={result.requiredSaStep}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || PLAN_876_MIN_SA)}
                className="h-10 text-sm font-semibold"
              />
              <div className="grid grid-cols-5 gap-1.5">
                {QUICK_SA.map((saVal) => (
                  <Button
                    key={saVal}
                    type="button"
                    size="sm"
                    variant={sumAssured === saVal ? 'default' : 'outline'}
                    className="min-h-[40px] px-1 text-[11px] font-medium"
                    onClick={() => setSumAssured(saVal)}
                  >
                    {formatCrores(saVal).replace(' ', '')}
                  </Button>
                ))}
              </div>
              {!result.saMultipleValid && (
                <div className="flex items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-200">
                  <span>Must be a multiple of {formatCrores(result.requiredSaStep)} in this slab.</span>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto p-0 text-[11px] underline text-amber-900 dark:text-amber-100"
                    onClick={() => setSumAssured(snapDigiTermSa(sumAssured))}
                  >
                    Snap
                  </Button>
                </div>
              )}
              {result.aboveStandard5CrCap && (
                <p className="text-[11px] text-amber-700 dark:text-amber-300">
                  Above ₹5 Cr standard limit — requires case-by-case LIC underwriting &amp; reinsurer approval.
                </p>
              )}
            </div>

            {/* Payment Mode */}
            {pptType !== 'single' && (
              <fieldset className="space-y-1.5">
                <legend className="text-sm font-medium">Payment Frequency</legend>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={mode === 'yearly' ? 'default' : 'outline'}
                    className="min-h-[42px] text-xs"
                    onClick={() => setMode('yearly')}
                    aria-pressed={mode === 'yearly'}
                  >
                    Yearly (0% loading)
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={mode === 'half-yearly' ? 'default' : 'outline'}
                    className="min-h-[42px] text-xs"
                    onClick={() => setMode('half-yearly')}
                    aria-pressed={mode === 'half-yearly'}
                  >
                    Half-Yearly (+2%)
                  </Button>
                </div>
              </fieldset>
            )}

            {/* Custom licindia.in Quote Override */}
            <div className="rounded-lg border bg-muted/40 p-3 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <Checkbox
                  id="dt-custom-quote"
                  checked={useCustomQuote}
                  onCheckedChange={(checked) => setUseCustomQuote(checked === true)}
                  className="mt-0.5"
                />
                <Label htmlFor="dt-custom-quote" className="text-xs leading-snug cursor-pointer">
                  <span className="font-semibold block">Use my exact licindia.in quote</span>
                  <span className="text-muted-foreground">
                    Recommended for ₹1 Cr+, female, smoker, or custom age/term quotes (no fabricated rate tables).
                  </span>
                </Label>
              </div>
              {useCustomQuote && (
                <div className="space-y-1 pl-6">
                  <Label htmlFor="dt-quote-amt" className="text-xs font-medium">
                    Quoted {pptType === 'single' ? 'Single' : 'Annual'} Base Premium (₹, 0% GST)
                  </Label>
                  <Input
                    id="dt-quote-amt"
                    type="number"
                    min={1000}
                    step={100}
                    value={customQuoteInput}
                    onChange={(e) => setCustomQuoteInput(Number(e.target.value) || 0)}
                    className="h-9 text-sm font-semibold"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-1 print-hide">
              <Button type="button" variant="outline" size="sm" onClick={handleReset} className="gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleShare} className="gap-1.5">
                <Share2 className="h-3.5 w-3.5" />
                {copied ? 'Copied!' : 'Copy Quote'}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => window.print()} className="gap-1.5">
                <Printer className="h-3.5 w-3.5" />
                Print
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="lg:col-span-7 space-y-4">
          {result.isUserQuote ? (
            <Alert className="border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
              <AlertTitle className="text-sm text-emerald-900 dark:text-emerald-100">
                Using Your Exact licindia.in Quote
              </AlertTitle>
              <AlertDescription className="text-xs text-emerald-800 dark:text-emerald-200">
                Showing exact 0% GST outlay, +2% half-yearly loading (if selected), pre-Sep 2025 18% GST savings, and
                cover curve for {formatCrores(result.sumAssured)}.
              </AlertDescription>
            </Alert>
          ) : result.isExactBrochureSample ? (
            <Alert className="border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
              <AlertTitle className="text-sm text-emerald-900 dark:text-emerald-100">
                Exact Official LIC Brochure Sample Matched
              </AlertTitle>
              <AlertDescription className="text-xs text-emerald-800 dark:text-emerald-200">
                Published figure for Male, Non-Smoker, Standard Life, ₹50L Basic SA, 20-year term (excl. taxes).
                Female &amp; higher-SA rebates lower this; smoker status raises it.
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-amber-300 bg-amber-50/80 dark:bg-amber-950/30">
              <Info className="h-4 w-4 text-amber-700 dark:text-amber-300" />
              <AlertTitle className="text-sm text-amber-900 dark:text-amber-100">
                Showing Nearest Official Brochure Anchor (Age {result.nearestBrochureAge}, ₹50L, 20Y PT)
              </AlertTitle>
              <AlertDescription className="text-xs text-amber-800 dark:text-amber-200">
                LIC does not publish its full Age × Term × SA rate book online, so I do <strong>not</strong> guess
                prices. Tick <strong>&ldquo;Use my exact licindia.in quote&rdquo;</strong> on the left to compute exact
                outlay and 18% GST savings for {formatCrores(result.sumAssured)} / {result.policyTerm} yrs.
              </AlertDescription>
            </Alert>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">
                  {result.pptType === 'single'
                    ? 'Single Premium'
                    : result.mode === 'half-yearly'
                      ? 'Half-Yearly (×2)'
                      : 'Annual Premium'}
                </p>
                <p className="text-lg sm:text-xl font-bold text-primary mt-0.5 tabular-nums">
                  {formatINR(result.installmentPremium)}
                </p>
                <p className="text-[10px] text-emerald-700 dark:text-emerald-300 font-medium mt-0.5">
                  0% GST {isBrochureRefOnly ? '· ₹50L ref' : ''}
                </p>
              </CardContent>
            </Card>

            <Card className="border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20">
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">18% GST Saved</p>
                <p className="text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-0.5 tabular-nums">
                  {formatINR(result.oldGstTotalSavings)}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {formatINR(result.oldGstPerPayment)}/pmt vs pre-Sep 2025
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Peak Death Cover</p>
                <p className="text-lg sm:text-xl font-bold mt-0.5 tabular-nums">
                  {formatCrores(result.peakDeathBenefit)}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {result.option === 'increasing' ? '2× from Year 15+' : 'Level throughout term'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Total Paid ({result.pptYears}Y)</p>
                <p className="text-lg sm:text-xl font-bold mt-0.5 tabular-nums">
                  {formatINR(result.totalPremiumsPaid)}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {isBrochureRefOnly
                    ? '₹50L/20Y anchor basis'
                    : `~${formatINR(result.costPerCrorePerMonth)}/mo per ₹1 Cr`}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Pure Term Reality Summary Strip */}
          <Card className="bg-muted/30">
            <CardContent className="p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Maturity Benefit: ₹0</span>
                  <span className="text-muted-foreground">Pure protection — zero ROP or bonus.</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">
                    URPV:{' '}
                    {result.urpvEligibleFromYear === null
                      ? '₹0 (Regular)'
                      : result.urpvEligibleFromYear === 1
                        ? 'Anytime (Single)'
                        : 'After 3 full yrs'}
                  </span>
                  <span className="text-muted-foreground">No traditional cash surrender value.</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">
                    Accident Rider: up to {formatCrores(result.accidentRiderMaxSa)}
                  </span>
                  <span className="text-muted-foreground">
                    UIN 512B203V03 · ceases age {result.accidentRiderCeaseAge} (max 70).
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Interactive Tabs */}
          <Tabs defaultValue="curve" className="w-full">
            <TabsList className="grid grid-cols-4 w-full h-auto">
              <TabsTrigger value="curve" className="text-xs py-2">
                Cover Curve
              </TabsTrigger>
              <TabsTrigger value="samples" className="text-xs py-2">
                Brochure Rates
              </TabsTrigger>
              <TabsTrigger value="installments" className="text-xs py-2">
                Installments
              </TabsTrigger>
              <TabsTrigger value="schedule" className="text-xs py-2">
                Schedule
              </TabsTrigger>
            </TabsList>

            {/* Tab 1: Level vs Increasing Cover Curve */}
            <TabsContent value="curve">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm sm:text-base">
                    Level vs Increasing Death Cover (₹ Lakhs)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Option II adds +10% of Basic SA every year from Year 6 to Year 15, doubling your cover to{' '}
                    {formatCrores(result.sumAssured * 2)}.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[260px] w-full">
                    {mounted ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                          <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${v}L`} />
                          <Tooltip
                            formatter={(value: number) => [`₹${value.toLocaleString('en-IN')} L`, '']}
                          />
                          <Legend wrapperStyle={{ fontSize: '12px' }} />
                          <Bar dataKey="Level Cover" fill="#64748b" radius={[3, 3, 0, 0]} />
                          <Bar dataKey="Increasing Cover" fill="#0f766e" radius={[3, 3, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full w-full rounded-md bg-muted/40 animate-pulse" />
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab 2: Official Brochure 24-cell Sample Table */}
            <TabsContent value="samples">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm sm:text-base">
                    Official LIC Brochure Samples (₹50L SA, 20Y PT, Male, Non-Smoker)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Click any row to load that exact verified official sample into the calculator. 0% GST applies from
                    22 Sep 2025.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 overflow-x-auto">
                  {(['level', 'increasing'] as DigiTermOption[]).map((opt) => (
                    <div key={opt} className="space-y-1.5">
                      <p className="text-xs font-semibold">
                        {opt === 'level' ? 'Option I: Level Sum Assured' : 'Option II: Increasing Sum Assured (2× by Y15)'}
                      </p>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs">Age</TableHead>
                            <TableHead className="text-xs text-right">Regular</TableHead>
                            <TableHead className="text-xs text-right">PPT 15</TableHead>
                            <TableHead className="text-xs text-right">PPT 10</TableHead>
                            <TableHead className="text-xs text-right">Single</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {BROCHURE_SAMPLE_AGES.map((a) => (
                            <TableRow key={`${opt}-${a}`}>
                              <TableCell className="text-xs font-medium">{a} yrs</TableCell>
                              {PLAN_876_PPT_LIST.map((p) => {
                                const val = OFFICIAL_BROCHURE_SAMPLES_50L_20Y[opt][a][p];
                                const active =
                                  !useCustomQuote &&
                                  option === opt &&
                                  entryAge === a &&
                                  pptType === p &&
                                  policyTerm === 20 &&
                                  sumAssured === 5000000;
                                return (
                                  <TableCell key={p} className="text-right p-1.5">
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant={active ? 'default' : 'ghost'}
                                      className="h-8 px-2 text-xs tabular-nums"
                                      onClick={() => handleLoadBrochureSample(opt, a, p)}
                                    >
                                      {formatINR(val)}
                                    </Button>
                                  </TableCell>
                                );
                              })}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab 3: Death Benefit Installments */}
            <TabsContent value="installments">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm sm:text-base">
                    Death Benefit in Installments (5 / 10 / 15 Years)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Based on Peak Death Cover of <strong>{formatINR(result.peakDeathBenefit)}</strong>. LIC sets the
                    effective interest rate each year; 0% below shows the principal-only floor.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <fieldset className="space-y-1.5">
                      <legend className="text-xs font-medium">Payout Duration</legend>
                      <div className="grid grid-cols-3 gap-1.5">
                        {INSTALLMENT_YEAR_OPTS.map((y) => (
                          <Button
                            key={y}
                            type="button"
                            size="sm"
                            variant={instYears === y ? 'default' : 'outline'}
                            className="min-h-[38px] text-xs"
                            onClick={() => setInstYears(y)}
                          >
                            {y} yrs
                          </Button>
                        ))}
                      </div>
                    </fieldset>

                    <fieldset className="space-y-1.5">
                      <legend className="text-xs font-medium">Frequency</legend>
                      <div className="grid grid-cols-2 gap-1.5">
                        {INSTALLMENT_FREQ_OPTS.map((f) => (
                          <Button
                            key={f.id}
                            type="button"
                            size="sm"
                            variant={instFreq === f.id ? 'default' : 'outline'}
                            className="min-h-[38px] text-xs"
                            onClick={() => setInstFreq(f.id)}
                          >
                            {f.label}
                          </Button>
                        ))}
                      </div>
                    </fieldset>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <Label htmlFor="dt-inst-rate">Illustrative LIC Interest Rate (optional)</Label>
                      <span className="font-semibold">{instRatePct}% p.a.</span>
                    </div>
                    <Slider
                      id="dt-inst-rate"
                      value={[instRatePct]}
                      min={0}
                      max={8}
                      step={0.5}
                      onValueChange={([v]) => setInstRatePct(v)}
                    />
                  </div>

                  <div className="rounded-lg border p-3.5 bg-muted/30 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-muted-foreground block">Installment Count</span>
                      <span className="text-base font-bold">{result.installmentCheck.totalInstallments}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Principal-Only Payout</span>
                      <span className="text-base font-bold tabular-nums">
                        {formatINR(result.installmentCheck.principalOnlyInstallment)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">
                        With {instRatePct}% Rate (Advance)
                      </span>
                      <span className="text-base font-bold text-primary tabular-nums">
                        {formatINR(result.installmentCheck.estimatedInstallmentWithRate)}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    Official minimum installment gate: Monthly ₹{INSTALLMENT_MIN_THRESHOLD.monthly.toLocaleString('en-IN')} ·
                    Quarterly ₹{INSTALLMENT_MIN_THRESHOLD.quarterly.toLocaleString('en-IN')} · Half-Yearly ₹
                    {INSTALLMENT_MIN_THRESHOLD['half-yearly'].toLocaleString('en-IN')} · Yearly ₹
                    {INSTALLMENT_MIN_THRESHOLD.yearly.toLocaleString('en-IN')}. Current status:{' '}
                    <strong className={result.installmentCheck.eligibleForInstallments ? 'text-emerald-700' : 'text-red-700'}>
                      {result.installmentCheck.eligibleForInstallments ? 'Eligible for installments' : 'Mandatory lump sum'}
                    </strong>
                    .
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab 4: Full Year-by-Year Table */}
            <TabsContent value="schedule">
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-sm sm:text-base">Year-by-Year Cover &amp; Outlay</CardTitle>
                    <CardDescription className="text-xs">
                      Effective Death Benefit = highest of active cover, {result.pptType === 'single' ? '125% Single' : '7× AP'}, and 105% paid.
                    </CardDescription>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={handleExportCsv} className="gap-1.5 print-hide shrink-0">
                    <Download className="h-3.5 w-3.5" />
                    CSV
                  </Button>
                </CardHeader>
                <CardContent className="overflow-x-auto max-h-[380px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Yr</TableHead>
                        <TableHead className="text-xs">Age</TableHead>
                        <TableHead className="text-xs text-right">Level</TableHead>
                        <TableHead className="text-xs text-right">Increasing</TableHead>
                        <TableHead className="text-xs text-right">Paid</TableHead>
                        <TableHead className="text-xs text-right">Cumul. Paid</TableHead>
                        <TableHead className="text-xs text-right">Eff. Death Benefit</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.yearlySchedule.map((row) => (
                        <TableRow key={row.policyYear}>
                          <TableCell className="text-xs font-medium">{row.policyYear}</TableCell>
                          <TableCell className="text-xs">{row.age}</TableCell>
                          <TableCell className="text-xs text-right tabular-nums">{formatCrores(row.levelCover)}</TableCell>
                          <TableCell className="text-xs text-right tabular-nums">{formatCrores(row.increasingCover)}</TableCell>
                          <TableCell className="text-xs text-right tabular-nums">
                            {row.premiumPaid > 0 ? formatINR(row.premiumPaid) : '—'}
                          </TableCell>
                          <TableCell className="text-xs text-right tabular-nums">{formatINR(row.cumulativePaid)}</TableCell>
                          <TableCell className="text-xs text-right font-semibold tabular-nums">
                            {formatCrores(row.effectiveDeathBenefit)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
