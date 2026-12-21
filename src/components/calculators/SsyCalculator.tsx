'use client';

import { useState, useEffect, useMemo, useDeferredValue } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSearchParams, usePathname } from 'next/navigation';
import { Download, Baby, Twitter, Printer, Info } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Dictionary } from '@/lib/types';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const formSchema = z.object({
  investmentAmount: z.coerce.number().min(250, 'Minimum investment is ₹250').max(150000, 'Maximum investment is ₹1,50,000'),
  girlAge: z.coerce.number().min(0, 'Age cannot be negative').max(10, 'Girl child must be 10 years old or younger'),
  interestRate: z.coerce.number().min(0.1, 'Interest rate must be positive').max(15, 'Interest rate seems too high'),
  investmentMode: z.enum(['yearly', 'monthly']),
});

type SsyFormValues = z.infer<typeof formSchema>;

type YearlyData = {
  year: number;
  calendarYear: number;
  age: number;
  openingBalance: number;
  invested: number;
  interest: number;
  closingBalance: number;
  totalInvestment: number;
  totalInterest: number;
};

type CalculationResult = {
  maturityValue: number;
  totalInvestment: number;
  totalInterest: number;
  yearlyData: YearlyData[];
};

type SsyCalculatorProps = {
  dictionary: Dictionary['ssy_calculator'];
};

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

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52s-.669-1.611-.916-2.207c-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
  </svg>
);

function calculateSsyLocal(annualInvestment: number, girlAge: number, interestRate: number): CalculationResult {
  const startYear = new Date().getFullYear();
  let balance = 0;
  let totalInvestment = 0;
  let totalInterest = 0;
  const yearlyData: YearlyData[] = [];
  const tenure = 21;
  const investmentPeriod = 15;

  for (let i = 1; i <= tenure; i++) {
    const openingBalance = balance;
    const invested = i <= investmentPeriod ? annualInvestment : 0;
    totalInvestment += invested;
    const interest = (openingBalance + invested) * (interestRate / 100);
    totalInterest += interest;
    const closingBalance = openingBalance + invested + interest;
    balance = closingBalance;

    yearlyData.push({
      year: i,
      calendarYear: startYear + i,
      age: girlAge + i,
      openingBalance,
      invested,
      interest,
      closingBalance,
      totalInvestment,
      totalInterest,
    });
  }

  return {
    maturityValue: balance,
    totalInvestment,
    totalInterest,
    yearlyData,
  };
}

