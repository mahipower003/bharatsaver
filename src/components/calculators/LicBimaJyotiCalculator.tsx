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
  BIMA_JYOTI_TERMS,
  BIMA_JYOTI_VERSIONS,
  calculateBimaJyoti,
  type BimaJyotiMode,
  type BimaJyotiTerm,
  type BimaJyotiVersion,
} from '@/lib/lic-bima-jyoti';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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

const formatINR = (val: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));

const formatLakhs = (val: number) => {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2).replace(/\.00$/, '')}Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  if (val >= 1000) return `₹${Math.round(val / 1000)}k`;
  return `₹${val}`;
};

export function LicBimaJyotiCalculator() {
  const [version, setVersion] = useState<BimaJyotiVersion>('890');
  const [entryAge, setEntryAge] = useState<number>(30);
  const [policyTerm, setPolicyTerm] = useState<BimaJyotiTerm>(20);
  const [sumAssured, setSumAssured] = useState<number>(1000000);
  const [paymentMode, setPaymentMode] = useState<BimaJyotiMode>('yearly');
  const [useQuote, setUseQuote] = useState<boolean>(false);
  const [quotedPremium, setQuotedPremium] = useState<number>(83400);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cfg = BIMA_JYOTI_VERSIONS[version];
  const quickSa = version === '860' ? [100000, 300000, 500000, 1000000, 2500000] : [125000, 300000, 500000, 1000000, 2500000];

  const handleVersionChange = (next: BimaJyotiVersion) => {
    setVersion(next);
    const minNext = BIMA_JYOTI_VERSIONS[next].minSa;
    if (sumAssured < minNext) setSumAssured(minNext);
  };

  const result = useMemo(
    () =>
      calculateBimaJyoti({
        version,
        entryAge,
        policyTerm,
        sumAssured,
        mode: paymentMode,
        quotedAnnualPremium: useQuote ? quotedPremium : null,
        startYear: 2026,
      }),
    [version, entryAge, policyTerm, sumAssured, paymentMode, useQuote, quotedPremium]
  );

  const handleReset = () => {
    setVersion('890');
    setEntryAge(30);
    setPolicyTerm(20);
    setSumAssured(1000000);
    setPaymentMode('yearly');
    setUseQuote(false);
    setQuotedPremium(83400);
  };

  const handleExportCsv = () => {
    const headers = [
      'Policy Year',
      'Calendar Year',
      'Age',
      'Premium Paid (INR)',
      'Cumulative Paid (INR)',
      'GA Added (INR)',
      'Accrued GA (INR)',
      'Death Benefit (INR)',
      'Maturity Payout (INR)',
    ];
    const rows = result.yearlySchedule.map((r) => [
      r.policyYear,
      r.calendarYear,
      r.age,
      r.premiumPaid,
      r.cumulativePremium,
      r.gaAddedThisYear,
      r.accruedGa,
      r.deathBenefitIfClaimHere,
      r.maturityPayout,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-bima-jyoti-${result.version}-pt${result.policyTerm}-ppt${result.ppt}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const summary = [
      `LIC ${result.version === '890' ? 'New ' : ''}Bima Jyoti (Plan ${result.version}, UIN: ${result.uin})`,
      `Age: ${result.entryAge} yrs | PT: ${result.policyTerm} yrs | PPT: ${result.ppt} yrs | Mode: ${result.mode}`,
      `Basic SA: ${formatINR(result.sumAssured)} | Annualized Prem. (0% GST): ${formatINR(result.annualizedPremium)}/yr`,
      `Total Guaranteed Additions: ${formatINR(result.totalGuaranteedAdditions)} (${result.gaModel === 'pct_cum_ap' ? `6% cum. AP · ${result.gaMultiplier890}×` : '₹50/₹1k SA/yr'})`,
      `Guaranteed Maturity (Yr ${result.policyTerm}): ${formatINR(result.maturityBenefit)} | Pre-Tax IRR: ${result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}%` : '—'}`,
      `10(10D): ${result.annualPremiumToSaPct}% of SA (${result.likely1010DExempt ? 'Likely Exempt — check CA' : 'Check 10% / ₹5L limit'})`,
      `Calculator: https://bharatsaver.com/en/lic-bima-jyoti-calculator`,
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
      { stage: 'Total Paid', Paid: result.totalPremiumsPaid, Value: 0 },
      { stage: 'Total GA', Paid: 0, Value: result.totalGuaranteedAdditions },
      { stage: `Maturity (Y${result.policyTerm})`, Paid: 0, Value: result.maturityBenefit },
      { stage: 'Death SA', Paid: 0, Value: result.sumAssuredOnDeath },
    ],
    [result]
  );

  return (
    <div id="top" className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <Badge
          variant="outline"
          className={
            version === '890'
              ? 'border-indigo-300 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200'
              : 'border-amber-300 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
          }
        >
          {cfg.status}
        </Badge>
        <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          0% GST (eff. 22 Sep 2025)
        </Badge>
        <Badge variant="outline">Plan {cfg.version} · UIN: {cfg.uin}</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs */}
        <Card className="lg:col-span-5 border-primary/25 shadow-sm">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Calculator className="h-5 w-5 text-primary shrink-0" />
              Bima Jyoti Inputs
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              {version === '890'
                ? 'Active Plan 890: 6% cumulative AP Guaranteed Additions'
                : `Legacy Plan ${version}: ₹50 per ₹1,000 Basic SA per year`}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Version Switcher */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Policy Version / Table No.</legend>
              <div className="grid grid-cols-3 gap-1.5">
                {(['890', '760', '860'] as BimaJyotiVersion[]).map((v) => (
                  <Button
                    key={v}
                    type="button"
                    size="sm"
                    variant={version === v ? 'default' : 'outline'}
                    className="h-auto py-2 px-1 text-[11px] flex flex-col gap-0.5"
                    onClick={() => handleVersionChange(v)}
                    aria-pressed={version === v}
                  >
                    <span className="font-semibold">Plan {v}</span>
                    <span className="text-[9px] opacity-85">
                      {v === '890' ? 'Active · 6%' : v === '760' ? 'Legacy · ₹50' : 'Old · ₹50'}
                    </span>
                  </Button>
                ))}
              </div>
            </fieldset>

            {/* Basic Sum Assured */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="bj-sa" className="text-sm font-medium">
                  Basic Sum Assured (₹)
                </Label>
                <span className="text-xs text-muted-foreground">
                  Min {formatLakhs(cfg.minSa)} · step ₹25k
                </span>
              </div>
              <Input
                id="bj-sa"
                type="number"
                min={cfg.minSa}
                step={25000}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || cfg.minSa)}
                className="text-base font-semibold"
              />
              <div className="flex flex-wrap gap-1.5">
                {quickSa.map((preset) => (
                  <Button
                    key={preset}
                    type="button"
                    size="sm"
                    variant={sumAssured === preset ? 'secondary' : 'outline'}
                    className="h-9 px-2.5 text-xs min-w-[48px]"
                    onClick={() => setSumAssured(preset)}
                  >
                    {formatLakhs(preset)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Policy Term & Entry Age */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="bj-term" className="text-sm font-medium">Policy Term (PPT = Term − 5)</Label>
                <Select
                  value={String(policyTerm)}
                  onValueChange={(v) => setPolicyTerm(Number(v) as BimaJyotiTerm)}
                >
                  <SelectTrigger id="bj-term">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BIMA_JYOTI_TERMS.map((t) => (
                      <SelectItem key={t} value={String(t)}>
                        {t} Yrs (Pay {t - 5} Yrs)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bj-age" className="text-sm font-medium">
                  Entry Age ({cfg.minEntryAgeLabel}–60)
                </Label>
                <Input
                  id="bj-age"
                  type="number"
                  min={0}
                  max={60}
                  value={entryAge}
                  onChange={(e) => setEntryAge(Number(e.target.value) || 0)}
                />
              </div>
            </div>

            {/* Payment Mode */}
            <div className="space-y-1.5">
              <Label htmlFor="bj-mode" className="text-sm font-medium">Premium Payment Mode</Label>
              <Select value={paymentMode} onValueChange={(v) => setPaymentMode(v as BimaJyotiMode)}>
                <SelectTrigger id="bj-mode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yearly">Yearly</SelectItem>
                  <SelectItem value="half-yearly">Half-Yearly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="monthly">Monthly (NACH)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Official Quote Override */}
            <div className="rounded-lg border bg-muted/30 p-3 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <Checkbox
                  id="bj-use-quote"
                  checked={useQuote}
                  onCheckedChange={(checked) => setUseQuote(checked === true)}
                  className="mt-0.5"
                />
                <Label htmlFor="bj-use-quote" className="text-xs sm:text-sm font-medium leading-snug cursor-pointer">
                  Enter my official LIC quoted Annualized Premium (exact GA &amp; IRR)
                </Label>
              </div>
              {useQuote ? (
                <div className="space-y-1">
                  <Label htmlFor="bj-quoted-ap" className="text-xs text-muted-foreground">
                    Annualized Premium (excl. GST, ₹/yr)
                  </Label>
                  <Input
                    id="bj-quoted-ap"
                    type="number"
                    min={5000}
                    step={500}
                    value={quotedPremium}
                    onChange={(e) => setQuotedPremium(Number(e.target.value) || 0)}
                    className="text-sm font-semibold"
                  />
                </div>
              ) : (
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {version === '890'
                    ? 'Uses an illustrative placeholder anchored at ₹83,400/yr for ₹10L SA (20Y/15PPT). Enter your exact LIC quote for true GA and IRR.'
                    : 'Uses legacy indicative tabular rates; for legacy 760/860 policies, enter your bond premium for exact IRR.'}
                </p>
              )}
            </div>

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
              <AlertTitle className="text-sm font-semibold">Eligibility Check</AlertTitle>
              <AlertDescription className="text-xs space-y-1 mt-1">
                {result.eligibilityIssues.map((msg) => (
                  <p key={msg}>• {msg}</p>
                ))}
              </AlertDescription>
            </Alert>
          )}

          {/* Dual 10(10D) Tax Alert */}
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
                : 'Section 10(10D) Warning — Check 10% SA or ₹5L Annual Cap'}
            </AlertTitle>
            <AlertDescription className="text-xs leading-relaxed mt-1">
              Annualized premium is <strong>{result.annualPremiumToSaPct}%</strong> of Basic SA
              {!result.passesTenPercentRule ? (
                <>
                  {' '}— <strong>above 10%</strong> (common on shorter 15Y/10PPT terms). Net gain is likely taxable at slab
                  rate (est. {formatINR(result.estimatedTdsIfTaxable)} TDS @ 2% u/s 194DA).
                </>
              ) : !result.passesFiveLakhCap ? (
                <>
                  {' '}— passes 10% SA, but crosses the <strong>₹5,00,000/FY</strong> aggregate non-ULIP cap (post-1 Apr
                  2023 policies). Est. {formatINR(result.estimatedTdsIfTaxable)} TDS u/s 194DA.
                </>
              ) : (
                <>
                  {' '}— within both the 10% SA limit and ₹5L FY non-ULIP cap (assuming no other post-1 Apr 2023
                  traditional policies push you over ₹5L).
                </>
              )}
            </AlertDescription>
          </Alert>

          {/* KPI Summary */}
          <Card className="border-primary/20">
            <CardContent className="pt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Installment ({result.mode})
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.installmentPremium)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    0% GST · {formatINR(result.totalPremiumsPaid)} ({result.ppt}y)
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Total Guaranteed Additions
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.totalGuaranteedAdditions)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {result.gaModel === 'pct_cum_ap'
                      ? `6% cum. AP (${result.gaMultiplier890?.toFixed(2)}×)`
                      : `₹50/₹1k SA × ${result.policyTerm} yrs`}
                  </p>
                </div>

                <div className="rounded-xl border bg-background p-3.5">
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Death Cover (Base SA)
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-foreground mt-1">
                    {formatINR(result.sumAssuredOnDeath)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    125% SA or 7× AP (+ GA)
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-primary/10 border border-primary/25 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wide font-semibold text-muted-foreground">
                    Guaranteed Maturity (Yr {result.policyTerm} · Age {result.maturityAge})
                    {result.isIllustrativePremium ? ' · Illustrative IRR ' : ' · Pre-Tax IRR '}
                    <span className="text-foreground">
                      {result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}% p.a.` : '—'}
                    </span>
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-primary">
                    {formatINR(result.maturityBenefit)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {formatINR(result.sumAssured)} SA + {formatINR(result.totalGuaranteedAdditions)} GA
                  </p>
                </div>
                <div className="sm:text-right text-xs text-muted-foreground">
                  <p className="font-medium text-emerald-700 dark:text-emerald-400">
                    Saves ~{formatINR(result.oldGstTotalSavings)} vs old GST
                  </p>
                  <p>{cfg.surrenderNote}</p>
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

          {/* Tabs */}
          <Card>
            <CardContent className="pt-4">
              <Tabs defaultValue="chart" className="w-full">
                <TabsList className="grid w-full grid-cols-3 h-auto">
                  <TabsTrigger value="chart" className="text-xs sm:text-sm py-2">Chart</TabsTrigger>
                  <TabsTrigger value="breakdown" className="text-xs sm:text-sm py-2">Breakdown</TabsTrigger>
                  <TabsTrigger value="schedule" className="text-xs sm:text-sm py-2">Yearly Table</TabsTrigger>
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

                <TabsContent value="breakdown" className="pt-3">
                  <div className="overflow-x-auto rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/40">
                          <TableHead>Component</TableHead>
                          <TableHead>Formula / Rule</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs sm:text-sm">
                        <TableRow>
                          <TableCell>Plan Version &amp; UIN</TableCell>
                          <TableCell className="text-muted-foreground">{cfg.status}</TableCell>
                          <TableCell className="text-right">{result.version} · {result.uin}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Total Paid ({result.ppt} yrs, 0% GST)</TableCell>
                          <TableCell className="text-muted-foreground">{result.isIllustrativePremium ? 'Placeholder AP' : 'Official Quote'}</TableCell>
                          <TableCell className="text-right">{formatINR(result.totalPremiumsPaid)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Basic Sum Assured</TableCell>
                          <TableCell className="text-muted-foreground">100% at maturity</TableCell>
                          <TableCell className="text-right">{formatINR(result.sumAssured)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Total Guaranteed Additions</TableCell>
                          <TableCell className="text-muted-foreground">
                            {result.gaModel === 'pct_cum_ap'
                              ? `6% cum. AP (${result.gaMultiplier890?.toFixed(2)}×)`
                              : `₹50/₹1k SA × ${result.policyTerm}`}
                          </TableCell>
                          <TableCell className="text-right">{formatINR(result.totalGuaranteedAdditions)}</TableCell>
                        </TableRow>
                        <TableRow className="bg-primary/5 font-bold">
                          <TableCell>Guaranteed Maturity Benefit</TableCell>
                          <TableCell className="text-emerald-700 font-normal">
                            IRR: {result.guaranteedIrrPct !== null ? `${result.guaranteedIrrPct}%` : '—'}
                          </TableCell>
                          <TableCell className="text-right text-primary">{formatINR(result.maturityBenefit)}</TableCell>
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
                          <TableHead className="text-right whitespace-nowrap">Paid</TableHead>
                          <TableHead className="text-right whitespace-nowrap">GA Added</TableHead>
                          <TableHead className="text-right whitespace-nowrap">Accrued GA</TableHead>
                          <TableHead className="text-right whitespace-nowrap">Maturity</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-xs">
                        {result.yearlySchedule.map((row) => (
                          <TableRow
                            key={row.policyYear}
                            className={row.maturityPayout > 0 ? 'bg-emerald-50/70 dark:bg-emerald-950/20 font-medium' : ''}
                          >
                            <TableCell>{row.policyYear}</TableCell>
                            <TableCell>{row.age}</TableCell>
                            <TableCell className="text-right">
                              {row.premiumPaid > 0 ? formatINR(row.premiumPaid) : '₹0'}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              {formatINR(row.gaAddedThisYear)}
                            </TableCell>
                            <TableCell className="text-right">{formatINR(row.accruedGa)}</TableCell>
                            <TableCell className="text-right text-emerald-700 dark:text-emerald-400">
                              {row.maturityPayout > 0 ? formatINR(row.maturityPayout) : '—'}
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
              Honest Scope &amp; Version Note
            </AlertTitle>
            <AlertDescription className="text-xs leading-relaxed text-muted-foreground">
              {version === '890'
                ? 'Active Plan 890 (UIN: 512N395V01) switched from flat ₹50/₹1,000 SA/yr to 6% cumulative Annualized Premiums paid. Paste your official LIC Benefit Illustration premium above for exact GA and pre-tax IRR.'
                : `Legacy Plan ${version} (UIN: ${cfg.uin}) uses exact ₹50/₹1,000 Basic SA/yr Guaranteed Additions. Existing bonds remain serviced; enter your policy bond premium for exact IRR.`}
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
