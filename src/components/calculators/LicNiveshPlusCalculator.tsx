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
  calculateNiveshPlus,
  NIVESH_PLUS_FUNDS,
  PLAN_749_MAX_TERM,
  PLAN_749_MIN_PREMIUM,
  PLAN_749_MIN_TERM,
  type NiveshPlusChannel,
  type NiveshPlusFundId,
  type NiveshPlusOption,
} from '@/lib/lic-nivesh-plus';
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

const QUICK_SINGLE = [125000, 200000, 500000, 1000000, 2500000];
const RETURN_PRESETS = [
  { label: '4% (IRDAI Low)', value: 4 },
  { label: '8% (IRDAI Base)', value: 8 },
  { label: '10% (Equity Tilt)', value: 10 },
];

export function LicNiveshPlusCalculator() {
  const [option, setOption] = useState<NiveshPlusOption>('1');
  const [entryAge, setEntryAge] = useState<number>(35);
  const [policyTerm, setPolicyTerm] = useState<number>(15);
  const [channel, setChannel] = useState<NiveshPlusChannel>('online');
  const [singlePremium, setSinglePremium] = useState<number>(500000);
  const [fundId, setFundId] = useState<NiveshPlusFundId>('balanced');
  const [grossReturnPct, setGrossReturnPct] = useState<number>(8);
  const [showFullSchedule, setShowFullSchedule] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const maxAge = option === '2' ? 35 : 70;
  const maxMaturity = option === '2' ? 50 : 85;
  const maxTermForAge = Math.min(PLAN_749_MAX_TERM, maxMaturity - Math.min(entryAge, maxAge));
  const minTermForAge = Math.max(PLAN_749_MIN_TERM, 18 - Math.min(entryAge, maxAge));

  const handleFundSelect = (nextFund: NiveshPlusFundId) => {
    setFundId(nextFund);
    const meta = NIVESH_PLUS_FUNDS.find((f) => f.id === nextFund);
    if (meta) setGrossReturnPct(meta.defaultGrossReturnPct);
  };

  const result = useMemo(
    () =>
      calculateNiveshPlus({
        entryAge,
        policyTerm,
        option,
        channel,
        singlePremium,
        grossReturnPct,
        fundId,
      }),
    [entryAge, policyTerm, option, channel, singlePremium, grossReturnPct, fundId]
  );

  const chartData = useMemo(() => {
    const rows = result.yearlyBreakdown;
    const step = rows.length > 18 ? 4 : 3;
    return rows
      .filter((row, idx) => idx === 0 || row.year % step === 0 || idx === rows.length - 1)
      .map((row) => ({
        label: `Yr ${row.year} (Age ${row.age})`,
        'Single Premium': result.singlePremium,
        'Guaranteed Additions': row.cumulativeGuaranteedAdditions,
        'Market Growth (Net)': Math.max(0, row.fundValue - result.singlePremium - row.cumulativeGuaranteedAdditions),
      }));
  }, [result]);

  const scheduleRows = showFullSchedule
    ? result.yearlyBreakdown
    : result.yearlyBreakdown.filter(
        (r, idx) => idx === 0 || r.year === 5 || r.year === 6 || r.year === 10 || r.year % 5 === 0 || idx === result.yearlyBreakdown.length - 1
      );

  const handleReset = () => {
    setOption('1');
    setEntryAge(35);
    setPolicyTerm(15);
    setChannel('online');
    setSinglePremium(500000);
    setFundId('balanced');
    setGrossReturnPct(8);
    setShowFullSchedule(false);
  };

  const handleShare = async () => {
    const summary = `LIC Nivesh Plus (Plan 749, UIN 512L317V02)\nOption ${result.option} (${result.option === '2' ? '10×' : '1.25×'}) · ${result.channel.toUpperCase()} · Age ${result.entryAge} → ${result.maturityAge} (${result.policyTerm}y)\nSingle Premium: ${formatINR(result.singlePremium)} | Guaranteed Additions: ${formatINR(result.totalGuaranteedAdditions)}\nIllustrative Maturity @ ${result.grossReturnPct}% gross: ${formatINR(result.finalFundValue)} (Net CAGR ${result.netCagrPct}%)\nCalculated on BharatSaver: https://bharatsaver.com/en/lic-nivesh-plus-calculator`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCsv = () => {
    const headers = ['Year', 'Age', 'Year GA', 'Cum GA', 'Cum FMC', 'Cum Mortality', 'Fund Value', 'Death Benefit'];
    const lines = [
      headers.join(','),
      ...result.yearlyBreakdown.map((r) =>
        [r.year, r.age, r.guaranteedAddition, r.cumulativeGuaranteedAdditions, r.cumulativeFmcCharge, r.cumulativeMortalityCharge, r.fundValue, r.deathBenefit].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-nivesh-plus-749-${result.policyTerm}y.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedFund = NIVESH_PLUS_FUNDS.find((f) => f.id === fundId) ?? NIVESH_PLUS_FUNDS[2];

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                <Calculator className="h-5 w-5 text-primary" />
                LIC Nivesh Plus (Plan 749) Calculator
              </CardTitle>
              <CardDescription className="mt-1">
                UIN: 512L317V02 · Single-Premium ULIP · Option 1 (1.25×) vs Option 2 (10×) · Guaranteed Additions (3%–7%)
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200">
                <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                0% GST on Charges (Sep 2025)
              </Badge>
              <Badge variant="outline">Active Plan 749</Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <div className="grid grid-cols-2 gap-3">
                <fieldset className="space-y-2">
                  <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Sum Assured Option
                  </legend>
                  <div className="grid grid-cols-2 gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant={option === '1' ? 'default' : 'outline'}
                      onClick={() => setOption('1')}
                      className="h-9 text-xs"
                    >
                      Opt 1 (1.25×)
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={option === '2' ? 'default' : 'outline'}
                      onClick={() => setOption('2')}
                      className="h-9 text-xs"
                    >
                      Opt 2 (10×)
                    </Button>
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

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="p749-prem" className="text-sm font-medium">Single Premium (₹)</Label>
                  <span className="text-xs text-muted-foreground">Min {formatINR(PLAN_749_MIN_PREMIUM)}</span>
                </div>
                <Input
                  id="p749-prem"
                  type="number"
                  min={PLAN_749_MIN_PREMIUM}
                  step={25000}
                  value={singlePremium}
                  onChange={(e) => setSinglePremium(Number(e.target.value) || 0)}
                  className="text-base font-semibold"
                />
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SINGLE.map((amt) => (
                    <Button
                      key={amt}
                      type="button"
                      size="sm"
                      variant={singlePremium === amt ? 'secondary' : 'outline'}
                      onClick={() => setSinglePremium(amt)}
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
                    <Label htmlFor="p749-age" className="font-medium">Entry Age</Label>
                    <span className="font-semibold text-primary">{result.entryAge} yrs</span>
                  </div>
                  <Slider
                    id="p749-age"
                    min={0}
                    max={maxAge}
                    step={1}
                    value={[result.entryAge]}
                    onValueChange={([val]) => setEntryAge(val)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label htmlFor="p749-term" className="font-medium">Policy Term</Label>
                    <span className="font-semibold text-primary">{result.policyTerm}y (Mat {result.maturityAge})</span>
                  </div>
                  <Slider
                    id="p749-term"
                    min={minTermForAge}
                    max={maxTermForAge}
                    step={1}
                    value={[result.policyTerm]}
                    onValueChange={([val]) => setPolicyTerm(val)}
                  />
                </div>
              </div>

              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Choose Fund (FMC 1.35% p.a. · Nil Admin)
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {NIVESH_PLUS_FUNDS.map((fund) => (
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
                        Eq: {fund.equityRange} · {fund.risk}
                      </div>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label htmlFor="p749-return" className="font-medium">Assumed Gross Return (p.a.)</Label>
                  <span className="font-semibold text-primary">{grossReturnPct.toFixed(1)}%</span>
                </div>
                <Slider
                  id="p749-return"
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
                  Only <strong>Guaranteed Additions ({formatINR(result.totalGuaranteedAdditions)})</strong> are contractual. Final maturity at {result.grossReturnPct}% gross depends on {selectedFund.name} NAV performance.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border bg-primary/5 p-3.5">
                  <div className="text-xs text-muted-foreground">Projected Maturity</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold text-primary">
                    {formatLakhs(result.finalFundValue)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    Net CAGR: <strong>{result.netCagrPct}%</strong>
                  </div>
                </div>
                <div className="rounded-xl border bg-muted/40 p-3.5">
                  <div className="text-xs text-muted-foreground">Single Premium</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold">
                    {formatLakhs(result.singlePremium)}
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
                  <div className="text-xs text-muted-foreground">Basic Sum Assured</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold">
                    {formatLakhs(result.basicSumAssured)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    Option {result.option} ({result.option === '2' ? '10×' : '1.25×'})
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

              <div className="rounded-xl border p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Corpus Growth Breakdown (Illustrative)</h3>
                  <span className="text-xs text-muted-foreground">
                    {result.grossReturnPct}% gross → {result.netCagrPct}% net CAGR
                  </span>
                </div>
                <div className="h-[240px] w-full">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis tickFormatter={(v) => formatLakhs(Number(v))} tick={{ fontSize: 11 }} width={64} />
                        <Tooltip formatter={(value) => formatINR(Number(value))} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Bar dataKey="Single Premium" stackId="a" fill="#2563eb" />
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
                  Nil Policy Admin Charge
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Allocation: {result.channel === 'online' ? '1.50%' : '3.30%'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  5-year lock-in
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
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="bg-muted/60 text-muted-foreground">
                  <tr>
                    <th className="p-2.5 font-semibold">Year (Age)</th>
                    <th className="p-2.5 font-semibold">Year GA</th>
                    <th className="p-2.5 font-semibold">Cum. GA</th>
                    <th className="p-2.5 font-semibold">Cum. FMC</th>
                    <th className="p-2.5 font-semibold">Cum. Mortality</th>
                    <th className="p-2.5 font-semibold">Fund Value</th>
                    <th className="p-2.5 font-semibold">Death Benefit</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {scheduleRows.map((row) => (
                    <tr key={row.year} className="hover:bg-muted/30">
                      <td className="p-2.5 font-medium">Yr {row.year} ({row.age})</td>
                      <td className="p-2.5 text-emerald-700 dark:text-emerald-400">
                        {row.guaranteedAddition > 0 ? `+${formatINR(row.guaranteedAddition)}` : '—'}
                      </td>
                      <td className="p-2.5">{formatINR(row.cumulativeGuaranteedAdditions)}</td>
                      <td className="p-2.5 text-muted-foreground">{formatINR(row.cumulativeFmcCharge)}</td>
                      <td className="p-2.5 text-muted-foreground">{formatINR(row.cumulativeMortalityCharge)}</td>
                      <td className="p-2.5 font-semibold text-primary">{formatINR(row.fundValue)}</td>
                      <td className="p-2.5">{formatINR(row.deathBenefit)}</td>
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
