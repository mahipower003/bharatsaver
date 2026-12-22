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
  BIMA_LAKSHMI_MAX_AGE,
  BIMA_LAKSHMI_MIN_AGE,
  BIMA_LAKSHMI_MIN_SA,
  BIMA_LAKSHMI_PPT_LIST,
  BIMA_LAKSHMI_SA_STEP,
  calculateBimaLakshmi,
  type BimaLakshmiOption,
  type BimaLakshmiPpt,
} from '@/lib/lic-bima-lakshmi';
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

const QUICK_SA = [200000, 500000, 1000000, 2500000, 5000000];

const OPTION_CARDS: { id: BimaLakshmiOption; title: string; sub: string }[] = [
  { id: 'A', title: 'Option A', sub: '50% lump sum at PPT' },
  { id: 'B', title: 'Option B', sub: '7.5% every 2 yrs (×12)' },
  { id: 'C', title: 'Option C', sub: '15% every 4 yrs (×6)' },
];

export function LicBimaLakshmiCalculator() {
  const [option, setOption] = useState<BimaLakshmiOption>('A');
  const [ppt, setPpt] = useState<BimaLakshmiPpt>(15);
  const [entryAge, setEntryAge] = useState<number>(30);
  const [sumAssured, setSumAssured] = useState<number>(1000000);
  const [gaRatePct, setGaRatePct] = useState<number>(7);
  const [useCustomPremium, setUseCustomPremium] = useState<boolean>(false);
  const [customPremium, setCustomPremium] = useState<number>(111850);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const result = useMemo(
    () =>
      calculateBimaLakshmi({
        option,
        ppt,
        entryAge,
        sumAssured,
        gaRatePct,
        customAnnualizedPremium: useCustomPremium ? customPremium : undefined,
        startYear: 2026,
      }),
    [option, ppt, entryAge, sumAssured, gaRatePct, useCustomPremium, customPremium]
  );

  const handleReset = () => {
    setOption('A');
    setPpt(15);
    setEntryAge(30);
    setSumAssured(1000000);
    setGaRatePct(7);
    setUseCustomPremium(false);
    setCustomPremium(111850);
  };

  const handleExportCsv = () => {
    const headers = [
      'Policy Year',
      'Age',
      'Calendar Year',
      'Premium Paid (INR)',
      'Cumulative Premium (INR)',
      'GA Added (INR)',
      'Accrued GA (INR)',
      'Survival Payout (INR)',
      'Maturity Payout (INR)',
      'Total Payout (INR)',
    ];
    const rows = result.yearlySchedule.map((row) => [
      row.policyYear,
      row.age,
      row.calendarYear,
      row.premiumPaid,
      row.cumulativePremium,
      row.gaAddedThisYear,
      row.accruedGa,
      row.survivalPayout,
      row.maturityPayout,
      row.totalPayoutThisYear,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-bima-lakshmi-881-opt${result.option}-ppt${result.ppt}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const summary = [
      `LIC Bima Lakshmi (Plan 881, UIN: 512N389V01) Estimate — Women Exclusive`,
      `Option ${result.option} | Age: ${result.entryAge} yrs | PPT: ${result.ppt} yrs | Policy Term: 25 yrs`,
      `Basic Sum Assured: ${formatINR(result.sumAssured)} | Annual Premium (0% GST): ${formatINR(result.annualizedPremium)}/yr`,
      `Survival Benefits (${result.survivalPayoutCount} payout${result.survivalPayoutCount > 1 ? 's' : ''}): ${formatINR(result.totalSurvivalBenefits)}`,
      `Maturity (Yr 25): ${formatINR(result.maturityLumpSum)} (SA + ${formatINR(result.totalGuaranteedAdditions)} GA @ ${result.gaRatePctUsed}% cum.)`,
      `Total Guaranteed Payout: ${formatINR(result.totalGuaranteedPayout)} | Gtd IRR: ${result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}%` : 'N/A'}`,
      `10(10D) Check: ${result.annualPremiumToSaPct}% of SA (${result.passesTenPercentRule ? 'Pass' : 'FAIL >10%'})`,
      `Check calculator: https://bharatsaver.com/en/lic-bima-lakshmi-calculator`,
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
      { stage: 'Total Paid', Paid: result.totalPremiumsPaid, Payout: 0 },
      { stage: `Survival (×${result.survivalPayoutCount})`, Paid: 0, Payout: result.totalSurvivalBenefits },
      { stage: 'Maturity (Y25)', Paid: 0, Payout: result.maturityLumpSum },
    ],
    [result]
  );

  const totalOldGstSaved = result.oldGstFirstYearSavings + result.oldGstRenewalSavingsTotal;

  return (
    <div id="top" className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <Badge variant="outline" className="border-pink-300 bg-pink-50 text-pink-800 dark:bg-pink-950/40 dark:text-pink-200">
          Exclusively for Women (Ages 18–50)
        </Badge>
        <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          0% GST (eff. 22 Sep 2025)
        </Badge>
        <Badge variant="outline">UIN: 512N389V01 · Fixed 25-Yr Term</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Calculator className="h-5 w-5 text-primary shrink-0" />
              Bima Lakshmi 881 Inputs
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              100% Guaranteed Non-Par · Min Basic SA ₹2,00,000
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Option A/B/C */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Survival Benefit Option (Fixed at Start)</legend>
              <div className="grid grid-cols-3 gap-1.5">
                {OPTION_CARDS.map((o) => (
                  <Button
                    key={o.id}
                    type="button"
                    size="sm"
                    variant={option === o.id ? 'default' : 'outline'}
                    className="h-auto py-2 px-1.5 text-xs flex flex-col gap-0.5"
                    onClick={() => setOption(o.id)}
                    aria-pressed={option === o.id}
                  >
                    <span className="font-semibold">{o.title}</span>
                    <span className="text-[10px] opacity-85 leading-tight text-center">{o.sub}</span>
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* PPT */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="bl-ppt" className="text-sm font-medium">
                  Premium Paying Term (PPT)
                </Label>
                <span className="text-xs font-semibold text-foreground">{ppt} yrs (Term: 25 yrs)</span>
              </div>
              <Slider
                id="bl-ppt"
                aria-label="Premium paying term in years"
                min={7}
                max={15}
                step={1}
                value={[ppt]}
                onValueChange={(v) => setPpt(v[0] as BimaLakshmiPpt)}
              />
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>7 yrs</span>
                <span>{BIMA_LAKSHMI_PPT_LIST.length} choices (7–15)</span>
                <span>15 yrs</span>
              </div>
            </div>

            {/* Entry Age */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="bl-age" className="text-sm font-medium">
                  Entry Age (Female, 18–50 yrs)
                </Label>
                <div className="flex items-center gap-1.5">
                  <Input
                    id="bl-age"
                    type="number"
                    min={BIMA_LAKSHMI_MIN_AGE}
                    max={BIMA_LAKSHMI_MAX_AGE}
                    step={1}
                    value={entryAge}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (Number.isFinite(v)) {
                        setEntryAge(Math.max(BIMA_LAKSHMI_MIN_AGE, Math.min(BIMA_LAKSHMI_MAX_AGE, Math.floor(v))));
                      }
                    }}
                    className="w-16 h-8 text-center font-semibold"
                  />
                  <span className="text-xs text-muted-foreground">yrs</span>
                </div>
              </div>
              <Slider
                aria-label="Female entry age"
                min={BIMA_LAKSHMI_MIN_AGE}
                max={BIMA_LAKSHMI_MAX_AGE}
                step={1}
                value={[result.entryAge]}
                onValueChange={(v) => setEntryAge(v[0])}
              />
              <p className="text-[11px] text-muted-foreground">
                Matures at age <strong className="text-foreground">{result.maturityAge}</strong> ({result.maturityYear})
              </p>
            </div>

            {/* Basic Sum Assured */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="bl-sa" className="text-sm font-medium">
                  Basic Sum Assured (₹)
                </Label>
                <span className="text-[11px] text-muted-foreground">Min ₹2L (₹10k step)</span>
              </div>
              <Input
                id="bl-sa"
                type="number"
                min={BIMA_LAKSHMI_MIN_SA}
                step={BIMA_LAKSHMI_SA_STEP}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || BIMA_LAKSHMI_MIN_SA)}
                onBlur={() =>
                  setSumAssured((p) => Math.max(BIMA_LAKSHMI_MIN_SA, Math.round(p / BIMA_LAKSHMI_SA_STEP) * BIMA_LAKSHMI_SA_STEP))
                }
                className="font-semibold"
              />
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SA.map((amt) => (
                  <Button
                    key={amt}
                    type="button"
                    size="sm"
                    variant={result.sumAssured === amt ? 'default' : 'outline'}
                    className="h-9 min-w-[52px] px-2.5 text-xs"
                    onClick={() => setSumAssured(amt)}
                  >
                    {formatLakhs(amt)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Custom Quote Override */}
            <div className="rounded-lg border bg-muted/20 p-3 space-y-2">
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <Checkbox
                  checked={useCustomPremium}
                  onCheckedChange={(c) => {
                    const next = Boolean(c);
                    setUseCustomPremium(next);
                    if (next) setCustomPremium(result.annualizedPremium);
                  }}
                />
                <span>Use exact Annualized Premium from LIC quote</span>
              </label>
              {useCustomPremium && (
                <Input
                  type="number"
                  min={1000}
                  step={500}
                  value={customPremium}
                  onChange={(e) => setCustomPremium(Number(e.target.value) || 0)}
                  placeholder="Enter LIC quoted annual premium (₹)"
                  aria-label="Custom LIC quoted annual premium"
                />
              )}
            </div>

            {/* GA Rate Slider */}
            <div className="rounded-lg border border-dashed p-3 space-y-1.5 bg-background">
              <div className="flex justify-between text-xs">
                <Label htmlFor="bl-ga" className="text-muted-foreground font-normal">
                  Guaranteed Addition % (base 7% cum. tabular AP)
                </Label>
                <span className="font-semibold text-foreground">{gaRatePct}%</span>
              </div>
              <Slider
                id="bl-ga"
                aria-label="Guaranteed Addition percentage"
                min={7}
                max={9}
                step={0.1}
                value={[gaRatePct]}
                onValueChange={(v) => setGaRatePct(v[0])}
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <Button type="button" variant="ghost" size="sm" onClick={handleReset} className="text-xs gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
              <span className="text-[11px] text-muted-foreground">
                {result.isUsingCustomPremium
                  ? 'Using your LIC quote'
                  : result.isReferenceSample
                  ? 'Published Age 30 / 15Y rate'
                  : 'Scaled indicative estimate'}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="lg:col-span-7 space-y-4">
          {(!result.passesTenPercentRule || !result.passesFiveLakhCap) && (
            <Alert className="border-amber-300 bg-amber-50/85 text-amber-950 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-800">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <AlertTitle className="text-xs sm:text-sm font-semibold">
                Section 10(10D) Tax Alert — Check Exemption Status
              </AlertTitle>
              <AlertDescription className="text-xs leading-relaxed">
                {!result.passesTenPercentRule && (
                  <span>
                    Annual premium is <strong>{result.annualPremiumToSaPct}%</strong> of Basic SA (above the{' '}
                    <strong>10% ceiling</strong> — common across Options A, B &amp; C at 15Y PPT!).{' '}
                  </span>
                )}
                {!result.passesFiveLakhCap && (
                  <span>
                    Annual premium (<strong>{formatINR(result.annualizedPremium)}</strong>) exceeds the{' '}
                    <strong>₹5 lakh/year</strong> non-ULIP cap (for policies issued on/after 1 Apr 2023).{' '}
                  </span>
                )}
                Confirm post-tax returns with a Chartered Accountant.
              </AlertDescription>
            </Alert>
          )}

          <Card className="bg-muted/25 border-primary/20 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base sm:text-lg">
                    Option {result.option} — Guaranteed Payout Summary
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Age {result.entryAge} · {result.ppt}Y PPT / 25Y Term · Matures {result.maturityYear}
                  </CardDescription>
                </div>
                <Badge
                  variant="outline"
                  className={
                    result.passesTenPercentRule
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                      : 'border-amber-400 bg-amber-50 text-amber-800'
                  }
                >
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  10% Rule: {result.annualPremiumToSaPct}%
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">Annual Premium (0% GST)</p>
                  <p className="text-xl sm:text-2xl font-bold text-primary mt-1">
                    {formatINR(result.annualizedPremium)}
                    <span className="text-xs font-normal text-muted-foreground">/yr</span>
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Total {result.ppt} yrs: {formatINR(result.totalPremiumsPaid)}
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Survival Benefits (×{result.survivalPayoutCount})
                  </p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground mt-1">
                    {formatINR(result.totalSurvivalBenefits)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {formatINR(result.survivalPayoutAmountEach)} each
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Guaranteed Additions (25 yrs)
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.totalGuaranteedAdditions)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {result.gaRatePctUsed}% cum. tabular AP/yr
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">Maturity Lump Sum (Yr 25)</p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.maturityLumpSum)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    100% SA + Total GA
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-primary/10 border border-primary/25 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wide font-semibold text-muted-foreground">
                    Total Guaranteed Payout · IRR{' '}
                    <span className="text-foreground">
                      {result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}% p.a.` : '—'}
                    </span>
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-primary">
                    {formatINR(result.totalGuaranteedPayout)}
                  </p>
                </div>
                <div className="sm:text-right text-xs text-muted-foreground">
                  <p className="font-medium text-emerald-700 dark:text-emerald-400">
                    Saves ~{formatINR(totalOldGstSaved)} vs old GST
                  </p>
                  <p>Death SA: {formatINR(result.deathSumAssured)} + GA (10× AP)</p>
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

          <Card>
            <CardContent className="pt-4">
              <Tabs defaultValue="chart" className="w-full">
                <TabsList className="grid w-full grid-cols-3 h-auto">
                  <TabsTrigger value="chart" className="text-xs sm:text-sm py-2">
                    Payout Chart
                  </TabsTrigger>
                  <TabsTrigger value="breakdown" className="text-xs sm:text-sm py-2">
                    Breakdown
                  </TabsTrigger>
                  <TabsTrigger value="schedule" className="text-xs sm:text-sm py-2">
                    Yearly Table
                  </TabsTrigger>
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
                          <Bar dataKey="Payout" fill="#0f766e" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                        Loading payout chart…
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
                          <TableHead>Rule</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs sm:text-sm">
                        <TableRow>
                          <TableCell>Total Premiums Paid (0% GST)</TableCell>
                          <TableCell className="text-muted-foreground">{result.ppt} yrs</TableCell>
                          <TableCell className="text-right">{formatINR(result.totalPremiumsPaid)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Survival Benefits (Option {result.option})</TableCell>
                          <TableCell className="text-muted-foreground">×{result.survivalPayoutCount} payout(s)</TableCell>
                          <TableCell className="text-right">{formatINR(result.totalSurvivalBenefits)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Sum Assured on Maturity</TableCell>
                          <TableCell className="text-muted-foreground">100% Basic SA</TableCell>
                          <TableCell className="text-right">{formatINR(result.maturitySaPortion)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Cumulative Guaranteed Additions</TableCell>
                          <TableCell className="text-muted-foreground">{result.gaRatePctUsed}% × 25 yrs</TableCell>
                          <TableCell className="text-right">{formatINR(result.totalGuaranteedAdditions)}</TableCell>
                        </TableRow>
                        <TableRow className="bg-primary/5 font-bold">
                          <TableCell>Total Guaranteed Payout</TableCell>
                          <TableCell className="text-emerald-700 font-normal">
                            IRR: {result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}%` : '—'}
                          </TableCell>
                          <TableCell className="text-right text-primary">{formatINR(result.totalGuaranteedPayout)}</TableCell>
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
                          <TableHead className="text-right whitespace-nowrap">Payout</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs">
                        {result.yearlySchedule.map((row) => (
                          <TableRow
                            key={row.policyYear}
                            className={row.totalPayoutThisYear > 0 ? 'bg-emerald-50/70 dark:bg-emerald-950/20 font-medium' : ''}
                          >
                            <TableCell>{row.policyYear}</TableCell>
                            <TableCell>{row.age}</TableCell>
                            <TableCell className="text-right">
                              {row.premiumPaid > 0 ? formatINR(row.premiumPaid) : '₹0'}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              {formatINR(row.gaAddedThisYear)}
                            </TableCell>
                            <TableCell className="text-right text-emerald-700 dark:text-emerald-400">
                              {row.totalPayoutThisYear > 0 ? formatINR(row.totalPayoutThisYear) : '—'}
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
              Honest Scope &amp; Official Quote Note
            </AlertTitle>
            <AlertDescription className="text-xs leading-relaxed text-muted-foreground">
              Age 30, 15-Year PPT rates (₹1,11,850 / ₹1,66,200 / ₹1,60,050 for ₹10L SA across Options A/B/C) match
              published Plan 881 sample illustrations. For other ages or PPTs (7–14 yrs), use the quote-override box
              with your official LIC Benefit Illustration because full Green Book matrices are proprietary.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
