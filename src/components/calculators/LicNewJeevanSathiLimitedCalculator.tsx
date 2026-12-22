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
  HeartHandshake,
  Info,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  calculateNewJeevanSathiLimited,
  PLAN_889_MAX_ENTRY_AGE,
  PLAN_889_MAX_POLICY_TERM,
  PLAN_889_MIN_ENTRY_AGE,
  PLAN_889_MIN_POLICY_TERM,
  PLAN_889_MIN_SA,
  PLAN_889_PPT_OPTIONS,
  PLAN_889_SA_STEP,
  type JeevanSathiLimitedMode,
  type JeevanSathiLimitedOption,
  type JeevanSathiLimitedPpt,
} from '@/lib/lic-new-jeevan-sathi-limited';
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

const QUICK_SA = [300000, 500000, 1000000, 2500000, 5000000];
const MODES: { id: JeevanSathiLimitedMode; label: string; rebate: string }[] = [
  { id: 'yearly', label: 'Yearly', rebate: '~2% off' },
  { id: 'half-yearly', label: 'Half-Yearly', rebate: '~1% off' },
  { id: 'quarterly', label: 'Quarterly', rebate: '0%' },
  { id: 'monthly', label: 'Monthly', rebate: 'NACH' },
];

export function LicNewJeevanSathiLimitedCalculator() {
  const [option, setOption] = useState<JeevanSathiLimitedOption>('II');
  const [primaryAge, setPrimaryAge] = useState<number>(32);
  const [spouseAge, setSpouseAge] = useState<number>(30);
  const [ppt, setPpt] = useState<JeevanSathiLimitedPpt>(15);
  const [policyTerm, setPolicyTerm] = useState<number>(25);
  const [sumAssured, setSumAssured] = useState<number>(1000000);
  const [mode, setMode] = useState<JeevanSathiLimitedMode>('yearly');
  const [useQuotedPremium, setUseQuotedPremium] = useState<boolean>(false);
  const [quotedPremiumInput, setQuotedPremiumInput] = useState<number>(75000);
  const [deathScenarioYear, setDeathScenarioYear] = useState<number>(5);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handlePptChange = (nextPpt: JeevanSathiLimitedPpt) => {
    setPpt(nextPpt);
    if (policyTerm < nextPpt) {
      setPolicyTerm(nextPpt);
    }
  };

  const result = useMemo(
    () =>
      calculateNewJeevanSathiLimited({
        option,
        primaryAge,
        spouseAge,
        ppt,
        policyTerm,
        sumAssured,
        mode,
        quotedAnnualPremium: useQuotedPremium ? quotedPremiumInput : null,
        startYear: 2026,
      }),
    [option, primaryAge, spouseAge, ppt, policyTerm, sumAssured, mode, useQuotedPremium, quotedPremiumInput]
  );

  const clampedYear = Math.max(1, Math.min(result.policyTerm, deathScenarioYear));
  const scenarioRow = result.yearlySchedule[clampedYear - 1] ?? result.yearlySchedule[0];

  const handleReset = () => {
    setOption('II');
    setPrimaryAge(32);
    setSpouseAge(30);
    setPpt(15);
    setPolicyTerm(25);
    setSumAssured(1000000);
    setMode('yearly');
    setUseQuotedPremium(false);
    setQuotedPremiumInput(75000);
    setDeathScenarioYear(5);
  };

  const handleExportCsv = () => {
    const headers = [
      'Policy Year',
      'Calendar Year',
      'Primary Age',
      'Spouse Age',
      'Premium Paid (INR)',
      'Cumulative Paid (INR)',
      'GA Added (INR)',
      'Accrued GA (INR)',
      'Waiver Savings if 1st Death (INR)',
      '1st Death Payout (INR)',
      '2nd Death Total (INR)',
      'Simultaneous Death Total (INR)',
      'Maturity Payout (INR)',
    ];
    const rows = result.yearlySchedule.map((r) => [
      r.policyYear,
      r.calendarYear,
      r.primaryAge,
      r.spouseAge,
      r.premiumPaid,
      r.cumulativePremium,
      r.gaAddedThisYear,
      r.accruedGa,
      r.waiverSavingsIfFirstDeathHere,
      r.firstDeathPayout,
      r.secondDeathTotal,
      r.simultaneousDeathTotal,
      r.maturityPayout,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-new-jeevan-sathi-889-opt${result.option}-ppt${result.ppt}-pt${result.policyTerm}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const summary = [
      `LIC New Jeevan Sathi – Limited Premium (Plan 889, UIN: 512N394V01)`,
      `Option ${result.option} (${result.deathMultipleUsed}× AP) | Ages: ${result.primaryAge} & ${result.spouseAge} | PPT ${result.ppt}Y / PT ${result.policyTerm}Y`,
      `Basic SA: ${formatINR(result.sumAssured)} | Tabular AP (${result.isIllustrativePremium ? 'Illustrative' : 'LIC Quote'}): ${formatINR(result.tabularAnnualPremium)}/yr`,
      `Total Paid (${result.mode}, 0% GST): ${formatINR(result.totalPremiumsPaid)}`,
      `Cumulative 7% GA (${result.gaMultiplier}× AP): ${formatINR(result.totalGuaranteedAdditions)}`,
      `Guaranteed Maturity (Yr ${result.policyTerm}): ${formatINR(result.maturityBenefit)} | Pre-Tax IRR: ${result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}%` : '—'}`,
      `1st Death Cover: ${formatINR(result.firstDeathPayout)} + Future Base Premiums Waived`,
      `10(10D): ${result.annualPremiumToSaPct}% of SA (${result.likely1010DExempt ? 'Likely Exempt — check CA' : 'Check 10% / ₹5L limit'})`,
      `Calculator: https://bharatsaver.com/en/lic-new-jeevan-sathi-limited-calculator`,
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
      { stage: 'Total GA (7%)', Paid: 0, Value: result.totalGuaranteedAdditions },
      { stage: `Maturity (Y${result.policyTerm})`, Paid: 0, Value: result.maturityBenefit },
      { stage: '1st Death Cover', Paid: 0, Value: result.firstDeathPayout },
    ],
    [result]
  );

  return (
    <div id="top" className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <Badge variant="outline" className="border-indigo-300 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200">
          Joint-Life + First-Death Waiver
        </Badge>
        <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          0% GST (eff. 22 Sep 2025)
        </Badge>
        <Badge variant="outline">Plan 889 · UIN: 512N394V01 · Launched 1 Jun 2026</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Calculator className="h-5 w-5 text-primary shrink-0" />
              New Jeevan Sathi 889 Inputs
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              7% Cumulative GA · Limited Pay (5, 10, 15 yrs) · Min SA ₹3,00,000
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Option I vs II */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Death Benefit Option (Permanent)</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['I', 'II'] as JeevanSathiLimitedOption[]).map((opt) => (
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
                      {opt === 'I' ? '7× AP or SA · Mat. ≤75' : '10.5× AP or SA · Mat. ≤60'}
                    </span>
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* Primary & Spouse Ages */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <Label htmlFor="njsl-primary-age" className="text-xs sm:text-sm font-medium">
                    Primary Age (18–50)
                  </Label>
                  <Input
                    id="njsl-primary-age"
                    type="number"
                    min={PLAN_889_MIN_ENTRY_AGE}
                    max={PLAN_889_MAX_ENTRY_AGE}
                    value={primaryAge}
                    onChange={(e) => setPrimaryAge(Number(e.target.value) || 18)}
                    className="h-8 w-16 text-right text-xs"
                  />
                </div>
                <Slider
                  aria-label="Primary life assured age"
                  min={PLAN_889_MIN_ENTRY_AGE}
                  max={PLAN_889_MAX_ENTRY_AGE}
                  step={1}
                  value={[Math.min(PLAN_889_MAX_ENTRY_AGE, Math.max(PLAN_889_MIN_ENTRY_AGE, primaryAge))]}
                  onValueChange={(v) => setPrimaryAge(v[0])}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <Label htmlFor="njsl-spouse-age" className="text-xs sm:text-sm font-medium">
                    Spouse Age (18–50)
                  </Label>
                  <Input
                    id="njsl-spouse-age"
                    type="number"
                    min={PLAN_889_MIN_ENTRY_AGE}
                    max={PLAN_889_MAX_ENTRY_AGE}
                    value={spouseAge}
                    onChange={(e) => setSpouseAge(Number(e.target.value) || 18)}
                    className="h-8 w-16 text-right text-xs"
                  />
                </div>
                <Slider
                  aria-label="Spouse entry age"
                  min={PLAN_889_MIN_ENTRY_AGE}
                  max={PLAN_889_MAX_ENTRY_AGE}
                  step={1}
                  value={[Math.min(PLAN_889_MAX_ENTRY_AGE, Math.max(PLAN_889_MIN_ENTRY_AGE, spouseAge))]}
                  onValueChange={(v) => setSpouseAge(v[0])}
                />
              </div>
            </div>

            {/* PPT */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Limited Premium Paying Term (PPT)</legend>
              <div className="grid grid-cols-3 gap-2">
                {PLAN_889_PPT_OPTIONS.map((p) => (
                  <Button
                    key={p}
                    type="button"
                    size="sm"
                    variant={ppt === p ? 'default' : 'outline'}
                    className="h-10 text-xs sm:text-sm"
                    onClick={() => handlePptChange(p)}
                    aria-pressed={ppt === p}
                  >
                    {p} Yrs Pay
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* Policy Term */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="njsl-pt" className="text-sm font-medium">
                  Policy Term (10–25 yrs)
                </Label>
                <span className="text-xs font-semibold text-foreground">{policyTerm} yrs</span>
              </div>
              <Slider
                id="njsl-pt"
                aria-label="Policy term in years"
                min={Math.max(PLAN_889_MIN_POLICY_TERM, ppt)}
                max={PLAN_889_MAX_POLICY_TERM}
                step={1}
                value={[Math.max(policyTerm, ppt)]}
                onValueChange={(v) => {
                  setPolicyTerm(v[0]);
                  setDeathScenarioYear((yr) => Math.min(yr, v[0]));
                }}
              />
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>{Math.max(PLAN_889_MIN_POLICY_TERM, ppt)} yrs</span>
                <span>Matures in {result.maturityYear}</span>
                <span>25 yrs</span>
              </div>
            </div>

            {/* Payment Mode */}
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
                <Label htmlFor="njsl-sa" className="text-sm font-medium">
                  Basic Sum Assured (₹)
                </Label>
                <span className="text-xs text-muted-foreground">Min ₹3L · step ₹10k</span>
              </div>
              <Input
                id="njsl-sa"
                type="number"
                min={PLAN_889_MIN_SA}
                step={PLAN_889_SA_STEP}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || PLAN_889_MIN_SA)}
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

            {/* Quoted Annual Premium Override */}
            <div className="rounded-lg border bg-muted/30 p-3 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <Checkbox
                  id="njsl-use-quote"
                  checked={useQuotedPremium}
                  onCheckedChange={(checked) => setUseQuotedPremium(checked === true)}
                  className="mt-0.5"
                />
                <Label htmlFor="njsl-use-quote" className="text-xs sm:text-sm font-medium leading-snug cursor-pointer">
                  Enter my official LIC quoted Tabular Annual Premium (exact GA &amp; IRR)
                </Label>
              </div>
              {useQuotedPremium ? (
                <div className="space-y-1">
                  <Label htmlFor="njsl-quoted-ap" className="text-xs text-muted-foreground">
                    Tabular Annual Premium (excl. GST &amp; mode rebate, ₹/yr)
                  </Label>
                  <Input
                    id="njsl-quoted-ap"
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
                  Unchecked: uses a round <strong>illustrative placeholder</strong> ({formatINR(result.tabularAnnualPremium)}/yr
                  for PPT {ppt} yrs) because LIC&apos;s joint-life Green Book matrix is not publicly itemized.
                </p>
              )}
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

          {/* Dual Section 10(10D) Tax Alert */}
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
                : 'Section 10(10D) Warning — Check 10% SA or ₹5L Annual Cap'}
            </AlertTitle>
            <AlertDescription className="text-xs leading-relaxed mt-1">
              Tabular Annual Premium is <strong>{result.annualPremiumToSaPct}%</strong> of Basic SA
              {!result.passesTenPercentRule ? (
                <>
                  {' '}
                  — <strong>above the 10% ceiling</strong> (common on shorter 5Y/10Y PPTs!). Net maturity gain is likely
                  taxable at slab rate (est. {formatINR(result.estimatedTdsIfTaxable)} TDS @ 2% u/s 194DA).
                </>
              ) : !result.passesFiveLakhCap ? (
                <>
                  {' '}
                  — clears 10% SA, but crosses the <strong>₹5,00,000/FY</strong> aggregate non-ULIP cap for policies
                  issued on/after 1 Apr 2023 (est. {formatINR(result.estimatedTdsIfTaxable)} TDS u/s 194DA).
                </>
              ) : (
                <>
                  {' '}
                  — inside both the 10% SA rule and ₹5L annual cap (assuming no other post-1 Apr 2023 traditional
                  policies push your PAN above ₹5L/yr). Note: Option II also gives 10.5× AP death cover.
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
                    0% GST · Total {formatINR(result.totalPremiumsPaid)} ({result.ppt}y)
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Cumulative 7% GA ({result.policyTerm} yrs)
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
                    1st Death Cover (Option {result.option})
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.firstDeathPayout)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    + up to {formatINR(result.waiverMaxSavingsYear1)} waived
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
                    {formatINR(result.sumAssured)} Basic SA + {formatINR(result.totalGuaranteedAdditions)} GA
                  </p>
                </div>
                <div className="sm:text-right text-xs text-muted-foreground">
                  <p className="font-medium text-emerald-700 dark:text-emerald-400">
                    Saves ~{formatINR(result.oldGstTotalSavings)} vs old GST
                  </p>
                  <p>
                    {result.modeRebatePct > 0
                      ? `${result.modeRebatePct}% mode rebate applied`
                      : 'No mode rebate (Q/M)'}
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
              <Tabs defaultValue="deaths" className="w-full">
                <TabsList className="grid w-full grid-cols-4 h-auto">
                  <TabsTrigger value="deaths" className="text-[11px] sm:text-sm py-2 px-1">
                    Deaths &amp; Waiver
                  </TabsTrigger>
                  <TabsTrigger value="chart" className="text-[11px] sm:text-sm py-2 px-1">
                    Chart
                  </TabsTrigger>
                  <TabsTrigger value="breakdown" className="text-[11px] sm:text-sm py-2 px-1">
                    Breakdown
                  </TabsTrigger>
                  <TabsTrigger value="schedule" className="text-[11px] sm:text-sm py-2 px-1">
                    Yearly Table
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="deaths" className="pt-3 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg border bg-muted/30 p-3">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
                      <HeartHandshake className="h-4 w-4 text-primary shrink-0" />
                      <span>Simulate Claim in Policy Year {clampedYear} ({scenarioRow.calendarYear})</span>
                    </div>
                    <div className="w-full sm:w-44">
                      <Slider
                        aria-label="Simulate claim policy year"
                        min={1}
                        max={result.policyTerm}
                        step={1}
                        value={[clampedYear]}
                        onValueChange={(v) => setDeathScenarioYear(v[0])}
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/40">
                          <TableHead>Event (Yr {clampedYear})</TableHead>
                          <TableHead>Policy Status</TableHead>
                          <TableHead className="text-right">Value</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs sm:text-sm">
                        <TableRow>
                          <TableCell className="font-medium">First Death (Either Spouse)</TableCell>
                          <TableCell className="text-muted-foreground">
                            Future base premiums waived (saves {formatINR(scenarioRow.waiverSavingsIfFirstDeathHere)})
                          </TableCell>
                          <TableCell className="text-right font-semibold">{formatINR(scenarioRow.firstDeathPayout)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Second Death (Survivor)</TableCell>
                          <TableCell className="text-muted-foreground">
                            Base + {formatINR(scenarioRow.accruedGa)} GA · Ends
                          </TableCell>
                          <TableCell className="text-right font-semibold">{formatINR(scenarioRow.secondDeathTotal)}</TableCell>
                        </TableRow>
                        <TableRow className="bg-primary/5">
                          <TableCell className="font-bold">Simultaneous Death</TableCell>
                          <TableCell className="text-muted-foreground">Both entitlements paid · Ends</TableCell>
                          <TableCell className="text-right font-bold text-primary">
                            {formatINR(scenarioRow.simultaneousDeathTotal)}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Note: Only <strong>base policy premiums</strong> are waived on the first death. Optional rider
                    premiums must still be paid separately to keep riders active.
                  </p>
                </TabsContent>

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
                          <TableCell className="text-muted-foreground">7% × cum. AP ({result.gaMultiplier.toFixed(2)}×)</TableCell>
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
                          <TableHead className="whitespace-nowrap">Ages</TableHead>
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
                            <TableCell className="whitespace-nowrap">
                              {row.primaryAge}/{row.spouseAge}
                            </TableCell>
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
              LIC&apos;s joint-life (Primary × Spouse age × PPT × PT) tabular Annual Premium matrix for Plan 889 is
              proprietary and not published in full online. Toggle the quote box above and paste your official LIC
              Benefit Illustration premium to compute exact cumulative 7% GA, first-death waiver savings, 10(10D)
              status, and pre-tax IRR.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