export function SsyCalculator({ dictionary }: SsyCalculatorProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [withdrawalPctAt18, setWithdrawalPctAt18] = useState<number>(0);

  const form = useForm<SsyFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      investmentAmount: 150000,
      girlAge: 5,
      interestRate: 8.2,
      investmentMode: 'yearly',
    },
  });

  const formValues = form.watch();
  const investmentMode = formValues.investmentMode;

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const investment = params.get('investment');
    const girlAge = params.get('age');
    const interestRate = params.get('rate');
    const mode = params.get('mode');

    const valuesToSet: Partial<SsyFormValues> = {};
    if (mode === 'monthly' || mode === 'yearly') {
      valuesToSet.investmentMode = mode;
    }
    if (investment && !isNaN(Number(investment)) && Number(investment) > 0) {
      valuesToSet.investmentAmount = Number(investment);
    }
    if (girlAge && !isNaN(Number(girlAge))) {
      valuesToSet.girlAge = Math.max(0, Math.min(10, Number(girlAge)));
    }
    if (interestRate && !isNaN(Number(interestRate)) && Number(interestRate) > 0) {
      valuesToSet.interestRate = Math.min(15, Number(interestRate));
    }

    if (Object.keys(valuesToSet).length > 0) {
      form.reset({ ...form.getValues(), ...valuesToSet });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deferredFormValues = useDeferredValue(formValues);
  const rawAnnual =
    deferredFormValues.investmentMode === 'monthly'
      ? (deferredFormValues.investmentAmount || 0) * 12
      : deferredFormValues.investmentAmount || 0;
  // Clamp gracefully so charts/results never vanish unexpectedly
  const yearlyInvestment = Math.max(250, Math.min(150000, rawAnnual));
  const isOverLimit = rawAnnual > 150000;
  const effectiveAge = Math.max(0, Math.min(10, deferredFormValues.girlAge || 0));
  const effectiveRate = Math.max(0.1, Math.min(15, deferredFormValues.interestRate || 8.2));

  const result = useMemo(
    () => calculateSsyLocal(yearlyInvestment, effectiveAge, effectiveRate),
    [yearlyInvestment, effectiveAge, effectiveRate]
  );

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const timer = setTimeout(() => {
        const newQuery = `investment=${deferredFormValues.investmentAmount}&age=${effectiveAge}&rate=${effectiveRate}&mode=${deferredFormValues.investmentMode}`;
        const currentQuery = window.location.search.replace(/^\?/, '');
        if (currentQuery !== newQuery) {
          window.history.replaceState(null, '', `${pathname}?${newQuery}`);
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [deferredFormValues.investmentAmount, effectiveAge, effectiveRate, deferredFormValues.investmentMode, pathname]);

  const handleModeChange = (nextMode: 'yearly' | 'monthly') => {
    const currentMode = form.getValues('investmentMode');
    if (nextMode === currentMode) return;
    const currentAmt = form.getValues('investmentAmount') || 150000;
    const converted =
      nextMode === 'monthly'
        ? Math.min(12500, Math.max(250, Math.round(currentAmt / 12)))
        : Math.min(150000, Math.max(250, Math.round(currentAmt * 12)));
    form.setValue('investmentMode', nextMode, { shouldValidate: true });
    form.setValue('investmentAmount', converted, { shouldValidate: true });
  };

  const handlePrint = () => window.print();

  const handleShare = (platform: 'whatsapp' | 'twitter') => {
    const url = window.location.href;
    const text = `I just calculated my SSY maturity amount (${effectiveRate}% EEE) on BharatSaver! Projected 21-year corpus: ${formatCurrency(result.maturityValue)}. Plan your daughter's future:`;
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
      dictionary.table_age || "Girl's Age",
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
        row.age,
        Math.round(row.openingBalance),
        Math.round(row.invested),
        Math.round(row.interest),
        Math.round(row.closingBalance),
      ].join(',') + '\n';
    });
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'ssy_projection_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatCurrency = (value: number) =>
    value.toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

  const maturityRow = result.yearlyData[result.yearlyData.length - 1];
  const rowAt18 = result.yearlyData.find((y) => y.age === 18);
  const chips = investmentMode === 'yearly' ? YEARLY_CHIPS : MONTHLY_CHIPS;

  return (
    <TooltipProvider>
      <Card className="shadow-lg border-emerald-500/20">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg sm:text-xl font-bold">
              <Baby className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{dictionary.title || 'Sukanya Samriddhi Yojana (SSY) Calculator'}</span>
            </h2>
            <span className="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              Q3 FY 2026–27: 8.2% EEE
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="space-y-5">
                  <FormField
                    control={form.control}
                    name="investmentMode"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="font-bold">{dictionary.investment_mode || 'Investment Mode'}</FormLabel>
                        <FormControl>
                          <RadioGroup
                            value={field.value}
                            onValueChange={(val) => handleModeChange(val as 'yearly' | 'monthly')}
                            className="flex gap-5"
                          >
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="yearly" id="ssy-mode-yearly" />
                              </FormControl>
                              <FormLabel htmlFor="ssy-mode-yearly" className="font-medium cursor-pointer">
                                {dictionary.yearly_mode || 'Yearly'}
                              </FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="monthly" id="ssy-mode-monthly" />
                              </FormControl>
                              <FormLabel htmlFor="ssy-mode-monthly" className="font-medium cursor-pointer">
                                {dictionary.monthly_mode || 'Monthly'}
                              </FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="investmentAmount"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <FormLabel className="font-bold">
                              {investmentMode === 'yearly'
                                ? dictionary.yearly_investment_label || 'Yearly Investment Amount'
                                : dictionary.monthly_investment_label || 'Monthly Investment Amount'}
                            </FormLabel>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button type="button" className="inline-flex" tabIndex={-1} aria-label="SSY deposit limit">
                                  <Info className="h-4 w-4 text-muted-foreground hover:text-primary transition-colors" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="max-w-xs text-xs">
                                  Maximum ₹1,50,000/year (₹12,500/month). Qualifies for Section 80C under the Old Tax Regime.
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                            {formatCurrency(yearlyInvestment)}/yr
                          </span>
                        </div>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder={
                              investmentMode === 'yearly'
                                ? dictionary.yearly_investment_placeholder || '150000'
                                : dictionary.monthly_investment_placeholder || '12500'
                            }
                            {...field}
                            className="text-base font-semibold"
                          />
                        </FormControl>
                        <div className="flex flex-wrap gap-2 pt-0.5">
                          {chips.map((c) => (
                            <button
                              key={c.value}
                              type="button"
                              onClick={() => form.setValue('investmentAmount', c.value, { shouldValidate: true })}
                              className={`min-h-[38px] min-w-[58px] rounded-md border px-2.5 text-xs font-semibold transition-colors ${
                                Number(field.value) === c.value
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-muted/40 hover:bg-muted text-foreground'
                              }`}
                            >
                              {c.label}
                            </button>
                          ))}
                        </div>
                        <FormDescription>
                          {isOverLimit
                            ? 'Showing projection capped at official limit of ₹1,50,000/year (₹12,500/month).'
                            : dictionary.max_investment_note || 'Max. yearly investment is ₹1,50,000 (₹12,500/month)'}
                        </FormDescription>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-5">
                  <FormField
                    control={form.control}
                    name="girlAge"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex justify-between items-center">
                          <FormLabel className="font-bold">{dictionary.girl_age_label || "Girl's Current Age"}</FormLabel>
                          <span className="text-sm font-bold text-foreground">
                            {field.value} {dictionary.years || 'years'} → Matures Age {Number(field.value) + 21} ({maturityRow.calendarYear})
                          </span>
                        </div>
                        <FormControl>
                          <Slider
                            min={0}
                            max={10}
                            step={1}
                            value={[Number(field.value) || 0]}
                            onValueChange={(vals) => field.onChange(vals[0])}
                            className="py-2"
                          />
                        </FormControl>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>0 yrs (newborn)</span>
                          <span>10 yrs (max entry)</span>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="interestRate"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel className="font-bold">{dictionary.interest_rate_label || 'Interest Rate (% p.a.)'}</FormLabel>
                          <span className="text-xs text-muted-foreground">Official: 8.2%</span>
                        </div>
                        <FormControl>
                          <Input type="number" step="0.1" placeholder={dictionary.interest_rate_placeholder || '8.2'} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card className="mt-6 animate-in fade-in-50 shadow-lg border-emerald-500/20 print-container">
        <CardHeader className="pb-3">
          <h3 className="text-lg sm:text-xl font-bold">{dictionary.results_title || 'Your SSY Projection'}</h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6 text-center">
            <div className="bg-emerald-50 dark:bg-emerald-950/40 p-4 rounded-xl border border-emerald-500/20">
              <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                Maturity ({maturityRow.calendarYear} · Age {maturityRow.age})
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {formatCurrency(result.maturityValue)}
              </p>
            </div>
            <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl border">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                {dictionary.total_investment || 'Total Investment (15 Yrs)'}
              </p>
              <p className="text-2xl sm:text-3xl font-bold mt-1 text-foreground">
                {formatCurrency(result.totalInvestment)}
              </p>
            </div>
            <div className="bg-teal-50 dark:bg-teal-950/40 p-4 rounded-xl border border-teal-500/20">
              <p className="text-xs font-semibold text-teal-800 dark:text-teal-300 uppercase tracking-wider">
                {dictionary.total_interest || 'Tax-Free Interest Earned'}
              </p>
              <p className="text-2xl sm:text-3xl font-bold mt-1 text-teal-600 dark:text-teal-400">
                {formatCurrency(result.totalInterest)}
              </p>
            </div>
          </div>

          {/* Age-18 Higher Education Partial Withdrawal Simulator (Up to 50%) */}
          {rowAt18 && (() => {
            const prevFyBalance = rowAt18.openingBalance;
            const maxAllowed = prevFyBalance * 0.5;
            const withdrawn = (prevFyBalance * withdrawalPctAt18) / 100;
            const rate = effectiveRate / 100;
            const yearsAfter18 = Math.max(0, 21 - rowAt18.year);
            const lostCompounding = withdrawn * Math.pow(1 + rate, yearsAfter18);
            const adjustedMaturity = Math.max(0, result.maturityValue - lostCompounding);

            return (
              <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h4 className="text-sm font-bold">
                      Age-18 Partial Withdrawal Simulator (College Year {rowAt18.calendarYear})
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Withdraw up to <strong>50%</strong> of the preceding FY balance ({formatCurrency(maxAllowed)} max at age 18) for higher education.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[0, 25, 50].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setWithdrawalPctAt18(pct)}
                        className={`min-h-[36px] rounded-md border px-3 py-1 text-xs font-semibold transition-colors ${
                          withdrawalPctAt18 === pct
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-background hover:bg-muted'
                        }`}
                      >
                        {pct === 0 ? 'No Withdrawal' : `Withdraw ${pct}%`}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                  <div className="rounded-lg bg-background p-3 border">
                    <p className="text-xs text-muted-foreground">Max Eligible at Age 18 (50%)</p>
                    <p className="text-base font-bold mt-0.5">{formatCurrency(maxAllowed)}</p>
                  </div>
                  <div className="rounded-lg bg-background p-3 border">
                    <p className="text-xs text-muted-foreground">Withdrawn at Age 18 ({withdrawalPctAt18}%)</p>
                    <p className="text-base font-bold text-amber-700 dark:text-amber-400 mt-0.5">{formatCurrency(withdrawn)}</p>
                  </div>
                  <div className="rounded-lg bg-background p-3 border">
                    <p className="text-xs text-muted-foreground">Remaining Maturity (Year 21)</p>
                    <p className="text-base font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">{formatCurrency(adjustedMaturity)}</p>
                  </div>
                </div>
              </div>
            );
          })()}

          <Tabs defaultValue="chart">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-grid">
                <TabsTrigger value="chart">{dictionary.view_chart || 'Chart'}</TabsTrigger>
                <TabsTrigger value="table">{dictionary.view_table || 'Table'}</TabsTrigger>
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
                  <Download className="mr-1.5 h-4 w-4" /> {dictionary.export_csv || 'Export CSV'}
                </Button>
              </div>
            </div>

            <TabsContent value="chart" className="pt-4">
              <div className="w-full h-[320px] sm:h-[380px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={result.yearlyData} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                    <defs>
                      <linearGradient id="ssyInvGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="ssyIntGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="age" label={{ value: dictionary.girl_age_label || "Girl's Age", position: 'insideBottom', offset: -6 }} />
                    <YAxis tickFormatter={(value) => `${(value / 100000).toFixed(0)}L`} width={48} />
                    <RechartsTooltip
                      contentStyle={{
                        borderRadius: 'var(--radius)',
                        border: '1px solid hsl(var(--border))',
                        background: 'hsl(var(--background))',
                      }}
                      formatter={(value: number) => [formatCurrency(value), 'Value']}
                    />
                    <Legend wrapperStyle={{ paddingTop: 10 }} />
                    <Area type="monotone" dataKey="totalInvestment" stackId="1" stroke="hsl(var(--primary))" fill="url(#ssyInvGrad)" name={dictionary.total_investment || 'Total Investment'} />
                    <Area type="monotone" dataKey="totalInterest" stackId="1" stroke="hsl(var(--accent))" fill="url(#ssyIntGrad)" name={dictionary.total_interest || 'Total Interest Earned'} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="table" className="pt-4">
              <div className="overflow-x-auto max-h-[400px] rounded-lg border">
                <Table>
                  <TableHeader className="sticky top-0 bg-card">
                    <TableRow>
                      <TableHead>{dictionary.table_year || 'Year'}</TableHead>
                      <TableHead>{dictionary.table_age || "Girl's Age"}</TableHead>
                      <TableHead className="text-right">{dictionary.table_opening_balance || 'Opening Balance'}</TableHead>
                      <TableHead className="text-right">{dictionary.table_amount_invested || 'Amount Invested'}</TableHead>
                      <TableHead className="text-right">{dictionary.table_interest_earned || 'Interest Earned'}</TableHead>
                      <TableHead className="text-right">{dictionary.table_closing_balance || 'Closing Balance'}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.yearlyData.map((row) => (
                      <TableRow key={row.year}>
                        <TableCell className="whitespace-nowrap">Yr {row.year} ({row.calendarYear})</TableCell>
                        <TableCell>{row.age}</TableCell>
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
    </TooltipProvider>
  );
}
