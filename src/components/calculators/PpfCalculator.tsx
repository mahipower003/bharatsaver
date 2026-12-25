'use client';

import { useState, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { Download, Landmark, Twitter, Printer, Info, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Dictionary } from '@/lib/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

type YearlyData = {
  year: number;
  calendarYear: number;
  openingBalance: number;
  invested: number;
  interest: number;
  closingBalance: number;
  totalInvestment: number;
  totalInterest: number;
};

type PpfCalculatorProps = {
  dictionary: Dictionary['ppf_calculator'];
};

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52s-.669-1.611-.916-2.207c-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
  </svg>
);

const YEARLY_CHIPS = [
  { label: '₹25K', value: 25000 },
  { label: '₹50K', value: 50000 },
  { label: '₹1L', value: 100000 },
  { label: '₹1.5L', value: 150000 },
];

const MONTHLY_CHIPS = [
  { label: '₹1K', value: 1000 },
  { label: '₹5K', value: 5000 },
  { label: '₹10K', value: 10000 },
  { label: '₹12.5K', value: 12500 },
];

function computePpfSchedule(annualInvestment: number, tenure: number, interestRate: number, beforeFifth: boolean) {
  const r = interestRate / 100;
  const startYear = new Date().getFullYear();
  let balance = 0;
  let totalInvestment = 0;
  let totalInterest = 0;
  const yearlyData: YearlyData[] = [];

  for (let year = 1; year <= tenure; year++) {
    const openingBalance = balance;
    totalInvestment += annualInvestment;
    // Depositing on/before Apr 5 earns full 12 months interest; after Apr 5 misses 1 month of interest on that year's deposit
    const interest = beforeFifth
      ? (openingBalance + annualInvestment) * r
      : openingBalance * r + annualInvestment * r * (11 / 12);
    totalInterest += interest;
    const closingBalance = openingBalance + annualInvestment + interest;
    balance = closingBalance;

    yearlyData.push({
      year,
      calendarYear: startYear + year,
      openingBalance,
      invested: annualInvestment,
      interest,
      closingBalance,
      totalInvestment,
      totalInterest,
    });
  }

  return { maturityValue: balance, totalInvestment, totalInterest, yearlyData };
}

