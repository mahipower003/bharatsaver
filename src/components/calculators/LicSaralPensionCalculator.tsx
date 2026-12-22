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
  Info,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  calculateSaralPension,
  OFFICIAL_SP_SAMPLES_10L_AGE60,
  PLAN_862_MAX_AGE,
  PLAN_862_MIN_AGE,
  SCSS_RATE_PCT,
  type SaralPensionMode,
  type SaralPensionOption,
} from '@/lib/lic-saral-pension';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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

const QUICK_PP = [500000, 1000000, 2000000, 3000000, 5000000];
const TAX_SLABS = [0, 5, 10, 15, 20, 30];
const MODES: { id: SaralPensionMode; label: string }[] = [
  { id: 'yearly', label: 'Yearly' },
  { id: 'half-yearly', label: 'Half-Yearly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'monthly', label: 'Monthly' },
];

export function LicSaralPensionCalculator() {
  const [option, setOption] = useState<SaralPensionOption>('I');
  const [entryAge, setEntryAge] = useState<number>(60);
  const [purchasePrice, setPurchasePrice] = useState<number>(1000000);
  const [mode, setMode] = useState<SaralPensionMode>('yearly');
  const [taxSlabPct, setTaxSlabPct] = useState<number>(10);
  const [quotedAnnuity, setQuotedAnnuity] = useState<string>('');
  const [loanRatePct, setLoanRatePct] = useState<number>(9.5);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const parsedQuote = quotedAnnuity.trim() === '' ? null : Number(quotedAnnuity);

  const result = useMemo(
    () =>
      calculateSaralPension({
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
        label: `Saral Pension (Opt ${option})`,
        Gross: result.grossAnnualAnnuity,
        'Post-Tax': result.postTaxAnnualAnnuity,
      },
      {
        label: `SCSS (${SCSS_RATE_PCT}% · ≤₹30L)`,
        Gross: result.scssBenchmarkGross,
        'Post-Tax': result.scssBenchmarkPostTax,
      },
    ],
    [option, result]
  );

  const handleReset = () => {
    setOption('I');
    setEntryAge(60);
    setPurchasePrice(1000000);
    setMode('yearly');
    setTaxSlabPct(10);
    setQuotedAnnuity('');
    setLoanRatePct(9.5);
  };

  const handleShare = async () => {
    const summary = [
      `LIC's Saral Pension (Plan 862, UIN: 512N342V05)`,
      `Option ${result.option} (${result.option === 'I' ? 'Single Life + 100% ROP' : 'Joint Life 100% + 100% ROP'})`,
      `Age: ${result.entryAge} | Purchase Price: ${formatINR(result.purchasePrice)} (0% GST — saved ${formatINR(result.old18GstSaved)})`,
      `Gross Annual Pension: ${formatINR(result.grossAnnualAnnuity)} (${result.grossYieldPct}%) | Post-Tax (${result.taxSlabPct}%): ${formatINR(result.postTaxAnnualAnnuity)}/yr`,
      `Critical Illness Surrender (after 6 mos): ${formatINR(result.criticalIllnessSurrenderValue)} (flat 95% PP)`,
      `Calculator: https://bharatsaver.com/en/lic-saral-pension-calculator`,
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
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <Badge
          variant="outline"
          className="border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          0% GST (down from 1.8% · eff. 22 Sep 2025)
        </Badge>
        <Badge
          variant="outline"
          className="border-sky-300 bg-sky-50 text-sky-800 dark:bg-sky-950/40 dark:text-sky-200"
        >
          IRDAI Standard · 100% ROP Built-In
        </Badge>
        <Badge variant="outline">Plan 862 · UIN: 512N342V05</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Calculator className="h-5 w-5 text-primary shrink-0" />
              Saral Pension 862 Inputs
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Entry age 40–80 yrs · Min pension ₹12,000/yr · No max corpus
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Annuity Option (Both Return 100% PP)</legend>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'I', title: 'Option I: Single Life', sub: '100% ROP on death' },
                    { id: 'II', title: 'Option II: Joint Life', sub: '100% spouse + ROP' },
                  ] as const
                ).map((o) => (
                  <Button
                    key={o.id}
                    type="button"
                    size="sm"
                    variant={option === o.id ? 'default' : 'outline'}
                    className="h-auto min-h-[48px] py-2 px-2 flex flex-col gap-0.5 text-xs"
                    onClick={() => setOption(o.id)}
                    aria-pressed={option === o.id}
                  >
                    <span className="font-semibold">{o.title}</span>
                    <span className="text-[10px] opacity-85">{o.sub}</span>
                  </Button>
                ))}
              </div>
            </fieldset>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="sp-age" className="text-sm font-medium">
                  Entry Age ({PLAN_862_MIN_AGE}–{PLAN_862_MAX_AGE} yrs)
                </Label>
                <Input
                  id="sp-age"
                  type="number"
                  min={PLAN_862_MIN_AGE}
                  max={PLAN_862_MAX_AGE}
                  value={entryAge}
                  onChange={(e) =>
                    setEntryAge(Math.min(PLAN_862_MAX_AGE, Math.max(PLAN_862_MIN_AGE, Number(e.target.value) || 60)))
                  }
                  className="w-20 h-9 text-right text-sm font-semibold"
                />
              </div>
              <Slider
                value={[entryAge]}
                min={PLAN_862_MIN_AGE}
                max={PLAN_862_MAX_AGE}
                step={1}
                onValueChange={([v]) => setEntryAge(v)}
                aria-label="Entry age slider"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <Label htmlFor="sp-pp" className="font-medium">
                  Lump-Sum Purchase Price (No Max)
                </Label>
                <span className="font-semibold text-primary">{formatLakhs(purchasePrice)}</span>
              </div>
              <Input
                id="sp-pp"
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
            </div>

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium">Payout Frequency</legend>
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

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium">Income Tax Slab (pension is taxable)</legend>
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

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <Label htmlFor="sp-loan-rate">Illustrative Loan Rate (50%-annuity cap)</Label>
                <span className="font-semibold">{loanRatePct}% p.a.</span>
              </div>
              <Slider
                id="sp-loan-rate"
                value={[loanRatePct]}
                min={6}
                max={14}
                step={0.5}
                onValueChange={([v]) => setLoanRatePct(v)}
              />
            </div>

            <div className="rounded-lg border bg-muted/40 p-3 space-y-1.5">
              <Label htmlFor="sp-quote" className="text-xs font-semibold block">
                Exact licindia.in Yearly Quote (₹, optional)
              </Label>
              <Input
                id="sp-quote"
                type="number"
                min={0}
                step={500}
                placeholder={`Brochure ref: ₹${OFFICIAL_SP_SAMPLES_10L_AGE60[option]}`}
                value={quotedAnnuity}
                onChange={(e) => setQuotedAnnuity(e.target.value)}
                className="h-9 text-sm font-semibold"
              />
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
                Using Your Exact licindia.in Quote ({result.grossYieldPct}% Gross)
              </AlertTitle>
              <AlertDescription className="text-xs text-emerald-800 dark:text-emerald-200">
                Showing post-tax payout, 0% GST savings, 95% critical-illness surrender, and 50%-annuity loan cap.
              </AlertDescription>
            </Alert>
          ) : result.isOfficialBrochureSample ? (
            <Alert className="border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
              <AlertTitle className="text-sm text-emerald-900 dark:text-emerald-100">
                Exact Official LIC Brochure Sample (Option {option}, Age 60, ₹10L)
              </AlertTitle>
              <AlertDescription className="text-xs text-emerald-800 dark:text-emerald-200">
                Published yearly payout (spouse age 55 for Option II), excl. taxes. Online purchase can raise the rate.
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-amber-300 bg-amber-50/80 dark:bg-amber-950/30">
              <Info className="h-4 w-4 text-amber-700 dark:text-amber-300" />
              <AlertTitle className="text-sm text-amber-900 dark:text-amber-100">
                Scaled From Official Age 60 / ₹10L Brochure Sample (Option {option})
              </AlertTitle>
              <AlertDescription className="text-xs text-amber-800 dark:text-amber-200">
                Paste your exact quote on the left for personalized age-specific rates (zero fabricated rate tables).
              </AlertDescription>
            </Alert>
          )}

          {!result.meetsMinAnnuity && (
            <Alert className="border-red-300 bg-red-50 dark:bg-red-950/30">
              <AlertTriangle className="h-4 w-4 text-red-700" />
              <AlertTitle className="text-sm text-red-900 dark:text-red-100">
                Below Minimum Annuity Threshold ({formatINR(result.minRequiredPeriodic)} / {mode})
              </AlertTitle>
              <AlertDescription className="text-xs text-red-800 dark:text-red-200">
                Increase your Purchase Price so your policy generates at least ₹12,000/yr (₹1,000/mo).
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Gross ({mode})</p>
                <p className="text-lg sm:text-xl font-bold text-primary mt-0.5 tabular-nums">
                  {formatINR(result.periodicGrossApprox)}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{result.grossYieldPct}% annual yield</p>
              </CardContent>
            </Card>

            <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20">
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Post-Tax ({taxSlabPct}%)</p>
                <p className="text-lg sm:text-xl font-bold text-amber-800 dark:text-amber-200 mt-0.5 tabular-nums">
                  {formatINR(result.periodicPostTaxApprox)}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{result.postTaxYieldPct}% effective yield</p>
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
                <p className="text-[11px] font-medium text-muted-foreground">CI Surrender (95%)</p>
                <p className="text-lg sm:text-xl font-bold mt-0.5 tabular-nums">
                  {formatLakhs(result.criticalIllnessSurrenderValue)}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">After 6 mos (critical illness)</p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-muted/30">
            <CardContent className="p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">100% ROP: {formatLakhs(result.deathReturnRop)}</span>
                  <span className="text-muted-foreground">Returned to nominee on death.</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Max Loan: ≤ {formatLakhs(result.maxLoanBy50PctAnnuity)}</span>
                  <span className="text-muted-foreground">After 6 mos (interest ≤ 50% annuity).</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Non-CI Surrender</span>
                  <span className="text-muted-foreground">Not permitted — lock-in for life.</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm sm:text-base">
                Annual Pension: Saral Pension (862) vs SCSS (8.2%, ≤₹30L)
              </CardTitle>
              <CardDescription className="text-xs">
                SCSS pays a higher 5-year yield with full principal liquidity after 5 years; Saral Pension locks in income for life with no cap.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[240px] w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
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
        </div>
      </div>
    </div>
  );
}
