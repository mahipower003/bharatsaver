'use client';

import { useState, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { Download, TrendingUp, Twitter, Printer, Info, CheckCircle2 } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Dictionary } from '@/lib/types';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

type YearlyData = {
  year: number;
  age: number;
  openingBalance: number;
  invested: number;
  interest: number;
  closingBalance: number;
  totalInvestment: number;
  totalInterest: number;
};

type NpsCalculatorProps = {
  dictionary: Dictionary['nps_calculator'];
};

const MONTHLY_CHIPS = [
  { label: '₹3K', value: 3000 },
  { label: '₹5K', value: 5000 },
  { label: '₹6K', value: 6000 },
  { label: '₹10K', value: 10000 },
  { label: '₹25K', value: 25000 },
];

const YEARLY_CHIPS = [
  { label: '₹50K', value: 50000 },
  { label: '₹1L', value: 100000 },
  { label: '₹1.5L', value: 150000 },
  { label: '₹2L', value: 200000 },
  { label: '₹3L', value: 300000 },
];

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52s-.669-1.611-.916-2.207c-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
  </svg>
);

function formatCurrency(value: number) {
  return value.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function NpsCalculator({ dictionary }: NpsCalculatorProps) {
  const pathname = usePathname();

  const [contributionMode, setContributionMode] = useState<'monthly' | 'yearly'>('monthly');
  const [contribution, setContribution] = useState<number>(6000);
  const [currentAge, setCurrentAge] = useState<number>(30);
  const [retirementAge, setRetirementAge] = useState<number>(60);
  const [expectedReturns, setExpectedReturns] = useState<number>(9);
  const [annuityPercentage, setAnnuityPercentage] = useState<number>(40);
  const [annuityRate, setAnnuityRate] = useState<number>(6);
  const [include80ccd1b, setInclude80ccd1b] = useState<boolean>(true);
  const [taxSlab, setTaxSlab] = useState<number>(30);

  useEffect(() => {
    const searchParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
    const mode = searchParams.get('mode');
    if (mode === 'monthly' || mode === 'yearly') setContributionMode(mode);
    const qC = searchParams.get('contribution');
    if (qC && !isNaN(Number(qC)) && Number(qC) >= 500) setContribution(Number(qC));
    const qA = searchParams.get('age');
    if (qA && !isNaN(Number(qA))) setCurrentAge(Math.max(18, Math.min(59, Number(qA))));
    const qR = searchParams.get('retire');
    if (qR && !isNaN(Number(qR))) setRetirementAge(Math.max(60, Math.min(75, Number(qR))));
    const qRet = searchParams.get('returns');
    if (qRet && !isNaN(Number(qRet)) && Number(qRet) > 0) setExpectedReturns(Math.min(20, Number(qRet)));
    const qAnn = searchParams.get('annuity');
    if (qAnn && !isNaN(Number(qAnn))) setAnnuityPercentage(Math.max(20, Math.min(100, Number(qAnn))));
    const qAnnR = searchParams.get('annuityRate');
    if (qAnnR && !isNaN(Number(qAnnR)) && Number(qAnnR) > 0) setAnnuityRate(Math.min(15, Number(qAnnR)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const effectiveContribution = Math.max(500, Math.min(contributionMode === 'monthly' ? 200000 : 2400000, contribution || 500));
  const effectiveAge = Math.max(18, Math.min(59, currentAge || 30));
  const effectiveRetire = Math.max(60, Math.min(75, Math.max(effectiveAge + 1, retirementAge || 60)));
  const effectiveReturn = Math.max(1, Math.min(20, expectedReturns || 9));
  const effectiveAnnuityPct = Math.max(20, Math.min(100, annuityPercentage || 40));
  const effectiveAnnuityRate = Math.max(1, Math.min(15, annuityRate || 6));

  const result = useMemo(() => {
    const years = effectiveRetire - effectiveAge;
    const annualRate = effectiveReturn / 100;
    const monthlyRate = annualRate / 12;

    let balance = 0;
    let totalInvestment = 0;
    let totalInterest = 0;
    const yearlyData: YearlyData[] = [];

    for (let yr = 1; yr <= years; yr++) {
      const openingBalance = balance;
      let yearInvested = 0;
      let yearInterest = 0;

      if (contributionMode === 'monthly') {
        for (let m = 1; m <= 12; m++) {
          const before = balance;
          balance = (balance + effectiveContribution) * (1 + monthlyRate);
          yearInvested += effectiveContribution;
          yearInterest += balance - before - effectiveContribution;
        }
      } else {
        yearInvested = effectiveContribution;
        yearInterest = (balance + effectiveContribution) * annualRate;
        balance = balance + effectiveContribution + yearInterest;
      }

      totalInvestment += yearInvested;
      totalInterest += yearInterest;

      yearlyData.push({
        year: yr,
        age: effectiveAge + yr,
        openingBalance,
        invested: yearInvested,
        interest: yearInterest,
        closingBalance: balance,
        totalInvestment,
        totalInterest,
      });
    }

    const totalCorpus = balance;
    const isSmallCorpus = totalCorpus <= 800000;
    const annuityValue = isSmallCorpus ? 0 : totalCorpus * (effectiveAnnuityPct / 100);
    const lumpSumValue = totalCorpus - annuityValue;
    const taxFreeLumpSumCap = totalCorpus * 0.6;
    const taxableLumpSumPortion = Math.max(0, lumpSumValue - taxFreeLumpSumCap);
    const monthlyPension = (annuityValue * (effectiveAnnuityRate / 100)) / 12;
    const retirementYear = new Date().getFullYear() + years;

    return {
      totalCorpus,
      lumpSumValue,
      annuityValue,
      taxableLumpSumPortion,
      isSmallCorpus,
      monthlyPension,
      totalInvestment,
      totalInterest,
      yearlyData,
      years,
      retirementYear,
    };
  }, [effectiveContribution, contributionMode, effectiveAge, effectiveRetire, effectiveReturn, effectiveAnnuityPct, effectiveAnnuityRate]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const timer = setTimeout(() => {
        const newQuery = `contribution=${effectiveContribution}&mode=${contributionMode}&age=${effectiveAge}&retire=${effectiveRetire}&returns=${effectiveReturn}&annuity=${effectiveAnnuityPct}&annuityRate=${effectiveAnnuityRate}`;
        const currentQuery = window.location.search.replace(/^\?/, '');
        if (currentQuery !== newQuery) {
          window.history.replaceState(null, '', `${pathname}?${newQuery}`);
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [effectiveContribution, contributionMode, effectiveAge, effectiveRetire, effectiveReturn, effectiveAnnuityPct, effectiveAnnuityRate, pathname]);

  const handleModeChange = (nextMode: 'monthly' | 'yearly') => {
    if (nextMode === contributionMode) return;
    if (nextMode === 'yearly') {
      setContribution(Math.min(2400000, Math.round(contribution * 12)));
    } else {
      setContribution(Math.min(200000, Math.max(500, Math.round(contribution / 12))));
    }
    setContributionMode(nextMode);
  };

  const handlePrint = () => window.print();

  const handleShare = (platform: 'whatsapp' | 'twitter') => {
    if (typeof window === 'undefined') return;
    const url = window.location.href;
    const text = `My NPS corpus at age ${effectiveRetire}: ${formatCurrency(result.totalCorpus)} with ~${formatCurrency(result.monthlyPension)}/month pension! Plan yours on BharatSaver:`;
    const shareUrl =
      platform === 'twitter'
        ? `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
        : `https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`;
    window.open(shareUrl, '_blank');
  };

  const handleCSVExport = () => {
    const headers = [
      dictionary.table_year || 'Year',
      dictionary.table_age || 'Age',
      dictionary.table_opening_balance || 'Opening Balance',
      dictionary.table_amount_invested || 'Amount Invested',
      dictionary.table_interest_earned || 'Interest Earned',
      dictionary.table_closing_balance || 'Closing Balance',
    ];
    let csvContent = headers.join(',') + '\n';
    result.yearlyData.forEach((row) => {
      csvContent += [
        row.year,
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
    link.setAttribute('download', 'nps_projection_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const chips = contributionMode === 'monthly' ? MONTHLY_CHIPS : YEARLY_CHIPS;

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <Card className="shadow-lg border-primary/20">
          <CardHeader className="pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg sm:text-xl font-bold">
                <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
                <span>{dictionary.title}</span>
              </h2>
              <span className="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                2026 Rules: 14% 80CCD(2) &amp; 80/20 Exit
              </span>
            </div>
            <CardDescription>{dictionary.form_description}</CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="font-semibold">{dictionary.contribution_mode}</Label>
                  <RadioGroup
                    value={contributionMode}
                    onValueChange={(v) => handleModeChange(v as 'monthly' | 'yearly')}
                    className="flex gap-5"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="monthly" id="nps-mode-monthly" />
                      <Label htmlFor="nps-mode-monthly" className="font-medium cursor-pointer">{dictionary.monthly_mode}</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yearly" id="nps-mode-yearly" />
                      <Label htmlFor="nps-mode-yearly" className="font-medium cursor-pointer">{dictionary.yearly_mode}</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="nps-contrib" className="font-semibold">
                      {contributionMode === 'yearly' ? dictionary.yearly_contribution_label : dictionary.monthly_contribution_label}
                    </Label>
                    <span className="text-sm font-bold text-primary">{formatCurrency(effectiveContribution)}</span>
                  </div>
                  <Input
                    id="nps-contrib"
                    type="number"
                    min={500}
                    value={contribution}
                    onChange={(e) => setContribution(Number(e.target.value) || 0)}
                    className="text-base font-semibold"
                  />
                  <div className="flex flex-wrap gap-2">
                    {chips.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setContribution(c.value)}
                        className={`min-h-[36px] min-w-[54px] rounded-md border px-2.5 text-xs font-semibold transition-colors ${
                          contribution === c.value ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/40 hover:bg-muted'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <Label htmlFor="nps-ret" className="font-semibold text-sm">{dictionary.expected_returns_label}</Label>
                    <span className="text-xs text-muted-foreground">Historical avg: 8–12%</span>
                  </div>
                  <Input
                    id="nps-ret"
                    type="number"
                    step="0.5"
                    min={1}
                    max={20}
                    value={expectedReturns}
                    onChange={(e) => setExpectedReturns(Number(e.target.value) || 0)}
                  />
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label className="font-semibold">{dictionary.current_age_label}</Label>
                    <span className="font-bold">{effectiveAge} years</span>
                  </div>
                  <Slider min={18} max={59} step={1} value={[effectiveAge]} onValueChange={(vals) => setCurrentAge(vals[0])} className="py-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label className="font-semibold">{dictionary.retirement_age_label} (Defer up to 75)</Label>
                    <span className="font-bold">{effectiveRetire} yrs ({result.retirementYear})</span>
                  </div>
                  <Slider min={60} max={75} step={1} value={[effectiveRetire]} onValueChange={(vals) => setRetirementAge(vals[0])} className="py-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <Label className="font-semibold flex items-center gap-1.5">
                      {dictionary.annuity_percentage_label}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button type="button" aria-label="Annuity split rule"><Info className="h-3.5 w-3.5 text-muted-foreground" /></button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="max-w-xs text-xs">
                            Non-govt subscribers can now pick as low as 20% annuity (80% lump sum; 60% tax-free u/s 10(12A)). Govt subscribers use min 40% annuity.
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </Label>
                    <span className="font-bold">{effectiveAnnuityPct}%</span>
                  </div>
                  <Slider min={20} max={100} step={5} value={[effectiveAnnuityPct]} onValueChange={(vals) => setAnnuityPercentage(vals[0])} className="py-2" />
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" size="sm" variant={effectiveAnnuityPct === 20 ? 'default' : 'outline'} onClick={() => setAnnuityPercentage(20)}>
                      20% Annuity (Non-Govt Max Lump)
                    </Button>
                    <Button type="button" size="sm" variant={effectiveAnnuityPct === 40 ? 'default' : 'outline'} onClick={() => setAnnuityPercentage(40)}>
                      40% Annuity / 60% Tax-Free
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label className="font-semibold">{dictionary.annuity_rate_label}</Label>
                    <span className="font-bold">{effectiveAnnuityRate}% p.a.</span>
                  </div>
                  <Slider min={3} max={10} step={0.5} value={[effectiveAnnuityRate]} onValueChange={(vals) => setAnnuityRate(vals[0])} className="py-2" />
                </div>
              </div>
            </div>

            {/* Section 80CCD(1B) Old Regime Tax Saver Toggle */}
            <div className="rounded-lg border bg-muted/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Section 80CCD(1B) Extra ₹50,000 Deduction (Old Regime)
                </p>
                <p className="text-xs text-muted-foreground">
                  {include80ccd1b
                    ? `Saves ₹${Math.round(50000 * (taxSlab / 100) * 1.04).toLocaleString('en-IN')}/yr in tax (${taxSlab}% slab + 4% cess). Under New Regime, employer 80CCD(2) gives up to 14% deduction!`
                    : 'Toggle ON to estimate your extra ₹50,000 Old Regime tax saving.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {[5, 20, 30].map((slab) => (
                  <Button
                    key={slab}
                    type="button"
                    size="sm"
                    variant={include80ccd1b && taxSlab === slab ? 'default' : 'outline'}
                    onClick={() => {
                      setInclude80ccd1b(true);
                      setTaxSlab(slab);
                    }}
                  >
                    {slab}%
                  </Button>
                ))}
                <Button type="button" size="sm" variant={!include80ccd1b ? 'secondary' : 'ghost'} onClick={() => setInclude80ccd1b((p) => !p)}>
                  {include80ccd1b ? 'ON' : 'OFF'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Results */}
        <Card className="shadow-lg border-emerald-500/20 print-container">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg sm:text-xl">{dictionary.results_title} (Age {effectiveRetire} · {result.retirementYear})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
              <div className="bg-primary/10 border border-primary/20 p-3.5 rounded-xl">
                <p className="text-[11px] sm:text-xs font-semibold uppercase text-muted-foreground">{dictionary.total_corpus}</p>
                <p className="text-lg sm:text-2xl font-extrabold text-primary mt-1">{formatCurrency(result.totalCorpus)}</p>
              </div>
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5 rounded-xl">
                <p className="text-[11px] sm:text-xs font-semibold uppercase text-emerald-800 dark:text-emerald-300">{dictionary.monthly_pension}</p>
                <p className="text-lg sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">{formatCurrency(result.monthlyPension)}</p>
              </div>
              <div className="bg-slate-100 dark:bg-slate-800 border p-3.5 rounded-xl">
                <p className="text-[11px] sm:text-xs font-semibold uppercase text-muted-foreground">{dictionary.total_investment}</p>
                <p className="text-lg sm:text-xl font-bold mt-1">{formatCurrency(result.totalInvestment)}</p>
              </div>
              <div className="bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 p-3.5 rounded-xl">
                <p className="text-[11px] sm:text-xs font-semibold uppercase text-teal-800 dark:text-teal-300">{dictionary.total_interest}</p>
                <p className="text-lg sm:text-xl font-bold text-teal-700 dark:text-teal-400 mt-1">{formatCurrency(result.totalInterest)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-center">
              <div className="bg-muted/60 border p-3.5 rounded-xl">
                <p className="text-xs text-muted-foreground font-semibold">
                  {result.isSmallCorpus ? '100% Lump Sum Eligible (Corpus ≤ ₹8L)' : `Lump Sum Withdrawal (${100 - effectiveAnnuityPct}%)`}
                </p>
                <p className="text-xl font-bold mt-1">{formatCurrency(result.lumpSumValue)}</p>
                {result.taxableLumpSumPortion > 0 && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-0.5">
                    Note: ~{formatCurrency(result.taxableLumpSumPortion)} above the 60% u/s 10(12A) tax-free cap may be taxed at slab rate.
                  </p>
                )}
              </div>
              <div className="bg-muted/60 border p-3.5 rounded-xl">
                <p className="text-xs text-muted-foreground font-semibold">{dictionary.annuity_value} ({result.isSmallCorpus ? '0%' : `${effectiveAnnuityPct}%`})</p>
                <p className="text-xl font-bold mt-1">{formatCurrency(result.annuityValue)}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5 inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Pension is taxed at income slab rate
                </p>
              </div>
            </div>

            <Tabs defaultValue="chart">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-grid">
                  <TabsTrigger value="chart">{dictionary.view_chart}</TabsTrigger>
                  <TabsTrigger value="table">{dictionary.view_table}</TabsTrigger>
                </TabsList>
                <div className="flex flex-wrap gap-2 print-hide">
                  <Button variant="outline" size="sm" onClick={() => handleShare('whatsapp')}><WhatsAppIcon className="mr-1.5 h-4 w-4" /> WhatsApp</Button>
                  <Button variant="outline" size="sm" onClick={() => handleShare('twitter')}><Twitter className="mr-1.5 h-4 w-4" /> Twitter</Button>
                  <Button variant="outline" size="sm" onClick={handlePrint}><Printer className="mr-1.5 h-4 w-4" /> Print</Button>
                  <Button variant="outline" size="sm" onClick={handleCSVExport}><Download className="mr-1.5 h-4 w-4" /> {dictionary.export_csv}</Button>
                </div>
              </div>

              <TabsContent value="chart" className="pt-4">
                <div className="w-full h-[320px] sm:h-[380px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.yearlyData} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                      <defs>
                        <linearGradient id="npsInvGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="npsIntGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="age" label={{ value: dictionary.age_label, position: 'insideBottom', offset: -6 }} />
                      <YAxis tickFormatter={(value) => `${(value / 100000).toFixed(0)}L`} width={50} />
                      <RechartsTooltip
                        contentStyle={{ borderRadius: 'var(--radius)', border: '1px solid hsl(var(--border))', background: 'hsl(var(--background))' }}
                        formatter={(value: number, name: string) => [
                          formatCurrency(value),
                          name === 'totalInvestment' ? dictionary.total_investment : dictionary.total_interest,
                        ]}
                      />
                      <Legend wrapperStyle={{ paddingTop: 10 }} />
                      <Area type="monotone" dataKey="totalInvestment" stackId="1" stroke="hsl(var(--primary))" fill="url(#npsInvGrad)" name={dictionary.total_investment} />
                      <Area type="monotone" dataKey="totalInterest" stackId="1" stroke="hsl(var(--accent))" fill="url(#npsIntGrad)" name={dictionary.total_interest} />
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
                        <TableHead>{dictionary.table_age}</TableHead>
                        <TableHead className="text-right">{dictionary.table_opening_balance}</TableHead>
                        <TableHead className="text-right">{dictionary.table_amount_invested}</TableHead>
                        <TableHead className="text-right">{dictionary.table_interest_earned}</TableHead>
                        <TableHead className="text-right">{dictionary.table_closing_balance}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.yearlyData.map((row) => (
                        <TableRow key={row.year}>
                          <TableCell>{row.year}</TableCell>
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
      </div>
    </TooltipProvider>
  );
}
