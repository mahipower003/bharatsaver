'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Info,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  calculateJeevanRaksha,
  getJrTermBounds,
  JR_INSTALLMENT_MIN,
  PLAN_894_MAX_ENTRY_AGE,
  PLAN_894_MAX_SA,
  PLAN_894_MIN_ENTRY_AGE,
  PLAN_894_MIN_SA,
  PLAN_894_PPT_CONFIG,
  PLAN_894_PPT_LIST,
  snapJrSa,
  type JeevanRakshaChannel,
  type JeevanRakshaMode,
  type JeevanRakshaPptType,
  type JrInstallmentFreq,
  type JrInstallmentYears,
} from '@/lib/lic-jeevan-raksha';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

const formatLakhs = (val: number) => {
  if (val >= 100000) return `₹${(val / 100000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}L`;
  return formatINR(val);
};

const QUICK_SA = [500000, 700000, 1000000, 1500000, 2400000];
const INST_YEARS: JrInstallmentYears[] = [5, 10, 15];
const INST_FREQS: { id: JrInstallmentFreq; label: string }[] = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'half-yearly', label: 'Half-Yearly' },
  { id: 'yearly', label: 'Yearly' },
];

export function LicJeevanRakshaCalculator() {
  const [pptType, setPptType] = useState<JeevanRakshaPptType>('regular');
  const [channel, setChannel] = useState<JeevanRakshaChannel>('online');
  const [entryAge, setEntryAge] = useState<number>(30);
  const [policyTerm, setPolicyTerm] = useState<number>(25);
  const [sumAssured, setSumAssured] = useState<number>(1000000);
  const [mode, setMode] = useState<JeevanRakshaMode>('yearly');
  const [offlinePremium, setOfflinePremium] = useState<number>(6000);
  const [instYears, setInstYears] = useState<JrInstallmentYears>(10);
  const [instFreq, setInstFreq] = useState<JrInstallmentFreq>('monthly');
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const termBounds = useMemo(() => getJrTermBounds(entryAge, pptType), [entryAge, pptType]);

  const handleAgeChange = (raw: number) => {
    const nextAge = Math.min(PLAN_894_MAX_ENTRY_AGE, Math.max(PLAN_894_MIN_ENTRY_AGE, raw || PLAN_894_MIN_ENTRY_AGE));
    setEntryAge(nextAge);
    const nb = getJrTermBounds(nextAge, pptType);
    if (nb.valid) {
      if (policyTerm < nb.minTerm) setPolicyTerm(nb.minTerm);
      if (policyTerm > nb.maxTerm) setPolicyTerm(nb.maxTerm);
    }
  };

  const handlePptChange = (next: JeevanRakshaPptType) => {
    setPptType(next);
    const nb = getJrTermBounds(entryAge, next);
    if (nb.valid) {
      if (policyTerm < nb.minTerm) setPolicyTerm(nb.minTerm);
      if (policyTerm > nb.maxTerm) setPolicyTerm(nb.maxTerm);
    }
    if (next === 'single') {
      setMode('yearly');
      setOfflinePremium(45000);
    } else if (pptType === 'single') {
      setOfflinePremium(6000);
    }
  };

  const result = useMemo(
    () =>
      calculateJeevanRaksha({
        entryAge,
        pptType,
        policyTerm,
        sumAssured,
        channel,
        mode,
        offlineTabularPremium: offlinePremium,
        installmentYears: instYears,
        installmentFreq: instFreq,
      }),
    [entryAge, pptType, policyTerm, sumAssured, channel, mode, offlinePremium, instYears, instFreq]
  );

  const chartData = useMemo(() => {
    const offlineTotal =
      pptType === 'single'
        ? offlinePremium
        : Math.round((offlinePremium * (1 + result.modalLoadingPct / 100)) / result.installmentsPerYear) *
          result.installmentsPerYear *
          result.pptYears;
    return [
      { label: 'Online (0% GST)', Total: calculateJeevanRaksha({ entryAge, pptType, policyTerm, sumAssured, channel: 'online', mode, offlineTabularPremium: offlinePremium }).totalPremiumsPaid },
      { label: 'Offline (0% GST)', Total: offlineTotal },
      { label: 'Pre-2025 w/ 18% GST', Total: Math.round(offlineTotal * 1.18) },
    ];
  }, [entryAge, pptType, policyTerm, sumAssured, mode, offlinePremium, result.modalLoadingPct, result.installmentsPerYear, result.pptYears]);

  const handleReset = () => {
    setPptType('regular');
    setChannel('online');
    setEntryAge(30);
    setPolicyTerm(25);
    setSumAssured(1000000);
    setMode('yearly');
    setOfflinePremium(6000);
    setInstYears(10);
    setInstFreq('monthly');
  };

  const handleShare = async () => {
    const summary = [
      `LIC's Jeevan Raksha (Plan 894, UIN: 512N368V01 — Launched 7 Sep 2026)`,
      `Pure Risk Term (NOT old Jeevan Rakshak 827) | Maturity: ₹0`,
      `Age: ${result.entryAge} | Term: ${result.policyTerm}Y (to age ${result.maturityAge}) | PPT: ${PLAN_894_PPT_CONFIG[result.pptType].label}`,
      `Basic SA: ${formatINR(result.sumAssured)} | Channel: ${result.channel === 'online' ? `Online (-${result.onlineRebatePct}%)` : 'Offline'}`,
      `Payable (${result.pptType === 'single' ? 'Single' : result.mode}, 0% GST): ${formatINR(result.installmentPremium)}`,
      `Online Rebate Saved (${result.pptYears}Y): ${formatINR(result.onlineRebateSavingsTotal)}`,
      `Calculator: https://bharatsaver.com/en/lic-jeevan-raksha-calculator`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(summary)}`, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div id="top" className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <Badge
          variant="outline"
          className="border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          0% GST Since Day 1 (Launched 7 Sep 2026)
        </Badge>
        <Badge
          variant="outline"
          className="border-sky-300 bg-sky-50 text-sky-800 dark:bg-sky-950/40 dark:text-sky-200"
        >
          Online Rebate: 7.5% Reg/Ltd · 3% Single
        </Badge>
        <Badge variant="outline">Plan 894 · UIN: 512N368V01</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Calculator className="h-5 w-5 text-primary shrink-0" />
              Jeevan Raksha 894 Inputs
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Pure term · Entry 18–45 · Maturity ≤ 60 · SA ₹5L–₹24L
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Premium Paying Option</legend>
              <div className="grid grid-cols-2 gap-2">
                {PLAN_894_PPT_LIST.map((p) => (
                  <Button
                    key={p}
                    type="button"
                    size="sm"
                    variant={pptType === p ? 'default' : 'outline'}
                    className="min-h-[42px] text-xs"
                    onClick={() => handlePptChange(p)}
                    aria-pressed={pptType === p}
                  >
                    {PLAN_894_PPT_CONFIG[p].label}
                  </Button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Buy Channel (Online Rebate)</legend>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={channel === 'online' ? 'default' : 'outline'}
                  className="min-h-[42px] text-xs"
                  onClick={() => setChannel('online')}
                  aria-pressed={channel === 'online'}
                >
                  Online ({pptType === 'single' ? '−3.0%' : '−7.5%'})
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={channel === 'offline' ? 'default' : 'outline'}
                  className="min-h-[42px] text-xs"
                  onClick={() => setChannel('offline')}
                  aria-pressed={channel === 'offline'}
                >
                  Offline (Agent)
                </Button>
              </div>
            </fieldset>

            {!result.termConfigValid && (
              <Alert className="border-red-300 bg-red-50 dark:bg-red-950/30 py-2.5">
                <AlertTriangle className="h-4 w-4 text-red-700" />
                <AlertTitle className="text-xs font-semibold text-red-800 dark:text-red-200">
                  Age + Limited PPT exceeds max maturity age 60
                </AlertTitle>
                <AlertDescription className="text-[11px] text-red-700 dark:text-red-300">
                  Switch to Regular Pay, Limited 10Y (if age ≤ 45), or lower entry age.
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="jr-age" className="text-xs font-medium">
                  Entry Age (18–45)
                </Label>
                <Input
                  id="jr-age"
                  type="number"
                  min={PLAN_894_MIN_ENTRY_AGE}
                  max={PLAN_894_MAX_ENTRY_AGE}
                  value={entryAge}
                  onChange={(e) => handleAgeChange(Number(e.target.value))}
                  className="h-9 text-sm font-semibold"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="jr-term" className="text-xs font-medium">
                  Term ({termBounds.valid ? `${termBounds.minTerm}–${termBounds.maxTerm}` : `15–${60 - entryAge}`} yrs)
                </Label>
                <Input
                  id="jr-term"
                  type="number"
                  min={15}
                  max={42}
                  value={policyTerm}
                  onChange={(e) => setPolicyTerm(Number(e.target.value) || 15)}
                  className="h-9 text-sm font-semibold"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <Label htmlFor="jr-sa" className="font-medium">
                  Basic Sum Assured (max ₹24L/life)
                </Label>
                <span className="font-semibold text-primary">{formatLakhs(sumAssured)}</span>
              </div>
              <Input
                id="jr-sa"
                type="number"
                min={PLAN_894_MIN_SA}
                max={PLAN_894_MAX_SA}
                step={result.requiredSaStep}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || PLAN_894_MIN_SA)}
                className="h-9 text-sm font-semibold"
              />
              <div className="grid grid-cols-5 gap-1.5">
                {QUICK_SA.map((saVal) => (
                  <Button
                    key={saVal}
                    type="button"
                    size="sm"
                    variant={sumAssured === saVal ? 'default' : 'outline'}
                    className="min-h-[38px] px-1 text-[11px]"
                    onClick={() => setSumAssured(saVal)}
                  >
                    {formatLakhs(saVal)}
                  </Button>
                ))}
              </div>
              {!result.saValid && (
                <div className="flex items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-200">
                  <span>₹5L–₹7L: ₹50k steps · &gt;₹7L–₹24L: ₹1L steps.</span>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto p-0 text-[11px] underline text-amber-900 dark:text-amber-100"
                    onClick={() => setSumAssured(snapJrSa(sumAssured))}
                  >
                    Snap
                  </Button>
                </div>
              )}
            </div>

            {pptType !== 'single' && (
              <fieldset className="space-y-1.5">
                <legend className="text-sm font-medium">Payment Mode</legend>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={mode === 'yearly' ? 'default' : 'outline'}
                    className="min-h-[40px] text-xs"
                    onClick={() => setMode('yearly')}
                  >
                    Yearly (0% loading)
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={mode === 'half-yearly' ? 'default' : 'outline'}
                    className="min-h-[40px] text-xs"
                    onClick={() => setMode('half-yearly')}
                  >
                    Half-Yearly (+2%)
                  </Button>
                </div>
              </fieldset>
            )}

            <div className="rounded-lg border bg-muted/40 p-3 space-y-1.5">
              <Label htmlFor="jr-quote" className="text-xs font-semibold block">
                Your Offline Tabular {pptType === 'single' ? 'Single' : 'Annual'} Quote (₹)
              </Label>
              <Input
                id="jr-quote"
                type="number"
                min={500}
                step={100}
                value={offlinePremium}
                onChange={(e) => setOfflinePremium(Number(e.target.value) || 0)}
                className="h-9 text-sm font-semibold"
              />
              <p className="text-[11px] text-muted-foreground">
                Illustrative default — paste your actual LIC quote to compute exact {pptType === 'single' ? '3.0%' : '7.5%'} online rebate &amp; modal loading.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1 print-hide">
              <Button type="button" variant="outline" size="sm" onClick={handleReset} className="gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleShare} className="gap-1.5">
                <Share2 className="h-3.5 w-3.5" />
                {copied ? 'Copied!' : 'Copy Quote'}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => window.print()} className="gap-1.5">
                <Printer className="h-3.5 w-3.5" />
                Print
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="lg:col-span-7 space-y-4">
          <Alert className="border-sky-300 bg-sky-50/70 dark:bg-sky-950/30">
            <Info className="h-4 w-4 text-sky-700 dark:text-sky-300" />
            <AlertTitle className="text-sm text-sky-900 dark:text-sky-100">
              Pure Risk Term — Not the Old Jeevan Rakshak (Plan 827) Endowment
            </AlertTitle>
            <AlertDescription className="text-xs text-sky-800 dark:text-sky-200">
              Plan 894 pays <strong>₹0 at maturity</strong> (zero bonus or return of premium). Use the input on the left
              for your exact quote from <code>licindia.in</code> or an authorized agent — I never invent LIC rate tables.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">
                  {pptType === 'single' ? 'Single Premium' : mode === 'half-yearly' ? 'Half-Yearly (×2)' : 'Annual Premium'}
                </p>
                <p className="text-lg sm:text-xl font-bold text-primary mt-0.5 tabular-nums">
                  {formatINR(result.installmentPremium)}
                </p>
                <p className="text-[10px] text-emerald-700 dark:text-emerald-300 font-medium mt-0.5">
                  0% GST · {channel === 'online' ? `${result.onlineRebatePct}% off` : 'Offline'}
                </p>
              </CardContent>
            </Card>

            <Card className="border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20">
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Online Rebate Saved</p>
                <p className="text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-0.5 tabular-nums">
                  {formatINR(
                    channel === 'online'
                      ? result.onlineRebateSavingsTotal
                      : Math.round(offlinePremium * (pptType === 'single' ? 0.03 : 0.075)) *
                        (pptType === 'single' ? 1 : result.pptYears)
                  )}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {channel === 'online' ? 'Already applied!' : 'Available if bought online'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Day-1 Death Cover</p>
                <p className="text-lg sm:text-xl font-bold mt-0.5 tabular-nums">
                  {formatLakhs(result.effectiveDay1DeathBenefit)}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Floor: {pptType === 'single' ? '125% SP' : '7× AP'} ({formatLakhs(result.deathMultipleFloor)})
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3.5">
                <p className="text-[11px] font-medium text-muted-foreground">Total Paid ({result.pptYears}Y)</p>
                <p className="text-lg sm:text-xl font-bold mt-0.5 tabular-nums">
                  {formatINR(result.totalPremiumsPaid)}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Cover ends age {result.maturityAge} (max 60)
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-muted/30">
            <CardContent className="p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">
                    URPV:{' '}
                    {result.urpvMinYearsPaid === null
                      ? '₹0 (Regular)'
                      : result.urpvMinYearsPaid === 0
                        ? 'Anytime (Single)'
                        : 'After 3 full yrs'}
                  </span>
                  <span className="text-muted-foreground">No cash surrender value on Regular.</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">
                    Accident Rider: {result.riderAllowed ? `Up to ${formatLakhs(result.riderMaxSaBy3xRule)}` : 'Not allowed'}
                  </span>
                  <span className="text-muted-foreground">
                    {result.riderAllowed
                      ? `512B203V03 · max ${formatINR(result.riderMaxAnnualPremium)}/yr (30% cap)`
                      : 'Unavailable on Single Premium.'}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">12-Mo Suicide: 80%</span>
                  <span className="text-muted-foreground">
                    ~{formatINR(result.suicidePayoutWithin12m)} on Yr-1 base (excl. taxes).
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="savings" className="w-full">
            <TabsList className="grid grid-cols-2 w-full h-auto">
              <TabsTrigger value="savings" className="text-xs py-2">
                Online vs Offline Cost
              </TabsTrigger>
              <TabsTrigger value="installments" className="text-xs py-2">
                Installment Gate Check
              </TabsTrigger>
            </TabsList>

            <TabsContent value="savings">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm sm:text-base">
                    Total {result.pptYears}-Year Outlay: Online vs Offline vs Pre-2025 GST
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Buying direct on <code>licindia.in</code> saves {pptType === 'single' ? '3.0%' : '7.5%'} off offline
                    rates, plus 0% GST saves {formatINR(result.old18GstSavedTotal)} vs pre-Sep 2025 18% GST.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[240px] w-full">
                    {mounted ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                          <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                          <Tooltip formatter={(val: number) => [formatINR(val), 'Total Outlay']} />
                          <Bar dataKey="Total" fill="#0f766e" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full w-full rounded-md bg-muted/40 animate-pulse" />
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="installments">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm sm:text-base">
                    Death Benefit Installment Minimum Check ({formatLakhs(result.effectiveDay1DeathBenefit)})
                  </CardTitle>
                  <CardDescription className="text-xs">
                    On ₹5L–₹10L policies, longer payout windows can fall below LIC&apos;s minimum installment threshold —
                    forcing a lump-sum payout instead.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <fieldset className="space-y-1.5">
                      <legend className="text-xs font-medium">Duration</legend>
                      <div className="grid grid-cols-3 gap-1.5">
                        {INST_YEARS.map((y) => (
                          <Button
                            key={y}
                            type="button"
                            size="sm"
                            variant={instYears === y ? 'default' : 'outline'}
                            className="min-h-[38px] text-xs"
                            onClick={() => setInstYears(y)}
                          >
                            {y} yrs
                          </Button>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset className="space-y-1.5">
                      <legend className="text-xs font-medium">Frequency</legend>
                      <div className="grid grid-cols-2 gap-1.5">
                        {INST_FREQS.map((f) => (
                          <Button
                            key={f.id}
                            type="button"
                            size="sm"
                            variant={instFreq === f.id ? 'default' : 'outline'}
                            className="min-h-[38px] text-xs"
                            onClick={() => setInstFreq(f.id)}
                          >
                            {f.label}
                          </Button>
                        ))}
                      </div>
                    </fieldset>
                  </div>

                  <div className="rounded-lg border p-3.5 bg-muted/30 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-muted-foreground block">Principal / Installment</span>
                      <span className="text-base font-bold tabular-nums">
                        {formatINR(result.installmentResult.principalPerInstallment)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">LIC Minimum Required</span>
                      <span className="text-base font-bold tabular-nums">
                        {formatINR(JR_INSTALLMENT_MIN[instFreq])}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Eligibility</span>
                      <span
                        className={`text-sm font-bold ${
                          result.installmentResult.eligible ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'
                        }`}
                      >
                        {result.installmentResult.eligible ? 'Eligible' : 'Forced Lump Sum'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
