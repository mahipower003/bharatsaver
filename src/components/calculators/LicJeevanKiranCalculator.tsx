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
  Download,
  Info,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  calculateJeevanKiran,
  getJeevanKiranTermBounds,
  PLAN_870_MAX_ENTRY_AGE,
  PLAN_870_MIN_ENTRY_AGE,
  PLAN_870_MIN_SA,
  PLAN_870_SA_STEP,
  type JeevanKiranPptType,
} from '@/lib/lic-jeevan-kiran';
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

const ALT_RATE_PRESETS = [
  { label: 'PPF 7.1%', rate: 7.1 },
  { label: 'Balanced 10%', rate: 10 },
  { label: 'Equity 12%', rate: 12 },
];

export function LicJeevanKiranCalculator() {
  const [pptType, setPptType] = useState<JeevanKiranPptType>('regular');
  const [entryAge, setEntryAge] = useState<number>(30);
  const [policyTerm, setPolicyTerm] = useState<number>(25);
  const [sumAssured, setSumAssured] = useState<number>(5000000);
  const [issueYear, setIssueYear] = useState<number>(2024);
  const [ropPremium, setRopPremium] = useState<number>(28000);
  const [pureTermPremium, setPureTermPremium] = useState<number>(11500);
  const [riderPremium, setRiderPremium] = useState<number>(0);
  const [histGstYrs, setHistGstYrs] = useState<number>(2);
  const [altRatePct, setAltRatePct] = useState<number>(7.1);
  const [inflationPct, setInflationPct] = useState<number>(6);
  const [settlementRatePct, setSettlementRatePct] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const termBounds = useMemo(() => getJeevanKiranTermBounds(entryAge), [entryAge]);

  const handleAgeChange = (raw: number) => {
    const nextAge = Math.min(PLAN_870_MAX_ENTRY_AGE, Math.max(PLAN_870_MIN_ENTRY_AGE, raw || PLAN_870_MIN_ENTRY_AGE));
    setEntryAge(nextAge);
    const nb = getJeevanKiranTermBounds(nextAge);
    if (policyTerm < nb.minTerm) setPolicyTerm(nb.minTerm);
    if (policyTerm > nb.maxTerm) setPolicyTerm(nb.maxTerm);
  };

  const handlePptChange = (next: JeevanKiranPptType) => {
    setPptType(next);
    if (next === 'single') {
      setRopPremium(350000);
      setPureTermPremium(140000);
      setRiderPremium(0);
    } else {
      setRopPremium(28000);
      setPureTermPremium(11500);
    }
  };

  const result = useMemo(
    () =>
      calculateJeevanKiran({
        pptType,
        entryAge,
        policyTerm,
        sumAssured,
        jeevanKiranBasePremium: ropPremium,
        pureTermBasePremium: pureTermPremium,
        alternativeReturnPct: altRatePct,
        inflationPct,
        issueYear,
        historicalGstYearsPaid: histGstYrs,
        riderAnnualPremium: riderPremium,
        settlementRatePct,
      }),
    [pptType, entryAge, policyTerm, sumAssured, ropPremium, pureTermPremium, altRatePct, inflationPct, issueYear, histGstYrs, riderPremium, settlementRatePct]
  );

  const chartData = useMemo(
    () => [
      {
        label: `ROP Refund\n(Nominal)`,
        Amount: result.guaranteedMaturityBenefit,
      },
      {
        label: `Real Value\n(${inflationPct}% infl.)`,
        Amount: result.realMaturityValue,
      },
      {
        label: `Term + Invest\n(${altRatePct}% p.a.)`,
        Amount: result.btidCorpusAtMaturity,
      },
    ],
    [result, inflationPct, altRatePct]
  );

  const handleReset = () => {
    setPptType('regular');
    setEntryAge(30);
    setPolicyTerm(25);
    setSumAssured(5000000);
    setIssueYear(2024);
    setRopPremium(28000);
    setPureTermPremium(11500);
    setRiderPremium(0);
    setHistGstYrs(2);
    setAltRatePct(7.1);
    setInflationPct(6);
    setSettlementRatePct(0);
  };

  const handleExportCsv = () => {
    const headers = [
      'Policy Year',
      'Calendar Year',
      'Age',
      'ROP Base Paid (INR)',
      'Cumulative Base (INR)',
      'Pure Term Paid (INR)',
      'Extra Invested (INR)',
      'BTID Corpus (INR)',
      'Death Benefit (INR)',
    ];
    const rows = result.yearlySchedule.map((r) => [
      r.policyYear,
      r.calendarYear,
      r.age,
      r.ropPremiumPaid,
      r.ropCumulativeBase,
      r.pureTermPremiumPaid,
      r.extraInvestedThisYear,
      r.btidCorpusEndOfYear,
      r.deathBenefit,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-jeevan-kiran-870-${result.pptType}-pt${result.policyTerm}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const summary = [
      `LIC's Jeevan Kiran (Plan 870, UIN: 512N353V01 — WITHDRAWN 1 Jan 2025)`,
      `PPT: ${result.pptType === 'single' ? 'Single' : 'Regular'} | Age: ${result.entryAge} | Term: ${result.policyTerm}Y | SA: ${formatINR(result.sumAssured)}`,
      `Plan 870 Base (${result.pptType === 'single' ? 'Single' : 'Annual'}, user-entered): ${formatINR(result.ropBasePremium)}`,
      `Guaranteed Maturity (ROP): ${formatINR(result.guaranteedMaturityBenefit)} (excl. riders & pre-Sep 2025 GST)`,
      `Real Purchasing Power (@ ${inflationPct}% infl.): ${formatINR(result.realMaturityValue)} (-${result.realLossPercent}%)`,
      `Term + Invest Diff (@ ${altRatePct}%): ${formatINR(result.btidCorpusAtMaturity)} (Advantage: ${formatINR(result.btidAdvantageOverRop)})`,
      `Policy Loan: Not available | Renewals from 22 Sep 2025: 0% GST`,
      `Calculator: https://bharatsaver.com/en/lic-jeevan-kiran-calculator`,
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
      {/* Withdrawn Banner */}
      <Alert className="border-rose-300 bg-rose-50/90 dark:bg-rose-950/40">
        <AlertTriangle className="h-4 w-4 text-rose-700 dark:text-rose-300" />
        <AlertTitle className="text-sm font-semibold text-rose-900 dark:text-rose-100">
          Withdrawn from New Sales — Effective 1 January 2025
        </AlertTitle>
        <AlertDescription className="text-xs text-rose-800 dark:text-rose-200">
          LIC closed <strong>Jeevan Kiran (Plan 870, UIN: 512N353V01)</strong> to new buyers on 1 Jan 2025 (launched
          27 Jul 2023). Use this calculator for <strong>existing policy servicing</strong> (0% renewal GST eff. 22 Sep
          2025, 5-year settlement, maturity) or to test <strong>Return-of-Premium vs Pure Term + SIP</strong> math.
        </AlertDescription>
      </Alert>

      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <Badge
          variant="outline"
          className="border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          0% Renewal GST (eff. 22 Sep 2025)
        </Badge>
        <Badge
          variant="outline"
          className="border-rose-300 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
        >
          Closed · Existing Policies Only
        </Badge>
        <Badge variant="outline">Plan 870 · UIN: 512N353V01</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Calculator className="h-5 w-5 text-primary shrink-0" />
              Policy &amp; Comparison Inputs
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Enter figures from your policy bond (illustrative defaults shown — not an official LIC quote).
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Payment Type</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['regular', 'single'] as JeevanKiranPptType[]).map((p) => (
                  <Button
                    key={p}
                    type="button"
                    size="sm"
                    variant={pptType === p ? 'default' : 'outline'}
                    className="min-h-[42px] text-xs"
                    onClick={() => handlePptChange(p)}
                    aria-pressed={pptType === p}
                  >
                    {p === 'regular' ? 'Regular Pay' : 'Single Premium'}
                  </Button>
                ))}
              </div>
            </fieldset>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="jk-age" className="text-xs font-medium">
                  Entry Age (18–65)
                </Label>
                <Input
                  id="jk-age"
                  type="number"
                  min={PLAN_870_MIN_ENTRY_AGE}
                  max={PLAN_870_MAX_ENTRY_AGE}
                  value={entryAge}
                  onChange={(e) => handleAgeChange(Number(e.target.value))}
                  className="h-9 text-sm font-semibold"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="jk-term" className="text-xs font-medium">
                  Term ({termBounds.minTerm}–{termBounds.maxTerm} yrs)
                </Label>
                <Input
                  id="jk-term"
                  type="number"
                  min={termBounds.minTerm}
                  max={termBounds.maxTerm}
                  value={policyTerm}
                  onChange={(e) =>
                    setPolicyTerm(Math.min(termBounds.maxTerm, Math.max(termBounds.minTerm, Number(e.target.value) || termBounds.minTerm)))
                  }
                  className="h-9 text-sm font-semibold"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <Label htmlFor="jk-sa" className="font-medium">
                  Basic Sum Assured (min ₹15L)
                </Label>
                <span className="font-semibold text-primary">{formatLakhs(sumAssured)}</span>
              </div>
              <Input
                id="jk-sa"
                type="number"
                min={PLAN_870_MIN_SA}
                step={PLAN_870_SA_STEP}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || PLAN_870_MIN_SA)}
                className="h-9 text-sm font-semibold"
              />
              {!result.saValid && (
                <p className="text-[11px] text-amber-700 dark:text-amber-300">
                  Plan 870 requires min ₹15,00,000 in multiples of ₹1,00,000.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="jk-rop" className="text-xs font-medium">
                  Plan 870 {pptType === 'single' ? 'Single' : 'Annual'} Base (₹)
                </Label>
                <Input
                  id="jk-rop"
                  type="number"
                  min={1000}
                  step={500}
                  value={ropPremium}
                  onChange={(e) => setRopPremium(Number(e.target.value) || 0)}
                  className="h-9 text-sm font-semibold"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="jk-pt" className="text-xs font-medium">
                  Pure Term {pptType === 'single' ? 'Single' : 'Annual'} (₹)
                </Label>
                <Input
                  id="jk-pt"
                  type="number"
                  min={0}
                  step={500}
                  value={pureTermPremium}
                  onChange={(e) => setPureTermPremium(Number(e.target.value) || 0)}
                  className="h-9 text-sm font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="jk-rider" className="text-xs font-medium">
                  Rider Premium/pmt (₹)
                </Label>
                <Input
                  id="jk-rider"
                  type="number"
                  min={0}
                  step={100}
                  value={riderPremium}
                  onChange={(e) => setRiderPremium(Number(e.target.value) || 0)}
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="jk-issue" className="text-xs font-medium">
                  Issue Year (2023–2024)
                </Label>
                <Input
                  id="jk-issue"
                  type="number"
                  min={2023}
                  max={2024}
                  value={issueYear}
                  onChange={(e) => setIssueYear(Math.min(2024, Math.max(2023, Number(e.target.value) || 2024)))}
                  className="h-9 text-sm"
                />
              </div>
            </div>

            {pptType === 'regular' && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <Label htmlFor="jk-hist-gst">Installments Paid Before 22 Sep 2025</Label>
                  <span className="font-semibold">{histGstYrs} yr{histGstYrs === 1 ? '' : 's'}</span>
                </div>
                <Slider
                  id="jk-hist-gst"
                  value={[histGstYrs]}
                  min={0}
                  max={3}
                  step={1}
                  onValueChange={([v]) => setHistGstYrs(v)}
                />
              </div>
            )}

            <div className="space-y-2 rounded-lg border bg-muted/40 p-3">
              <div className="flex justify-between text-xs">
                <Label htmlFor="jk-alt-rate" className="font-medium">
                  Invest-the-Difference Return
                </Label>
                <span className="font-semibold text-primary">{altRatePct}% p.a.</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {ALT_RATE_PRESETS.map((p) => (
                  <Button
                    key={p.label}
                    type="button"
                    size="sm"
                    variant={altRatePct === p.rate ? 'default' : 'outline'}
                    className="h-8 text-[11px]"
                    onClick={() => setAltRatePct(p.rate)}
                  >
                    {p.label}
                  </Button>
                ))}
              </div>
              <Slider
                id="jk-alt-rate"
                value={[altRatePct]}
                min={4}
                max={15}
                step={0.1}
                onValueChange={([v]) => setAltRatePct(Number(v.toFixed(1)))}
              />
              <div className="flex justify-between text-xs pt-1">
                <Label htmlFor="jk-infl">Inflation Assumption</Label>
                <span className="font-semibold">{inflationPct}% p.a.</span>
              </div>
              <Slider
                id="jk-infl"
                value={[inflationPct]}
                min={3}
                max={9}
                step={0.5}
                onValueChange={([v]) => setInflationPct(v)}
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
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Guaranteed Maturity</p>
                <p className="text-lg sm:text-xl font-bold text-primary mt-0.5 tabular-nums">
                  {formatLakhs(result.guaranteedMaturityBenefit)}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">0% interest · Yr {result.maturityYear}</p>
              </CardContent>
            </Card>

            <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20">
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Real Value ({inflationPct}%)</p>
                <p className="text-lg sm:text-xl font-bold text-amber-800 dark:text-amber-200 mt-0.5 tabular-nums">
                  {formatLakhs(result.realMaturityValue)}
                </p>
                <p className="text-[10px] text-amber-700 dark:text-amber-300 mt-0.5">
                  -{result.realLossPercent}% purchasing power
                </p>
              </CardContent>
            </Card>

            <Card className="border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20">
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Term + Invest ({altRatePct}%)</p>
                <p className="text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-0.5 tabular-nums">
                  {formatLakhs(result.btidCorpusAtMaturity)}
                </p>
                <p className="text-[10px] text-emerald-700 dark:text-emerald-300 mt-0.5">
                  {result.btidAdvantageOverRop >= 0 ? '+' : ''}
                  {formatLakhs(result.btidAdvantageOverRop)} vs ROP
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Future GST Saved</p>
                <p className="text-lg sm:text-xl font-bold mt-0.5 tabular-nums">
                  {formatINR(result.futureGstSavedTotal)}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {pptType === 'single' ? 'Paid upfront pre-2025' : `${formatINR(result.futureGstSavedPerRenewal)}/renewal saved`}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-muted/30">
            <CardContent className="p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">
                    Cost: {result.costMultiplierVsPureTerm}× Pure Term
                  </span>
                  <span className="text-muted-foreground">
                    Extra {formatINR(result.extraPremiumPerPayment)}/{pptType === 'single' ? 'single' : 'yr'} buys 0% return.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Unrefunded Cash</span>
                  <span className="text-muted-foreground">
                    Hist. GST {formatINR(result.historicalGstPaidUnrefunded)} + Riders {formatINR(result.totalRiderPaidUnrefunded)}.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">No Policy Loan</span>
                  <span className="text-muted-foreground">
                    Surrender: {pptType === 'single' ? 'Anytime' : 'After 2 full yrs'} (higher of GSV/SSV).
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="compare" className="w-full">
            <TabsList className="grid grid-cols-3 w-full h-auto">
              <TabsTrigger value="compare" className="text-xs py-2">
                ROP vs Term+Invest
              </TabsTrigger>
              <TabsTrigger value="settlement" className="text-xs py-2">
                5-Yr Settlement
              </TabsTrigger>
              <TabsTrigger value="schedule" className="text-xs py-2">
                Year-by-Year
              </TabsTrigger>
            </TabsList>

            <TabsContent value="compare">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm sm:text-base">
                    Why Return-of-Premium Rarely Beats Pure Term + Investing
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Investing the extra {formatINR(result.extraPremiumPerPayment)}/{pptType === 'single' ? 'upfront' : 'yr'} at{' '}
                    {altRatePct}% p.a. grows to <strong>{formatINR(result.btidCorpusAtMaturity)}</strong> — vs a flat{' '}
                    <strong>{formatINR(result.guaranteedMaturityBenefit)}</strong> ROP refund.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px] w-full">
                    {mounted ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                          <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${Math.round(v / 100000)}L`} />
                          <Tooltip formatter={(val: number) => [formatINR(val), 'Value']} />
                          <Legend wrapperStyle={{ fontSize: '12px' }} />
                          <Bar dataKey="Amount" fill="#0f766e" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full w-full rounded-md bg-muted/40 animate-pulse" />
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settlement">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm sm:text-base">
                    5-Year Settlement Option (Maturity or Death Benefit)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Plan 870 lets you or your nominee receive payouts over <strong>5 years</strong> instead of a lump
                    sum. LIC sets the effective interest rate each year.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <Label htmlFor="jk-set-rate">Illustrative LIC Interest Rate (optional)</Label>
                      <span className="font-semibold">{settlementRatePct}% p.a.</span>
                    </div>
                    <Slider
                      id="jk-set-rate"
                      value={[settlementRatePct]}
                      min={0}
                      max={8}
                      step={0.5}
                      onValueChange={([v]) => setSettlementRatePct(v)}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs rounded-lg border bg-muted/30 p-3.5">
                    <div>
                      <span className="text-muted-foreground block">Principal-Only / Year</span>
                      <span className="text-base font-bold tabular-nums">
                        {formatINR(result.settlementAnnualPrincipalFloor)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Est. Yearly ({settlementRatePct}%)</span>
                      <span className="text-base font-bold text-primary tabular-nums">
                        {formatINR(result.settlementAnnualEstWithRate)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Est. Monthly ({settlementRatePct}%)</span>
                      <span className="text-base font-bold text-primary tabular-nums">
                        {formatINR(result.settlementMonthlyEstWithRate)}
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
                    <CardTitle className="text-sm sm:text-base">Year-by-Year ROP vs BTID Wealth Table</CardTitle>
                    <CardDescription className="text-xs">
                      Death floor: {pptType === 'single' ? '125% Single Premium' : 'max(7× AP, 105% paid, Basic SA)'}.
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
                        <TableHead className="text-xs text-right">ROP Paid</TableHead>
                        <TableHead className="text-xs text-right">Cumul. Base</TableHead>
                        <TableHead className="text-xs text-right">Extra Inv.</TableHead>
                        <TableHead className="text-xs text-right">BTID Corpus</TableHead>
                        <TableHead className="text-xs text-right">Death Cover</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.yearlySchedule.map((row) => (
                        <TableRow key={row.policyYear}>
                          <TableCell className="text-xs font-medium">{row.policyYear}</TableCell>
                          <TableCell className="text-xs">{row.age}</TableCell>
                          <TableCell className="text-xs text-right tabular-nums">
                            {row.ropPremiumPaid > 0 ? formatINR(row.ropPremiumPaid) : '—'}
                          </TableCell>
                          <TableCell className="text-xs text-right tabular-nums">{formatINR(row.ropCumulativeBase)}</TableCell>
                          <TableCell className="text-xs text-right tabular-nums">
                            {row.extraInvestedThisYear > 0 ? formatINR(row.extraInvestedThisYear) : '—'}
                          </TableCell>
                          <TableCell className="text-xs text-right font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
                            {formatINR(row.btidCorpusEndOfYear)}
                          </TableCell>
                          <TableCell className="text-xs text-right tabular-nums">{formatLakhs(row.deathBenefit)}</TableCell>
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
