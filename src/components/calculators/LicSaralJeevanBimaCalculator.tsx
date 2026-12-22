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
  calculateSaralJeevanBima,
  getSaralTermBounds,
  OFFICIAL_BROCHURE_SAMPLES_AGE30_5L_20Y,
  PLAN_859_MAX_ENTRY_AGE,
  PLAN_859_MAX_SA,
  PLAN_859_MIN_ENTRY_AGE,
  PLAN_859_MIN_SA,
  PLAN_859_PPT_CONFIG,
  PLAN_859_PPT_LIST,
  PLAN_859_SA_STEP,
  snapSaralSa,
  type SaralMode,
  type SaralPptType,
} from '@/lib/lic-saral-jeevan-bima';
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

const formatLakhs = (val: number) => {
  if (val >= 100000) return `₹${(val / 100000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}L`;
  return formatINR(val);
};

const QUICK_SA = [500000, 1000000, 1500000, 2000000, 2500000];
const MODES: { id: SaralMode; label: string; sub: string }[] = [
  { id: 'yearly', label: 'Yearly', sub: '0% loading' },
  { id: 'half-yearly', label: 'Half-Yearly', sub: '+2%' },
  { id: 'monthly', label: 'Monthly', sub: '+3% NACH' },
];

export function LicSaralJeevanBimaCalculator() {
  const [pptType, setPptType] = useState<SaralPptType>('regular');
  const [entryAge, setEntryAge] = useState<number>(30);
  const [policyTerm, setPolicyTerm] = useState<number>(20);
  const [sumAssured, setSumAssured] = useState<number>(500000);
  const [mode, setMode] = useState<SaralMode>('yearly');
  const [useCustomQuote, setUseCustomQuote] = useState<boolean>(false);
  const [customQuoteInput, setCustomQuoteInput] = useState<number>(4200);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const termBounds = useMemo(() => getSaralTermBounds(entryAge, pptType), [entryAge, pptType]);

  const handleAgeChange = (nextAgeRaw: number) => {
    const nextAge = Math.min(
      PLAN_859_MAX_ENTRY_AGE,
      Math.max(PLAN_859_MIN_ENTRY_AGE, nextAgeRaw || PLAN_859_MIN_ENTRY_AGE)
    );
    setEntryAge(nextAge);
    const nextBounds = getSaralTermBounds(nextAge, pptType);
    if (nextBounds.valid) {
      if (policyTerm < nextBounds.minTerm) setPolicyTerm(nextBounds.minTerm);
      if (policyTerm > nextBounds.maxTerm) setPolicyTerm(nextBounds.maxTerm);
    }
  };

  const handlePptChange = (nextPpt: SaralPptType) => {
    setPptType(nextPpt);
    const nextBounds = getSaralTermBounds(entryAge, nextPpt);
    if (nextBounds.valid) {
      if (policyTerm < nextBounds.minTerm) setPolicyTerm(nextBounds.minTerm);
      if (policyTerm > nextBounds.maxTerm) setPolicyTerm(nextBounds.maxTerm);
    }
    if (nextPpt === 'single') setMode('yearly');
  };

  const result = useMemo(
    () =>
      calculateSaralJeevanBima({
        entryAge,
        pptType,
        policyTerm,
        sumAssured,
        mode,
        quotedAnnualPremium: useCustomQuote ? customQuoteInput : null,
        startYear: 2026,
      }),
    [entryAge, pptType, policyTerm, sumAssured, mode, useCustomQuote, customQuoteInput]
  );

  const chartData = useMemo(() => {
    const rows = result.yearlySchedule;
    return rows
      .filter((r) => r.policyYear === 1 || r.policyYear === 2 || r.policyYear % 5 === 0 || r.policyYear === result.policyTerm)
      .map((r) => ({
        label: `Y${r.policyYear}`,
        'Cumulative Paid': r.cumulativePaid,
        'Cancellation Value': r.cancellationValueEndOfYear,
      }));
  }, [result]);

  const handleLoadSample = (p: SaralPptType) => {
    setPptType(p);
    setEntryAge(30);
    setPolicyTerm(20);
    setSumAssured(500000);
    setMode('yearly');
    setUseCustomQuote(false);
  };

  const handleReset = () => {
    setPptType('regular');
    setEntryAge(30);
    setPolicyTerm(20);
    setSumAssured(500000);
    setMode('yearly');
    setUseCustomQuote(false);
    setCustomQuoteInput(4200);
  };

  const handleExportCsv = () => {
    const headers = [
      'Policy Year',
      'Calendar Year',
      'Age',
      'Premium Paid (INR)',
      'Cumulative Paid (INR)',
      'Death Benefit (INR)',
      'Cancellation Value (INR)',
    ];
    const rows = result.yearlySchedule.map((r) => [
      r.policyYear,
      r.calendarYear,
      r.age,
      r.premiumPaid,
      r.cumulativePaid,
      r.deathBenefit,
      r.cancellationValueEndOfYear,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-saral-jeevan-bima-859-${result.pptType}-pt${result.policyTerm}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const basis = result.isUserQuote
      ? 'My Official LIC Quote'
      : result.isExactBrochureSample
        ? 'Official LIC Brochure Sample (Age 30, ₹5L, 20Y PT, Offline)'
        : 'Brochure Anchor (Age 30, ₹5L, 20Y PT, Offline)';
    const summary = [
      `LIC's Saral Jeevan Bima (Plan 859, UIN: 512N341V01)`,
      `Age: ${result.entryAge} | Term: ${result.policyTerm}Y (to age ${result.maturityAge}) | PPT: ${PLAN_859_PPT_CONFIG[result.pptType].label}`,
      `Basic SA: ${formatINR(result.sumAssured)} | Day-1 Accidental Cover: ${formatINR(result.effectiveDay1AccidentalDeath)}`,
      `Premium Basis: ${basis}`,
      `Payable (${result.pptType === 'single' ? 'Single' : result.mode}, 0% GST): ${formatINR(result.installmentPremium)}`,
      `Pre-Sep 2025 18% GST Saved (full PPT): ${formatINR(result.oldGstTotalSavings)}`,
      `45-Day Waiting Period: Natural death refunds ${formatINR(result.waitingPeriodNaturalDeathRefund)} (excl. tax)`,
      `Maturity: ₹0 | Riders: None | Loan: None | Death Payout: Lump sum only`,
      `Calculator: https://bharatsaver.com/en/lic-saral-jeevan-bima-calculator`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(summary)}`, '_blank', 'noopener,noreferrer');
    }
  };

  const isAnchorOnly = !result.isUserQuote && !result.isExactBrochureSample;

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
          IRDAI Standard · ₹5L–₹25L Cover
        </Badge>
        <Badge variant="outline">Plan 859 · UIN: 512N341V01</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Calculator className="h-5 w-5 text-primary shrink-0" />
              Saral Jeevan Bima 859 Inputs
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Entry 18–65 yrs · Maturity ≤ 70 yrs · SA ₹5L–₹25L (₹50k steps)
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* PPT */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Premium Paying Option</legend>
              <div className="grid grid-cols-2 gap-2">
                {PLAN_859_PPT_LIST.map((p) => (
                  <Button
                    key={p}
                    type="button"
                    size="sm"
                    variant={pptType === p ? 'default' : 'outline'}
                    className="min-h-[42px] text-xs"
                    onClick={() => handlePptChange(p)}
                    aria-pressed={pptType === p}
                  >
                    {PLAN_859_PPT_CONFIG[p].label}
                  </Button>
                ))}
              </div>
            </fieldset>

            {!result.termConfigValid && (
              <Alert className="border-red-300 bg-red-50 dark:bg-red-950/30 py-2.5">
                <AlertTriangle className="h-4 w-4 text-red-700" />
                <AlertTitle className="text-xs font-semibold text-red-800 dark:text-red-200">
                  Age + Limited PPT exceeds maturity age 70
                </AlertTitle>
                <AlertDescription className="text-[11px] text-red-700 dark:text-red-300">
                  At entry age {entryAge}, switch to Regular Pay or Single Premium (max term {70 - entryAge} yrs).
                </AlertDescription>
              </Alert>
            )}

            {/* Entry Age */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="sjb-age" className="text-sm font-medium">
                  Entry Age (last birthday)
                </Label>
                <div className="flex items-center gap-1.5">
                  <Input
                    id="sjb-age"
                    type="number"
                    min={PLAN_859_MIN_ENTRY_AGE}
                    max={PLAN_859_MAX_ENTRY_AGE}
                    value={entryAge}
                    onChange={(e) => handleAgeChange(Number(e.target.value))}
                    className="w-20 h-9 text-right text-sm font-semibold"
                  />
                  <span className="text-xs text-muted-foreground">yrs</span>
                </div>
              </div>
              <Slider
                value={[entryAge]}
                min={PLAN_859_MIN_ENTRY_AGE}
                max={PLAN_859_MAX_ENTRY_AGE}
                step={1}
                onValueChange={([v]) => handleAgeChange(v)}
                aria-label="Entry age slider"
              />
            </div>

            {/* Policy Term */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="sjb-term" className="text-sm font-medium">
                  Policy Term ({termBounds.valid ? `${termBounds.minTerm}–${termBounds.maxTerm}` : `5–${70 - entryAge}`} yrs)
                </Label>
                <div className="flex items-center gap-1.5">
                  <Input
                    id="sjb-term"
                    type="number"
                    min={5}
                    max={40}
                    value={policyTerm}
                    onChange={(e) => setPolicyTerm(Number(e.target.value) || 5)}
                    className="w-20 h-9 text-right text-sm font-semibold"
                  />
                  <span className="text-xs text-muted-foreground">yrs</span>
                </div>
              </div>
              <Slider
                value={[result.policyTerm]}
                min={termBounds.valid ? termBounds.minTerm : 5}
                max={Math.max(termBounds.valid ? termBounds.minTerm : 5, 70 - entryAge)}
                step={1}
                onValueChange={([v]) => setPolicyTerm(v)}
                aria-label="Policy term slider"
              />
              <p className="text-[11px] text-muted-foreground">
                Cover ends at age <strong>{result.maturityAge}</strong> (max age 70).
              </p>
            </div>

            {/* Sum Assured */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="sjb-sa" className="text-sm font-medium">
                  Basic Sum Assured
                </Label>
                <span className="text-xs font-semibold text-primary">{formatLakhs(sumAssured)}</span>
              </div>
              <Input
                id="sjb-sa"
                type="number"
                min={PLAN_859_MIN_SA}
                max={PLAN_859_MAX_SA}
                step={PLAN_859_SA_STEP}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || PLAN_859_MIN_SA)}
                className="h-10 text-sm font-semibold"
              />
              <div className="grid grid-cols-5 gap-1.5">
                {QUICK_SA.map((saVal) => (
                  <Button
                    key={saVal}
                    type="button"
                    size="sm"
                    variant={sumAssured === saVal ? 'default' : 'outline'}
                    className="min-h-[40px] px-1 text-[11px]"
                    onClick={() => setSumAssured(saVal)}
                  >
                    {formatLakhs(saVal)}
                  </Button>
                ))}
              </div>
              {!result.saValid && (
                <div className="flex items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-200">
                  <span>Must be ₹5L–₹25L in multiples of ₹50,000.</span>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto p-0 text-[11px] underline text-amber-900 dark:text-amber-100"
                    onClick={() => setSumAssured(snapSaralSa(sumAssured))}
                  >
                    Snap
                  </Button>
                </div>
              )}
            </div>

            {/* Mode (NO Quarterly!) */}
            {pptType !== 'single' && (
              <fieldset className="space-y-1.5">
                <legend className="text-sm font-medium">Payment Mode (No Quarterly in Plan 859)</legend>
                <div className="grid grid-cols-3 gap-1.5">
                  {MODES.map((m) => (
                    <Button
                      key={m.id}
                      type="button"
                      size="sm"
                      variant={mode === m.id ? 'default' : 'outline'}
                      className="h-auto min-h-[46px] py-1.5 px-1 flex flex-col gap-0.5 text-xs"
                      onClick={() => setMode(m.id)}
                      aria-pressed={mode === m.id}
                    >
                      <span className="font-semibold">{m.label}</span>
                      <span className="text-[10px] opacity-85">{m.sub}</span>
                    </Button>
                  ))}
                </div>
              </fieldset>
            )}

            {/* Custom Quote Override */}
            <div className="rounded-lg border bg-muted/40 p-3 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <Checkbox
                  id="sjb-custom-quote"
                  checked={useCustomQuote}
                  onCheckedChange={(checked) => setUseCustomQuote(checked === true)}
                  className="mt-0.5"
                />
                <Label htmlFor="sjb-custom-quote" className="text-xs leading-snug cursor-pointer">
                  <span className="font-semibold block">Use my exact licindia.in / agent quote</span>
                  <span className="text-muted-foreground">
                    Best for ages ≠ 30, ₹10L–₹25L cover, smoker status, or online-rebate quotes.
                  </span>
                </Label>
              </div>
              {useCustomQuote && (
                <div className="space-y-1 pl-6">
                  <Label htmlFor="sjb-quote-amt" className="text-xs font-medium">
                    Quoted {pptType === 'single' ? 'Single' : 'Annual'} Base Premium (₹, 0% GST)
                  </Label>
                  <Input
                    id="sjb-quote-amt"
                    type="number"
                    min={500}
                    step={50}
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
                Calculated From Your Official LIC Quote
              </AlertTitle>
              <AlertDescription className="text-xs text-emerald-800 dark:text-emerald-200">
                Showing exact modal installment (+{result.modalLoadingPct}%), 0% GST outlay, 18% GST saved, 70%
                cancellation value curve, 10× AP floor, and 12-month suicide payout.
              </AlertDescription>
            </Alert>
          ) : result.isExactBrochureSample ? (
            <Alert className="border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
              <AlertTitle className="text-sm text-emerald-900 dark:text-emerald-100">
                Exact Official LIC Brochure Sample Matched
              </AlertTitle>
              <AlertDescription className="text-xs text-emerald-800 dark:text-emerald-200">
                Published offline figure for Age 30, ₹5,00,000 Basic SA, 20-year term, Standard Life (excl. taxes).
                Online purchase on licindia.in applies an online rebate; tobacco use raises the rate.
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-amber-300 bg-amber-50/80 dark:bg-amber-950/30">
              <Info className="h-4 w-4 text-amber-700 dark:text-amber-300" />
              <AlertTitle className="text-sm text-amber-900 dark:text-amber-100">
                Showing Official Brochure Anchor (Age 30, ₹5L, 20Y PT, Offline)
              </AlertTitle>
              <AlertDescription className="text-xs text-amber-800 dark:text-amber-200">
                LIC does not publish its full Age × Term × Smoker rate book online, so I do <strong>not</strong> guess
                rates. Tick <strong>&ldquo;Use my exact licindia.in / agent quote&rdquo;</strong> to run exact modal,
                GST, and cancellation-value math for {formatLakhs(result.sumAssured)} / {result.policyTerm} yrs.
              </AlertDescription>
            </Alert>
          )}

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">
                  {result.pptType === 'single'
                    ? 'Single Premium'
                    : result.mode === 'monthly'
                      ? 'Monthly (NACH)'
                      : result.mode === 'half-yearly'
                        ? 'Half-Yearly'
                        : 'Annual Premium'}
                </p>
                <p className="text-lg sm:text-xl font-bold text-primary mt-0.5 tabular-nums">
                  {formatINR(result.installmentPremium)}
                </p>
                <p className="text-[10px] text-emerald-700 dark:text-emerald-300 font-medium mt-0.5">
                  0% GST {isAnchorOnly ? '· ₹5L ref' : `· Grace ${result.graceDays}d`}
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
                <p className="text-[11px] font-medium text-muted-foreground">Day-1 Accidental Cover</p>
                <p className="text-lg sm:text-xl font-bold mt-0.5 tabular-nums">
                  {formatLakhs(result.effectiveDay1AccidentalDeath)}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Floor: {result.pptType === 'single' ? '125% SP' : '10× AP'} ({formatLakhs(result.deathMultipleFloor)})
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Peak Cancel Value</p>
                <p className="text-lg sm:text-xl font-bold mt-0.5 tabular-nums">
                  {formatINR(result.peakCancellationValue)}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {result.pcvMinYearsPaid === null
                    ? '₹0 (Regular Pay)'
                    : result.pcvMinYearsPaid === 0
                      ? 'Anytime (70% pro-rata)'
                      : 'After 2 full yrs paid'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* 45-Day Waiting Period & Key Exclusions Strip */}
          <Card className="bg-muted/30">
            <CardContent className="p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">45-Day Waiting Period</span>
                  <span className="text-muted-foreground">
                    Non-accidental death refunds {formatINR(result.waitingPeriodNaturalDeathRefund)} (100% excl. tax).
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">
                    12-Mo Suicide: {result.suicideRefundPct}% Refund
                  </span>
                  <span className="text-muted-foreground">
                    ~{formatINR(result.suicidePayoutWithin12m)} on Yr-1 base premium.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Zero Extras</span>
                  <span className="text-muted-foreground">
                    ₹0 maturity · No riders · No loan · Lump-sum claim only.
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="pcv" className="w-full">
            <TabsList className="grid grid-cols-3 w-full h-auto">
              <TabsTrigger value="pcv" className="text-xs py-2">
                Cancellation Value
              </TabsTrigger>
              <TabsTrigger value="samples" className="text-xs py-2">
                Brochure Samples
              </TabsTrigger>
              <TabsTrigger value="schedule" className="text-xs py-2">
                Year-by-Year
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pcv">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm sm:text-base">
                    Cumulative Premiums Paid vs Policy Cancellation Value (70% Pro-Rata)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {result.pptType === 'regular'
                      ? 'Regular Pay builds ₹0 Policy Cancellation Value. Switch to Limited 5Y/10Y or Single to inspect the 70% refund curve.'
                      : `Formula: 70% × Total Base Premiums Paid × (Unexpired Term ÷ ${result.policyTerm} yrs).`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px] w-full">
                    {mounted ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                          <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                          <Tooltip formatter={(val: number) => [formatINR(val), '']} />
                          <Legend wrapperStyle={{ fontSize: '12px' }} />
                          <Bar dataKey="Cumulative Paid" fill="#64748b" radius={[3, 3, 0, 0]} />
                          <Bar dataKey="Cancellation Value" fill="#0f766e" radius={[3, 3, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full w-full rounded-md bg-muted/40 animate-pulse" />
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="samples">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm sm:text-base">
                    Official LIC Brochure Samples (Age 30, ₹5L SA, 20Y PT, Offline)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Click any row to load that verified official brochure sample. 0% GST applies from 22 Sep 2025.
                  </CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">PPT Option</TableHead>
                        <TableHead className="text-xs text-right">Official Sample</TableHead>
                        <TableHead className="text-xs text-right">Total Paid (0% GST)</TableHead>
                        <TableHead className="text-xs text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {PLAN_859_PPT_LIST.map((p) => {
                        const prem = OFFICIAL_BROCHURE_SAMPLES_AGE30_5L_20Y[p];
                        const total = p === 'single' ? prem : p === 'limited5' ? prem * 5 : p === 'limited10' ? prem * 10 : prem * 20;
                        const active = !useCustomQuote && pptType === p && entryAge === 30 && policyTerm === 20 && sumAssured === 500000;
                        return (
                          <TableRow key={p}>
                            <TableCell className="text-xs font-medium">{PLAN_859_PPT_CONFIG[p].label}</TableCell>
                            <TableCell className="text-xs text-right tabular-nums">
                              {formatINR(prem)}
                              {p === 'single' ? '' : '/yr'}
                            </TableCell>
                            <TableCell className="text-xs text-right tabular-nums">{formatINR(total)}</TableCell>
                            <TableCell className="text-right">
                              <Button
                                type="button"
                                size="sm"
                                variant={active ? 'default' : 'outline'}
                                className="h-8 text-xs"
                                onClick={() => handleLoadSample(p)}
                              >
                                {active ? 'Loaded' : 'Load'}
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="schedule">
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-sm sm:text-base">Year-by-Year Outlay &amp; Cancellation Value</CardTitle>
                    <CardDescription className="text-xs">
                      Death benefit = max(Basic SA, {result.pptType === 'single' ? '125% Single' : '10× AP'}, 105% paid).
                    </CardDescription>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={handleExportCsv} className="gap-1.5 print-hide shrink-0">
                    <Download className="h-3.5 w-3.5" />
                    CSV
                  </Button>
                </CardHeader>
                <CardContent className="overflow-x-auto max-h-[360px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Yr</TableHead>
                        <TableHead className="text-xs">Age</TableHead>
                        <TableHead className="text-xs text-right">Paid</TableHead>
                        <TableHead className="text-xs text-right">Cumul. Paid</TableHead>
                        <TableHead className="text-xs text-right">Death Cover</TableHead>
                        <TableHead className="text-xs text-right">Cancel Value</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.yearlySchedule.map((row) => (
                        <TableRow key={row.policyYear}>
                          <TableCell className="text-xs font-medium">{row.policyYear}</TableCell>
                          <TableCell className="text-xs">{row.age}</TableCell>
                          <TableCell className="text-xs text-right tabular-nums">
                            {row.premiumPaid > 0 ? formatINR(row.premiumPaid) : '—'}
                          </TableCell>
                          <TableCell className="text-xs text-right tabular-nums">{formatINR(row.cumulativePaid)}</TableCell>
                          <TableCell className="text-xs text-right tabular-nums">{formatLakhs(row.deathBenefit)}</TableCell>
                          <TableCell className="text-xs text-right font-semibold tabular-nums">
                            {row.cancellationValueEndOfYear > 0 ? formatINR(row.cancellationValueEndOfYear) : '—'}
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
