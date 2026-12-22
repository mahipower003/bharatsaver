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
  CalendarClock,
  CheckCircle2,
  Download,
  Info,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  BIMA_PLATINUM_PPTS,
  BIMA_PLATINUM_PPT_LIST,
  MAX_MATURITY_AGE,
  MIN_MATURITY_AGE,
  MIN_SUM_ASSURED,
  calculateBimaPlatinum,
  type BimaPlatinumPpt,
} from '@/lib/lic-bima-platinum';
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

export interface LicBimaPlatinumCalculatorProps {
  isClosed?: boolean;
  closedBannerText?: string;
}

export function LicBimaPlatinumCalculator({
  isClosed = false,
  closedBannerText = 'Closed to New Sales — Existing Policyholder Servicing & Maturity Calculator',
}: LicBimaPlatinumCalculatorProps = {}) {
  const [ppt, setPpt] = useState<BimaPlatinumPpt>(18);
  const [policyTerm, setPolicyTerm] = useState<number>(30);
  const [entryAge, setEntryAge] = useState<number>(25);
  const [sumAssured, setSumAssured] = useState<number>(300000);
  const [isExisting, setIsExisting] = useState<boolean>(false);
  const [extraGa, setExtraGa] = useState<number>(0);
  const [useCustomPremium, setUseCustomPremium] = useState<boolean>(false);
  const [customPremium, setCustomPremium] = useState<number>(25005);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cfg = BIMA_PLATINUM_PPTS[ppt];
  const maxTermByAge = Math.min(cfg.maxPolicyTerm, MAX_MATURITY_AGE - entryAge);
  const minTermByAge = Math.max(cfg.minPolicyTerm, MIN_MATURITY_AGE - entryAge);

  const handlePptChange = (next: BimaPlatinumPpt) => {
    setPpt(next);
    const nextCfg = BIMA_PLATINUM_PPTS[next];
    if (entryAge < nextCfg.minEntryAge) setEntryAge(nextCfg.minEntryAge);
    if (entryAge > nextCfg.maxEntryAge) setEntryAge(nextCfg.maxEntryAge);
    if (policyTerm < nextCfg.minPolicyTerm) setPolicyTerm(nextCfg.minPolicyTerm);
  };

  const result = useMemo(
    () =>
      calculateBimaPlatinum({
        ppt,
        policyTerm,
        entryAge,
        sumAssured,
        isExistingPolicyholder: isExisting,
        extraGaEnhancementPer1000: extraGa,
        customAnnualizedPremium: useCustomPremium ? customPremium : undefined,
        startYear: 2026,
      }),
    [ppt, policyTerm, entryAge, sumAssured, isExisting, extraGa, useCustomPremium, customPremium]
  );

  const handleReset = () => {
    setPpt(18);
    setPolicyTerm(30);
    setEntryAge(25);
    setSumAssured(300000);
    setIsExisting(false);
    setExtraGa(0);
    setUseCustomPremium(false);
    setCustomPremium(25005);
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
      'Regular Income (INR)',
      'Booster Income (INR)',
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
      row.regularIncome,
      row.boosterIncome,
      row.maturityPayout,
      row.totalPayoutThisYear,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-bima-platinum-770-ppt${result.ppt}-pt${result.policyTerm}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const summary = [
      `LIC Bima Platinum (Plan 770, UIN: 512N397V01) Estimate`,
      `Age: ${result.entryAge} yrs | PPT: ${result.ppt} yrs | Policy Term: ${result.policyTerm} yrs | Maturity: ${result.maturityYear}`,
      `Basic Sum Assured: ${formatINR(result.sumAssured)} | Annual Premium (0% GST): ${formatINR(result.annualizedPremium)}/yr`,
      `Regular Income (10% SA × ${result.payoutYears} yrs): ${formatINR(result.regularIncomeAnnual)}/yr (total ${formatINR(result.totalRegularIncome)})`,
      `Booster Income (Yr ${result.boosterYear}): ${formatINR(result.boosterIncome)}`,
      `Maturity (Yr ${result.policyTerm}): ${formatINR(result.maturityLumpSum)} (SA + ${formatINR(result.totalGuaranteedAdditions)} GA @ ₹${result.effectiveGaRatePer1000}/₹1k)`,
      `Total Guaranteed Payout: ${formatINR(result.totalGuaranteedPayout)} | Gtd IRR: ${result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}%` : 'N/A'}`,
      `10(10D): 10% Rule = ${result.passesTenPercentRule ? 'Pass' : 'FAIL'} (${result.annualPremiumToSaPct}%) | ₹5L Cap = ${result.passesFiveLakhCap ? 'Pass' : 'OVER'}`,
      `Note: ${isClosed ? 'Closed to new sales after 31 Mar 2027 — existing policyholder servicing & maturity estimate.' : 'Close-ended plan open 7 Sep 2026 – 31 Mar 2027.'} Check: https://bharatsaver.com/en/lic-bima-platinum-calculator`,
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
      { stage: 'Regular Inc.', Paid: 0, Payout: result.totalRegularIncome },
      { stage: `Booster (Y${result.boosterYear})`, Paid: 0, Payout: result.boosterIncome },
      { stage: `Maturity (Y${result.policyTerm})`, Paid: 0, Payout: result.maturityLumpSum },
    ],
    [result]
  );

  const totalOldGstSaved = result.oldGstFirstYearSavings + result.oldGstRenewalSavingsTotal;

  return (
    <div id="top" className="space-y-5 sm:space-y-6">
      {isClosed ? (
        <Alert className="border-slate-300 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100">
          <CalendarClock className="h-4 w-4" />
          <AlertTitle className="text-sm font-semibold">{closedBannerText}</AlertTitle>
          <AlertDescription className="text-xs text-muted-foreground mt-0.5">
            LIC&apos;s Bima Platinum (Plan 770) window ran from 7 September 2026 to 31 March 2027. All existing
            policies retain full contractual Regular Income, Booster, and Guaranteed Addition commitments.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <Badge
          variant="outline"
          className={
            isClosed
              ? 'border-slate-300 bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 gap-1'
              : 'border-amber-300 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200 gap-1'
          }
        >
          <CalendarClock className="h-3.5 w-3.5" />
          {isClosed ? 'Closed to New Sales (Ended 31 Mar 2027)' : 'Close-Ended: Open 7 Sep 2026 – 31 Mar 2027'}
        </Badge>
        <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          0% GST (eff. 22 Sep 2025)
        </Badge>
        <Badge variant="outline">UIN: 512N397V01</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Calculator className="h-5 w-5 text-primary shrink-0" />
              Bima Platinum 770 Inputs
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              100% Guaranteed Non-Par · Min Basic SA ₹3,00,000
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* PPT Selector */}
            <fieldset className="space-y-1.5">
              <div className="flex items-center justify-between">
                <legend className="text-sm font-medium">Premium Paying Term (PPT)</legend>
                <span className="text-[11px] text-muted-foreground">
                  Booster at Yr <strong className="text-foreground">{result.boosterYear}</strong>
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {BIMA_PLATINUM_PPT_LIST.map((p) => (
                  <Button
                    key={p}
                    type="button"
                    size="sm"
                    variant={ppt === p ? 'default' : 'outline'}
                    className="h-9 px-1 text-xs font-semibold"
                    onClick={() => handlePptChange(p)}
                    aria-pressed={ppt === p}
                  >
                    {p}Y
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* Entry Age */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="bp-age" className="text-sm font-medium">
                  Entry Age (Years)
                </Label>
                <div className="flex items-center gap-1.5">
                  <Input
                    id="bp-age"
                    type="number"
                    min={cfg.minEntryAge}
                    max={cfg.maxEntryAge}
                    step={1}
                    value={entryAge}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (Number.isFinite(v)) {
                        setEntryAge(Math.max(cfg.minEntryAge, Math.min(cfg.maxEntryAge, Math.floor(v))));
                      }
                    }}
                    className="w-16 h-8 text-center font-semibold"
                  />
                  <span className="text-xs text-muted-foreground">yrs</span>
                </div>
              </div>
              <Slider
                aria-label="Entry age in years"
                min={cfg.minEntryAge}
                max={cfg.maxEntryAge}
                step={1}
                value={[result.entryAge]}
                onValueChange={(v) => setEntryAge(v[0])}
              />
              <p className="text-[11px] text-muted-foreground flex justify-between">
                <span>Allowed for {ppt}Y PPT: {cfg.minEntryAge === 0 ? '30d' : `${cfg.minEntryAge}`}–{cfg.maxEntryAge} yrs</span>
                <span>Matures at age <strong className="text-foreground">{result.maturityAge}</strong></span>
              </p>
            </div>

            {/* Policy Term */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="bp-term" className="text-sm font-medium">
                  Policy Term ({minTermByAge}–{maxTermByAge} yrs)
                </Label>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-foreground">{result.policyTerm} yrs</span>
                  {result.policyTerm !== 30 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-[10px]"
                      onClick={() => setPolicyTerm(30)}
                    >
                      Use 30Y
                    </Button>
                  )}
                </div>
              </div>
              <Slider
                id="bp-term"
                aria-label="Policy term in years"
                min={minTermByAge}
                max={maxTermByAge}
                step={1}
                value={[result.policyTerm]}
                onValueChange={(v) => setPolicyTerm(v[0])}
              />
              <p className="text-[11px] text-muted-foreground">
                Income payout period: <strong className="text-foreground">{result.payoutYears} yrs</strong> (Term − PPT).
                {policyTerm !== 30 && !useCustomPremium && (
                  <span className="text-amber-700 dark:text-amber-400"> Enter your LIC quote below for non-30Y exact rate.</span>
                )}
              </p>
            </div>

            {/* Basic Sum Assured */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="bp-sa" className="text-sm font-medium">
                  Basic Sum Assured (₹)
                </Label>
                <span className="text-[11px] text-muted-foreground">Min ₹3L</span>
              </div>
              <Input
                id="bp-sa"
                type="number"
                min={MIN_SUM_ASSURED}
                step={25000}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || MIN_SUM_ASSURED)}
                onBlur={() => setSumAssured((p) => Math.max(MIN_SUM_ASSURED, Math.round(p / 25000) * 25000))}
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

            {/* Custom Quoted Premium Override */}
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

            {/* GA Enhancements */}
            <div className="rounded-lg border border-dashed p-3 space-y-2.5 bg-background">
              <label className="flex items-start gap-2 text-xs cursor-pointer">
                <Checkbox
                  checked={isExisting}
                  onCheckedChange={(c) => setIsExisting(Boolean(c))}
                  className="mt-0.5"
                />
                <span>
                  <strong className="text-foreground">Existing LIC Policyholder / Nominee</strong>{' '}
                  <span className="text-muted-foreground">
                    (+₹{cfg.existingHolderBonusPer1000.toFixed(2)}/₹1k GA for {ppt}Y PPT — verified)
                  </span>
                </span>
              </label>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <Label htmlFor="bp-extra-ga" className="text-muted-foreground font-normal">
                    Optional High-SA / Online GA boost (from quote)
                  </Label>
                  <span className="font-semibold text-foreground">+₹{extraGa}</span>
                </div>
                <Slider
                  id="bp-extra-ga"
                  aria-label="Optional extra Guaranteed Addition per 1000"
                  min={0}
                  max={20}
                  step={0.5}
                  value={[extraGa]}
                  onValueChange={(v) => setExtraGa(v[0])}
                />
                <p className="text-[11px] text-muted-foreground">
                  Effective GA: <strong>₹{result.effectiveGaRatePer1000}/₹1,000</strong> cumulative AP (base ₹70). Defaults boost to ₹0.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <Button type="button" variant="ghost" size="sm" onClick={handleReset} className="text-xs gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
              <span className="text-[11px] text-muted-foreground">
                {result.isUsingCustomPremium
                  ? 'Using your LIC quote'
                  : result.isBrochure30YAnchor
                  ? 'Official 30Y sample rate'
                  : 'Interpolated 30Y anchor'}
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
                Section 10(10D) Tax Trap — Payouts May Be Taxable
              </AlertTitle>
              <AlertDescription className="text-xs leading-relaxed">
                {!result.passesTenPercentRule && (
                  <span>
                    Annual premium is <strong>{result.annualPremiumToSaPct}%</strong> of Basic SA (exceeds the{' '}
                    <strong>10% ceiling</strong> — happens on PPT 7, 10, 12 &amp; 15 yrs at standard 30Y rates!).{' '}
                  </span>
                )}
                {!result.passesFiveLakhCap && (
                  <span>
                    Annual premium (<strong>{formatINR(result.annualizedPremium)}</strong>) exceeds the{' '}
                    <strong>₹5 lakh/year</strong> aggregate non-ULIP cap (policies issued on/after 1 Apr 2023).{' '}
                  </span>
                )}
                Verify post-tax IRR with a Chartered Accountant.
              </AlertDescription>
            </Alert>
          )}

          <Card className="bg-muted/25 border-primary/20 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base sm:text-lg">
                    Guaranteed Income, Booster &amp; Maturity Summary
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Age {result.entryAge} · {result.ppt}Y PPT / {result.policyTerm}Y Term · Matures {result.maturityYear}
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
                  <p className="text-[11px] sm:text-xs text-muted-foreground">Regular Income (10% SA/yr)</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground mt-1">
                    {formatINR(result.regularIncomeAnnual)}
                    <span className="text-xs font-normal text-muted-foreground">/yr</span>
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    × {result.payoutYears} yrs = {formatINR(result.totalRegularIncome)}
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Booster (Yr {result.boosterYear}, 70% SA)
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.boosterIncome)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    One-time at age {result.boosterAge}
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Maturity (Yr {result.policyTerm}, SA + GA)
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.maturityLumpSum)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    GA: {formatINR(result.totalGuaranteedAdditions)} (₹{result.effectiveGaRatePer1000}/₹1k)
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
                  <p>Death SA: {formatINR(result.deathSumAssured)} + GA (11× AP)</p>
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
                        Loading guaranteed payout chart…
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
                          <TableHead>Timing / Rule</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs sm:text-sm">
                        <TableRow>
                          <TableCell>Total Premiums Paid (0% GST)</TableCell>
                          <TableCell className="text-muted-foreground">Yrs 1–{result.ppt}</TableCell>
                          <TableCell className="text-right">{formatINR(result.totalPremiumsPaid)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Regular Income (10% Basic SA/yr)</TableCell>
                          <TableCell className="text-muted-foreground">Yrs {result.ppt + 1}–{result.policyTerm}</TableCell>
                          <TableCell className="text-right">{formatINR(result.totalRegularIncome)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Booster Income (70% Basic SA)</TableCell>
                          <TableCell className="text-muted-foreground">End of Yr {result.boosterYear}</TableCell>
                          <TableCell className="text-right">{formatINR(result.boosterIncome)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Sum Assured on Maturity</TableCell>
                          <TableCell className="text-muted-foreground">100% Basic SA</TableCell>
                          <TableCell className="text-right">{formatINR(result.maturitySaPortion)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Cumulative Guaranteed Additions</TableCell>
                          <TableCell className="text-muted-foreground">₹{result.effectiveGaRatePer1000}/₹1k cum. AP</TableCell>
                          <TableCell className="text-right">{formatINR(result.totalGuaranteedAdditions)}</TableCell>
                        </TableRow>
                        <TableRow className="bg-primary/5 font-bold">
                          <TableCell>Total Guaranteed Payout</TableCell>
                          <TableCell className="text-emerald-700 dark:text-emerald-400 font-normal">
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
                              {row.gaAddedThisYear > 0 ? formatINR(row.gaAddedThisYear) : '—'}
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
              All 15 sample 30-year Term rates (₹3L SA, Ages 15/25/35, PPT 7–18) match published offline Plan 770 tables
              exactly. For non-30-year Policy Terms, toggle &quot;Use exact Annualized Premium from LIC quote&quot; because
              LIC&apos;s full Green Book matrix and Online/High-SA GA boost slabs are not publicly itemized. Verify final
              figures in an official LIC Benefit Illustration before 31 March 2027.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
