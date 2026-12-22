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
  calculateNavJeevanShree,
  PLAN_912_MIN_SA,
  PLAN_912_PPT_CONFIG,
  PLAN_912_PPT_LIST,
  PLAN_912_SA_STEP,
  type NavJeevanShreeMode,
  type NavJeevanShreeOption,
  type NavJeevanShreePpt,
} from '@/lib/lic-nav-jeevan-shree';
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
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2).replace(/\.00$/, '')}Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  if (val >= 1000) return `₹${Math.round(val / 1000)}k`;
  return `₹${val}`;
};

const QUICK_SA = [500000, 1000000, 1500000, 2500000, 5000000];
const MODES: { id: NavJeevanShreeMode; label: string; rebate: string }[] = [
  { id: 'yearly', label: 'Yearly', rebate: '~2% off' },
  { id: 'half-yearly', label: 'Half-Yearly', rebate: '~1% off' },
  { id: 'quarterly', label: 'Quarterly', rebate: '0%' },
  { id: 'monthly', label: 'Monthly', rebate: 'NACH' },
];

export function LicNavJeevanShreeCalculator() {
  const [option, setOption] = useState<NavJeevanShreeOption>('II');
  const [entryAge, setEntryAge] = useState<number>(30);
  const [ppt, setPpt] = useState<NavJeevanShreePpt>(12);
  const [policyTerm, setPolicyTerm] = useState<number>(20);
  const [sumAssured, setSumAssured] = useState<number>(1000000);
  const [mode, setMode] = useState<NavJeevanShreeMode>('yearly');
  const [extraGaBoost, setExtraGaBoost] = useState<number>(0);
  const [useQuotedPremium, setUseQuotedPremium] = useState<boolean>(false);
  const [quotedPremiumInput, setQuotedPremiumInput] = useState<number>(100000);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cfg = PLAN_912_PPT_CONFIG[ppt];

  const handlePptChange = (nextPpt: NavJeevanShreePpt) => {
    setPpt(nextPpt);
    const nextCfg = PLAN_912_PPT_CONFIG[nextPpt];
    if (policyTerm < nextCfg.minTerm) setPolicyTerm(nextCfg.minTerm);
    if (policyTerm > nextCfg.maxTerm) setPolicyTerm(nextCfg.maxTerm);
    if (entryAge > nextCfg.maxEntryAge) setEntryAge(nextCfg.maxEntryAge);
  };

  const result = useMemo(
    () =>
      calculateNavJeevanShree({
        option,
        entryAge,
        ppt,
        policyTerm,
        sumAssured,
        mode,
        extraGaBoostPct: extraGaBoost,
        quotedAnnualPremium: useQuotedPremium ? quotedPremiumInput : null,
        startYear: 2026,
      }),
    [option, entryAge, ppt, policyTerm, sumAssured, mode, extraGaBoost, useQuotedPremium, quotedPremiumInput]
  );

  const handleReset = () => {
    setOption('II');
    setEntryAge(30);
    setPpt(12);
    setPolicyTerm(20);
    setSumAssured(1000000);
    setMode('yearly');
    setExtraGaBoost(0);
    setUseQuotedPremium(false);
    setQuotedPremiumInput(100000);
  };

  const handleExportCsv = () => {
    const headers = [
      'Policy Year',
      'Calendar Year',
      'Age',
      'Premium Paid (INR)',
      'Cumulative Paid (INR)',
      'GA Added (INR)',
      'Accrued GA (INR)',
      'Death Benefit (INR)',
      'Maturity Payout (INR)',
    ];
    const rows = result.yearlySchedule.map((r) => [
      r.policyYear,
      r.calendarYear,
      r.age,
      r.premiumPaid,
      r.cumulativePremium,
      r.gaAddedThisYear,
      r.accruedGa,
      r.deathBenefitIfClaimHere,
      r.maturityPayout,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-nav-jeevan-shree-912-opt${result.option}-ppt${result.ppt}-pt${result.policyTerm}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const summary = [
      `LIC Nav Jeevan Shree (Plan 912, UIN: 512N387V02)`,
      `Option ${result.option} (${result.deathMultiple}× AP) | Age: ${result.entryAge} | PPT ${result.ppt}Y / PT ${result.policyTerm}Y`,
      `Basic SA: ${formatINR(result.sumAssured)} | Tabular AP (${result.isIllustrativePremium ? 'Illustrative' : 'LIC Quote'}): ${formatINR(result.tabularAnnualPremium)}/yr`,
      `Total Paid (${result.mode}, 0% GST): ${formatINR(result.totalPremiumsPaid)}`,
      `Cumulative GA (${result.effectiveGaRatePct}% · ${result.gaMultiplier.toFixed(2)}× AP): ${formatINR(result.totalGuaranteedAdditions)}`,
      `Guaranteed Maturity (Yr ${result.policyTerm}): ${formatINR(result.maturityBenefit)} | Pre-Tax IRR: ${result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}%` : '—'}`,
      `10(10D): ${result.annualPremiumToSaPct}% of SA (${result.likely1010DExempt ? 'Likely Exempt — check CA' : 'Check 10% / ₹5L limit'})`,
      `Calculator: https://bharatsaver.com/en/lic-nav-jeevan-shree-calculator`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(summary)}`, '_blank', 'noopener,noreferrer');
    }
  };

  const chartData = useMemo(
    () => [
      { stage: 'Total Paid', Paid: result.totalPremiumsPaid, Value: 0 },
      { stage: `Total GA (${result.effectiveGaRatePct}%)`, Paid: 0, Value: result.totalGuaranteedAdditions },
      { stage: `Maturity (Y${result.policyTerm})`, Paid: 0, Value: result.maturityBenefit },
      { stage: 'Death Cover', Paid: 0, Value: result.deathSumAssured },
    ],
    [result]
  );

  return (
    <div id="top" className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <Badge variant="outline" className="border-indigo-300 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200">
          8.5% / 9.0% / 9.5% Cumulative GA
        </Badge>
        <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-950/40 dark:text-emerald-300">
          0% GST (eff. 22 Sep 2025)
        </Badge>
        <Badge variant="outline">Plan 912 · UIN: 512N387V02</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Calculator className="h-5 w-5 text-primary shrink-0" />
              Nav Jeevan Shree 912 Inputs
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              100% Guaranteed Non-Par · Min Basic SA ₹5,00,000
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Option I vs II */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Death Benefit Option (Permanent)</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['I', 'II'] as NavJeevanShreeOption[]).map((opt) => (
                  <Button
                    key={opt}
                    type="button"
                    size="sm"
                    variant={option === opt ? 'default' : 'outline'}
                    className="h-auto py-2.5 px-2 text-xs flex flex-col gap-0.5"
                    onClick={() => setOption(opt)}
                    aria-pressed={option === opt}
                  >
                    <span className="font-semibold">Option {opt}</span>
                    <span className="text-[10px] opacity-85 leading-tight text-center">
                      {opt === 'I' ? 'Higher of 7× AP or SA' : 'Higher of 10× AP or SA'}
                    </span>
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* PPT */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Limited PPT (6, 8, 10, 12, or 15 yrs)</legend>
              <div className="grid grid-cols-5 gap-1.5">
                {PLAN_912_PPT_LIST.map((p) => (
                  <Button
                    key={p}
                    type="button"
                    size="sm"
                    variant={ppt === p ? 'default' : 'outline'}
                    className="h-9 px-1 text-xs"
                    onClick={() => handlePptChange(p)}
                    aria-pressed={ppt === p}
                  >
                    {p}Y
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* Policy Term */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="njs912-pt" className="text-sm font-medium">
                  Policy Term ({cfg.minTerm}–{cfg.maxTerm} yrs)
                </Label>
                <span className="text-xs font-semibold text-foreground">
                  {policyTerm} yrs · {result.baseGaRatePct}% GA band
                </span>
              </div>
              <Slider
                id="njs912-pt"
                aria-label="Policy term in years"
                min={cfg.minTerm}
                max={cfg.maxTerm}
                step={1}
                value={[Math.max(cfg.minTerm, Math.min(cfg.maxTerm, policyTerm))]}
                onValueChange={(v) => setPolicyTerm(v[0])}
              />
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>10–13Y: 8.5%</span>
                <span>14–17Y: 9.0%</span>
                <span>18–20Y: 9.5%</span>
              </div>
            </div>

            {/* Entry Age */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="njs912-age" className="text-sm font-medium">
                  Entry Age (30 days – {cfg.maxEntryAge} yrs)
                </Label>
                <Input
                  id="njs912-age"
                  type="number"
                  min={0}
                  max={cfg.maxEntryAge}
                  value={entryAge}
                  onChange={(e) => setEntryAge(Number(e.target.value) || 0)}
                  className="h-8 w-20 text-right text-xs"
                />
              </div>
              <Slider
                aria-label="Entry age in years"
                min={0}
                max={cfg.maxEntryAge}
                step={1}
                value={[Math.min(cfg.maxEntryAge, Math.max(0, entryAge))]}
                onValueChange={(v) => setEntryAge(v[0])}
              />
            </div>

            {/* Mode */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Payment Mode (Illustrative Rebate)</legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {MODES.map((m) => (
                  <Button
                    key={m.id}
                    type="button"
                    size="sm"
                    variant={mode === m.id ? 'default' : 'outline'}
                    className="h-auto py-1.5 px-1 text-[11px] flex flex-col gap-0"
                    onClick={() => setMode(m.id)}
                    aria-pressed={mode === m.id}
                  >
                    <span className="font-medium">{m.label}</span>
                    <span className="text-[9px] opacity-80">{m.rebate}</span>
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* Basic Sum Assured */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="njs912-sa" className="text-sm font-medium">
                  Basic Sum Assured (₹)
                </Label>
                <span className="text-xs text-muted-foreground">Min ₹5L · step ₹10k</span>
              </div>
              <Input
                id="njs912-sa"
                type="number"
                min={PLAN_912_MIN_SA}
                step={PLAN_912_SA_STEP}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || PLAN_912_MIN_SA)}
                className="text-base font-semibold"
              />
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SA.map((amt) => (
                  <Button
                    key={amt}
                    type="button"
                    size="sm"
                    variant={sumAssured === amt ? 'secondary' : 'outline'}
                    className="h-9 px-2.5 text-xs min-w-[48px]"
                    onClick={() => setSumAssured(amt)}
                  >
                    {formatLakhs(amt)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Quoted AP Override + Optional Boost */}
            <div className="rounded-lg border bg-muted/30 p-3 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <Checkbox
                  id="njs912-use-quote"
                  checked={useQuotedPremium}
                  onCheckedChange={(checked) => setUseQuotedPremium(checked === true)}
                  className="mt-0.5"
                />
                <Label htmlFor="njs912-use-quote" className="text-xs sm:text-sm font-medium leading-snug cursor-pointer">
                  Enter my official LIC quoted Tabular Annual Premium
                </Label>
              </div>
              {useQuotedPremium ? (
                <div className="space-y-1">
                  <Label htmlFor="njs912-quoted-ap" className="text-xs text-muted-foreground">
                    Tabular Annual Premium (excl. GST &amp; rebate, ₹/yr)
                  </Label>
                  <Input
                    id="njs912-quoted-ap"
                    type="number"
                    min={5000}
                    step={500}
                    value={quotedPremiumInput}
                    onChange={(e) => setQuotedPremiumInput(Number(e.target.value) || 0)}
                    className="text-sm font-semibold"
                  />
                </div>
              ) : (
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Unchecked: uses a round placeholder ({formatINR(result.tabularAnnualPremium)}/yr = Basic SA ÷ PPT).
                  Paste your official LIC quote for true GA &amp; IRR.
                </p>
              )}

              <div className="pt-1 space-y-1">
                <div className="flex justify-between text-[11px]">
                  <Label htmlFor="njs912-boost">Optional GA Boost (online / high-SA / existing)</Label>
                  <span className="font-semibold">+{extraGaBoost.toFixed(2)}%</span>
                </div>
                <Slider
                  id="njs912-boost"
                  aria-label="Optional Guaranteed Addition rate enhancement percentage"
                  min={0}
                  max={2}
                  step={0.1}
                  value={[extraGaBoost]}
                  onValueChange={(v) => setExtraGaBoost(v[0])}
                />
              </div>
            </div>

            <Button type="button" variant="ghost" size="sm" onClick={handleReset} className="w-full gap-1.5 text-xs">
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Calculator
            </Button>
          </CardContent>
        </Card>

        {/* Results Panel */}
        <div className="lg:col-span-7 space-y-4">
          {!result.isEligible && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle className="text-sm font-semibold">Eligibility Check — Adjustment Needed</AlertTitle>
              <AlertDescription className="text-xs space-y-1 mt-1">
                {result.eligibilityIssues.map((issue) => (
                  <p key={issue}>• {issue}</p>
                ))}
              </AlertDescription>
            </Alert>
          )}

          {/* Dual 10(10D) Tax Alert */}
          <Alert
            className={
              result.likely1010DExempt
                ? 'border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30'
                : 'border-amber-300 bg-amber-50/80 dark:bg-amber-950/30'
            }
          >
            {result.likely1010DExempt ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-700 dark:text-amber-400" />
            )}
            <AlertTitle className="text-xs sm:text-sm font-semibold">
              {result.likely1010DExempt
                ? 'Likely Section 10(10D) Tax-Free (Confirm Aggregate ₹5L Cap with CA)'
                : 'Section 10(10D) Alert — Check 10% SA or ₹5L Annual Cap'}
            </AlertTitle>
            <AlertDescription className="text-xs leading-relaxed mt-1">
              Tabular Annual Premium is <strong>{result.annualPremiumToSaPct}%</strong> of Basic SA
              {!result.passesTenPercentRule ? (
                <>
                  {' '}— <strong>above 10%</strong> (common on shorter 6Y/8Y PPTs!). Net gain is likely taxable at slab
                  rate (est. {formatINR(result.estimatedTdsIfTaxable)} TDS @ 2% u/s 194DA).
                </>
              ) : !result.passesFiveLakhCap ? (
                <>
                  {' '}— passes 10% SA, but exceeds the <strong>₹5,00,000/FY</strong> aggregate non-ULIP cap (post-1 Apr
                  2023 policies). Est. {formatINR(result.estimatedTdsIfTaxable)} TDS u/s 194DA.
                </>
              ) : (
                <>
                  {' '}— inside both the 10% SA rule and ₹5L FY non-ULIP cap. Option II provides 10× AP death cover.
                </>
              )}
            </AlertDescription>
          </Alert>

          {/* Primary KPIs */}
          <Card className="border-primary/20">
            <CardContent className="pt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Installment ({result.mode})
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.installmentPremium)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    0% GST · {formatINR(result.totalPremiumsPaid)} ({result.ppt}y)
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Cumulative GA ({result.effectiveGaRatePct}%)
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.totalGuaranteedAdditions)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {result.gaMultiplier.toFixed(2)}× tabular AP
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Death Cover (Option {result.option})
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.deathSumAssured)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {result.deathMultiple}× AP or SA (+ GA)
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-primary/10 border border-primary/25 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wide font-semibold text-muted-foreground">
                    Guaranteed Maturity (Yr {result.policyTerm} · {result.maturityYear})
                    {result.isIllustrativePremium ? ' · Illustrative IRR ' : ' · Pre-Tax IRR '}
                    <span className="text-foreground">
                      {result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}% p.a.` : '—'}
                    </span>
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-primary">
                    {formatINR(result.maturityBenefit)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {formatINR(result.sumAssured)} SA + {formatINR(result.totalGuaranteedAdditions)} GA
                  </p>
                </div>
                <div className="sm:text-right text-xs text-muted-foreground">
                  <p className="font-medium text-emerald-700 dark:text-emerald-400">
                    Saves ~{formatINR(result.oldGstTotalSavings)} vs old GST
                  </p>
                  <p>
                    {result.modeRebatePct > 0 ? `${result.modeRebatePct}% mode rebate` : '0% mode rebate (Q/M)'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="outline" onClick={handleShare} className="gap-1.5 text-xs">
                  <Share2 className="h-3.5 w-3.5" />
                  {copied ? 'Copied quote!' : 'Copy / Share Quote'}
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={handleExportCsv} className="gap-1.5 text-xs">
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => window.print()}
                  className="gap-1.5 text-xs hidden sm:inline-flex"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Card>
            <CardContent className="pt-4">
              <Tabs defaultValue="chart" className="w-full">
                <TabsList className="grid w-full grid-cols-3 h-auto">
                  <TabsTrigger value="chart" className="text-xs sm:text-sm py-2">Chart</TabsTrigger>
                  <TabsTrigger value="breakdown" className="text-xs sm:text-sm py-2">Breakdown</TabsTrigger>
                  <TabsTrigger value="schedule" className="text-xs sm:text-sm py-2">Yearly Table</TabsTrigger>
                </TabsList>

                <TabsContent value="chart" className="pt-3">
                  <div className="h-[260px] w-full min-w-0 rounded-lg border bg-background p-2">
                    {mounted ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                          <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                          <YAxis tickFormatter={formatLakhs} tick={{ fontSize: 11 }} width={58} />
                          <Tooltip formatter={(value: number) => formatINR(value)} />
                          <Legend wrapperStyle={{ fontSize: 12 }} />
                          <Bar dataKey="Paid" fill="#64748b" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="Value" fill="#0f766e" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                        Loading comparison chart…
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="breakdown" className="pt-3">
                  <div className="overflow-x-auto rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/40">
                          <TableHead>Component</TableHead>
                          <TableHead>Formula / Rule</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs sm:text-sm">
                        <TableRow>
                          <TableCell>Tabular Annual Premium</TableCell>
                          <TableCell className="text-muted-foreground">
                            {result.isIllustrativePremium ? 'Placeholder' : 'Official Quote'}
                          </TableCell>
                          <TableCell className="text-right">{formatINR(result.tabularAnnualPremium)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Total Paid ({result.ppt} yrs, 0% GST)</TableCell>
                          <TableCell className="text-muted-foreground">
                            {result.modeRebatePct > 0 ? `${result.modeRebatePct}% mode rebate` : '0% rebate'}
                          </TableCell>
                          <TableCell className="text-right">{formatINR(result.totalPremiumsPaid)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Basic Sum Assured</TableCell>
                          <TableCell className="text-muted-foreground">100% at maturity</TableCell>
                          <TableCell className="text-right">{formatINR(result.sumAssured)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Cumulative Guaranteed Additions</TableCell>
                          <TableCell className="text-muted-foreground">
                            {result.effectiveGaRatePct}% ({result.gaMultiplier.toFixed(2)}× AP)
                          </TableCell>
                          <TableCell className="text-right">{formatINR(result.totalGuaranteedAdditions)}</TableCell>
                        </TableRow>
                        <TableRow className="bg-primary/5 font-bold">
                          <TableCell>Guaranteed Maturity Benefit</TableCell>
                          <TableCell className="text-emerald-700 font-normal">
                            IRR: {result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}%` : '—'}
                          </TableCell>
                          <TableCell className="text-right text-primary">{formatINR(result.maturityBenefit)}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>

                <TabsContent value="schedule" className="pt-3">
                  <div className="max-h-[340px] overflow-auto rounded-lg border">
                    <Table>
                      <TableHeader className="sticky top-0 bg-muted/95 backdrop-blur">
                        <TableRow>
                          <TableHead className="whitespace-nowrap">Yr</TableHead>
                          <TableHead className="whitespace-nowrap">Age</TableHead>
                          <TableHead className="text-right whitespace-nowrap">Paid</TableHead>
                          <TableHead className="text-right whitespace-nowrap">GA Added</TableHead>
                          <TableHead className="text-right whitespace-nowrap">Accrued GA</TableHead>
                          <TableHead className="text-right whitespace-nowrap">Maturity</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs">
                        {result.yearlySchedule.map((row) => (
                          <TableRow
                            key={row.policyYear}
                            className={row.maturityPayout > 0 ? 'bg-emerald-50/70 dark:bg-emerald-950/20 font-medium' : ''}
                          >
                            <TableCell>{row.policyYear}</TableCell>
                            <TableCell>{row.age}</TableCell>
                            <TableCell className="text-right">
                              {row.premiumPaid > 0 ? formatINR(row.premiumPaid) : '₹0'}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              {formatINR(row.gaAddedThisYear)}
                            </TableCell>
                            <TableCell className="text-right">{formatINR(row.accruedGa)}</TableCell>
                            <TableCell className="text-right text-emerald-700 dark:text-emerald-400">
                              {row.maturityPayout > 0 ? formatINR(row.maturityPayout) : '—'}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Alert className="bg-muted/20">
            <Info className="h-4 w-4" />
            <AlertTitle className="text-xs sm:text-sm font-semibold flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Honest Scope — No Fabricated Green Book Rates
            </AlertTitle>
            <AlertDescription className="text-xs leading-relaxed text-muted-foreground">
              LIC&apos;s full Plan 912 (UIN: 512N387V02) age × PT × PPT × Option premium matrix is proprietary. Paste your
              official LIC Benefit Illustration quote above (and any verified online/high-SA/existing-policyholder GA
              boost) to compute exact cumulative GA, 10(10D) tax status, and pre-tax IRR.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
