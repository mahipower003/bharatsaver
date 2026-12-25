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
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  calculateNewCancerCover,
  PLAN_908_MAX_AGE,
  PLAN_908_MAX_SI,
  PLAN_908_MAX_TERM,
  PLAN_908_MIN_AGE,
  PLAN_908_MIN_SI,
  PLAN_908_MIN_TERM,
  type CancerCoverOption,
} from '@/lib/lic-new-cancer-cover';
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

export function LicNewCancerCoverCalculator() {
  const [option, setOption] = useState<CancerCoverOption>('II');
  const [entryAge, setEntryAge] = useState<number>(35);
  const [policyTerm, setPolicyTerm] = useState<number>(15);
  const [basicSumInsured, setBasicSumInsured] = useState<number>(2000000);
  const [diagnosisYear, setDiagnosisYear] = useState<number>(6);
  const [quotedAnnual, setQuotedAnnual] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const parsedQuote = quotedAnnual.trim() === '' ? null : Number(quotedAnnual);

  const result = useMemo(
    () =>
      calculateNewCancerCover({
        option,
        entryAge,
        policyTerm,
        basicSumInsured,
        diagnosisYear,
        quotedAnnualPremium: parsedQuote && Number.isFinite(parsedQuote) && parsedQuote > 0 ? parsedQuote : null,
      }),
    [option, entryAge, policyTerm, basicSumInsured, diagnosisYear, parsedQuote]
  );

  const chartData = useMemo(
    () => [
      { label: 'Early Stage (25%)', Benefit: result.earlyStageLumpSum },
      { label: 'Major Lump Sum (100%)', Benefit: result.majorStageLumpSumDirect },
      { label: '10-Yr Monthly Income', Benefit: result.majorStageTotal10YrIncome },
      { label: 'Max Total Payout', Benefit: result.totalCombinedMaxBenefit },
    ],
    [result]
  );

  const handleReset = () => {
    setOption('II');
    setEntryAge(35);
    setPolicyTerm(15);
    setBasicSumInsured(2000000);
    setDiagnosisYear(6);
    setQuotedAnnual('');
  };

  const handleShare = async () => {
    const summary = `LIC New Cancer Cover (Plan 908 / 905)\nOption ${result.option} · Basic SI ${formatLakhs(result.basicSumAssured)} · Applicable SI at Yr ${diagnosisYear}: ${formatLakhs(result.applicableSumInsuredAtDiagnosis)}\nEarly Stage (25%): ${formatLakhs(result.earlyStageLumpSum)} + ${result.earlyStageWaiverYears}y waiver\nMajor Stage: ${formatLakhs(result.majorStageLumpSumDirect)} + ${formatINR(result.majorStageMonthlyIncome)}/mo for 10 yrs = ${formatLakhs(result.totalCombinedMaxBenefit)} max\nCalculated on BharatSaver: https://bharatsaver.com/en/lic-new-cancer-cover-calculator`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                <Calculator className="h-5 w-5 text-primary" />
                LIC New Cancer Cover (Plan 908 / 905) Calculator
              </CardTitle>
              <CardDescription className="mt-1">
                Early Stage (25% + 3y Waiver) &amp; Major Stage (100% + 1%/mo × 10 yrs) Benefit Simulator
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200">
                <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                0% GST (Sep 2025)
              </Badge>
              <Badge variant="outline">Plan 908 · UIN: 512N370V01</Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Sum Insured Option
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={option === 'I' ? 'default' : 'outline'}
                    onClick={() => setOption('I')}
                    className="h-9 text-xs"
                  >
                    Option I (Level)
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={option === 'II' ? 'default' : 'outline'}
                    onClick={() => setOption('II')}
                    className="h-9 text-xs"
                  >
                    Option II (+10%/yr, max 150%)
                  </Button>
                </div>
              </fieldset>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label htmlFor="p908-si" className="font-medium">Basic Sum Insured</Label>
                  <span className="font-semibold text-primary">{formatLakhs(basicSumInsured)}</span>
                </div>
                <Slider
                  id="p908-si"
                  min={PLAN_908_MIN_SI}
                  max={PLAN_908_MAX_SI}
                  step={100000}
                  value={[basicSumInsured]}
                  onValueChange={([val]) => setBasicSumInsured(val)}
                />
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>₹15L (Plan 908 min)</span>
                  <span>₹50L (Max)</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label htmlFor="p908-age" className="font-medium">Entry Age</Label>
                    <span className="font-semibold text-primary">{entryAge} yrs</span>
                  </div>
                  <Slider
                    id="p908-age"
                    min={PLAN_908_MIN_AGE}
                    max={PLAN_908_MAX_AGE}
                    step={1}
                    value={[entryAge]}
                    onValueChange={([val]) => setEntryAge(val)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label htmlFor="p908-term" className="font-medium">Policy Term</Label>
                    <span className="font-semibold text-primary">{policyTerm} yrs</span>
                  </div>
                  <Slider
                    id="p908-term"
                    min={PLAN_908_MIN_TERM}
                    max={PLAN_908_MAX_TERM}
                    step={1}
                    value={[policyTerm]}
                    onValueChange={([val]) => setPolicyTerm(val)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label htmlFor="p908-diag" className="font-medium">Illustrative Diagnosis Year</Label>
                  <span className="font-semibold text-primary">Year {diagnosisYear}</span>
                </div>
                <Slider
                  id="p908-diag"
                  min={1}
                  max={policyTerm}
                  step={1}
                  value={[diagnosisYear]}
                  onValueChange={([val]) => setDiagnosisYear(val)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="p908-quote" className="text-sm font-medium">
                  Quoted Annual Premium from licindia.in (Optional, ₹)
                </Label>
                <Input
                  id="p908-quote"
                  type="number"
                  placeholder="Enter quote to see 0% vs 18% GST savings"
                  value={quotedAnnual}
                  onChange={(e) => setQuotedAnnual(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap gap-2 pt-1 print-hide">
                <Button type="button" variant="outline" size="sm" onClick={handleShare}>
                  <Share2 className="mr-1.5 h-3.5 w-3.5" />
                  {copied ? 'Copied!' : 'Copy Summary'}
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
                  Pure-Risk Health Plan — No Maturity or Death Benefit
                </AlertTitle>
                <AlertDescription className="text-xs text-amber-900/90 dark:text-amber-100/80">
                  180-day initial waiting period applies. If no listed cancer is diagnosed during the policy term, zero maturity amount is paid.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border bg-primary/5 p-3.5">
                  <div className="text-xs text-muted-foreground">Applicable SI (Yr {diagnosisYear})</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold text-primary">
                    {formatLakhs(result.applicableSumInsuredAtDiagnosis)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    Option {result.option}
                  </div>
                </div>
                <div className="rounded-xl border bg-muted/40 p-3.5">
                  <div className="text-xs text-muted-foreground">Early Stage (25%)</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold">
                    {formatLakhs(result.earlyStageLumpSum)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    +{result.earlyStageWaiverYears}y premium waiver
                  </div>
                </div>
                <div className="rounded-xl border bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5">
                  <div className="text-xs text-muted-foreground">Major Monthly Income</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-300">
                    {formatINR(result.majorStageMonthlyIncome)}/mo
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    For 10 yrs ({formatLakhs(result.majorStageTotal10YrIncome)})
                  </div>
                </div>
                <div className="rounded-xl border bg-muted/40 p-3.5">
                  <div className="text-xs text-muted-foreground">Max Combined Payout</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold">
                    {formatLakhs(result.totalCombinedMaxBenefit)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {result.old18GstAnnualSaved !== null
                      ? `0% GST saves ${formatINR(result.old18GstAnnualSaved)}/yr`
                      : 'Section 80D eligible'}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Cancer Stage Payout Breakdown</h3>
                  <span className="text-xs text-muted-foreground">
                    Major after Early: {formatLakhs(result.majorStageLumpSumAfterEarly)} + 10y income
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
                        <Bar dataKey="Benefit" fill="#2563eb" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full items-center justify-center rounded-lg bg-muted/40 text-xs text-muted-foreground">
                      Loading chart…
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  180-day waiting period
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Section 80D tax deduction
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  0% GST on health premiums (Sep 2025)
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
