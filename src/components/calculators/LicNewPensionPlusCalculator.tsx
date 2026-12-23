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
  calculateNewPensionPlus,
  MIN_PREMIUM_REGULAR,
  MIN_PREMIUM_SINGLE,
  PENSION_PLUS_FUNDS,
  PLAN_867_MAX_COMMUTATION_PCT,
  PLAN_867_MAX_ENTRY_AGE,
  PLAN_867_MAX_TERM,
  PLAN_867_MAX_VESTING_AGE,
  PLAN_867_MIN_ENTRY_AGE,
  PLAN_867_MIN_TERM,
  PLAN_867_MIN_VESTING_AGE,
  SARAL_PENSION_AGE60_RATE_PCT,
  type PensionPlusChannel,
  type PensionPlusFundId,
  type PensionPlusMode,
  type PensionPlusPremiumType,
} from '@/lib/lic-new-pension-plus';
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
  if (val >= 10000000) {
    return `₹${(val / 10000000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')} Cr`;
  }
  if (val >= 100000) {
    return `₹${(val / 100000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}L`;
  }
  return formatINR(val);
};

const QUICK_REGULAR_YEARLY = [30000, 50000, 100000, 150000, 300000];
const QUICK_SINGLE = [100000, 200000, 500000, 1000000, 2500000];
const MODES: { id: PensionPlusMode; label: string }[] = [
  { id: 'yearly', label: 'Yearly' },
  { id: 'half-yearly', label: 'Half-Yearly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'monthly', label: 'Monthly' },
];
const RETURN_PRESETS = [
  { label: '4% (IRDAI Low)', value: 4 },
  { label: '8% (IRDAI Base)', value: 8 },
  { label: '10% (Equity Tilt)', value: 10 },
];

export function LicNewPensionPlusCalculator() {
  const [entryAge, setEntryAge] = useState<number>(30);
  const [policyTerm, setPolicyTerm] = useState<number>(30);
  const [premiumType, setPremiumType] = useState<PensionPlusPremiumType>('regular');
  const [mode, setMode] = useState<PensionPlusMode>('yearly');
  const [channel, setChannel] = useState<PensionPlusChannel>('online');
  const [premiumInput, setPremiumInput] = useState<number>(100000);
  const [fundId, setFundId] = useState<PensionPlusFundId>('balanced');
  const [grossReturnPct, setGrossReturnPct] = useState<number>(8);
  const [commutationPct, setCommutationPct] = useState<number>(60);
  const [annuityRatePct, setAnnuityRatePct] = useState<number>(SARAL_PENSION_AGE60_RATE_PCT);
  const [showFullSchedule, setShowFullSchedule] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const maxTermForAge = Math.min(PLAN_867_MAX_TERM, PLAN_867_MAX_VESTING_AGE - entryAge);
  const minTermForAge = Math.max(PLAN_867_MIN_TERM, PLAN_867_MIN_VESTING_AGE - entryAge);
  const minRequiredPremium =
    premiumType === 'single' ? MIN_PREMIUM_SINGLE : MIN_PREMIUM_REGULAR[mode];

  const handlePremiumTypeChange = (nextType: PensionPlusPremiumType) => {
    setPremiumType(nextType);
    if (nextType === 'single') {
      if (premiumInput < MIN_PREMIUM_SINGLE) setPremiumInput(500000);
    } else if (premiumInput < MIN_PREMIUM_REGULAR[mode]) {
      setPremiumInput(MIN_PREMIUM_REGULAR[mode]);
    }
  };

  const handleModeChange = (nextMode: PensionPlusMode) => {
    setMode(nextMode);
    if (premiumInput < MIN_PREMIUM_REGULAR[nextMode]) {
      setPremiumInput(MIN_PREMIUM_REGULAR[nextMode]);
    }
  };

  const handleFundSelect = (nextFund: PensionPlusFundId) => {
    setFundId(nextFund);
    const meta = PENSION_PLUS_FUNDS.find((f) => f.id === nextFund);
    if (meta) setGrossReturnPct(meta.defaultGrossReturnPct);
  };

  const result = useMemo(
    () =>
      calculateNewPensionPlus({
        entryAge,
        policyTerm,
        premiumType,
        mode,
        channel,
        installmentPremium: premiumInput,
        grossReturnPct,
        fundId,
        commutationPct,
        annuityRatePct,
      }),
    [entryAge, policyTerm, premiumType, mode, channel, premiumInput, grossReturnPct, fundId, commutationPct, annuityRatePct]
  );

  const chartData = useMemo(() => {
    const rows = result.yearlyBreakdown;
    const step = rows.length > 24 ? 5 : rows.length > 14 ? 3 : 2;
    return rows
      .filter((row, idx) => idx === 0 || row.year % step === 0 || idx === rows.length - 1)
      .map((row) => {
        const growthPart = Math.max(0, row.fundValue - row.totalPremiumPaid - row.cumulativeGuaranteedAdditions);
        return {
          label: `Yr ${row.year} (Age ${row.age})`,
          'Premiums Paid': row.totalPremiumPaid,
          'Guaranteed Additions': row.cumulativeGuaranteedAdditions,
          'Market Growth (Net)': growthPart,
        };
      });
  }, [result.yearlyBreakdown]);

  const scheduleRows = showFullSchedule
    ? result.yearlyBreakdown
    : result.yearlyBreakdown.filter(
        (r, idx) => idx === 0 || r.year === 5 || r.year === 6 || r.year === 10 || r.year % 5 === 0 || idx === result.yearlyBreakdown.length - 1
      );

  const handleReset = () => {
    setEntryAge(30);
    setPolicyTerm(30);
    setPremiumType('regular');
    setMode('yearly');
    setChannel('online');
    setPremiumInput(100000);
    setFundId('balanced');
    setGrossReturnPct(8);
    setCommutationPct(60);
    setAnnuityRatePct(SARAL_PENSION_AGE60_RATE_PCT);
    setShowFullSchedule(false);
  };

  const handleShare = async () => {
    const summary = `LIC New Pension Plus (Plan 867, UIN 512L347V01)\n${result.premiumType === 'single' ? 'Single' : `Regular (${result.mode})`} · ${result.channel.toUpperCase()} · Age ${result.entryAge} → ${result.vestingAge} (${result.policyTerm} yrs)\nTotal Paid: ${formatINR(result.totalPremiumPaid)} | Guaranteed Additions: ${formatINR(result.totalGuaranteedAdditions)}\nIllustrative Fund Value @ ${result.grossReturnPct}% gross: ${formatINR(result.finalFundValue)} (Net IRR ${result.netYieldPct}% — NOT guaranteed)\nCommuted (${result.commutationPct}%): ${formatINR(result.commutedLumpSum)} | Annuity Corpus: ${formatINR(result.annuityCorpus)} (~${formatINR(result.estimatedMonthlyAnnuity)}/mo @ ${result.annuityRatePct}%)\nCalculated on BharatSaver: https://bharatsaver.com/en/lic-new-pension-plus-calculator`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCsv = () => {
    const headers = [
      'Policy Year',
      'Age',
      'Total Premium Paid (INR)',
      'Annual Guaranteed Addition (INR)',
      'Cumulative Guaranteed Additions (INR)',
      'Cumulative Allocation Charge (INR)',
      'Cumulative Admin Charge (INR)',
      'Cumulative FMC Drag (INR)',
      'Projected Fund Value (INR)',
      '105% Death Benefit Floor (INR)',
    ];
    const lines = [
      headers.join(','),
      ...result.yearlyBreakdown.map((r) =>
        [
          r.year,
          r.age,
          r.totalPremiumPaid,
          r.annualGuaranteedAddition,
          r.cumulativeGuaranteedAdditions,
          r.cumulativeAllocationCharge,
          r.cumulativeAdminCharge,
          r.cumulativeFmcCharge,
          r.fundValue,
          r.deathBenefitFloor,
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-new-pension-plus-867-${result.policyTerm}y.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedFund = PENSION_PLUS_FUNDS.find((f) => f.id === fundId) ?? PENSION_PLUS_FUNDS[2];

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                <Calculator className="h-5 w-5 text-primary" />
                LIC New Pension Plus (Plan 867) Calculator
              </CardTitle>
              <CardDescription className="mt-1">
                UIN: 512L347V01 · Unit-Linked Pension Plan · Official allocation, admin, FMC &amp; Guaranteed Additions math
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200">
                <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                0% GST on Charges (Sep 2025)
              </Badge>
              <Badge variant="outline">Active Plan · Mod. Oct 2024</Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* LEFT: INPUT CONTROLS */}
            <div className="space-y-5 lg:col-span-5">
              {/* Premium Type & Purchase Channel */}
              <div className="grid grid-cols-2 gap-3">
                <fieldset className="space-y-2">
                  <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Premium Type
                  </legend>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['regular', 'single'] as const).map((t) => (
                      <Button
                        key={t}
                        type="button"
                        size="sm"
                        variant={premiumType === t ? 'default' : 'outline'}
                        onClick={() => handlePremiumTypeChange(t)}
                        className="h-9 capitalize"
                      >
                        {t}
                      </Button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="space-y-2">
                  <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Channel
                  </legend>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['online', 'offline'] as const).map((c) => (
                      <Button
                        key={c}
                        type="button"
                        size="sm"
                        variant={channel === c ? 'default' : 'outline'}
                        onClick={() => setChannel(c)}
                        className="h-9 capitalize"
                      >
                        {c}
                      </Button>
                    ))}
                  </div>
                </fieldset>
              </div>

              {/* Payment Mode (Regular only) */}
              {premiumType === 'regular' && (
                <fieldset className="space-y-2">
                  <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Payment Frequency
                  </legend>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {MODES.map((m) => (
                      <Button
                        key={m.id}
                        type="button"
                        size="sm"
                        variant={mode === m.id ? 'default' : 'outline'}
                        onClick={() => handleModeChange(m.id)}
                        className="h-9 text-xs"
                      >
                        {m.label}
                      </Button>
                    ))}
                  </div>
                </fieldset>
              )}

              {/* Premium Amount */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="p867-premium" className="text-sm font-medium">
                    {premiumType === 'single' ? 'Single Premium (₹)' : `${mode.charAt(0).toUpperCase() + mode.slice(1)} Premium (₹)`}
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    Min {formatINR(minRequiredPremium)} · No max
                  </span>
                </div>
                <Input
                  id="p867-premium"
                  type="number"
                  min={minRequiredPremium}
                  step={premiumType === 'single' ? 25000 : 1000}
                  value={premiumInput}
                  onChange={(e) => setPremiumInput(Number(e.target.value) || 0)}
                  className="text-base font-semibold"
                />
                <div className="flex flex-wrap gap-1.5">
                  {(premiumType === 'single' ? QUICK_SINGLE : mode === 'yearly' ? QUICK_REGULAR_YEARLY : [minRequiredPremium, minRequiredPremium * 2, minRequiredPremium * 4]).map((amt) => (
                    <Button
                      key={amt}
                      type="button"
                      size="sm"
                      variant={premiumInput === amt ? 'secondary' : 'outline'}
                      onClick={() => setPremiumInput(amt)}
                      className="h-8 px-2.5 text-xs"
                    >
                      {formatLakhs(amt)}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Entry Age & Policy Term */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label htmlFor="p867-age" className="font-medium">Entry Age</Label>
                    <span className="font-semibold text-primary">{entryAge} yrs</span>
                  </div>
                  <Slider
                    id="p867-age"
                    min={PLAN_867_MIN_ENTRY_AGE}
                    max={PLAN_867_MAX_ENTRY_AGE}
                    step={1}
                    value={[entryAge]}
                    onValueChange={([val]) => setEntryAge(val)}
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>25 yrs</span>
                    <span>75 yrs</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label htmlFor="p867-term" className="font-medium">Policy Term</Label>
                    <span className="font-semibold text-primary">
                      {result.policyTerm} yrs (Vest {result.vestingAge})
                    </span>
                  </div>
                  <Slider
                    id="p867-term"
                    min={minTermForAge}
                    max={maxTermForAge}
                    step={1}
                    value={[result.policyTerm]}
                    onValueChange={([val]) => setPolicyTerm(val)}
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>{minTermForAge} yrs</span>
                    <span>{maxTermForAge} yrs</span>
                  </div>
                </div>
              </div>

              {/* Segregated Fund Selector */}
              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Choose Fund (FMC 1.35% p.a. · 4 free switches/yr)
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {PENSION_PLUS_FUNDS.map((fund) => (
                    <button
                      key={fund.id}
                      type="button"
                      onClick={() => handleFundSelect(fund.id)}
                      className={`rounded-lg border p-2.5 text-left transition-colors ${
                        fundId === fund.id
                          ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                          : 'border-border hover:bg-muted/50'
                      }`}
                    >
                      <div className="text-xs font-semibold">{fund.name.replace(' Fund', '')}</div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        Eq: {fund.equityRange} · {fund.risk}
                      </div>
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* Assumed Gross Return (NOT Guaranteed) */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label htmlFor="p867-return" className="font-medium">
                    Assumed Gross Return (p.a.)
                  </Label>
                  <span className="font-semibold text-primary">{grossReturnPct.toFixed(1)}%</span>
                </div>
                <Slider
                  id="p867-return"
                  min={2}
                  max={14}
                  step={0.5}
                  value={[grossReturnPct]}
                  onValueChange={([val]) => setGrossReturnPct(val)}
                />
                <div className="flex flex-wrap gap-1.5">
                  {RETURN_PRESETS.map((p) => (
                    <Button
                      key={p.value}
                      type="button"
                      size="sm"
                      variant={grossReturnPct === p.value ? 'secondary' : 'outline'}
                      onClick={() => setGrossReturnPct(p.value)}
                      className="h-8 text-xs"
                    >
                      {p.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Commutation & Illustrative Annuity Rate */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-3">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <Label htmlFor="p867-commute" className="font-medium">Commutation %</Label>
                    <span className="font-semibold">{commutationPct}%</span>
                  </div>
                  <Slider
                    id="p867-commute"
                    min={0}
                    max={PLAN_867_MAX_COMMUTATION_PCT}
                    step={5}
                    value={[commutationPct]}
                    onValueChange={([val]) => setCommutationPct(val)}
                  />
                  <div className="text-[11px] text-muted-foreground">Max 60% lump sum (≥40% annuity)</div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <Label htmlFor="p867-annrate" className="font-medium">Annuity Rate</Label>
                    <span className="font-semibold">{annuityRatePct.toFixed(2)}%</span>
                  </div>
                  <Slider
                    id="p867-annrate"
                    min={4.5}
                    max={9.5}
                    step={0.05}
                    value={[annuityRatePct]}
                    onValueChange={([val]) => setAnnuityRatePct(val)}
                  />
                  <div className="text-[11px] text-muted-foreground">Default: Saral Pension 862 (6.23%)</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1 print-hide">
                <Button type="button" variant="outline" size="sm" onClick={handleShare}>
                  <Share2 className="mr-1.5 h-3.5 w-3.5" />
                  {copied ? 'Copied!' : 'Copy Summary'}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={handleDownloadCsv}>
                  <Download className="mr-1.5 h-3.5 w-3.5" />
                  CSV
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
                  <Printer className="mr-1.5 h-3.5 w-3.5" />
                  Print
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                  Reset
                </Button>
              </div>
            </div>

            {/* RIGHT: RESULTS */}
            <div className="space-y-4 lg:col-span-7">
              <Alert className="border-amber-300/70 bg-amber-50/70 dark:bg-amber-950/25">
                <AlertTriangle className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                <AlertTitle className="text-xs font-semibold uppercase tracking-wide text-amber-900 dark:text-amber-200">
                  Market-Linked Projection — Not Guaranteed
                </AlertTitle>
                <AlertDescription className="text-xs text-amber-900/90 dark:text-amber-100/80">
                  Only the <strong>Guaranteed Additions ({formatINR(result.totalGuaranteedAdditions)})</strong> and the <strong>105% death benefit floor ({formatINR(result.deathBenefitFloorAtVesting)})</strong> are contractual. Final fund value at {result.grossReturnPct}% gross depends on actual {selectedFund.name} NAV performance.
                </AlertDescription>
              </Alert>

              {/* Hero KPIs */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border bg-primary/5 p-3.5">
                  <div className="text-xs text-muted-foreground">Projected Fund Value</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold text-primary">
                    {formatLakhs(result.finalFundValue)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    Net IRR: <strong>{result.netYieldPct}%</strong>
                  </div>
                </div>
                <div className="rounded-xl border bg-muted/40 p-3.5">
                  <div className="text-xs text-muted-foreground">Total Premiums Paid</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold">
                    {formatLakhs(result.totalPremiumPaid)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    +{formatLakhs(result.totalGuaranteedAdditions)} GA
                  </div>
                </div>
                <div className="rounded-xl border bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5">
                  <div className="text-xs text-muted-foreground">0% GST Reform Gain</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-300">
                    +{formatLakhs(result.gstZeroReformBoost)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    vs old 18% GST on charges
                  </div>
                </div>
                <div className="rounded-xl border bg-muted/40 p-3.5">
                  <div className="text-xs text-muted-foreground">Est. Monthly Pension</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold">
                    {formatINR(result.estimatedMonthlyAnnuity)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {100 - result.commutationPct}% corpus @ {result.annuityRatePct}%
                  </div>
                </div>
              </div>

              {/* Commutation vs Annuity Split */}
              <Card className="border-border/80">
                <CardContent className="p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">Vesting Payout Split (Age {result.vestingAge})</h3>
                    <span className="text-xs text-muted-foreground">
                      Total Corpus: <strong>{formatINR(result.finalFundValue)}</strong>
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg border p-3">
                      <div className="text-xs text-muted-foreground">
                        Commuted Lump Sum ({result.commutationPct}%)
                      </div>
                      <div className="mt-1 text-lg font-bold">{formatINR(result.commutedLumpSum)}</div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        1/3rd benchmark: {formatINR(result.oneThirdStatutoryNoteAmount)}. Verify tax exemption above 1/3rd under Sec 10(10A)(iii) with your CA.
                      </p>
                    </div>
                    <div className="rounded-lg border p-3">
                      <div className="text-xs text-muted-foreground">
                        Mandatory Annuity Corpus ({100 - result.commutationPct}%)
                      </div>
                      <div className="mt-1 text-lg font-bold">{formatINR(result.annuityCorpus)}</div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Illustrative annuity: <strong>{formatINR(result.estimatedAnnualAnnuity)}/yr</strong> (taxable at slab rate).
                      </p>
                    </div>
                  </div>
                  {result.eligibleForSmallCorpusLumpSum && (
                    <div className="flex items-start gap-2 rounded-md border border-blue-200 bg-blue-50/70 p-2.5 text-xs text-blue-900 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-200">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>
                        Corpus may be insufficient for the ₹1,000/month minimum annuity — LIC permits taking 100% as a lump sum in that case.
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Fee Breakdown Card */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="rounded-lg border p-2.5">
                  <div className="text-muted-foreground">Allocation Charge</div>
                  <div className="mt-0.5 font-semibold">{formatINR(result.totalAllocationCharge)}</div>
                  <div className="text-[10px] text-muted-foreground capitalize">{result.channel} channel</div>
                </div>
                <div className="rounded-lg border p-2.5">
                  <div className="text-muted-foreground">Policy Admin (Y1–5)</div>
                  <div className="mt-0.5 font-semibold">{formatINR(result.totalAdminCharge)}</div>
                  <div className="text-[10px] text-muted-foreground">Nil from Year 6</div>
                </div>
                <div className="rounded-lg border p-2.5">
                  <div className="text-muted-foreground">FMC Drag (1.35%)</div>
                  <div className="mt-0.5 font-semibold">{formatINR(result.totalFmcCharge)}</div>
                  <div className="text-[10px] text-muted-foreground">0% GST on charges</div>
                </div>
                <div className="rounded-lg border p-2.5">
                  <div className="text-muted-foreground">Partial Withdrawal</div>
                  <div className="mt-0.5 font-semibold">Up to {result.partialWithdrawalCapPct}%</div>
                  <div className="text-[10px] text-muted-foreground">After 5 yrs · Max 3×</div>
                </div>
              </div>

              {/* Stacked Growth Chart */}
              <div className="rounded-xl border p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Corpus Growth Breakdown (Illustrative)</h3>
                  <span className="text-xs text-muted-foreground">
                    {result.grossReturnPct}% gross → {result.netYieldPct}% net IRR
                  </span>
                </div>
                <div className="h-[260px] w-full">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis tickFormatter={(v) => formatLakhs(Number(v))} tick={{ fontSize: 11 }} width={64} />
                        <Tooltip formatter={(value) => formatINR(Number(value))} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Bar dataKey="Premiums Paid" stackId="a" fill="#2563eb" />
                        <Bar dataKey="Guaranteed Additions" stackId="a" fill="#059669" />
                        <Bar dataKey="Market Growth (Net)" stackId="a" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full items-center justify-center rounded-lg bg-muted/40 text-xs text-muted-foreground">
                      Loading corpus chart…
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Policy Fact Check */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  105% Death Floor: {formatINR(result.deathBenefitFloorAtVesting)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Lock-in: 5 yrs (No loan)
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  4 free fund switches/yr (₹100 extra)
                </span>
              </div>
            </div>
          </div>

          {/* Year-by-Year Table */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold">Year-by-Year Fund &amp; Guaranteed Additions Schedule</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowFullSchedule((prev) => !prev)}
                className="print-hide"
              >
                {showFullSchedule ? 'Show Milestone Years' : `Show All ${result.yearlyBreakdown.length} Years`}
              </Button>
            </div>
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="bg-muted/60 text-muted-foreground">
                  <tr>
                    <th className="p-2.5 font-semibold">Year (Age)</th>
                    <th className="p-2.5 font-semibold">Total Paid</th>
                    <th className="p-2.5 font-semibold">Year GA</th>
                    <th className="p-2.5 font-semibold">Cum. GA</th>
                    <th className="p-2.5 font-semibold">Alloc. + Admin</th>
                    <th className="p-2.5 font-semibold">Cum. FMC</th>
                    <th className="p-2.5 font-semibold">Fund Value</th>
                    <th className="p-2.5 font-semibold">105% Floor</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {scheduleRows.map((row) => (
                    <tr key={row.year} className="hover:bg-muted/30">
                      <td className="p-2.5 font-medium">
                        Yr {row.year} ({row.age})
                      </td>
                      <td className="p-2.5">{formatINR(row.totalPremiumPaid)}</td>
                      <td className="p-2.5 text-emerald-700 dark:text-emerald-400">
                        {row.annualGuaranteedAddition > 0 ? `+${formatINR(row.annualGuaranteedAddition)}` : '—'}
                      </td>
                      <td className="p-2.5">{formatINR(row.cumulativeGuaranteedAdditions)}</td>
                      <td className="p-2.5 text-muted-foreground">
                        {formatINR(row.cumulativeAllocationCharge + row.cumulativeAdminCharge)}
                      </td>
                      <td className="p-2.5 text-muted-foreground">{formatINR(row.cumulativeFmcCharge)}</td>
                      <td className="p-2.5 font-semibold text-primary">{formatINR(row.fundValue)}</td>
                      <td className="p-2.5">{formatINR(row.deathBenefitFloor)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
