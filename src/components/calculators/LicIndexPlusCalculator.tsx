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
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  calculateIndexPlus,
  INDEX_PLUS_FUNDS,
  INDEX_PLUS_MIN_PREMIUM,
  PLAN_873_MAX_AGE,
  PLAN_873_MAX_MATURITY_AGE,
  PLAN_873_MAX_TERM,
  PLAN_873_MIN_AGE,
  PLAN_873_MIN_TERM,
  type IndexPlusChannel,
  type IndexPlusFundId,
  type IndexPlusMode,
} from '@/lib/lic-index-plus';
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

const QUICK_YEARLY = [30000, 48000, 100000, 200000, 250000];
const MODES: { id: IndexPlusMode; label: string }[] = [
  { id: 'yearly', label: 'Yearly' },
  { id: 'half-yearly', label: 'Half-Yearly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'monthly', label: 'Monthly' },
];
const RETURN_PRESETS = [
  { label: '4% (IRDAI Low)', value: 4 },
  { label: '8% (IRDAI Base)', value: 8 },
  { label: '10% (Nifty Tilt)', value: 10 },
];

export function LicIndexPlusCalculator() {
  const [entryAge, setEntryAge] = useState<number>(30);
  const [policyTerm, setPolicyTerm] = useState<number>(20);
  const [mode, setMode] = useState<IndexPlusMode>('yearly');
  const [channel, setChannel] = useState<IndexPlusChannel>('online');
  const [premiumInput, setPremiumInput] = useState<number>(100000);
  const [fundId, setFundId] = useState<IndexPlusFundId>('flexi-growth');
  const [grossReturnPct, setGrossReturnPct] = useState<number>(8);
  const [showFullSchedule, setShowFullSchedule] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const maxTermForAge = Math.min(PLAN_873_MAX_TERM, PLAN_873_MAX_MATURITY_AGE - entryAge);
  const minTermForAge = Math.max(PLAN_873_MIN_TERM, 18 - entryAge);
  const minRequiredPremium = INDEX_PLUS_MIN_PREMIUM[mode];

  const handleModeChange = (nextMode: IndexPlusMode) => {
    setMode(nextMode);
    if (premiumInput < INDEX_PLUS_MIN_PREMIUM[nextMode]) {
      setPremiumInput(INDEX_PLUS_MIN_PREMIUM[nextMode]);
    }
  };

  const handleFundSelect = (nextFund: IndexPlusFundId) => {
    setFundId(nextFund);
    const meta = INDEX_PLUS_FUNDS.find((f) => f.id === nextFund);
    if (meta) setGrossReturnPct(meta.defaultGrossReturnPct);
  };

  const result = useMemo(
    () =>
      calculateIndexPlus({
        entryAge,
        policyTerm,
        mode,
        channel,
        installmentPremium: premiumInput,
        grossReturnPct,
        fundId,
      }),
    [entryAge, policyTerm, mode, channel, premiumInput, grossReturnPct, fundId]
  );

  const chartData = useMemo(() => {
    const rows = result.yearlyBreakdown;
    const step = rows.length > 18 ? 4 : 3;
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
        (r, idx) => idx === 0 || r.year === 6 || r.year === 10 || r.year % 5 === 0 || idx === result.yearlyBreakdown.length - 1
      );

  const handleReset = () => {
    setEntryAge(30);
    setPolicyTerm(20);
    setMode('yearly');
    setChannel('online');
    setPremiumInput(100000);
    setFundId('flexi-growth');
    setGrossReturnPct(8);
    setShowFullSchedule(false);
  };

  const handleShare = async () => {
    const summary = `LIC Index Plus (Plan 873, UIN 512L354V01)\n${result.mode.toUpperCase()} · ${result.channel.toUpperCase()} · Age ${result.entryAge} → ${result.maturityAge} (${result.policyTerm} yrs)\nTotal Paid: ${formatINR(result.totalPremiumPaid)} | Basic SA (${result.sumAssuredMultiple}×): ${formatINR(result.basicSumAssured)}\nGuaranteed Additions: ${formatINR(result.totalGuaranteedAdditions)} | Mortality Refund: ${formatINR(result.mortalityRefundAtMaturity)}\nIllustrative Maturity @ ${result.grossReturnPct}% gross: ${formatINR(result.finalMaturityValue)} (Net IRR ${result.netIrrPct}% — NOT guaranteed)\nCalculated on BharatSaver: https://bharatsaver.com/en/lic-index-plus-calculator`;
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
      'Total Paid (INR)',
      'Year GA (INR)',
      'Cum. GA (INR)',
      'Cum. Allocation (INR)',
      'Cum. FMC (INR)',
      'Cum. Mortality (INR)',
      'Fund Value (INR)',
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
          r.cumulativeFmcCharge,
          r.cumulativeMortalityCharge,
          r.fundValue,
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-index-plus-873-${result.policyTerm}y.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedFund = INDEX_PLUS_FUNDS.find((f) => f.id === fundId) ?? INDEX_PLUS_FUNDS[0];

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                <Calculator className="h-5 w-5 text-primary" />
                LIC Index Plus (Plan 873) Calculator
              </CardTitle>
              <CardDescription className="mt-1">
                UIN: 512L354V01 · Nifty 50 / Nifty 100 Index-Linked ULIP · Allocation, 1.35% FMC, GA &amp; Mortality Refund
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200">
                <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                0% GST on Charges (Sep 2025)
              </Badge>
              <Badge variant="outline">Active Plan 873</Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <div className="grid grid-cols-2 gap-3">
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

                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Sum Assured
                  </div>
                  <div className="flex h-9 items-center rounded-md border bg-muted/40 px-3 text-xs font-semibold">
                    {result.sumAssuredMultiple}× AP ({formatLakhs(result.basicSumAssured)})
                  </div>
                </div>
              </div>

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

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="p873-premium" className="text-sm font-medium">
                    {mode.charAt(0).toUpperCase() + mode.slice(1)} Premium (₹)
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    Min {formatINR(minRequiredPremium)}
                  </span>
                </div>
                <Input
                  id="p873-premium"
                  type="number"
                  min={minRequiredPremium}
                  step={1000}
                  value={premiumInput}
                  onChange={(e) => setPremiumInput(Number(e.target.value) || 0)}
                  className="text-base font-semibold"
                />
                <div className="flex flex-wrap gap-1.5">
                  {(mode === 'yearly' ? QUICK_YEARLY : [minRequiredPremium, minRequiredPremium * 2, minRequiredPremium * 4]).map((amt) => (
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label htmlFor="p873-age" className="font-medium">Entry Age</Label>
                    <span className="font-semibold text-primary">{entryAge} yrs</span>
                  </div>
                  <Slider
                    id="p873-age"
                    min={PLAN_873_MIN_AGE}
                    max={PLAN_873_MAX_AGE}
                    step={1}
                    value={[entryAge]}
                    onValueChange={([val]) => setEntryAge(val)}
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>0 (90d)</span>
                    <span>60 yrs</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label htmlFor="p873-term" className="font-medium">Policy Term</Label>
                    <span className="font-semibold text-primary">
                      {result.policyTerm} yrs (Mat {result.maturityAge})
                    </span>
                  </div>
                  <Slider
                    id="p873-term"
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

              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Choose Index Fund (FMC 1.35% p.a. · 4 free switches/yr)
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {INDEX_PLUS_FUNDS.map((fund) => (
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
                      <div className="text-xs font-semibold">{fund.name}</div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        Tracks {fund.indexTracked}
                      </div>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label htmlFor="p873-return" className="font-medium">
                    Assumed Gross Return (p.a.)
                  </Label>
                  <span className="font-semibold text-primary">{grossReturnPct.toFixed(1)}%</span>
                </div>
                <Slider
                  id="p873-return"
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

            <div className="space-y-4 lg:col-span-7">
              <Alert className="border-amber-300/70 bg-amber-50/70 dark:bg-amber-950/25">
                <AlertTriangle className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                <AlertTitle className="text-xs font-semibold uppercase tracking-wide text-amber-900 dark:text-amber-200">
                  Index-Linked Projection — Not Guaranteed
                </AlertTitle>
                <AlertDescription className="text-xs text-amber-900/90 dark:text-amber-100/80">
                  Only <strong>Guaranteed Additions ({formatINR(result.totalGuaranteedAdditions)})</strong> and the <strong>Refund of Mortality Charges ({formatINR(result.mortalityRefundAtMaturity)})</strong> at maturity are contractual. Final maturity at {result.grossReturnPct}% gross depends on {selectedFund.name} ({selectedFund.indexTracked}) NAV performance.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border bg-primary/5 p-3.5">
                  <div className="text-xs text-muted-foreground">Projected Maturity</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold text-primary">
                    {formatLakhs(result.finalMaturityValue)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    Net IRR: <strong>{result.netIrrPct}%</strong>
                  </div>
                </div>
                <div className="rounded-xl border bg-muted/40 p-3.5">
                  <div className="text-xs text-muted-foreground">Total Paid</div>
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
                  <div className="text-xs text-muted-foreground">Mortality Refund</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold">
                    {formatINR(result.mortalityRefundAtMaturity)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    Refunded at maturity
                  </div>
                </div>
              </div>

              <div
                className={`rounded-lg border p-3 text-xs ${
                  result.isTaxFree1010D
                    ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200'
                    : 'border-amber-200 bg-amber-50/60 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200'
                }`}
              >
                <div className="font-semibold">
                  Section 10(10D) Status: {result.isTaxFree1010D ? 'Tax-Free Maturity' : 'Taxable Capital Gains'}
                </div>
                <p className="mt-0.5">{result.taxStatusReason}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="rounded-lg border p-2.5">
                  <div className="text-muted-foreground">Allocation Charge</div>
                  <div className="mt-0.5 font-semibold">{formatINR(result.totalAllocationCharge)}</div>
                  <div className="text-[10px] text-muted-foreground capitalize">{result.channel} channel</div>
                </div>
                <div className="rounded-lg border p-2.5">
                  <div className="text-muted-foreground">FMC Drag (1.35%)</div>
                  <div className="mt-0.5 font-semibold">{formatINR(result.totalFmcCharge)}</div>
                  <div className="text-[10px] text-muted-foreground">0% GST on charges</div>
                </div>
                <div className="rounded-lg border p-2.5">
                  <div className="text-muted-foreground">Basic Sum Assured</div>
                  <div className="mt-0.5 font-semibold">{formatLakhs(result.basicSumAssured)}</div>
                  <div className="text-[10px] text-muted-foreground">{result.sumAssuredMultiple}× Annualized</div>
                </div>
                <div className="rounded-lg border p-2.5">
                  <div className="text-muted-foreground">GA Slab</div>
                  <div className="mt-0.5 font-semibold">{result.annualizedPremium >= 48000 ? 'High (≥₹48k)' : 'Base (<₹48k)'}</div>
                  <div className="text-[10px] text-muted-foreground">Up to 30% at Yr 25</div>
                </div>
              </div>

              <div className="rounded-xl border p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Corpus Growth Breakdown (Illustrative)</h3>
                  <span className="text-xs text-muted-foreground">
                    {result.grossReturnPct}% gross → {result.netIrrPct}% net IRR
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

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  5-year lock-in · No policy loan
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  4 free fund switches/yr
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  100% standard mortality refunded at maturity
                </span>
              </div>
            </div>
          </div>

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
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="bg-muted/60 text-muted-foreground">
                  <tr>
                    <th className="p-2.5 font-semibold">Year (Age)</th>
                    <th className="p-2.5 font-semibold">Total Paid</th>
                    <th className="p-2.5 font-semibold">Year GA</th>
                    <th className="p-2.5 font-semibold">Cum. GA</th>
                    <th className="p-2.5 font-semibold">Cum. Allocation</th>
                    <th className="p-2.5 font-semibold">Cum. FMC</th>
                    <th className="p-2.5 font-semibold">Fund Value</th>
                    <th className="p-2.5 font-semibold">Death Floor</th>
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
                      <td className="p-2.5 text-muted-foreground">{formatINR(row.cumulativeAllocationCharge)}</td>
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
