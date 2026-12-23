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
  calculateProtectionPlus,
  getProtectionPlusMinAnnualPremium,
  PLAN_886_MAX_AGE,
  PLAN_886_MIN_AGE,
  PROTECTION_PLUS_FUNDS,
  PROTECTION_PLUS_INSTALLMENTS_PER_YEAR,
  PROTECTION_PLUS_PPTS,
  PROTECTION_PLUS_TERMS,
  type ProtectionPlusChannel,
  type ProtectionPlusFundId,
  type ProtectionPlusMode,
} from '@/lib/lic-protection-plus';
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

const MODES: { id: ProtectionPlusMode; label: string }[] = [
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

export function LicProtectionPlusCalculator() {
  const [entryAge, setEntryAge] = useState<number>(30);
  const [policyTerm, setPolicyTerm] = useState<number>(20);
  const [ppt, setPpt] = useState<number>(10);
  const [mode, setMode] = useState<ProtectionPlusMode>('yearly');
  const [channel, setChannel] = useState<ProtectionPlusChannel>('online');
  const [premiumInput, setPremiumInput] = useState<number>(100000);
  const [saMultiple, setSaMultiple] = useState<number>(7);
  const [fundId, setFundId] = useState<ProtectionPlusFundId>('balanced');
  const [grossReturnPct, setGrossReturnPct] = useState<number>(8);
  const [showFullSchedule, setShowFullSchedule] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const minAnnual = getProtectionPlusMinAnnualPremium(ppt);
  const minRequiredPremium = Math.ceil(minAnnual / PROTECTION_PLUS_INSTALLMENTS_PER_YEAR[mode]);

  const handleFundSelect = (nextFund: ProtectionPlusFundId) => {
    setFundId(nextFund);
    const meta = PROTECTION_PLUS_FUNDS.find((f) => f.id === nextFund);
    if (meta) setGrossReturnPct(meta.defaultGrossReturnPct);
  };

  const result = useMemo(
    () =>
      calculateProtectionPlus({
        entryAge,
        policyTerm,
        ppt,
        mode,
        channel,
        installmentPremium: premiumInput,
        grossReturnPct,
        saMultiple,
        fundId,
      }),
    [entryAge, policyTerm, ppt, mode, channel, premiumInput, grossReturnPct, saMultiple, fundId]
  );

  const chartData = useMemo(() => {
    const rows = result.yearlyBreakdown;
    const step = rows.length > 18 ? 4 : 3;
    return rows
      .filter((row, idx) => idx === 0 || row.year % step === 0 || idx === rows.length - 1)
      .map((row) => ({
        label: `Yr ${row.year} (Age ${row.age})`,
        'Premiums Paid': row.totalPremiumPaid,
        'Market Growth (Net)': Math.max(0, row.fundValue - row.totalPremiumPaid),
      }));
  }, [result.yearlyBreakdown]);

  const scheduleRows = showFullSchedule
    ? result.yearlyBreakdown
    : result.yearlyBreakdown.filter(
        (r, idx) => idx === 0 || r.year === 5 || r.year === 6 || r.year === 10 || r.year % 5 === 0 || idx === result.yearlyBreakdown.length - 1
      );

  const handleReset = () => {
    setEntryAge(30);
    setPolicyTerm(20);
    setPpt(10);
    setMode('yearly');
    setChannel('online');
    setPremiumInput(100000);
    setSaMultiple(7);
    setFundId('balanced');
    setGrossReturnPct(8);
    setShowFullSchedule(false);
  };

  const handleShare = async () => {
    const summary = `LIC Protection Plus (Plan 886, UIN 512L361V01)\nTerm ${result.policyTerm}y / PPT ${result.ppt}y · ${result.channel.toUpperCase()} · Age ${result.entryAge} → ${result.maturityAge}\nTotal Paid: ${formatINR(result.totalPremiumPaid)} | Basic SA (${result.saMultiple}×): ${formatINR(result.basicSumAssured)}\nMortality Refund: ${formatINR(result.mortalityRefundAtMaturity)} | Illustrative Maturity @ ${result.grossReturnPct}% gross: ${formatINR(result.finalMaturityValue)} (Net IRR ${result.netIrrPct}%)\nCalculated on BharatSaver: https://bharatsaver.com/en/lic-protection-plus-calculator`;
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
      'Cum. Allocation (INR)',
      'Cum. Admin (INR)',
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
          r.cumulativeAllocationCharge,
          r.cumulativeAdminCharge,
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
    a.download = `lic-protection-plus-886-${result.policyTerm}y.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedFund = PROTECTION_PLUS_FUNDS.find((f) => f.id === fundId) ?? PROTECTION_PLUS_FUNDS[2];

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                <Calculator className="h-5 w-5 text-primary" />
                LIC Protection Plus (Plan 886) Calculator
              </CardTitle>
              <CardDescription className="mt-1">
                UIN: 512L361V01 · Flexible PPT (5/7/10/15 yrs) · 6 Funds · 100% Mortality Charge Refund
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200">
                <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                0% GST on Charges (Sep 2025)
              </Badge>
              <Badge variant="outline">Active Plan 886</Badge>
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

                <fieldset className="space-y-2">
                  <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    SA Multiple
                  </legend>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[entryAge < 50 ? 7 : 5, 10].map((m) => (
                      <Button
                        key={m}
                        type="button"
                        size="sm"
                        variant={saMultiple === m ? 'default' : 'outline'}
                        onClick={() => setSaMultiple(m)}
                        className="h-9"
                      >
                        {m}× AP
                      </Button>
                    ))}
                  </div>
                </fieldset>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <fieldset className="space-y-2">
                  <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Policy Term
                  </legend>
                  <div className="grid grid-cols-4 gap-1">
                    {PROTECTION_PLUS_TERMS.map((t) => (
                      <Button
                        key={t}
                        type="button"
                        size="sm"
                        variant={policyTerm === t ? 'default' : 'outline'}
                        onClick={() => {
                          setPolicyTerm(t);
                          if (ppt > t) setPpt(t >= 10 ? 10 : 5);
                        }}
                        className="h-8 px-1 text-xs"
                      >
                        {t}y
                      </Button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="space-y-2">
                  <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    PPT
                  </legend>
                  <div className="grid grid-cols-4 gap-1">
                    {PROTECTION_PLUS_PPTS.filter((p) => p <= policyTerm).map((p) => (
                      <Button
                        key={p}
                        type="button"
                        size="sm"
                        variant={ppt === p ? 'default' : 'outline'}
                        onClick={() => setPpt(p)}
                        className="h-8 px-1 text-xs"
                      >
                        {p}y
                      </Button>
                    ))}
                  </div>
                </fieldset>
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
                      onClick={() => setMode(m.id)}
                      className="h-9 text-xs"
                    >
                      {m.label}
                    </Button>
                  ))}
                </div>
              </fieldset>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="p886-premium" className="text-sm font-medium">
                    {mode.charAt(0).toUpperCase() + mode.slice(1)} Premium (₹)
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    Min {formatINR(minRequiredPremium)}
                  </span>
                </div>
                <Input
                  id="p886-premium"
                  type="number"
                  min={minRequiredPremium}
                  step={1000}
                  value={premiumInput}
                  onChange={(e) => setPremiumInput(Number(e.target.value) || 0)}
                  className="text-base font-semibold"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label htmlFor="p886-age" className="font-medium">Entry Age</Label>
                  <span className="font-semibold text-primary">{entryAge} yrs (Mat {result.maturityAge})</span>
                </div>
                <Slider
                  id="p886-age"
                  min={PLAN_886_MIN_AGE}
                  max={PLAN_886_MAX_AGE}
                  step={1}
                  value={[entryAge]}
                  onValueChange={([val]) => setEntryAge(val)}
                />
              </div>

              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Choose Fund (FMC 1.35% p.a.)
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {PROTECTION_PLUS_FUNDS.map((fund) => (
                    <button
                      key={fund.id}
                      type="button"
                      onClick={() => handleFundSelect(fund.id)}
                      className={`rounded-lg border p-2 text-left transition-colors ${
                        fundId === fund.id
                          ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                          : 'border-border hover:bg-muted/50'
                      }`}
                    >
                      <div className="text-xs font-semibold">{fund.name}</div>
                      <div className="text-[10px] text-muted-foreground">Risk: {fund.risk}</div>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label htmlFor="p886-return" className="font-medium">Assumed Gross Return (p.a.)</Label>
                  <span className="font-semibold text-primary">{grossReturnPct.toFixed(1)}%</span>
                </div>
                <Slider
                  id="p886-return"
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
                  Market-Linked Projection — Not Guaranteed
                </AlertTitle>
                <AlertDescription className="text-xs text-amber-900/90 dark:text-amber-100/80">
                  Only the <strong>Refund of Mortality Charges ({formatINR(result.mortalityRefundAtMaturity)})</strong> at maturity is contractual (if in-force). Final maturity at {result.grossReturnPct}% gross depends on {selectedFund.name} NAV performance.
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
                    PPT: {result.ppt} yrs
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
                  <div className="text-muted-foreground">Policy Admin (Y6+)</div>
                  <div className="mt-0.5 font-semibold">{formatINR(result.totalAdminCharge)}</div>
                  <div className="text-[10px] text-muted-foreground">Nil in Years 1–5</div>
                </div>
                <div className="rounded-lg border p-2.5">
                  <div className="text-muted-foreground">FMC Drag (1.35%)</div>
                  <div className="mt-0.5 font-semibold">{formatINR(result.totalFmcCharge)}</div>
                  <div className="text-[10px] text-muted-foreground">0% GST on charges</div>
                </div>
                <div className="rounded-lg border p-2.5">
                  <div className="text-muted-foreground">Basic Sum Assured</div>
                  <div className="mt-0.5 font-semibold">{formatLakhs(result.basicSumAssured)}</div>
                  <div className="text-[10px] text-muted-foreground">{result.saMultiple}× Annualized</div>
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
                  5-year lock-in · Linked Accidental Death Rider optional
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
              <h3 className="text-base font-semibold">Year-by-Year Fund Schedule</h3>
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
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="bg-muted/60 text-muted-foreground">
                  <tr>
                    <th className="p-2.5 font-semibold">Year (Age)</th>
                    <th className="p-2.5 font-semibold">Total Paid</th>
                    <th className="p-2.5 font-semibold">Alloc. + Admin</th>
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
