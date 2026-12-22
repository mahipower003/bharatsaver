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
  HeartHandshake,
  Info,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  calculateNewJeevanSathi,
  getAllowedTermsForOption,
  JEEVAN_SATHI_MIN_ENTRY_AGE,
  JEEVAN_SATHI_MIN_SA,
  JEEVAN_SATHI_OPTION_RULES,
  JEEVAN_SATHI_SA_STEP,
  type JeevanSathiOption,
  type JeevanSathiTerm,
} from '@/lib/lic-new-jeevan-sathi';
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

export function LicNewJeevanSathiCalculator() {
  const [option, setOption] = useState<JeevanSathiOption>('II');
  const [primaryAge, setPrimaryAge] = useState<number>(30);
  const [spouseAge, setSpouseAge] = useState<number>(28);
  const [policyTerm, setPolicyTerm] = useState<JeevanSathiTerm>(15);
  const [sumAssured, setSumAssured] = useState<number>(1000000);
  const [useQuotedPremium, setUseQuotedPremium] = useState<boolean>(false);
  const [quotedPremiumInput, setQuotedPremiumInput] = useState<number>(480000);
  const [deathScenarioYear, setDeathScenarioYear] = useState<number>(7);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const allowedTerms = getAllowedTermsForOption(option);
  const maxEntryForOption = JEEVAN_SATHI_OPTION_RULES[option].maxEntryAge;

  const handleOptionChange = (nextOption: JeevanSathiOption) => {
    setOption(nextOption);
    const nextTerms = getAllowedTermsForOption(nextOption);
    if (!nextTerms.includes(policyTerm)) {
      const fallback = nextTerms[nextTerms.length - 1];
      setPolicyTerm(fallback);
      setDeathScenarioYear((yr) => Math.min(yr, fallback));
    }
    const maxAge = JEEVAN_SATHI_OPTION_RULES[nextOption].maxEntryAge;
    if (primaryAge > maxAge) setPrimaryAge(maxAge);
    if (spouseAge > maxAge) setSpouseAge(maxAge);
  };

  const result = useMemo(
    () =>
      calculateNewJeevanSathi({
        option,
        primaryAge,
        spouseAge,
        policyTerm,
        sumAssured,
        quotedSinglePremium: useQuotedPremium ? quotedPremiumInput : null,
        startYear: 2026,
      }),
    [option, primaryAge, spouseAge, policyTerm, sumAssured, useQuotedPremium, quotedPremiumInput]
  );

  const clampedScenarioYear = Math.max(1, Math.min(result.policyTerm, deathScenarioYear));
  const scenarioRow = result.yearlySchedule[clampedScenarioYear - 1] ?? result.yearlySchedule[0];

  const handleReset = () => {
    setOption('II');
    setPrimaryAge(30);
    setSpouseAge(28);
    setPolicyTerm(15);
    setSumAssured(1000000);
    setUseQuotedPremium(false);
    setQuotedPremiumInput(480000);
    setDeathScenarioYear(7);
  };

  const handleExportCsv = () => {
    const headers = [
      'Policy Year',
      'Calendar Year',
      'Primary Age',
      'Spouse Age',
      'GA Added (INR)',
      'Accrued GA (INR)',
      'Maturity at End (INR)',
      'GSV Base %',
      'GSV Floor Excl. GA (INR)',
      'First Death Payout (INR)',
      'Second Death Total (INR)',
      'Simultaneous Death Total (INR)',
    ];
    const rows = result.yearlySchedule.map((r) => [
      r.policyYear,
      r.calendarYear,
      r.primaryAge,
      r.spouseAge,
      r.gaAddedThisYear,
      r.accruedGa,
      r.maturityValueAtEnd,
      `${r.gsvBasePct}%`,
      r.gsvFloorExclGa,
      r.firstDeathPayout,
      r.secondDeathTotal,
      r.simultaneousDeathTotal,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-new-jeevan-sathi-888-opt${result.option}-${result.policyTerm}yr.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const summary = [
      `LIC New Jeevan Sathi – Single Premium (Plan 888, UIN: 512N393V01)`,
      `Option ${result.option} | Ages: ${result.primaryAge} & ${result.spouseAge} yrs | Term: ${result.policyTerm} yrs`,
      `Basic Sum Assured: ${formatINR(result.sumAssured)} | Single Premium (${result.isIllustrativePremium ? 'Illustrative' : 'LIC Quote'}, 0% GST): ${formatINR(result.quotedSinglePremium)}`,
      `Guaranteed Additions (₹70/₹1,000/yr): ${formatINR(result.totalGuaranteedAdditions)}`,
      `Guaranteed Maturity (Yr ${result.policyTerm}): ${formatINR(result.maturityBenefit)} | Pre-Tax IRR: ${result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}%` : '—'}`,
      `1st Death Cover: ${formatINR(result.firstDeathPayout)} (${result.coverToPremiumMultiple}× SP)`,
      `10(10D) Tax Status: ${result.likely1010DExempt ? 'Likely Exempt (check CA)' : 'Likely Taxable — fails 10× or ₹5L rule'}`,
      `Calculator: https://bharatsaver.com/en/lic-new-jeevan-sathi-calculator`,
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
      { stage: 'Single Premium', Paid: result.quotedSinglePremium, Value: 0 },
      { stage: 'GSV Floor (Y4+)', Paid: 0, Value: result.gsvYear4PlusFloor },
      { stage: `Maturity (Y${result.policyTerm})`, Paid: 0, Value: result.maturityBenefit },
      { stage: `GA Portion`, Paid: 0, Value: result.totalGuaranteedAdditions },
    ],
    [result]
  );

  return (
    <div id="top" className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <Badge variant="outline" className="border-indigo-300 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200">
          Joint-Life (Married Couples)
        </Badge>
        <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          0% GST (eff. 22 Sep 2025)
        </Badge>
        <Badge variant="outline">Plan 888 · UIN: 512N393V01 · Launched 1 Jun 2026</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Input Panel */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Calculator className="h-5 w-5 text-primary shrink-0" />
              New Jeevan Sathi 888 Inputs
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Exact Guaranteed Additions (₹70/₹1,000/yr) · Min Basic SA ₹3,00,000
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Option I vs Option II */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Death Benefit Option (Fixed at Inception)</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['I', 'II'] as JeevanSathiOption[]).map((opt) => (
                  <Button
                    key={opt}
                    type="button"
                    size="sm"
                    variant={option === opt ? 'default' : 'outline'}
                    className="h-auto py-2.5 px-2 text-xs flex flex-col gap-0.5"
                    onClick={() => handleOptionChange(opt)}
                    aria-pressed={option === opt}
                  >
                    <span className="font-semibold">Option {opt}</span>
                    <span className="text-[10px] opacity-85 leading-tight text-center">
                      {opt === 'I' ? '1.25× SP or SA · Ages 18–60' : '10× SP Cover · Ages 18–35'}
                    </span>
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* Primary & Spouse Ages */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <Label htmlFor="njs-primary-age" className="text-xs sm:text-sm font-medium">
                    Primary Age (18–{maxEntryForOption})
                  </Label>
                  <Input
                    id="njs-primary-age"
                    type="number"
                    min={JEEVAN_SATHI_MIN_ENTRY_AGE}
                    max={maxEntryForOption}
                    value={primaryAge}
                    onChange={(e) => setPrimaryAge(Number(e.target.value) || 18)}
                    className="h-8 w-16 text-right text-xs"
                  />
                </div>
                <Slider
                  aria-label="Primary life assured entry age"
                  min={JEEVAN_SATHI_MIN_ENTRY_AGE}
                  max={maxEntryForOption}
                  step={1}
                  value={[Math.min(maxEntryForOption, Math.max(JEEVAN_SATHI_MIN_ENTRY_AGE, primaryAge))]}
                  onValueChange={(v) => setPrimaryAge(v[0])}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <Label htmlFor="njs-spouse-age" className="text-xs sm:text-sm font-medium">
                    Spouse Age (18–{maxEntryForOption})
                  </Label>
                  <Input
                    id="njs-spouse-age"
                    type="number"
                    min={JEEVAN_SATHI_MIN_ENTRY_AGE}
                    max={maxEntryForOption}
                    value={spouseAge}
                    onChange={(e) => setSpouseAge(Number(e.target.value) || 18)}
                    className="h-8 w-16 text-right text-xs"
                  />
                </div>
                <Slider
                  aria-label="Spouse entry age"
                  min={JEEVAN_SATHI_MIN_ENTRY_AGE}
                  max={maxEntryForOption}
                  step={1}
                  value={[Math.min(maxEntryForOption, Math.max(JEEVAN_SATHI_MIN_ENTRY_AGE, spouseAge))]}
                  onValueChange={(v) => setSpouseAge(v[0])}
                />
              </div>
            </div>

            {/* Policy Term */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">
                Policy Term ({option === 'I' ? '10, 15, 20, or 25 yrs' : '10 or 15 yrs'})
              </legend>
              <div className="flex flex-wrap gap-2">
                {allowedTerms.map((term) => (
                  <Button
                    key={term}
                    type="button"
                    size="sm"
                    variant={policyTerm === term ? 'default' : 'outline'}
                    className="min-w-[68px] h-10 text-xs sm:text-sm"
                    onClick={() => {
                      setPolicyTerm(term);
                      setDeathScenarioYear((yr) => Math.min(yr, term));
                    }}
                    aria-pressed={policyTerm === term}
                  >
                    {term} Yrs
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* Basic Sum Assured */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="njs-sa" className="text-sm font-medium">
                  Basic Sum Assured (₹)
                </Label>
                <span className="text-xs text-muted-foreground">Min ₹3L · step ₹25k</span>
              </div>
              <Input
                id="njs-sa"
                type="number"
                min={JEEVAN_SATHI_MIN_SA}
                step={JEEVAN_SATHI_SA_STEP}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || JEEVAN_SATHI_MIN_SA)}
                className="text-base font-semibold"
              />
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SA.map((amt) => (
                  <Button
                    key={amt}
                    type="button"
                    size="sm"
                    variant={sumAssured === amt ? 'secondary' : 'outline'}
                    className="h-9 px-2.5 text-xs min-w-[48px]"
                    onClick={() => setSumAssured(amt)}
                  >
                    {formatLakhs(amt)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Quoted Single Premium Override */}
            <div className="rounded-lg border bg-muted/30 p-3 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <Checkbox
                  id="njs-use-quote"
                  checked={useQuotedPremium}
                  onCheckedChange={(checked) => setUseQuotedPremium(checked === true)}
                  className="mt-0.5"
                />
                <Label htmlFor="njs-use-quote" className="text-xs sm:text-sm font-medium leading-snug cursor-pointer">
                  Enter my official LIC quoted Single Premium (recommended for exact IRR &amp; 10(10D))
                </Label>
              </div>
              {useQuotedPremium ? (
                <div className="space-y-1">
                  <Label htmlFor="njs-quoted-sp" className="text-xs text-muted-foreground">
                    LIC Quoted Single Premium (excl. GST, ₹)
                  </Label>
                  <Input
                    id="njs-quoted-sp"
                    type="number"
                    min={10000}
                    step={1000}
                    value={quotedPremiumInput}
                    onChange={(e) => setQuotedPremiumInput(Number(e.target.value) || 0)}
                    className="text-sm font-semibold"
                  />
                </div>
              ) : (
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Unchecked: uses a round <strong>illustrative 100% of Basic SA</strong> placeholder
                  ({formatINR(result.sumAssured)}) because LIC&apos;s age-pair Green Book table is not publicly itemized.
                  Guaranteed Additions &amp; Maturity stay 100% exact regardless!
                </p>
              )}
            </div>

            {/* Reset */}
            <Button type="button" variant="ghost" size="sm" onClick={handleReset} className="w-full gap-1.5 text-xs">
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Calculator
            </Button>
          </CardContent>
        </Card>

        {/* Results Panel */}
        <div className="lg:col-span-7 space-y-4">
          {!result.isEligible && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle className="text-sm font-semibold">Eligibility Check — Adjustment Needed</AlertTitle>
              <AlertDescription className="text-xs space-y-1 mt-1">
                {result.eligibilityIssues.map((issue) => (
                  <p key={issue}>• {issue}</p>
                ))}
              </AlertDescription>
            </Alert>
          )}

          {/* Option I vs Option II Tax Alert */}
          <Alert
            className={
              result.likely1010DExempt
                ? 'border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30'
                : 'border-amber-300 bg-amber-50/80 dark:bg-amber-950/30'
            }
          >
            {result.likely1010DExempt ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-700 dark:text-amber-400" />
            )}
            <AlertTitle className="text-xs sm:text-sm font-semibold">
              {result.likely1010DExempt
                ? 'Likely Section 10(10D) Tax-Free (Verify Aggregate ₹5L Cap with CA)'
                : 'Section 10(10D) Alert — Maturity Gain Likely Taxable'}
            </AlertTitle>
            <AlertDescription className="text-xs leading-relaxed mt-1">
              {result.option === 'I' ? (
                <>
                  <strong>Option I</strong> pays only <strong>{result.coverToPremiumMultiple}×</strong> single premium
                  on death (below the mandatory <strong>10×</strong> single-premium risk-cover test). Net maturity gain
                  above your single premium is taxed at your income tax slab rate
                  {result.estimatedTdsIfTaxable > 0
                    ? ` (est. ${formatINR(result.estimatedTdsIfTaxable)} TDS @ 2% u/s 194DA)`
                    : ''}.
                </>
              ) : result.passesFiveLakhCap ? (
                <>
                  <strong>Option II</strong> provides <strong>10× Single Premium</strong> risk cover and your{' '}
                  {formatINR(result.quotedSinglePremium)} premium stays within the{' '}
                  <strong>₹5,00,000</strong> annual non-ULIP aggregate cap (assuming no other post-1 Apr 2023 traditional
                  policies pushed you over ₹5L this financial year).
                </>
              ) : (
                <>
                  <strong>Option II</strong> clears the 10× risk-cover test, but your single premium of{' '}
                  <strong>{formatINR(result.quotedSinglePremium)}</strong> exceeds the{' '}
                  <strong>₹5,00,000</strong> FY aggregate non-ULIP cap (for policies issued on/after 1 Apr 2023). Net
                  maturity gain is taxable at slab rate (est. {formatINR(result.estimatedTdsIfTaxable)} TDS u/s 194DA).
                </>
              )}
            </AlertDescription>
          </Alert>

          {/* Primary KPI Summary */}
          <Card className="border-primary/20">
            <CardContent className="pt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Guaranteed Additions ({result.policyTerm} yrs)
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.totalGuaranteedAdditions)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {formatINR(result.gaPerYear)}/yr (₹70/₹1k SA)
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    1st Death Cover (Option {result.option})
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.firstDeathPayout)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {result.coverToPremiumMultiple}× single premium · policy continues
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    GSV Base Floor (Yr 4+)
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.gsvYear4PlusFloor)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    90% SP (+ GA surrender value)
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-primary/10 border border-primary/25 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wide font-semibold text-muted-foreground">
                    Guaranteed Maturity (Yr {result.policyTerm} · {result.maturityYear})
                    {result.isIllustrativePremium ? ' · Illustrative IRR ' : ' · Pre-Tax IRR '}
                    <span className="text-foreground">
                      {result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}% p.a.` : '—'}
                    </span>
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-primary">
                    {formatINR(result.maturityBenefit)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Exact contractual: {formatINR(result.sumAssured)} SA + {formatINR(result.totalGuaranteedAdditions)} GA
                  </p>
                </div>
                <div className="sm:text-right text-xs text-muted-foreground">
                  <p className="font-medium text-emerald-700 dark:text-emerald-400">
                    Saves ~{formatINR(result.historicalRule324cGstSavings)} vs old 4.5% GST
                  </p>
                  <p>
                    {result.isIllustrativePremium ? 'Placeholder SP: ' : 'Your LIC Quote SP: '}
                    {formatINR(result.quotedSinglePremium)}
                  </p>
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

          {/* Interactive Tabs */}
          <Card>
            <CardContent className="pt-4">
              <Tabs defaultValue="deaths" className="w-full">
                <TabsList className="grid w-full grid-cols-4 h-auto">
                  <TabsTrigger value="deaths" className="text-[11px] sm:text-sm py-2 px-1">
                    Joint Deaths
                  </TabsTrigger>
                  <TabsTrigger value="chart" className="text-[11px] sm:text-sm py-2 px-1">
                    Chart
                  </TabsTrigger>
                  <TabsTrigger value="surrender" className="text-[11px] sm:text-sm py-2 px-1">
                    Surrender
                  </TabsTrigger>
                  <TabsTrigger value="schedule" className="text-[11px] sm:text-sm py-2 px-1">
                    Yearly Table
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="deaths" className="pt-3 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg border bg-muted/30 p-3">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
                      <HeartHandshake className="h-4 w-4 text-primary shrink-0" />
                      <span>Simulate Claim in Policy Year {clampedScenarioYear} ({scenarioRow.calendarYear})</span>
                    </div>
                    <div className="w-full sm:w-44">
                      <Slider
                        aria-label="Simulate death claim policy year"
                        min={1}
                        max={result.policyTerm}
                        step={1}
                        value={[clampedScenarioYear]}
                        onValueChange={(v) => setDeathScenarioYear(v[0])}
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/40">
                          <TableHead>Event (Yr {clampedScenarioYear})</TableHead>
                          <TableHead>Policy Status</TableHead>
                          <TableHead className="text-right">Illustrative Payout</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs sm:text-sm">
                        <TableRow>
                          <TableCell className="font-medium">First Death (Either Spouse)</TableCell>
                          <TableCell className="text-muted-foreground">Continues; no new premiums</TableCell>
                          <TableCell className="text-right font-semibold">{formatINR(scenarioRow.firstDeathPayout)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Second Death (Surviving Spouse)</TableCell>
                          <TableCell className="text-muted-foreground">Base + {formatINR(scenarioRow.accruedGa)} GA · Ends</TableCell>
                          <TableCell className="text-right font-semibold">{formatINR(scenarioRow.secondDeathTotal)}</TableCell>
                        </TableRow>
                        <TableRow className="bg-primary/5">
                          <TableCell className="font-bold">Simultaneous Death</TableCell>
                          <TableCell className="text-muted-foreground">Both entitlements paid · Ends</TableCell>
                          <TableCell className="text-right font-bold text-primary">
                            {formatINR(scenarioRow.simultaneousDeathTotal)}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>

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
                          <Bar dataKey="Value" fill="#0f766e" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                        Loading comparison chart…
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="surrender" className="pt-3 space-y-2">
                  <div className="overflow-x-auto rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/40">
                          <TableHead>Policy Year</TableHead>
                          <TableHead>GSV % of Single Premium</TableHead>
                          <TableHead className="text-right">Base Floor (Excl. GA SV)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs sm:text-sm">
                        <TableRow>
                          <TableCell className="font-medium">Years 1 to 3</TableCell>
                          <TableCell>75% of Single Premium</TableCell>
                          <TableCell className="text-right font-semibold">{formatINR(result.gsvYears1to3Floor)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Year 4 to {result.policyTerm - 1}</TableCell>
                          <TableCell>90% of Single Premium</TableCell>
                          <TableCell className="text-right font-semibold">{formatINR(result.gsvYear4PlusFloor)}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Actual surrender pays the <strong>higher of GSV (above + surrender value of accrued GA) or SSV</strong>.
                    LIC&apos;s GA surrender factor table is plan-specific; check your policy bond or run an exit check in
                    our LIC Surrender Value Calculator.
                  </p>
                </TabsContent>

                <TabsContent value="schedule" className="pt-3">
                  <div className="max-h-[340px] overflow-auto rounded-lg border">
                    <Table>
                      <TableHeader className="sticky top-0 bg-muted/95 backdrop-blur">
                        <TableRow>
                          <TableHead className="whitespace-nowrap">Yr</TableHead>
                          <TableHead className="whitespace-nowrap">Ages</TableHead>
                          <TableHead className="text-right whitespace-nowrap">GA Added</TableHead>
                          <TableHead className="text-right whitespace-nowrap">Accrued GA</TableHead>
                          <TableHead className="text-right whitespace-nowrap">GSV Floor</TableHead>
                          <TableHead className="text-right whitespace-nowrap">Maturity</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs">
                        {result.yearlySchedule.map((row) => (
                          <TableRow
                            key={row.policyYear}
                            className={row.maturityValueAtEnd > 0 ? 'bg-emerald-50/70 dark:bg-emerald-950/20 font-medium' : ''}
                          >
                            <TableCell>{row.policyYear}</TableCell>
                            <TableCell className="whitespace-nowrap">
                              {row.primaryAge}/{row.spouseAge}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              {formatINR(row.gaAddedThisYear)}
                            </TableCell>
                            <TableCell className="text-right">{formatINR(row.accruedGa)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              {formatINR(row.gsvFloorExclGa)}
                            </TableCell>
                            <TableCell className="text-right text-emerald-700 dark:text-emerald-400">
                              {row.maturityValueAtEnd > 0 ? formatINR(row.maturityValueAtEnd) : '—'}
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
              Honest Scope — No Fabricated Green Book Rates
            </AlertTitle>
            <AlertDescription className="text-xs leading-relaxed text-muted-foreground">
              LIC&apos;s joint-life (Primary × Spouse age) Single Premium matrix for Plan 888 is proprietary and not
              fully published online. Rather than guessing fake rates, this calculator locks in <strong>exact</strong>{' '}
              contractual Guaranteed Additions (₹70/₹1,000 SA/yr), Maturity, Death multiples, GSV base floors (75%/90%),
              and 10(10D) checks — just paste your official LIC quote to see your real IRR.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
