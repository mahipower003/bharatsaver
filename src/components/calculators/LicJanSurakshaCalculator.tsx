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
  Calculator,
  CheckCircle2,
  Info,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  calculateJanSuraksha,
  PLAN_880_MAX_AGE,
  PLAN_880_MAX_SA,
  PLAN_880_MAX_TERM,
  PLAN_880_MIN_AGE,
  PLAN_880_MIN_SA,
  PLAN_880_MIN_TERM,
  type JanSurakshaMode,
} from '@/lib/lic-jan-suraksha';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

const MODES: { id: JanSurakshaMode; label: string }[] = [
  { id: 'yearly', label: 'Yearly' },
  { id: 'half-yearly', label: 'Half-Yearly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'monthly', label: 'Monthly' },
];

export function LicJanSurakshaCalculator() {
  const [entryAge, setEntryAge] = useState<number>(30);
  const [policyTerm, setPolicyTerm] = useState<number>(15);
  const [basicSumAssured, setBasicSumAssured] = useState<number>(100000);
  const [annualPremium, setAnnualPremium] = useState<number>(9500);
  const [mode, setMode] = useState<JanSurakshaMode>('yearly');
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const result = useMemo(
    () =>
      calculateJanSuraksha({
        entryAge,
        policyTerm,
        basicSumAssured,
        annualPremium,
        mode,
      }),
    [entryAge, policyTerm, basicSumAssured, annualPremium, mode]
  );

  const chartData = useMemo(
    () => [
      { label: 'Total Paid', Amount: result.totalPremiumPaid },
      { label: 'Basic Sum Assured', Amount: result.basicSumAssured },
      { label: 'Guaranteed Maturity', Amount: result.guaranteedMaturityBenefit },
    ],
    [result]
  );

  const handleReset = () => {
    setEntryAge(30);
    setPolicyTerm(15);
    setBasicSumAssured(100000);
    setAnnualPremium(9500);
    setMode('yearly');
  };

  const handleShare = async () => {
    const summary = `LIC Jan Suraksha (Plan 880, UIN 512N388V01)\nAge ${result.entryAge} · Term ${result.policyTerm}y / PPT ${result.ppt}y · BSA ${formatINR(result.basicSumAssured)}\nTotal Paid: ${formatINR(result.totalPremiumPaid)} | 4% GA Total: ${formatINR(result.totalGuaranteedAdditions)}\nGuaranteed Maturity: ${formatINR(result.guaranteedMaturityBenefit)} (IRR ${result.guaranteedIrrPct}%)\nCalculated on BharatSaver: https://bharatsaver.com/en/lic-jan-suraksha-calculator`;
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
                LIC Jan Suraksha (Plan 880) Calculator
              </CardTitle>
              <CardDescription className="mt-1">
                UIN: 512N388V01 · Micro-Insurance Limited Pay (Term − 5 yrs) · 4% Annual Guaranteed Additions
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200">
                <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                0% GST (Sep 2025)
              </Badge>
              <Badge variant="outline">Active Plan 880</Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label htmlFor="p880-sa" className="font-medium">Basic Sum Assured</Label>
                  <span className="font-semibold text-primary">{formatINR(basicSumAssured)}</span>
                </div>
                <Slider
                  id="p880-sa"
                  min={PLAN_880_MIN_SA}
                  max={PLAN_880_MAX_SA}
                  step={5000}
                  value={[basicSumAssured]}
                  onValueChange={([val]) => setBasicSumAssured(val)}
                />
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>₹1,00,000</span>
                  <span>₹2,00,000 (Max)</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label htmlFor="p880-age" className="font-medium">Entry Age</Label>
                    <span className="font-semibold text-primary">{entryAge} yrs</span>
                  </div>
                  <Slider
                    id="p880-age"
                    min={PLAN_880_MIN_AGE}
                    max={PLAN_880_MAX_AGE}
                    step={1}
                    value={[entryAge]}
                    onValueChange={([val]) => setEntryAge(val)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label htmlFor="p880-term" className="font-medium">Policy Term</Label>
                    <span className="font-semibold text-primary">{result.policyTerm}y (PPT {result.ppt}y)</span>
                  </div>
                  <Slider
                    id="p880-term"
                    min={PLAN_880_MIN_TERM}
                    max={Math.max(PLAN_880_MIN_TERM, Math.min(PLAN_880_MAX_TERM, 65 - entryAge))}
                    step={1}
                    value={[result.policyTerm]}
                    onValueChange={([val]) => setPolicyTerm(val)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="p880-prem" className="text-sm font-medium">
                  Quoted Annual Premium from licindia.in (₹)
                </Label>
                <Input
                  id="p880-prem"
                  type="number"
                  min={1000}
                  step={100}
                  value={annualPremium}
                  onChange={(e) => setAnnualPremium(Number(e.target.value) || 0)}
                />
              </div>

              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Payment Mode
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
              <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-900 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-200">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Guaranteed Additions accrue at <strong>4% of Annualized Premium</strong> at the end of every policy year ({formatINR(result.annualGuaranteedAddition)}/yr × {result.policyTerm} yrs = <strong>{formatINR(result.totalGuaranteedAdditions)}</strong>).
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border bg-primary/5 p-3.5">
                  <div className="text-xs text-muted-foreground">Guaranteed Maturity</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold text-primary">
                    {formatINR(result.guaranteedMaturityBenefit)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    Guaranteed IRR: {result.guaranteedIrrPct}%
                  </div>
                </div>
                <div className="rounded-xl border bg-muted/40 p-3.5">
                  <div className="text-xs text-muted-foreground">Total Paid ({result.ppt}y)</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold">
                    {formatINR(result.totalPremiumPaid)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {mode !== 'yearly' ? `~${formatINR(result.periodicApproxPremium)}/${mode}` : '0% GST'}
                  </div>
                </div>
                <div className="rounded-xl border bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5">
                  <div className="text-xs text-muted-foreground">4% Annual GA</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-300">
                    +{formatINR(result.totalGuaranteedAdditions)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    100% Guaranteed
                  </div>
                </div>
                <div className="rounded-xl border bg-muted/40 p-3.5">
                  <div className="text-xs text-muted-foreground">0% GST Saved</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold">
                    {formatINR(result.oldGstSavedTotal)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    vs old 4.5%/2.25% GST
                  </div>
                </div>
              </div>

              <div className="rounded-xl border p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Paid vs Basic SA vs Guaranteed Maturity</h3>
                  <span className="text-xs text-muted-foreground">
                    Death Floor: {formatINR(result.guaranteedDeathBenefit)}
                  </span>
                </div>
                <div className="h-[240px] w-full">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis tickFormatter={(v) => formatINR(Number(v))} tick={{ fontSize: 11 }} width={64} />
                        <Tooltip formatter={(value) => formatINR(Number(value))} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Bar dataKey="Amount" fill="#2563eb" radius={[4, 4, 0, 0]} />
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
                  No medical exam (standard lives)
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Auto Cover after 3 full years
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Loan after 1 full year
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
