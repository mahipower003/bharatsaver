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
  AKSHAY_OPTION_LIST,
  AKSHAY_OPTIONS,
  calculateJeevanAkshay,
  OFFICIAL_BROCHURE_SAMPLES_10L_AGE60,
  PLAN_857_MIN_ENTRY_AGE,
  POMIS_BENCHMARK_RATE_PCT,
  SCSS_BENCHMARK_RATE_PCT,
  type AkshayMode,
  type AkshayOption,
} from '@/lib/lic-jeevan-akshay-vii';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}L`;
  return formatINR(val);
};

const QUICK_PP = [500000, 1000000, 2500000, 5000000, 10000000];
const TAX_SLABS = [0, 5, 10, 15, 20, 30];
const MODES: { id: AkshayMode; label: string }[] = [
  { id: 'yearly', label: 'Yearly' },
  { id: 'half-yearly', label: 'Half-Yearly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'monthly', label: 'Monthly' },
];

export function LicJeevanAkshayCalculator() {
  const [option, setOption] = useState<AkshayOption>('A');
  const [entryAge, setEntryAge] = useState<number>(60);
  const [purchasePrice, setPurchasePrice] = useState<number>(1000000);
  const [mode, setMode] = useState<AkshayMode>('yearly');
  const [taxSlabPct, setTaxSlabPct] = useState<number>(10);
  const [quotedAnnuity, setQuotedAnnuity] = useState<string>('');
  const [loanRatePct, setLoanRatePct] = useState<number>(9.5);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const optionMeta = AKSHAY_OPTIONS[option];
  const parsedQuote = quotedAnnuity.trim() === '' ? null : Number(quotedAnnuity);

  const handleOptionChange = (next: AkshayOption) => {
    setOption(next);
    if (entryAge > AKSHAY_OPTIONS[next].maxEntryAge) {
      setEntryAge(AKSHAY_OPTIONS[next].maxEntryAge);
    }
    if (OFFICIAL_BROCHURE_SAMPLES_10L_AGE60[next] === undefined) {
      // Keep user's quote field ready without fabricating a number
      if (quotedAnnuity.trim() === '') setQuotedAnnuity('');
    }
  };

  const result = useMemo(
    () =>
      calculateJeevanAkshay({
        option,
        entryAge,
        purchasePrice,
        mode,
        taxSlabPct,
        quotedAnnualAnnuity: parsedQuote && Number.isFinite(parsedQuote) && parsedQuote > 0 ? parsedQuote : null,
        loanInterestRatePct: loanRatePct,
      }),
    [option, entryAge, purchasePrice, mode, taxSlabPct, parsedQuote, loanRatePct]
  );

  const chartData = useMemo(
    () => [
      {
        label: `Akshay-VII (${option})`,
        Gross: result.grossAnnualAnnuity,
        'Post-Tax': result.postTaxAnnualAnnuity,
      },
      {
        label: `SCSS (${SCSS_BENCHMARK_RATE_PCT}% · ≤₹30L)`,
        Gross: result.scssBenchmarkAnnualGross,
        'Post-Tax': result.scssBenchmarkAnnualPostTax,
      },
      {
        label: `POMIS (${POMIS_BENCHMARK_RATE_PCT}% · ≤₹9L)`,
        Gross: result.pomisBenchmarkAnnualGross,
        'Post-Tax': Math.round(result.pomisBenchmarkAnnualGross * (1 - taxSlabPct / 100)),
      },
    ],
    [option, result, taxSlabPct]
  );

  const handleReset = () => {
    setOption('A');
    setEntryAge(60);
    setPurchasePrice(1000000);
    setMode('yearly');
    setTaxSlabPct(10);
    setQuotedAnnuity('');
    setLoanRatePct(9.5);
  };

  const handleExportCsv = () => {
    const headers = ['Year', 'Age', 'Annual Gross (INR)', 'Annual Post-Tax (INR)', 'Cumulative Post-Tax (INR)', 'Death Return (INR)'];
    const rows = result.projection.map((r) => [
      r.year,
      r.age,
      r.annualGross,
      r.annualPostTax,
      r.cumulativePostTax,
      r.deathReturnIfClaimHere,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-jeevan-akshay-vii-857-opt${option}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const summary = [
      `LIC's Jeevan Akshay-VII (Plan 857, UIN: 512N337V07)`,
      `${result.optionMeta.shortName} | Age: ${result.entryAge} | Purchase Price: ${formatINR(result.purchasePrice)}`,
      `0% GST (saved ${formatINR(result.old18GstSaved)} vs pre-Sep 2025 1.8% GST)`,
      `Gross Annual Pension: ${result.grossAnnualAnnuity > 0 ? formatINR(result.grossAnnualAnnuity) : 'Enter licindia.in quote'} (${result.grossYieldPct}%)`,
      `Post-Tax (@ ${result.taxSlabPct}% slab): ${result.grossAnnualAnnuity > 0 ? formatINR(result.postTaxAnnualAnnuity) : '—'}/yr`,
      `Loan / Surrender: ${result.loanAndSurrenderAllowed ? 'Allowed after 3 mos (max 95% PP cap / 50%-annuity loan rule)' : 'Not allowed on this option'}`,
      `Calculator: https://bharatsaver.com/en/lic-jeevan-akshay-vii-calculator`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(summary)}`, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div id="top" className="space-y-5 sm:space-y-6">
      <Alert className="border-amber-300 bg-amber-50/90 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
        <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        <AlertTitle className="font-bold">
          Official LIC Update (24 Dec 2026): Withdrawn for New Sales — Existing Policyholder Servicing Tool
        </AlertTitle>
        <AlertDescription className="text-xs sm:text-sm mt-1">
          LIC moved <strong>Jeevan Akshay-VII (Plan 857, UIN: 512N337V07)</strong> to its Withdrawn Plans list on 24 December 2026. Existing Plan 857 bonds continue paying 100% of their guaranteed lifelong annuity unchanged. For new immediate pension purchases, compare LIC&apos;s active{' '}
          <a href="lic-smart-pension-calculator" className="font-semibold underline">
            Smart Pension (Plan 879)
          </a>{' '}
          and{' '}
          <a href="lic-saral-pension-calculator" className="font-semibold underline">
            Saral Pension (Plan 862)
          </a>.
        </AlertDescription>
      </Alert>

      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <Badge
          variant="outline"
          className="border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
        >
          Withdrawn Dec 2026 · Existing Policyholder Servicing
        </Badge>
        <Badge
          variant="outline"
          className="border-indigo-300 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200"
        >
          10 Annuity Options (A–J) · Lifelong Pension
        </Badge>
        <Badge variant="outline">Plan 857 · UIN: 512N337V07</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Calculator className="h-5 w-5 text-primary shrink-0" />
              Jeevan Akshay-VII Inputs
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Single Premium Immediate Annuity · Min ₹1L (Age 30+) / ₹10L (Age 25–29)
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Option A-J selector */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Annuity Option (A–J)</legend>
              <div className="grid grid-cols-5 gap-1.5">
                {AKSHAY_OPTION_LIST.map((opt) => (
                  <Button
                    key={opt}
                    type="button"
                    size="sm"
                    variant={option === opt ? 'default' : 'outline'}
                    className="min-h-[38px] text-xs font-semibold"
                    onClick={() => handleOptionChange(opt)}
                    aria-pressed={option === opt}
                  >
                    {opt}
                    {AKSHAY_OPTIONS[opt].hasRop ? '*' : ''}
                  </Button>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground leading-snug">
                <strong>{optionMeta.shortName}:</strong> {optionMeta.description} (* = Return of Purchase Price &amp; Loan/Surrender eligible).
              </p>
            </fieldset>

            {/* Age & Purchase Price */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="ja-age" className="text-sm font-medium">
                  Entry Age ({PLAN_857_MIN_ENTRY_AGE}–{optionMeta.maxEntryAge})
                </Label>
                <Input
                  id="ja-age"
                  type="number"
                  min={PLAN_857_MIN_ENTRY_AGE}
                  max={optionMeta.maxEntryAge}
                  value={entryAge}
                  onChange={(e) =>
                    setEntryAge(Math.min(optionMeta.maxEntryAge, Math.max(PLAN_857_MIN_ENTRY_AGE, Number(e.target.value) || 60)))
                  }
                  className="w-20 h-9 text-right text-sm font-semibold"
                />
              </div>
              <Slider
                value={[entryAge]}
                min={PLAN_857_MIN_ENTRY_AGE}
                max={optionMeta.maxEntryAge}
                step={1}
                onValueChange={([v]) => setEntryAge(v)}
                aria-label="Entry age slider"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <Label htmlFor="ja-pp" className="font-medium">
                  Lump-Sum Purchase Price (No Max)
                </Label>
                <span className="font-semibold text-primary">{formatLakhs(purchasePrice)}</span>
              </div>
              <Input
                id="ja-pp"
                type="number"
                min={100000}
                step={50000}
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(Number(e.target.value) || 100000)}
                className="h-9 text-sm font-semibold"
              />
              <div className="grid grid-cols-5 gap-1.5">
                {QUICK_PP.map((v) => (
                  <Button
                    key={v}
                    type="button"
                    size="sm"
                    variant={purchasePrice === v ? 'default' : 'outline'}
                    className="min-h-[38px] px-1 text-[11px]"
                    onClick={() => setPurchasePrice(v)}
                  >
                    {formatLakhs(v)}
                  </Button>
                ))}
              </div>
              {!result.purchasePriceValid && (
                <p className="text-[11px] text-amber-700 dark:text-amber-300">
                  Ages 25–29 require min ₹10,00,000 purchase price (age 30+ min ₹1,00,000).
                </p>
              )}
            </div>

            {/* Payout Frequency */}
            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium">Payout Frequency (in arrears)</legend>
              <div className="grid grid-cols-4 gap-1.5">
                {MODES.map((m) => (
                  <Button
                    key={m.id}
                    type="button"
                    size="sm"
                    variant={mode === m.id ? 'default' : 'outline'}
                    className="h-9 px-1 text-[11px]"
                    onClick={() => setMode(m.id)}
                  >
                    {m.label}
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* Tax Slab */}
            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium">Your Income Tax Slab (pension is fully taxable)</legend>
              <div className="grid grid-cols-6 gap-1">
                {TAX_SLABS.map((s) => (
                  <Button
                    key={s}
                    type="button"
                    size="sm"
                    variant={taxSlabPct === s ? 'default' : 'outline'}
                    className="h-8 px-0 text-[11px]"
                    onClick={() => setTaxSlabPct(s)}
                  >
                    {s}%
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* Exact licindia.in Annual Quote Override */}
            <div className="rounded-lg border bg-muted/40 p-3 space-y-1.5">
              <Label htmlFor="ja-quote" className="text-xs font-semibold block">
                Exact licindia.in Yearly Annuity Quote (₹, optional for A–D)
              </Label>
              <Input
                id="ja-quote"
                type="number"
                min={0}
                step={500}
                placeholder={
                  OFFICIAL_BROCHURE_SAMPLES_10L_AGE60[option]
                    ? `Brochure ref: ₹${OFFICIAL_BROCHURE_SAMPLES_10L_AGE60[option]}`
                    : 'Paste exact LIC quote (e.g. 66000)'
                }
                value={quotedAnnuity}
                onChange={(e) => setQuotedAnnuity(e.target.value)}
                className="h-9 text-sm font-semibold"
              />
              <p className="text-[11px] text-muted-foreground">
                Options E–J do not have public full tables — enter your exact quote to avoid fabricated rates.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1 print-hide">
              <Button type="button" variant="outline" size="sm" onClick={handleReset} className="gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleShare} className="gap-1.5">
                <Share2 className="h-3.5 w-3.5" />
                {copied ? 'Copied!' : 'Copy Summary'}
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
                Using Your Exact licindia.in Quote ({result.grossYieldPct}% Gross Yield)
              </AlertTitle>
              <AlertDescription className="text-xs text-emerald-800 dark:text-emerald-200">
                Showing post-tax pension at {taxSlabPct}% slab, 0% GST upfront savings, loan caps (if F/J), and SCSS/POMIS benchmarks.
              </AlertDescription>
            </Alert>
          ) : result.isOfficialBrochureSample ? (
            <Alert className="border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
              <AlertTitle className="text-sm text-emerald-900 dark:text-emerald-100">
                Exact Official LIC Brochure Sample Matched (Option {option}, Age 60, ₹10L)
              </AlertTitle>
              <AlertDescription className="text-xs text-emerald-800 dark:text-emerald-200">
                Published yearly payout in arrears, excl. taxes. Online purchase &amp; higher purchase price tiers boost yield further.
              </AlertDescription>
            </Alert>
          ) : result.grossAnnualAnnuity > 0 ? (
            <Alert className="border-amber-300 bg-amber-50/80 dark:bg-amber-950/30">
              <Info className="h-4 w-4 text-amber-700 dark:text-amber-300" />
              <AlertTitle className="text-sm text-amber-900 dark:text-amber-100">
                Scaled From Age 60 / ₹10L Official Sample (Option {option})
              </AlertTitle>
              <AlertDescription className="text-xs text-amber-800 dark:text-amber-200">
                Actual rate depends on your exact age and purchase-price band. Paste your official quote on the left for exact figures.
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-amber-300 bg-amber-50/80 dark:bg-amber-950/30">
              <AlertTriangle className="h-4 w-4 text-amber-700 dark:text-amber-300" />
              <AlertTitle className="text-sm text-amber-900 dark:text-amber-100">
                Enter Your licindia.in Quote for Option {option}
              </AlertTitle>
              <AlertDescription className="text-xs text-amber-800 dark:text-amber-200">
                I do <strong>not</strong> invent annuity rates for Option {option}. Paste your yearly annuity figure in the quote box on the left to unlock post-tax yield, 25-year schedule, and loan cap calculations.
              </AlertDescription>
            </Alert>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Gross Annual</p>
                <p className="text-lg sm:text-xl font-bold text-primary mt-0.5 tabular-nums">
                  {result.grossAnnualAnnuity > 0 ? formatINR(result.grossAnnualAnnuity) : '—'}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {result.grossAnnualAnnuity > 0 ? `${result.grossYieldPct}% · ~${formatINR(result.monthlyGrossApprox)}/mo` : 'Quote needed'}
                </p>
              </CardContent>
            </Card>

            <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20">
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Post-Tax ({taxSlabPct}%)</p>
                <p className="text-lg sm:text-xl font-bold text-amber-800 dark:text-amber-200 mt-0.5 tabular-nums">
                  {result.grossAnnualAnnuity > 0 ? formatINR(result.postTaxAnnualAnnuity) : '—'}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {result.grossAnnualAnnuity > 0 ? `${result.postTaxYieldPct}% · ~${formatINR(result.monthlyPostTaxApprox)}/mo` : 'Taxable at slab'}
                </p>
              </CardContent>
            </Card>

            <Card className="border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20">
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">1.8% GST Saved</p>
                <p className="text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-0.5 tabular-nums">
                  {formatINR(result.old18GstSaved)}
                </p>
                <p className="text-[10px] text-emerald-700 dark:text-emerald-300 mt-0.5">0% GST eff. 22 Sep 2025</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">
                  {mode === 'yearly' ? 'Per Year' : mode === 'half-yearly' ? 'Per 6 Mos' : mode === 'quarterly' ? 'Per Quarter' : 'Per Month'}
                </p>
                <p className="text-lg sm:text-xl font-bold mt-0.5 tabular-nums">
                  {result.grossAnnualAnnuity > 0 ? formatINR(result.periodicGrossApprox) : '—'}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {result.loanAndSurrenderAllowed ? 'Loan/Surrender: Yes' : 'Loan/Surrender: No'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Liquidity Strip */}
          <Card className="bg-muted/30">
            <CardContent className="p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">
                    ROP on Death: {optionMeta.hasRop ? formatLakhs(purchasePrice) : '₹0 (None)'}
                  </span>
                  <span className="text-muted-foreground">
                    {optionMeta.hasRop ? '100% Purchase Price returned.' : 'Pension stops per option terms.'}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">
                    Surrender: {result.loanAndSurrenderAllowed ? `≤ ${formatLakhs(result.surrenderMax95Cap)}` : 'Not allowed'}
                  </span>
                  <span className="text-muted-foreground">
                    {result.loanAndSurrenderAllowed ? 'After 3 mos; min(95% PP, F1/F2).' : 'Only Options F & J allow exit.'}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">
                    Loan: {result.loanAndSurrenderAllowed ? `≤ ${formatLakhs(result.maxEstimatedLoanUpperBound)}` : 'Not allowed'}
                  </span>
                  <span className="text-muted-foreground">
                    {result.loanAndSurrenderAllowed ? 'Capped at 80% SV & 50% annuity.' : 'Only Options F & J allow loans.'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="benchmark" className="w-full">
            <TabsList className="grid grid-cols-3 w-full h-auto">
              <TabsTrigger value="benchmark" className="text-xs py-2">
                vs SCSS &amp; POMIS
              </TabsTrigger>
              <TabsTrigger value="loan" className="text-xs py-2">
                Loan / Exit Caps
              </TabsTrigger>
              <TabsTrigger value="schedule" className="text-xs py-2">
                25-Yr Cashflow
              </TabsTrigger>
            </TabsList>

            <TabsContent value="benchmark">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm sm:text-base">
                    Annual Pension Comparison: Jeevan Akshay-VII vs SCSS vs POMIS
                  </CardTitle>
                  <CardDescription className="text-xs">
                    SCSS (8.2%) caps at ₹30L &amp; POMIS (7.4%) caps at ₹9L single (5-yr lock, principal returns). Akshay-VII has no cap &amp; locks rate for life.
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
                          <Bar dataKey="Gross" fill="#64748b" radius={[3, 3, 0, 0]} />
                          <Bar dataKey="Post-Tax" fill="#0f766e" radius={[3, 3, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full w-full rounded-md bg-muted/40 animate-pulse" />
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="loan">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm sm:text-base">
                    Surrender &amp; Policy Loan Dual-Cap Checker (Options F &amp; J Only)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Available after 3 months (or end of free-look). NPS/QROPS annuities follow PFRDA exit restrictions.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <Label htmlFor="ja-loan-rate">Illustrative LIC Loan Interest Rate (10Y G-Sec linked)</Label>
                      <span className="font-semibold">{loanRatePct}% p.a.</span>
                    </div>
                    <Slider
                      id="ja-loan-rate"
                      value={[loanRatePct]}
                      min={6}
                      max={14}
                      step={0.5}
                      onValueChange={([v]) => setLoanRatePct(v)}
                      disabled={!result.loanAndSurrenderAllowed}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs rounded-lg border bg-muted/30 p-3.5">
                    <div>
                      <span className="text-muted-foreground block">95% PP Surrender Ceiling</span>
                      <span className="text-base font-bold tabular-nums">
                        {result.loanAndSurrenderAllowed ? formatINR(result.surrenderMax95Cap) : 'Not eligible'}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">80% SV Loan Cap</span>
                      <span className="text-base font-bold tabular-nums">
                        {result.loanAndSurrenderAllowed ? formatINR(result.loanCapBy80PctSv) : 'Not eligible'}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">50%-Annuity Loan Cap</span>
                      <span className="text-base font-bold text-primary tabular-nums">
                        {result.loanAndSurrenderAllowed && result.grossAnnualAnnuity > 0
                          ? formatINR(result.loanCapBy50PctAnnuity)
                          : '—'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="schedule">
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-sm sm:text-base">25-Year Pension Cashflow</CardTitle>
                    <CardDescription className="text-xs">
                      {optionMeta.isIncreasing3Pct ? 'Option G increases by simple +3% p.a. on initial annuity.' : 'Fixed guaranteed annual payout for life.'}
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
                        <TableHead className="text-xs text-right">Gross/yr</TableHead>
                        <TableHead className="text-xs text-right">Post-Tax/yr</TableHead>
                        <TableHead className="text-xs text-right">Cumul. Post-Tax</TableHead>
                        <TableHead className="text-xs text-right">Death Return</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.projection.map((row) => (
                        <TableRow key={row.year}>
                          <TableCell className="text-xs font-medium">{row.year}</TableCell>
                          <TableCell className="text-xs">{row.age}</TableCell>
                          <TableCell className="text-xs text-right tabular-nums">{formatINR(row.annualGross)}</TableCell>
                          <TableCell className="text-xs text-right tabular-nums">{formatINR(row.annualPostTax)}</TableCell>
                          <TableCell className="text-xs text-right tabular-nums">{formatINR(row.cumulativePostTax)}</TableCell>
                          <TableCell className="text-xs text-right font-semibold tabular-nums">
                            {row.deathReturnIfClaimHere > 0 ? formatLakhs(row.deathReturnIfClaimHere) : '₹0'}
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
