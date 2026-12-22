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
  Download,
  Info,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  calculateChildrensMoneyBack,
  getDefaultSrbRate,
  getMinSumAssured,
  type ChildrensPlanVersion,
  type PremiumPaymentMode,
} from '@/lib/lic-childrens-money-back';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `₹${Math.round(val / 1000)}k`;
  return `₹${val}`;
};

const QUICK_SA_732 = [200000, 500000, 1000000, 2500000, 5000000];
const QUICK_SA_932 = [100000, 200000, 500000, 1000000, 2500000];

const MODE_LABELS: Record<PremiumPaymentMode, string> = {
  yearly: 'Yearly (2% rebate)',
  'half-yearly': 'Half-Yearly (1% rebate)',
  quarterly: 'Quarterly (0% rebate)',
  monthly: 'Monthly / NACH (0% rebate)',
};

const INSTALLMENT_UNIT: Record<PremiumPaymentMode, string> = {
  yearly: 'yr',
  'half-yearly': 'half-yr',
  quarterly: 'qtr',
  monthly: 'mo',
};

export function LicChildrensMoneyBackCalculator() {
  const [planVersion, setPlanVersion] = useState<ChildrensPlanVersion>('732');
  const [childAge, setChildAge] = useState<number>(5);
  const [sumAssured, setSumAssured] = useState<number>(500000);
  const [paymentMode, setPaymentMode] = useState<PremiumPaymentMode>('yearly');
  const [includePwbRider, setIncludePwbRider] = useState<boolean>(false);
  const [customBonusEnabled, setCustomBonusEnabled] = useState<boolean>(false);
  const [customSrbRate, setCustomSrbRate] = useState<number>(40);
  const [fabRate, setFabRate] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const minSa = getMinSumAssured(planVersion);
  const quickSaOptions = planVersion === '732' ? QUICK_SA_732 : QUICK_SA_932;

  const autoSrbRate = useMemo(
    () => getDefaultSrbRate(25 - childAge, Math.max(minSa, sumAssured)),
    [childAge, minSa, sumAssured]
  );

  const result = useMemo(
    () =>
      calculateChildrensMoneyBack({
        planVersion,
        childAge,
        sumAssured,
        paymentMode,
        includePwbRider,
        bonusRatePer1000: customBonusEnabled ? customSrbRate : undefined,
        fabRatePer1000: fabRate,
        startYear: 2026,
      }),
    [planVersion, childAge, sumAssured, paymentMode, includePwbRider, customBonusEnabled, customSrbRate, fabRate]
  );

  const handlePlanChange = (next: ChildrensPlanVersion) => {
    setPlanVersion(next);
    const nextMin = getMinSumAssured(next);
    if (sumAssured < nextMin) {
      setSumAssured(nextMin);
    }
  };

  const handleReset = () => {
    setPlanVersion('732');
    setChildAge(5);
    setSumAssured(500000);
    setPaymentMode('yearly');
    setIncludePwbRider(false);
    setCustomBonusEnabled(false);
    setCustomSrbRate(40);
    setFabRate(0);
  };

  const handleExportCsv = () => {
    const headers = [
      'Policy Year',
      'Child Age',
      'Calendar Year',
      'Premium Paid (INR)',
      'Survival Payout (INR)',
      'Final Maturity Payout (INR)',
      'Accrued SRB Estimate (INR)',
      'Cumulative Premium (INR)',
      'Cumulative Payout (INR)',
    ];
    const rows = result.yearlySchedule.map((row) => [
      row.policyYear,
      row.childAge,
      row.calendarYear,
      row.premiumPaid,
      row.survivalPayout,
      row.maturityPayout,
      row.accruedBonus,
      row.cumulativePremium,
      row.cumulativePayout,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-plan-${result.planVersion}-age${result.childAge}-sa${result.sumAssured}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const summary = [
      `LIC New Children's Money Back Plan ${result.planVersion} (${result.uin}) Estimate`,
      `Child Age: ${result.childAge} yrs | Term & PPT: ${result.policyTerm} yrs | Maturity: Age 25 (${result.maturityYear})`,
      `Basic Sum Assured: ${formatINR(result.sumAssured)}`,
      `Illustrative Premium (${result.paymentMode}, 0% GST): ${formatINR(result.totalInstallmentPayable)}/${INSTALLMENT_UNIT[result.paymentMode]} (${formatINR(result.totalAnnualPayable)}/yr)`,
      `Guaranteed Survival Payouts: ${formatINR(result.survivalBenefitEach)} each at Ages 18, 20 & 22`,
      `Est. Final Maturity (Age 25): ${formatINR(result.estimatedFinalMaturityPayout)} (incl. non-guaranteed SRB @ ₹${result.bonusRateUsed}/₹1k${result.fabRateUsed > 0 ? ` + FAB ₹${result.fabRateUsed}/₹1k` : ''})`,
      `Total Cashflow: ${formatINR(result.estimatedTotalCashflow)} | Est. IRR: ${result.estimatedIrrPct !== null ? `${result.estimatedIrrPct}%` : 'N/A'}`,
      `Check full schedule: https://bharatsaver.com/en/lic-new-childrens-money-back-calculator`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const wa = `https://wa.me/?text=${encodeURIComponent(summary)}`;
      window.open(wa, '_blank', 'noopener,noreferrer');
    }
  };

  const chartData = useMemo(() => {
    return result.milestones.map((m) => ({
      stage: m.isFinalMaturity ? `Age 25 (Mat.)` : `Age ${m.childAge}`,
      Guaranteed: m.guaranteedAmount,
      'Est. Bonus (Non-Gtd)': m.nonGuaranteedBonus,
    }));
  }, [result.milestones]);

  const totalOldGstSaved = result.oldGstFirstYearSavings + result.oldGstRenewalSavingsTotal;

  return (
    <div id="top" className="space-y-5 sm:space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Input Controls */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Calculator className="h-5 w-5 text-primary shrink-0" />
                  Plan {result.planVersion} Calculator Inputs
                </CardTitle>
                <CardDescription className="mt-1 text-xs sm:text-sm">
                  UIN: <span className="font-mono font-medium text-foreground">{result.uin}</span> · Matures at age 25
                </CardDescription>
              </div>
              <Badge variant="secondary" className="shrink-0 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300">
                0% GST
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Plan Version Toggle */}
            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium text-muted-foreground">
                Policy Version (Active vs Legacy Bond)
              </legend>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={planVersion === '732' ? 'default' : 'outline'}
                  className="h-auto py-2 px-2.5 text-xs flex flex-col items-start gap-0.5"
                  onClick={() => handlePlanChange('732')}
                  aria-pressed={planVersion === '732'}
                >
                  <span className="font-semibold">Plan 732 (Active)</span>
                  <span className="text-[11px] opacity-85">Min SA ₹2L · 1-yr SSV</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={planVersion === '932' ? 'default' : 'outline'}
                  className="h-auto py-2 px-2.5 text-xs flex flex-col items-start gap-0.5"
                  onClick={() => handlePlanChange('932')}
                  aria-pressed={planVersion === '932'}
                >
                  <span className="font-semibold">Plan 932 (Legacy)</span>
                  <span className="text-[11px] opacity-85">Min SA ₹1L · Existing</span>
                </Button>
              </div>
            </fieldset>

            {/* Child Entry Age */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="cmbp-age" className="text-sm font-medium">
                  Child&apos;s Age (Last Birthday)
                </Label>
                <div className="flex items-center gap-1.5">
                  <Input
                    id="cmbp-age"
                    type="number"
                    min={0}
                    max={12}
                    step={1}
                    value={childAge}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (Number.isFinite(v)) setChildAge(Math.max(0, Math.min(12, Math.floor(v))));
                    }}
                    className="w-16 h-8 text-center font-semibold"
                  />
                  <span className="text-xs text-muted-foreground">yrs</span>
                </div>
              </div>
              <Slider
                aria-label="Child's age in years"
                min={0}
                max={12}
                step={1}
                value={[childAge]}
                onValueChange={(v) => setChildAge(v[0])}
              />
              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground">
                <span>
                  Term &amp; PPT: <strong className="text-foreground">{result.policyTerm} yrs</strong>
                </span>
                <span>
                  Risk Cover:{' '}
                  <strong className={result.isRiskImmediate ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                    {result.isRiskImmediate
                      ? 'Immediate (Day 1)'
                      : `Starts at Age ${result.riskCommencementAge} (+${result.riskCommencementYears} yr${result.riskCommencementYears > 1 ? 's' : ''})`}
                  </strong>
                </span>
              </div>
            </div>

            {/* Basic Sum Assured */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="cmbp-sa" className="text-sm font-medium">
                  Basic Sum Assured (₹)
                </Label>
                <span className="text-[11px] text-muted-foreground">
                  Min {formatLakhs(minSa)}
                  {result.hsaRebatePer1000 > 0 && ` · HSA Rebate ₹${result.hsaRebatePer1000}/₹1k`}
                </span>
              </div>
              <Input
                id="cmbp-sa"
                type="number"
                min={minSa}
                step={10000}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || minSa)}
                onBlur={() => setSumAssured((prev) => Math.max(minSa, Math.round(prev / 10000) * 10000))}
                className="font-semibold"
              />
              <div className="flex flex-wrap gap-1.5">
                {quickSaOptions.map((amt) => (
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

            {/* Payment Mode */}
            <div className="space-y-1.5">
              <Label htmlFor="cmbp-mode" className="text-sm font-medium">
                Premium Payment Mode
              </Label>
              <Select value={paymentMode} onValueChange={(v) => setPaymentMode(v as PremiumPaymentMode)}>
                <SelectTrigger id="cmbp-mode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(MODE_LABELS) as PremiumPaymentMode[]).map((mode) => (
                    <SelectItem key={mode} value={mode}>
                      {MODE_LABELS[mode]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* PWB Rider */}
            <label className="flex items-start gap-2.5 rounded-lg border bg-muted/30 p-3 text-xs sm:text-sm cursor-pointer">
              <Checkbox
                id="cmbp-pwb"
                checked={includePwbRider}
                onCheckedChange={(c) => setIncludePwbRider(Boolean(c))}
                className="mt-0.5"
              />
              <span className="leading-snug">
                <strong className="text-foreground">Add PWB Rider estimate</strong>{' '}
                <span className="text-muted-foreground">
                  (UIN 512B204V03 — waives future premiums on proposer&apos;s death; indicative ~₹2.2/₹1k SA, actual rate depends on parent&apos;s age)
                </span>
              </span>
            </label>

            {/* Non-Guaranteed Bonus Controls */}
            <div className="rounded-lg border border-dashed p-3 space-y-3 bg-background">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground">
                  Non-Guaranteed Bonus Assumptions
                </span>
                <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-pointer">
                  <Checkbox
                    checked={customBonusEnabled}
                    onCheckedChange={(c) => {
                      const next = Boolean(c);
                      setCustomBonusEnabled(next);
                      if (next) setCustomSrbRate(autoSrbRate);
                    }}
                  />
                  Custom SRB
                </label>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <Label htmlFor="cmbp-srb" className="text-muted-foreground font-normal">
                    Simple Reversionary Bonus (per ₹1,000 SA/yr)
                  </Label>
                  <span className="font-semibold text-foreground">
                    ₹{result.bonusRateUsed}
                  </span>
                </div>
                <Slider
                  id="cmbp-srb"
                  aria-label="Simple Reversionary Bonus per 1000 Sum Assured"
                  min={20}
                  max={65}
                  step={1}
                  disabled={!customBonusEnabled}
                  value={[customBonusEnabled ? customSrbRate : autoSrbRate]}
                  onValueChange={(v) => setCustomSrbRate(v[0])}
                />
                <p className="text-[11px] text-muted-foreground">
                  Auto-set to LIC valuation slab reference (₹{autoSrbRate}/₹1k for {result.policyTerm}-yr term).
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <Label htmlFor="cmbp-fab" className="text-muted-foreground font-normal">
                    Optional FAB (one-time per ₹1,000 SA)
                  </Label>
                  <span className="font-semibold text-foreground">₹{fabRate}</span>
                </div>
                <Slider
                  id="cmbp-fab"
                  aria-label="Optional Final Additional Bonus per 1000 Sum Assured"
                  min={0}
                  max={300}
                  step={10}
                  value={[fabRate]}
                  onValueChange={(v) => setFabRate(v[0])}
                />
                <p className="text-[11px] text-muted-foreground">
                  Defaults to ₹0 because LIC does not fix FAB in advance.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <Button type="button" variant="ghost" size="sm" onClick={handleReset} className="text-xs gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
              <span className="text-[11px] text-muted-foreground">
                {result.isBrochureAnchorAge
                  ? 'Matches official brochure age'
                  : 'Interpolated from official anchors'}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Right: Results & Analysis */}
        <div className="lg:col-span-7 space-y-4">
          {/* Primary KPI Summary */}
          <Card className="bg-muted/25 border-primary/20 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base sm:text-lg">
                    Premium &amp; Maturity Estimate
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Child Age {result.childAge} · {result.policyTerm}-Yr Term &amp; PPT · Matures in {result.maturityYear}
                  </CardDescription>
                </div>
                <Badge
                  variant="outline"
                  className={
                    result.passesTenPercent1010DRule
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300'
                      : 'border-amber-300 bg-amber-50 text-amber-800'
                  }
                >
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  10(10D): {result.annualPremiumToSaPct}% of SA
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Illustrative {result.paymentMode === 'yearly' ? 'Annual' : 'Installment'} Premium
                  </p>
                  <p className="text-xl sm:text-2xl font-bold text-primary mt-1">
                    {formatINR(result.totalInstallmentPayable)}
                    <span className="text-xs font-normal text-muted-foreground">/{INSTALLMENT_UNIT[result.paymentMode]}</span>
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {result.paymentMode !== 'yearly'
                      ? `${formatINR(result.totalAnnualPayable)}/yr · 0% GST`
                      : `Total ${result.ppt} yrs: ${formatINR(result.totalPremiumsPaid)}`}
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Guaranteed Total (100% SA)
                  </p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground mt-1">
                    {formatINR(result.totalGuaranteedPayout)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {formatINR(result.survivalBenefitEach)} × 3 + {formatINR(result.guaranteedMaturityPortion)} at 25
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Est. Final Maturity (Age 25)
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.estimatedFinalMaturityPayout)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    40% SA + {formatINR(result.estimatedVestedSrb + result.estimatedFab)} non-gtd bonus
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Est. Annualized Return (IRR)
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {result.estimatedIrrPct !== null ? `${result.estimatedIrrPct}%` : '—'}
                    <span className="text-xs font-normal text-muted-foreground"> p.a.</span>
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Death SA: {formatINR(result.deathSumAssured)} (after risk start)
                  </p>
                </div>
              </div>

              {/* Combined Cashflow Highlight + GST savings */}
              <div className="rounded-xl bg-primary/10 border border-primary/25 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wide font-semibold text-muted-foreground">
                    Estimated Combined Payout (Ages 18, 20, 22 &amp; 25)
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-primary">
                    {formatINR(result.estimatedTotalCashflow)}
                  </p>
                </div>
                <div className="sm:text-right text-xs text-muted-foreground">
                  <p className="font-medium text-emerald-700 dark:text-emerald-400">
                    Saves ~{formatINR(totalOldGstSaved)} over {result.ppt} yrs
                  </p>
                  <p>vs pre-Sep 2025 GST (4.5% Yr 1 / 2.25% ren.)</p>
                </div>
              </div>

              {/* Actions */}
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

          {/* Detailed Views Tabs */}
          <Card>
            <CardContent className="pt-4">
              <Tabs defaultValue="milestones" className="w-full">
                <TabsList className="grid w-full grid-cols-3 h-auto">
                  <TabsTrigger value="milestones" className="text-xs sm:text-sm py-2">
                    Milestones
                  </TabsTrigger>
                  <TabsTrigger value="breakdown" className="text-xs sm:text-sm py-2">
                    Gtd vs Bonus
                  </TabsTrigger>
                  <TabsTrigger value="schedule" className="text-xs sm:text-sm py-2">
                    Yearly Table
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="milestones" className="space-y-4 pt-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {result.milestones.map((m) => (
                      <div
                        key={m.childAge}
                        className={`rounded-lg border p-2.5 ${
                          m.isFinalMaturity ? 'bg-primary/5 border-primary/30' : 'bg-muted/20'
                        }`}
                      >
                        <p className="text-[11px] font-semibold text-primary">
                          Age {m.childAge} · {m.calendarYear}
                        </p>
                        <p className="text-sm sm:text-base font-bold text-foreground mt-0.5">
                          {formatINR(m.totalAmount)}
                        </p>
                        <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                          {m.isFinalMaturity
                            ? `40% Gtd (${formatLakhs(m.guaranteedAmount)}) + Bonus`
                            : '20% SA Guaranteed'}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="h-[260px] w-full min-w-0 rounded-lg border bg-background p-2">
                    {mounted ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                          <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                          <YAxis tickFormatter={formatLakhs} tick={{ fontSize: 11 }} width={52} />
                          <Tooltip formatter={(value: number) => formatINR(value)} />
                          <Legend wrapperStyle={{ fontSize: 12 }} />
                          <Bar dataKey="Guaranteed" stackId="a" fill="#0f766e" radius={[0, 0, 0, 0]} />
                          <Bar dataKey="Est. Bonus (Non-Gtd)" stackId="a" fill="#d97706" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                        Loading milestone payout chart…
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
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs sm:text-sm">
                        <TableRow>
                          <TableCell>Indicative Tabular Base Rate</TableCell>
                          <TableCell className="text-muted-foreground">
                            {result.isBrochureAnchorAge ? 'Brochure anchor' : 'Interpolated'}
                          </TableCell>
                          <TableCell className="text-right">₹{result.indicativeTabularRatePer1000}/₹1,000 SA</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>High Sum Assured (HSA) Rebate</TableCell>
                          <TableCell className="text-emerald-700 dark:text-emerald-400">Official rule</TableCell>
                          <TableCell className="text-right">−{formatINR(result.hsaRebateAnnual)}/yr</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Mode Rebate ({result.paymentMode})</TableCell>
                          <TableCell className="text-emerald-700 dark:text-emerald-400">{result.modeRebatePct}% off</TableCell>
                          <TableCell className="text-right">
                            −{formatINR(result.annualBaseBeforeRebate - result.annualBaseAfterRebate)}/yr
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>PWB Rider (Optional)</TableCell>
                          <TableCell className="text-muted-foreground">Indicative</TableCell>
                          <TableCell className="text-right">{formatINR(result.pwbRiderAnnualEstimate)}/yr</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>GST (Individual Life Policy)</TableCell>
                          <TableCell className="text-emerald-700 dark:text-emerald-400">Eff. 22 Sep 2025</TableCell>
                          <TableCell className="text-right font-semibold">₹0 (0%)</TableCell>
                        </TableRow>
                        <TableRow className="bg-muted/20 font-medium">
                          <TableCell>Survival Benefits (Ages 18, 20, 22)</TableCell>
                          <TableCell className="text-emerald-700 dark:text-emerald-400">Guaranteed</TableCell>
                          <TableCell className="text-right">{formatINR(result.totalSurvivalBenefits)}</TableCell>
                        </TableRow>
                        <TableRow className="bg-muted/20 font-medium">
                          <TableCell>Maturity Base (40% SA at Age 25)</TableCell>
                          <TableCell className="text-emerald-700 dark:text-emerald-400">Guaranteed</TableCell>
                          <TableCell className="text-right">{formatINR(result.guaranteedMaturityPortion)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Vested SRB (@ ₹{result.bonusRateUsed}/₹1k × {result.policyTerm} yrs)</TableCell>
                          <TableCell className="text-amber-700 dark:text-amber-400">Non-Guaranteed</TableCell>
                          <TableCell className="text-right">{formatINR(result.estimatedVestedSrb)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Final Additional Bonus (@ ₹{result.fabRateUsed}/₹1k)</TableCell>
                          <TableCell className="text-amber-700 dark:text-amber-400">Non-Guaranteed</TableCell>
                          <TableCell className="text-right">{formatINR(result.estimatedFab)}</TableCell>
                        </TableRow>
                        <TableRow className="bg-primary/5 font-bold">
                          <TableCell>Estimated Total Cashflow</TableCell>
                          <TableCell className="text-muted-foreground font-normal">Gtd + Bonus</TableCell>
                          <TableCell className="text-right text-primary">{formatINR(result.estimatedTotalCashflow)}</TableCell>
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
                          <TableHead className="whitespace-nowrap">Year</TableHead>
                          <TableHead className="text-right whitespace-nowrap">Premium</TableHead>
                          <TableHead className="text-right whitespace-nowrap">Payout</TableHead>
                          <TableHead className="text-right whitespace-nowrap">Accrued SRB*</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs">
                        {result.yearlySchedule.map((row) => {
                          const payout = row.survivalPayout + row.maturityPayout;
                          return (
                            <TableRow
                              key={row.policyYear}
                              className={payout > 0 ? 'bg-emerald-50/70 dark:bg-emerald-950/20 font-medium' : ''}
                            >
                              <TableCell>{row.policyYear}</TableCell>
                              <TableCell>{row.childAge}</TableCell>
                              <TableCell>{row.calendarYear}</TableCell>
                              <TableCell className="text-right">{formatINR(row.premiumPaid)}</TableCell>
                              <TableCell className="text-right text-emerald-700 dark:text-emerald-400">
                                {payout > 0 ? formatINR(payout) : '—'}
                              </TableCell>
                              <TableCell className="text-right text-muted-foreground">
                                {formatINR(row.accruedBonus)}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-2">
                    *Accrued SRB is illustrative and non-guaranteed; vests only if LIC declares that rate annually and policy stays in-force.
                  </p>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Accuracy & Official Quote Notice */}
          <Alert className="bg-muted/20">
            <Info className="h-4 w-4" />
            <AlertTitle className="text-xs sm:text-sm font-semibold flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Independent Estimate — Not an Official LIC Quote
            </AlertTitle>
            <AlertDescription className="text-xs leading-relaxed text-muted-foreground">
              Ages 0, 5, and 10 at ₹2,00,000 SA (yearly mode) reproduce official LIC Plan 732 brochure samples
              (₹9,006 / ₹11,682 / ₹16,395). Other ages use linear interpolation because LIC&apos;s full Green Book rate
              tables are proprietary. Survival payouts (20% at 18, 20, 22) and 40% maturity are contractual; SRB/FAB
              depend on LIC&apos;s annual valuations. Confirm final figures with an official LIC Benefit Illustration before purchasing.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
