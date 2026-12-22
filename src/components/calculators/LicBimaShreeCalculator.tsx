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
  BIMA_SHREE_TERMS,
  BIMA_SHREE_TERM_LIST,
  MIN_ENTRY_AGE,
  MIN_SUM_ASSURED,
  SA_STEP,
  calculateBimaShree,
  type BimaShreePaymentMode,
  type BimaShreePlanVersion,
  type BimaShreePolicyTerm,
} from '@/lib/lic-bima-shree';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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

const QUICK_SA_OPTIONS = [1000000, 2000000, 2500000, 5000000, 10000000];

const MODE_LABELS: Record<BimaShreePaymentMode, string> = {
  yearly: 'Yearly (2% rebate)',
  'half-yearly': 'Half-Yearly (1% rebate)',
  quarterly: 'Quarterly (0% rebate)',
  monthly: 'Monthly / NACH (0% rebate)',
};

const INSTALLMENT_UNIT: Record<BimaShreePaymentMode, string> = {
  yearly: 'yr',
  'half-yearly': 'half-yr',
  quarterly: 'qtr',
  monthly: 'mo',
};

export function LicBimaShreeCalculator() {
  const [planVersion, setPlanVersion] = useState<BimaShreePlanVersion>('748');
  const [policyTerm, setPolicyTerm] = useState<BimaShreePolicyTerm>(16);
  const [entryAge, setEntryAge] = useState<number>(30);
  const [sumAssured, setSumAssured] = useState<number>(1000000);
  const [paymentMode, setPaymentMode] = useState<BimaShreePaymentMode>('yearly');
  const [laRate, setLaRate] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const maxAgeForTerm = BIMA_SHREE_TERMS[policyTerm].maxEntryAge;

  const handleTermChange = (nextTerm: BimaShreePolicyTerm) => {
    setPolicyTerm(nextTerm);
    const nextMax = BIMA_SHREE_TERMS[nextTerm].maxEntryAge;
    if (entryAge > nextMax) setEntryAge(nextMax);
  };

  const result = useMemo(
    () =>
      calculateBimaShree({
        planVersion,
        entryAge,
        policyTerm,
        sumAssured,
        paymentMode,
        loyaltyAdditionPer1000: laRate,
        startYear: 2026,
      }),
    [planVersion, entryAge, policyTerm, sumAssured, paymentMode, laRate]
  );

  const handleReset = () => {
    setPlanVersion('748');
    setPolicyTerm(16);
    setEntryAge(30);
    setSumAssured(1000000);
    setPaymentMode('yearly');
    setLaRate(0);
  };

  const handleExportCsv = () => {
    const headers = [
      'Policy Year',
      'Age',
      'Calendar Year',
      'Premium Paid (INR)',
      'GA Added (INR)',
      'Accrued GA (INR)',
      'Survival Payout (INR)',
      'Final Maturity Payout (INR)',
      'Cumulative Premium (INR)',
      'Cumulative Payout (INR)',
    ];
    const rows = result.yearlySchedule.map((row) => [
      row.policyYear,
      row.age,
      row.calendarYear,
      row.premiumPaid,
      row.gaAddedThisYear,
      row.accruedGa,
      row.survivalPayout,
      row.maturityPayout,
      row.cumulativePremium,
      row.cumulativePayout,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-bima-shree-${result.planVersion}-${result.policyTerm}y-sa${result.sumAssured}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const summary = [
      `LIC Bima Shree Plan ${result.planVersion} (${result.uin}) Estimate`,
      `Age: ${result.entryAge} yrs | Term: ${result.policyTerm} yrs | PPT: ${result.ppt} yrs | Matures: ${result.maturityYear}`,
      `Basic Sum Assured: ${formatINR(result.sumAssured)}`,
      `Illustrative Premium (${result.paymentMode}, 0% GST): ${formatINR(result.installmentPayable)}/${INSTALLMENT_UNIT[result.paymentMode]} (${formatINR(result.annualBaseAfterRebate)}/yr)`,
      `Guaranteed Survival: ${formatINR(result.survivalBenefitEach)} at Yrs ${result.sbYears[0]} & ${result.sbYears[1]}`,
      `Guaranteed Maturity (Yr ${result.policyTerm}): ${formatINR(result.guaranteedFinalMaturity)} (${result.maturitySaPct}% SA + ${formatINR(result.totalGuaranteedAdditions)} GA)`,
      `Total Guaranteed Payout: ${formatINR(result.totalGuaranteedPayout)} | Gtd IRR: ${result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}%` : 'N/A'}`,
      `10(10D) Status: 10% Rule = ${result.passesTenPercentRule ? 'Pass' : 'FAIL'} (${result.annualPremiumToSaPct}%) | ₹5L Cap = ${result.passesFiveLakhCap ? 'Pass' : 'EXCEEDS'}`,
      `Check calculator: https://bharatsaver.com/en/lic-bima-shree-calculator`,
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
    () =>
      result.milestones.map((m) => ({
        stage: m.isFinalMaturity ? `Yr ${m.policyYear} (Mat.)` : `Yr ${m.policyYear} (SB)`,
        Guaranteed: m.guaranteedAmount,
        'Optional LA (Non-Gtd)': m.nonGuaranteedLa,
      })),
    [result.milestones]
  );

  const totalOldGstSaved = result.oldGstFirstYearSavings + result.oldGstRenewalSavingsTotal;

  return (
    <div id="top" className="space-y-5 sm:space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Input Controls */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Calculator className="h-5 w-5 text-primary shrink-0" />
                  Bima Shree {result.planVersion} Inputs
                </CardTitle>
                <CardDescription className="mt-1 text-xs sm:text-sm">
                  UIN: <span className="font-mono font-medium text-foreground">{result.uin}</span> · Min SA ₹10L
                </CardDescription>
              </div>
              <Badge
                variant="secondary"
                className="shrink-0 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                0% GST
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Plan Version Toggle */}
            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium text-muted-foreground">
                Policy Version (Active vs Legacy Bond)
              </legend>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={planVersion === '748' ? 'default' : 'outline'}
                  className="h-auto py-2 px-2.5 text-xs flex flex-col items-start gap-0.5"
                  onClick={() => setPlanVersion('748')}
                  aria-pressed={planVersion === '748'}
                >
                  <span className="font-semibold">Plan 748 (Active)</span>
                  <span className="text-[11px] opacity-85">1-yr SSV · 30d Free-Look</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={planVersion === '948' ? 'default' : 'outline'}
                  className="h-auto py-2 px-2.5 text-xs flex flex-col items-start gap-0.5"
                  onClick={() => setPlanVersion('948')}
                  aria-pressed={planVersion === '948'}
                >
                  <span className="font-semibold">Plan 948 (Legacy)</span>
                  <span className="text-[11px] opacity-85">Withdrawn Nov 2024</span>
                </Button>
              </div>
            </fieldset>

            {/* Policy Term Selection */}
            <fieldset className="space-y-1.5">
              <div className="flex items-center justify-between">
                <legend className="text-sm font-medium">Policy Term (PPT = Term − 4)</legend>
                <span className="text-[11px] text-muted-foreground">
                  Pay <strong className="text-foreground">{result.ppt} yrs</strong>
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {BIMA_SHREE_TERM_LIST.map((t) => {
                  const cfg = BIMA_SHREE_TERMS[t];
                  return (
                    <Button
                      key={t}
                      type="button"
                      size="sm"
                      variant={policyTerm === t ? 'default' : 'outline'}
                      className="h-auto py-1.5 px-2 text-xs flex flex-col"
                      onClick={() => handleTermChange(t)}
                      aria-pressed={policyTerm === t}
                    >
                      <span className="font-semibold">{t} Yrs</span>
                      <span className="text-[10px] opacity-80">PPT {cfg.ppt}</span>
                    </Button>
                  );
                })}
              </div>
            </fieldset>

            {/* Entry Age */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="bs-age" className="text-sm font-medium">
                  Entry Age (Nearer Birthday)
                </Label>
                <div className="flex items-center gap-1.5">
                  <Input
                    id="bs-age"
                    type="number"
                    min={MIN_ENTRY_AGE}
                    max={maxAgeForTerm}
                    step={1}
                    value={entryAge}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (Number.isFinite(v)) {
                        setEntryAge(Math.max(MIN_ENTRY_AGE, Math.min(maxAgeForTerm, Math.floor(v))));
                      }
                    }}
                    className="w-16 h-8 text-center font-semibold"
                  />
                  <span className="text-xs text-muted-foreground">yrs</span>
                </div>
              </div>
              <Slider
                aria-label="Entry age in years"
                min={MIN_ENTRY_AGE}
                max={maxAgeForTerm}
                step={1}
                value={[result.entryAge]}
                onValueChange={(v) => setEntryAge(v[0])}
              />
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>Range: {MIN_ENTRY_AGE}–{maxAgeForTerm} yrs</span>
                <span>Matures at age <strong className="text-foreground">{result.maturityAge}</strong> (cap 69)</span>
              </div>
            </div>

            {/* Basic Sum Assured */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="bs-sa" className="text-sm font-medium">
                  Basic Sum Assured (₹)
                </Label>
                <span className="text-[11px] text-muted-foreground">
                  {result.hsaRebatePer1000 > 0
                    ? `HSA Rebate ₹${result.hsaRebatePer1000.toFixed(2)}/₹1k`
                    : 'Min ₹10L (₹50k step)'}
                </span>
              </div>
              <Input
                id="bs-sa"
                type="number"
                min={MIN_SUM_ASSURED}
                step={SA_STEP}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || MIN_SUM_ASSURED)}
                onBlur={() =>
                  setSumAssured((prev) => Math.max(MIN_SUM_ASSURED, Math.round(prev / SA_STEP) * SA_STEP))
                }
                className="font-semibold"
              />
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SA_OPTIONS.map((amt) => (
                  <Button
                    key={amt}
                    type="button"
                    size="sm"
                    variant={result.sumAssured === amt ? 'default' : 'outline'}
                    className="h-9 min-w-[54px] px-2.5 text-xs"
                    onClick={() => setSumAssured(amt)}
                  >
                    {formatLakhs(amt)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Payment Mode */}
            <div className="space-y-1.5">
              <Label htmlFor="bs-mode" className="text-sm font-medium">
                Premium Payment Mode
              </Label>
              <Select value={paymentMode} onValueChange={(v) => setPaymentMode(v as BimaShreePaymentMode)}>
                <SelectTrigger id="bs-mode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(MODE_LABELS) as BimaShreePaymentMode[]).map((mode) => (
                    <SelectItem key={mode} value={mode}>
                      {MODE_LABELS[mode]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Optional Non-Guaranteed Loyalty Addition */}
            <div className="rounded-lg border border-dashed p-3 space-y-1.5 bg-background">
              <div className="flex justify-between text-xs">
                <Label htmlFor="bs-la" className="text-muted-foreground font-normal">
                  Optional Loyalty Addition (non-gtd, per ₹1k SA)
                </Label>
                <span className="font-semibold text-foreground">₹{laRate}</span>
              </div>
              <Slider
                id="bs-la"
                aria-label="Optional Loyalty Addition per 1000 Sum Assured"
                min={0}
                max={400}
                step={10}
                value={[laRate]}
                onValueChange={(v) => setLaRate(v[0])}
              />
              <p className="text-[11px] text-muted-foreground">
                Defaults to ₹0 so returns stay 100% contractual. Eligible only after 5 completed years.
              </p>
            </div>

            <div className="flex items-center justify-between pt-1">
              <Button type="button" variant="ghost" size="sm" onClick={handleReset} className="text-xs gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
              <span className="text-[11px] text-muted-foreground">
                {result.isBrochureAnchorAge
                  ? 'Exact brochure anchor age'
                  : 'Interpolated from brochure'}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Right: Results & Dual 10(10D) Tax Check */}
        <div className="lg:col-span-7 space-y-4">
          {/* Dual Section 10(10D) Warning (HNI Trap) */}
          {(!result.passesTenPercentRule || !result.passesFiveLakhCap) && (
            <Alert className="border-amber-300 bg-amber-50/80 text-amber-950 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-800">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <AlertTitle className="text-xs sm:text-sm font-semibold">
                Section 10(10D) Tax Alert — Maturity May Be Taxable
              </AlertTitle>
              <AlertDescription className="text-xs leading-relaxed">
                {!result.passesTenPercentRule && (
                  <span>
                    Annual premium is <strong>{result.annualPremiumToSaPct}%</strong> of Basic SA (exceeds the{' '}
                    <strong>10% limit</strong> — common on the 14-year term).{' '}
                  </span>
                )}
                {!result.passesFiveLakhCap && (
                  <span>
                    Annual premium (<strong>{formatINR(result.annualBaseAfterRebate)}</strong>) exceeds the{' '}
                    <strong>₹5 lakh/year</strong> aggregate non-ULIP cap (for policies issued on/after 1 Apr 2023).{' '}
                  </span>
                )}
                Verify tax impact with a Chartered Accountant.
              </AlertDescription>
            </Alert>
          )}

          {/* Primary KPI Summary */}
          <Card className="bg-muted/25 border-primary/20 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base sm:text-lg">
                    Guaranteed Payout &amp; Return Summary
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Age {result.entryAge} · {result.policyTerm}-Yr Term / {result.ppt}-Yr PPT · Matures in {result.maturityYear}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge
                    variant="outline"
                    className={
                      result.passesTenPercentRule
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300'
                        : 'border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                    }
                  >
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    10% Rule: {result.annualPremiumToSaPct}%
                  </Badge>
                  <Badge
                    variant="outline"
                    className={
                      result.passesFiveLakhCap
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300'
                        : 'border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                    }
                  >
                    ₹5L Cap: {result.passesFiveLakhCap ? 'Within' : 'Over'}
                  </Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Illustrative {result.paymentMode === 'yearly' ? 'Annual' : 'Installment'} Premium
                  </p>
                  <p className="text-xl sm:text-2xl font-bold text-primary mt-1">
                    {formatINR(result.installmentPayable)}
                    <span className="text-xs font-normal text-muted-foreground">/{INSTALLMENT_UNIT[result.paymentMode]}</span>
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {result.paymentMode !== 'yearly'
                      ? `${formatINR(result.annualBaseAfterRebate)}/yr · 0% GST`
                      : `Total ${result.ppt} yrs: ${formatINR(result.totalPremiumsPaid)}`}
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Guaranteed Additions (GA)
                  </p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground mt-1">
                    {formatINR(result.totalGuaranteedAdditions)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    ₹50 (Y1–5) + ₹55 (Y6–{result.ppt}) / ₹1k SA
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Guaranteed Final Maturity (Yr {result.policyTerm})
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.estimatedFinalMaturity)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {result.maturitySaPct}% SA + GA{result.estimatedLoyaltyAddition > 0 ? ` + ${formatLakhs(result.estimatedLoyaltyAddition)} LA` : ''}
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Guaranteed Net IRR (excl. LA)
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}%` : '—'}
                    <span className="text-xs font-normal text-muted-foreground"> p.a.</span>
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {result.laRateUsed > 0 && result.estimatedIrrWithLaPct !== null
                      ? `With LA: ~${result.estimatedIrrWithLaPct}% p.a.`
                      : `Death SA: ${formatLakhs(result.deathSumAssuredAtStart)} + GA`}
                  </p>
                </div>
              </div>

              {/* Total Guaranteed Cashflow Highlight + GST Savings */}
              <div className="rounded-xl bg-primary/10 border border-primary/25 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wide font-semibold text-muted-foreground">
                    Total Payout (SB Yrs {result.sbYears[0]} &amp; {result.sbYears[1]} + Maturity Yr {result.policyTerm})
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-primary">
                    {formatINR(result.estimatedTotalCashflow)}
                  </p>
                </div>
                <div className="sm:text-right text-xs text-muted-foreground">
                  <p className="font-medium text-emerald-700 dark:text-emerald-400">
                    Saves ~{formatINR(totalOldGstSaved)} over {result.ppt} yrs
                  </p>
                  <p>vs pre-Sep 2025 GST (4.5% Yr 1 / 2.25% ren.)</p>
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
              <Tabs defaultValue="milestones" className="w-full">
                <TabsList className="grid w-full grid-cols-3 h-auto">
                  <TabsTrigger value="milestones" className="text-xs sm:text-sm py-2">
                    Milestones
                  </TabsTrigger>
                  <TabsTrigger value="breakdown" className="text-xs sm:text-sm py-2">
                    Gtd vs LA
                  </TabsTrigger>
                  <TabsTrigger value="schedule" className="text-xs sm:text-sm py-2">
                    Yearly Table
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="milestones" className="space-y-4 pt-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {result.milestones.map((m) => (
                      <div
                        key={m.policyYear}
                        className={`rounded-lg border p-3 ${
                          m.isFinalMaturity ? 'bg-primary/5 border-primary/30' : 'bg-muted/20'
                        }`}
                      >
                        <p className="text-[11px] font-semibold text-primary">
                          Year {m.policyYear} (Age {m.age} · {m.calendarYear})
                        </p>
                        <p className="text-base sm:text-lg font-bold text-foreground mt-0.5">
                          {formatINR(m.totalAmount)}
                        </p>
                        <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                          {m.isFinalMaturity
                            ? `${result.maturitySaPct}% SA + ${formatLakhs(result.totalGuaranteedAdditions)} GA${m.nonGuaranteedLa > 0 ? ' + LA' : ''}`
                            : `${result.sbPctEach}% SA Guaranteed`}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="h-[260px] w-full min-w-0 rounded-lg border bg-background p-2">
                    {mounted ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                          <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                          <YAxis tickFormatter={formatLakhs} tick={{ fontSize: 11 }} width={58} />
                          <Tooltip formatter={(value: number) => formatINR(value)} />
                          <Legend wrapperStyle={{ fontSize: 12 }} />
                          <Bar dataKey="Guaranteed" stackId="a" fill="#0f766e" radius={[0, 0, 0, 0]} />
                          <Bar dataKey="Optional LA (Non-Gtd)" stackId="a" fill="#d97706" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                        Loading milestone payout chart…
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
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs sm:text-sm">
                        <TableRow>
                          <TableCell>Tabular Rate (Term {result.policyTerm} / PPT {result.ppt})</TableCell>
                          <TableCell className="text-muted-foreground">
                            {result.isBrochureAnchorAge ? 'Brochure exact' : 'Interpolated'}
                          </TableCell>
                          <TableCell className="text-right">₹{result.tabularRatePer1000}/₹1,000 SA</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>High Basic SA Rebate</TableCell>
                          <TableCell className="text-emerald-700 dark:text-emerald-400">Official rule</TableCell>
                          <TableCell className="text-right">−{formatINR(result.hsaRebateAnnual)}/yr</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Mode Rebate ({result.paymentMode})</TableCell>
                          <TableCell className="text-emerald-700 dark:text-emerald-400">{result.modeRebatePct}% off</TableCell>
                          <TableCell className="text-right">
                            −{formatINR(result.annualBaseBeforeModeRebate - result.annualBaseAfterRebate)}/yr
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>GST (Individual Life Policy)</TableCell>
                          <TableCell className="text-emerald-700 dark:text-emerald-400">Eff. 22 Sep 2025</TableCell>
                          <TableCell className="text-right font-semibold">₹0 (0%)</TableCell>
                        </TableRow>
                        <TableRow className="bg-muted/20 font-medium">
                          <TableCell>Survival Payouts ({result.sbPctEach}% × 2 at Yrs {result.sbYears[0]} &amp; {result.sbYears[1]})</TableCell>
                          <TableCell className="text-emerald-700 dark:text-emerald-400">Guaranteed</TableCell>
                          <TableCell className="text-right">{formatINR(result.totalSurvivalBenefits)}</TableCell>
                        </TableRow>
                        <TableRow className="bg-muted/20 font-medium">
                          <TableCell>Maturity SA Base ({result.maturitySaPct}% SA at Yr {result.policyTerm})</TableCell>
                          <TableCell className="text-emerald-700 dark:text-emerald-400">Guaranteed</TableCell>
                          <TableCell className="text-right">{formatINR(result.guaranteedMaturitySaPortion)}</TableCell>
                        </TableRow>
                        <TableRow className="bg-muted/20 font-medium">
                          <TableCell>GA Years 1–5 (₹50/₹1k/yr)</TableCell>
                          <TableCell className="text-emerald-700 dark:text-emerald-400">Guaranteed</TableCell>
                          <TableCell className="text-right">{formatINR(result.gaFirst5YearsTotal)}</TableCell>
                        </TableRow>
                        <TableRow className="bg-muted/20 font-medium">
                          <TableCell>GA Years 6–{result.ppt} (₹55/₹1k/yr, stops at PPT)</TableCell>
                          <TableCell className="text-emerald-700 dark:text-emerald-400">Guaranteed</TableCell>
                          <TableCell className="text-right">{formatINR(result.gaRemainingPptTotal)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Optional Loyalty Addition (@ ₹{result.laRateUsed}/₹1k)</TableCell>
                          <TableCell className="text-amber-700 dark:text-amber-400">Non-Guaranteed</TableCell>
                          <TableCell className="text-right">{formatINR(result.estimatedLoyaltyAddition)}</TableCell>
                        </TableRow>
                        <TableRow className="bg-primary/5 font-bold">
                          <TableCell>Total Combined Payout</TableCell>
                          <TableCell className="text-muted-foreground font-normal">
                            {result.laRateUsed > 0 ? 'Gtd + Opt. LA' : '100% Gtd'}
                          </TableCell>
                          <TableCell className="text-right text-primary">{formatINR(result.estimatedTotalCashflow)}</TableCell>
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
                          <TableHead className="text-right whitespace-nowrap">Premium</TableHead>
                          <TableHead className="text-right whitespace-nowrap">GA Added</TableHead>
                          <TableHead className="text-right whitespace-nowrap">Accrued GA</TableHead>
                          <TableHead className="text-right whitespace-nowrap">Payout</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs">
                        {result.yearlySchedule.map((row) => {
                          const payout = row.survivalPayout + row.maturityPayout;
                          return (
                            <TableRow
                              key={row.policyYear}
                              className={payout > 0 ? 'bg-emerald-50/70 dark:bg-emerald-950/20 font-medium' : ''}
                            >
                              <TableCell>{row.policyYear}</TableCell>
                              <TableCell>{row.age}</TableCell>
                              <TableCell className="text-right">
                                {row.premiumPaid > 0 ? formatINR(row.premiumPaid) : '₹0 (free)'}
                              </TableCell>
                              <TableCell className="text-right text-muted-foreground">
                                {row.gaAddedThisYear > 0 ? formatINR(row.gaAddedThisYear) : '—'}
                              </TableCell>
                              <TableCell className="text-right">{formatINR(row.accruedGa)}</TableCell>
                              <TableCell className="text-right text-emerald-700 dark:text-emerald-400">
                                {payout > 0 ? formatINR(payout) : '—'}
                              </TableCell>
                            </TableRow>
                          );
                        })}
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
              Independent Estimate — Verify With Official LIC Benefit Illustration
            </AlertTitle>
            <AlertDescription className="text-xs leading-relaxed text-muted-foreground">
              All 21 brochure anchor combinations (Ages 20, 30, 40 &amp; 50 across 14–28 yr terms at ₹10L Basic SA, yearly
              mode) match LIC&apos;s official Plan 748 brochure exactly. Other ages use linear interpolation because full
              Green Book tables are proprietary. Guaranteed Additions stop at the end of PPT (not during the final 4
              years). Loyalty Addition is non-guaranteed and defaulted to ₹0.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