function formatCurrency(value: number) {
  return value.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function PpfCalculator({ dictionary }: PpfCalculatorProps) {
  const pathname = usePathname();

  const [mode, setMode] = useState<'yearly' | 'monthly'>('yearly');
  const [inputAmount, setInputAmount] = useState<number>(150000);
  const [tenure, setTenure] = useState<number>(15);
  const [interestRate, setInterestRate] = useState<number>(7.1);
  const [beforeFifth, setBeforeFifth] = useState<boolean>(true);

  useEffect(() => {
    const searchParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
    const qInv = searchParams.get('investment');
    const qTen = searchParams.get('tenure');
    const qRate = searchParams.get('rate');
    const qMode = searchParams.get('mode');
    if (qMode === 'monthly' || qMode === 'yearly') setMode(qMode);
    if (qInv && !isNaN(Number(qInv)) && Number(qInv) > 0) setInputAmount(Number(qInv));
    if (qTen && !isNaN(Number(qTen))) setTenure(Math.max(15, Math.min(50, Number(qTen))));
    if (qRate && !isNaN(Number(qRate)) && Number(qRate) > 0) setInterestRate(Math.min(15, Number(qRate)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const annualInvestment = useMemo(() => {
    const raw = mode === 'monthly' ? inputAmount * 12 : inputAmount;
    return Math.max(500, Math.min(150000, raw || 500));
  }, [mode, inputAmount]);

  const effectiveRate = Math.max(0.1, Math.min(15, interestRate || 7.1));
  const effectiveTenure = Math.max(15, Math.min(50, tenure || 15));

  const { result, onTimeMaturity, lateMaturity, fifthRuleLoss, extensionRows, loanEligibleBal } = useMemo(() => {
    const active = computePpfSchedule(annualInvestment, effectiveTenure, effectiveRate, beforeFifth);
    const onTime = computePpfSchedule(annualInvestment, effectiveTenure, effectiveRate, true);
    const late = computePpfSchedule(annualInvestment, effectiveTenure, effectiveRate, false);

    // 5-year block extensions from 15-year maturity
    const base15 = computePpfSchedule(annualInvestment, 15, effectiveRate, true).maturityValue;
    const r = effectiveRate / 100;
    const calcBlock = (extraYears: number, withContrib: boolean) => {
      let bal = base15;
      for (let i = 0; i < extraYears; i++) {
        bal = (bal + (withContrib ? annualInvestment : 0)) * (1 + r);
      }
      return bal;
    };

    const ext = [
      { label: '20 Years (15 + 5)', withDeposit: calcBlock(5, true), withoutDeposit: calcBlock(5, false) },
      { label: '25 Years (15 + 5 + 5)', withDeposit: calcBlock(10, true), withoutDeposit: calcBlock(10, false) },
      { label: '30 Years (15 + 5 + 5 + 5)', withDeposit: calcBlock(15, true), withoutDeposit: calcBlock(15, false) },
    ];

    const yr2 = active.yearlyData.find((y) => y.year === 2)?.closingBalance || 0;

    return {
      result: active,
      onTimeMaturity: onTime.maturityValue,
      lateMaturity: late.maturityValue,
      fifthRuleLoss: onTime.maturityValue - late.maturityValue,
      extensionRows: ext,
      loanEligibleBal: yr2 * 0.25,
    };
  }, [annualInvestment, effectiveTenure, effectiveRate, beforeFifth]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const timer = setTimeout(() => {
        const newQuery = `investment=${annualInvestment}&tenure=${effectiveTenure}&rate=${effectiveRate}&mode=${mode}`;
        const currentQuery = window.location.search.replace(/^\?/, '');
        if (currentQuery !== newQuery) {
          window.history.replaceState(null, '', `${pathname}?${newQuery}`);
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [annualInvestment, effectiveTenure, effectiveRate, mode, pathname]);

  const handleModeSwitch = (nextMode: 'yearly' | 'monthly') => {
    if (nextMode === mode) return;
    if (nextMode === 'monthly') {
      setInputAmount(Math.min(12500, Math.max(50, Math.round(inputAmount / 12))));
    } else {
      setInputAmount(Math.min(150000, Math.max(500, Math.round(inputAmount * 12))));
    }
    setMode(nextMode);
  };

  const maturityCalendarYear = result.yearlyData[result.yearlyData.length - 1]?.calendarYear;

  const handlePrint = () => window.print();

  const handleShare = (platform: 'whatsapp' | 'twitter') => {
    if (typeof window === 'undefined') return;
    const url = window.location.href;
    const text = `My PPF (${effectiveRate}% EEE) matures at ${formatCurrency(result.maturityValue)} in ${effectiveTenure} years! Investing before the 5th saves ${formatCurrency(fifthRuleLoss)}. Plan yours:`;
    const shareUrl =
      platform === 'twitter'
        ? `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
        : `https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`;
    window.open(shareUrl, '_blank');
  };

  const handleCSVExport = () => {
    const headers = [
      dictionary.table_year || 'Year',
      'Calendar Year',
      dictionary.table_opening_balance || 'Opening Balance',
      dictionary.table_amount_invested || 'Amount Invested',
      dictionary.table_interest_earned || 'Interest Earned',
      dictionary.table_closing_balance || 'Closing Balance',
    ];
    let csvContent = headers.join(',') + '\n';
    result.yearlyData.forEach((row) => {
      csvContent += [
        row.year,
        row.calendarYear,
        Math.round(row.openingBalance),
        Math.round(row.invested),
        Math.round(row.interest),
        Math.round(row.closingBalance),
      ].join(',') + '\n';
    });
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'ppf_projection_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const chips = mode === 'yearly' ? YEARLY_CHIPS : MONTHLY_CHIPS;
  const maxInput = mode === 'yearly' ? 150000 : 12500;
  const isOverLimit = mode === 'monthly' ? inputAmount > 12500 : inputAmount > 150000;

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <Card className="shadow-lg border-primary/20">
          <CardHeader className="pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg sm:text-xl font-bold">
                <Landmark className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
                <span>{dictionary.title}</span>
              </h2>
              <span className="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                Q3 FY 2026–27: 7.1% EEE
              </span>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Mode Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-lg border p-1 bg-muted/40">
                <button
                  type="button"
                  onClick={() => handleModeSwitch('yearly')}
                  className={`min-h-[36px] rounded-md px-3.5 text-xs sm:text-sm font-semibold transition-colors ${
                    mode === 'yearly' ? 'bg-background shadow text-primary' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Yearly Lump Sum
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('monthly')}
                  className={`min-h-[36px] rounded-md px-3.5 text-xs sm:text-sm font-semibold transition-colors ${
                    mode === 'monthly' ? 'bg-background shadow text-primary' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Monthly SIP
                </button>
              </div>

              <div className="inline-flex rounded-lg border p-1 bg-muted/40">
                <button
                  type="button"
                  onClick={() => setBeforeFifth(true)}
                  className={`min-h-[36px] rounded-md px-3 text-xs font-semibold transition-colors ${
                    beforeFifth ? 'bg-emerald-600 text-white shadow' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Deposit ≤ 5th
                </button>
                <button
                  type="button"
                  onClick={() => setBeforeFifth(false)}
                  className={`min-h-[36px] rounded-md px-3 text-xs font-semibold transition-colors ${
                    !beforeFifth ? 'bg-amber-600 text-white shadow' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Deposit &gt; 5th
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Amount + Quick Chips */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="ppf-amount" className="font-semibold flex items-center gap-1.5">
                    {mode === 'yearly' ? dictionary.annual_investment_label : 'Monthly Investment Amount'}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button type="button" aria-label="PPF investment limit info">
                          <Info className="h-4 w-4 text-muted-foreground" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs text-xs">Minimum ₹500 and maximum ₹1,50,000 per financial year (₹12,500/month).</p>
                      </TooltipContent>
                    </Tooltip>
                  </Label>
                  <span className="text-sm font-bold text-primary">{formatCurrency(annualInvestment)}/yr</span>
                </div>
                <Input
                  id="ppf-amount"
                  type="number"
                  min={mode === 'yearly' ? 500 : 50}
                  max={maxInput}
                  value={inputAmount}
                  onChange={(e) => setInputAmount(Number(e.target.value) || 0)}
                  className="text-base font-semibold"
                />
                <div className="flex flex-wrap gap-2">
                  {chips.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setInputAmount(c.value)}
                      className={`min-h-[38px] min-w-[58px] rounded-md border px-2.5 text-xs font-semibold transition-colors ${
                        inputAmount === c.value ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/40 hover:bg-muted'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                {isOverLimit && (
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                    Capped at official PPF limit of ₹1,50,000/year (₹12,500/month).
                  </p>
                )}
              </div>

              {/* Tenure + Interest Rate */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <Label className="font-semibold">{dictionary.tenure_label}</Label>
                    <span className="font-bold">{effectiveTenure} yrs (Matures {maturityCalendarYear})</span>
                  </div>
                  <Slider
                    min={15}
                    max={50}
                    step={1}
                    value={[effectiveTenure]}
                    onValueChange={(vals) => setTenure(vals[0])}
                    className="py-2"
                  />
                  <div className="flex flex-wrap gap-2">
                    {[
                      { yrs: 15, label: '15 Yrs' },
                      { yrs: 20, label: '20 Yrs (+5)' },
                      { yrs: 25, label: '25 Yrs (+10)' },
                      { yrs: 30, label: '30 Yrs (+15)' },
                    ].map((b) => (
                      <button
                        key={b.yrs}
                        type="button"
                        onClick={() => setTenure(b.yrs)}
                        className={`min-h-[36px] rounded-md border px-2.5 text-xs font-semibold transition-colors ${
                          effectiveTenure === b.yrs ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/40 hover:bg-muted'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="ppf-rate" className="font-semibold text-sm">{dictionary.interest_rate_label}</Label>
                    <span className="text-xs text-muted-foreground">Official: 7.1%</span>
                  </div>
                  <Input
                    id="ppf-rate"
                    type="number"
                    step="0.1"
                    min={0.1}
                    max={15}
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Instant Results */}
        <Card className="shadow-lg border-emerald-500/20 print-container">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg sm:text-xl">{dictionary.results_title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
              <div className="bg-primary/10 border border-primary/20 p-4 rounded-xl">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {dictionary.maturity_value} ({maturityCalendarYear})
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-primary mt-1">{formatCurrency(result.maturityValue)}</p>
              </div>
              <div className="bg-slate-100 dark:bg-slate-800/80 border p-4 rounded-xl">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{dictionary.total_investment}</p>
                <p className="text-2xl sm:text-3xl font-bold mt-1">{formatCurrency(result.totalInvestment)}</p>
              </div>
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 rounded-xl">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">{dictionary.total_interest}</p>
                <p className="text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">{formatCurrency(result.totalInterest)}</p>
              </div>
            </div>

            {/* 5th-of-Month Deposit Rule Live Alert */}
            <div className={`flex items-start gap-3 rounded-xl border p-3.5 text-xs sm:text-sm ${
              beforeFifth
                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
            }`}>
              {beforeFifth ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-bold">
                  {beforeFifth
                    ? `Smart! Depositing on/before the 5th earns ${formatCurrency(fifthRuleLoss)} extra tax-free`
                    : `Heads up! Depositing after the 5th costs you ${formatCurrency(fifthRuleLoss)} over ${effectiveTenure} years`}
                </p>
                <p className="mt-0.5 leading-relaxed">
                  On/before 5th: <strong>{formatCurrency(onTimeMaturity)}</strong> vs. after 5th: <strong>{formatCurrency(lateMaturity)}</strong>. PPF loan window opens Year 3–6 (approx. 25% of Year-2 balance ≈ <strong>{formatCurrency(loanEligibleBal)}</strong>) and partial withdrawal from Year 7.
                </p>
              </div>
            </div>

            {/* 5-Year Block Extension Simulator */}
            <div className="rounded-xl border bg-muted/30 p-4">
              <h3 className="text-sm font-bold mb-1">
                15 + 5 + 5 Block Extension Simulator (After Year 15)
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                Extend PPF in 5-year blocks either <strong>with</strong> fresh deposits (Form H within 1 year) or <strong>without</strong> new deposits.
              </p>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Extension Block</TableHead>
                      <TableHead>With {formatCurrency(annualInvestment)}/yr</TableHead>
                      <TableHead>Without New Deposits (₹0/yr)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {extensionRows.map((b) => (
                      <TableRow key={b.label}>
                        <TableCell className="font-medium">{b.label}</TableCell>
                        <TableCell className="font-semibold text-primary">{formatCurrency(b.withDeposit)}</TableCell>
                        <TableCell>{formatCurrency(b.withoutDeposit)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            <Tabs defaultValue="chart">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-grid">
                  <TabsTrigger value="chart">{dictionary.view_chart}</TabsTrigger>
                  <TabsTrigger value="table">{dictionary.view_table}</TabsTrigger>
                </TabsList>
                <div className="flex flex-wrap gap-2 print-hide">
                  <Button variant="outline" size="sm" onClick={() => handleShare('whatsapp')}>
                    <WhatsAppIcon className="mr-1.5 h-4 w-4" /> WhatsApp
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleShare('twitter')}>
                    <Twitter className="mr-1.5 h-4 w-4" /> Twitter
                  </Button>
                  <Button variant="outline" size="sm" onClick={handlePrint}>
                    <Printer className="mr-1.5 h-4 w-4" /> Print
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleCSVExport}>
                    <Download className="mr-1.5 h-4 w-4" /> {dictionary.export_csv}
                  </Button>
                </div>
              </div>

              <TabsContent value="chart" className="pt-4">
                <div className="w-full h-[320px] sm:h-[380px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.yearlyData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="ppfInvGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="ppfIntGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="year" />
                      <YAxis tickFormatter={(value) => `${(value / 100000).toFixed(0)}L`} width={48} />
                      <RechartsTooltip
                        contentStyle={{
                          borderRadius: 'var(--radius)',
                          border: '1px solid hsl(var(--border))',
                          background: 'hsl(var(--background))',
                        }}
                        formatter={(value: number, name: string) => [
                          formatCurrency(value),
                          name === 'totalInvestment' ? dictionary.total_investment : dictionary.total_interest,
                        ]}
                      />
                      <Legend />
                      <Area type="monotone" dataKey="totalInvestment" stackId="1" stroke="hsl(var(--primary))" fill="url(#ppfInvGrad)" name={dictionary.total_investment} />
                      <Area type="monotone" dataKey="totalInterest" stackId="1" stroke="hsl(var(--accent))" fill="url(#ppfIntGrad)" name={dictionary.total_interest} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </TabsContent>

              <TabsContent value="table" className="pt-4">
                <div className="overflow-x-auto max-h-[400px] rounded-lg border">
                  <Table>
                    <TableHeader className="sticky top-0 bg-card">
                      <TableRow>
                        <TableHead>{dictionary.table_year}</TableHead>
                        <TableHead className="text-right">{dictionary.table_opening_balance}</TableHead>
                        <TableHead className="text-right">{dictionary.table_amount_invested}</TableHead>
                        <TableHead className="text-right">{dictionary.table_interest_earned}</TableHead>
                        <TableHead className="text-right">{dictionary.table_closing_balance}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.yearlyData.map((row) => (
                        <TableRow key={row.year}>
                          <TableCell className="whitespace-nowrap">Yr {row.year} ({row.calendarYear})</TableCell>
                          <TableCell className="text-right">{formatCurrency(row.openingBalance)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(row.invested)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(row.interest)}</TableCell>
                          <TableCell className="text-right font-semibold">{formatCurrency(row.closingBalance)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );
}
