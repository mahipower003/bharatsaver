
'use client';

import { useState, useEffect, useDeferredValue } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Loader2, Download, TrendingUp, Twitter, Printer, Info, RefreshCw } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts';
import { useCalculatorWorker } from '@/hooks/useWorker';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { type ChartConfig } from '@/components/ui/chart';
import type { Dictionary } from '@/lib/types';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const formSchema = z.object({
  contribution: z.coerce.number().min(500, 'Minimum contribution is ₹500').max(200000, 'Maximum contribution is ₹2,00,000'),
  contributionMode: z.enum(['monthly', 'yearly']),
  currentAge: z.coerce.number().min(18, 'Must be at least 18').max(59, 'Must be less than 60'),
  retirementAge: z.coerce.number().min(60, 'Retirement age must be 60 or more').max(75, 'Retirement age must be 75 or less'),
  expectedReturns: z.coerce.number().min(1, 'Return rate must be positive').max(20, 'Return rate seems too high'),
  annuityPercentage: z.coerce.number().min(40).max(100),
  annuityRate: z.coerce.number().min(1).max(15),
});

type NpsFormValues = z.infer<typeof formSchema>;

type YearlyData = {
  year: number;
  age: number;
  openingBalance: number;
  invested: number;
  interest: number;
  closingBalance: number;
  totalInvestment: number;
};

type CalculationResult = {
  totalCorpus: number;
  lumpSumValue: number;
  annuityValue: number;
  monthlyPension: number;
  totalInvestment: number;
  totalInterest: number;
  yearlyData: YearlyData[];
};

type NpsCalculatorProps = {
  dictionary: Dictionary['nps_calculator'];
};

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52s-.669-1.611-.916-2.207c-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
  </svg>
);


export function NpsCalculator({ dictionary }: NpsCalculatorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [lastUpdated, setLastUpdated] = useState('');
  const [include80ccd1b, setInclude80ccd1b] = useState(true);
  const [taxSlab, setTaxSlab] = useState<number>(30);
  
  const { result, isCalculating: isLoading, calculate } = useCalculatorWorker<any, CalculationResult>('nps', 150);

  const form = useForm<NpsFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      contribution: 6000,
      contributionMode: 'monthly',
      currentAge: 30,
      retirementAge: 60,
      expectedReturns: 9,
      annuityPercentage: 40,
      annuityRate: 6,
    },
  });

  const contributionMode = form.watch('contributionMode');

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const values: Partial<NpsFormValues> = {};
    const mode = params.get('mode');

    if (params.get('contribution')) values.contribution = Number(params.get('contribution'));
    if (mode === 'monthly' || mode === 'yearly') values.contributionMode = mode;
    if (params.get('age')) values.currentAge = Number(params.get('age'));
    if (params.get('retire')) values.retirementAge = Number(params.get('retire'));
    if (params.get('returns')) values.expectedReturns = Number(params.get('returns'));
    if (params.get('annuity')) values.annuityPercentage = Number(params.get('annuity'));
    if (params.get('annuityRate')) values.annuityRate = Number(params.get('annuityRate'));

    if (Object.keys(values).length > 0) {
      form.reset(values as NpsFormValues);
      handleSubmit(values as NpsFormValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const currentDate = new Date();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    setLastUpdated(`${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`);
  }, []);

  const formValues = form.watch();
  const deferredFormValues = useDeferredValue(formValues);

  useEffect(() => {
    // Basic validation check before calculation
    if (deferredFormValues.contribution >= 500 && deferredFormValues.contribution <= 200000 && 
        deferredFormValues.currentAge >= 18 && deferredFormValues.currentAge <= 59 && 
        deferredFormValues.retirementAge >= 60 && deferredFormValues.retirementAge <= 75 && 
        deferredFormValues.expectedReturns > 0 && deferredFormValues.annuityPercentage >= 40 && 
        deferredFormValues.annuityPercentage <= 100 && deferredFormValues.annuityRate > 0) {
      
      calculate({
        contribution: deferredFormValues.contribution,
        contributionMode: deferredFormValues.contributionMode,
        currentAge: deferredFormValues.currentAge,
        retirementAge: deferredFormValues.retirementAge,
        expectedReturns: deferredFormValues.expectedReturns,
        annuityPercentage: deferredFormValues.annuityPercentage,
        annuityRate: deferredFormValues.annuityRate,
      });
      
      if (typeof window !== 'undefined') {
        const timer = setTimeout(() => {
          const newQuery = `contribution=${deferredFormValues.contribution}&mode=${deferredFormValues.contributionMode}&age=${deferredFormValues.currentAge}&retire=${deferredFormValues.retirementAge}&returns=${deferredFormValues.expectedReturns}&annuity=${deferredFormValues.annuityPercentage}&annuityRate=${deferredFormValues.annuityRate}`;
          const currentQuery = window.location.search.replace(/^\?/, '');
          if (currentQuery !== newQuery) {
            window.history.replaceState(null, '', `${pathname}?${newQuery}`);
          }
        }, 300);
        return () => clearTimeout(timer);
      }
    }
  }, [deferredFormValues, calculate, pathname]);

  function handleSubmit(values: NpsFormValues) {
    // Prevent default form submission; calculations are handled automatically
  }

  const handlePrint = () => window.print();

  const handleShare = (platform: 'whatsapp' | 'twitter') => {
    if (!result) return;
    const url = window.location.href;
    const text = `I just calculated my NPS retirement corpus using BharatSaver's calculator! I'm projected to get a corpus of ${formatCurrency(result.totalCorpus)} and a monthly pension of ${formatCurrency(result.monthlyPension)}. Plan your retirement too:`;

    let shareUrl = '';
    if (platform === 'twitter') {
      shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
    } else if (platform === 'whatsapp') {
      shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`;
    }

    if (shareUrl) window.open(shareUrl, '_blank');
  };

  const handleCSVExport = () => {
    if (!result) return;
    const headers = [
      dictionary.table_year,
      dictionary.table_age,
      dictionary.table_opening_balance,
      dictionary.table_amount_invested,
      dictionary.table_interest_earned,
      dictionary.table_closing_balance,
    ];
    let csvContent = headers.join(',') + '\n';
    result.yearlyData.forEach(row => {
      const rowData = [
        row.year,
        row.age,
        Math.round(row.openingBalance),
        Math.round(row.invested),
        Math.round(row.interest),
        Math.round(row.closingBalance),
      ];
      csvContent += rowData.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) URL.revokeObjectURL(link.href);
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', 'nps_projection.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }

  const chartConfig = {
    totalInvestment: { label: dictionary.total_investment, color: "hsl(var(--primary))" },
    totalInterest: { label: dictionary.total_interest, color: "hsl(var(--accent))" },
  } satisfies ChartConfig;

  return (
    <TooltipProvider>
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <TrendingUp className="h-6 w-6 text-primary" />
              <span>{dictionary.title}</span>
            </h2>
            {lastUpdated && (
              <p className="text-sm text-muted-foreground mt-1 whitespace-nowrap">{dictionary.last_updated} {lastUpdated}</p>
            )}
          </div>
          <CardDescription>{dictionary.form_description}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="contributionMode"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>{dictionary.contribution_mode}</FormLabel>
                        <FormControl>
                          <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4">
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl><RadioGroupItem value="monthly" /></FormControl>
                              <FormLabel className="font-normal">{dictionary.monthly_mode}</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl><RadioGroupItem value="yearly" /></FormControl>
                              <FormLabel className="font-normal">{dictionary.yearly_mode}</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="contribution"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{contributionMode === 'yearly' ? dictionary.yearly_contribution_label : dictionary.monthly_contribution_label}</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="expectedReturns"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{dictionary.expected_returns_label}</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="currentAge"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{dictionary.current_age_label}: {field.value} years</FormLabel>
                        <FormControl>
                          <Slider min={18} max={59} step={1} value={[field.value]} onValueChange={(vals) => field.onChange(vals[0])} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="retirementAge"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{dictionary.retirement_age_label}: {field.value} years</FormLabel>
                        <FormControl>
                          <Slider min={60} max={75} step={1} value={[field.value]} onValueChange={(vals) => field.onChange(vals[0])} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                <FormField
                  control={form.control}
                  name="annuityPercentage"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center gap-2">
                        <FormLabel>{dictionary.annuity_percentage_label}: {field.value}%</FormLabel>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button type="button" className="inline-flex" tabIndex={-1}>
                              <Info className="h-4 w-4 text-muted-foreground hover:text-primary transition-colors" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="max-w-xs text-sm">Minimum 40% of the corpus must be used to purchase an annuity (pension) at retirement. The remaining can be withdrawn as a lump sum.</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <FormControl>
                        <Slider min={40} max={100} step={5} value={[field.value]} onValueChange={(vals) => field.onChange(vals[0])} />
                      </FormControl>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Button type="button" size="sm" variant={field.value === 40 ? 'default' : 'outline'} onClick={() => field.onChange(40)}>
                          40% Annuity / 60% Tax-Free Lump Sum
                        </Button>
                        <Button type="button" size="sm" variant={field.value === 60 ? 'default' : 'outline'} onClick={() => field.onChange(60)}>
                          60% Annuity / 40% Lump Sum
                        </Button>
                      </div>
                      <CardDescription>{dictionary.annuity_percentage_description}</CardDescription>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="annuityRate"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center gap-2">
                        <FormLabel>{dictionary.annuity_rate_label}: {field.value}%</FormLabel>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button type="button" className="inline-flex" tabIndex={-1}>
                              <Info className="h-4 w-4 text-muted-foreground hover:text-primary transition-colors" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="max-w-xs text-sm">The expected interest rate on the purchased annuity which determines your monthly pension amount. Usually between 5-7%.</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <FormControl>
                        <Slider min={1} max={15} step={0.5} value={[field.value]} onValueChange={(vals) => field.onChange(vals[0])} />
                      </FormControl>
                      <CardDescription>{dictionary.annuity_rate_description}</CardDescription>
                    </FormItem>
                  )}
                />
              </div>

              {/* Section 80CCD(1B) Extra ₹50,000 Deduction Toggle (Old Tax Regime) */}
              <div className="rounded-lg border bg-muted/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Section 80CCD(1B) Extra ₹50,000 Deduction (Old Tax Regime)
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Over and above the ₹1.5 lakh Section 80C limit.{' '}
                    {include80ccd1b
                      ? `Saves ₹${Math.round(50000 * (taxSlab / 100) * 1.04).toLocaleString('en-IN')}/year in tax (${taxSlab}% slab + 4% cess).`
                      : 'Toggle ON to include extra ₹50,000 annual tax saving.'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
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
                      {slab}% Slab
                    </Button>
                  ))}
                  <Button
                    type="button"
                    size="sm"
                    variant={!include80ccd1b ? 'secondary' : 'ghost'}
                    onClick={() => setInclude80ccd1b((prev) => !prev)}
                  >
                    {include80ccd1b ? 'ON' : 'OFF'}
                  </Button>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoading && <div className="text-center py-12"><Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" /></div>}

      {result && (
        <Card className="mt-8 animate-in fade-in-50 slide-in-from-bottom-5 shadow-lg">
          <CardHeader>
            <CardTitle>{dictionary.results_title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 text-center">
              <div className="bg-primary/10 p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">{dictionary.total_corpus}</p>
                <p className="text-2xl font-bold text-primary">{formatCurrency(result.totalCorpus)}</p>
              </div>
              <div className="bg-green-500/10 p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">{dictionary.monthly_pension}</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(result.monthlyPension)}</p>
              </div>
              <div className="bg-secondary p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">{dictionary.total_investment}</p>
                <p className="text-xl font-bold">{formatCurrency(result.totalInvestment)}</p>
              </div>
              <div className="bg-accent/10 p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">{dictionary.total_interest}</p>
                <p className="text-xl font-bold text-accent-foreground">{formatCurrency(result.totalInterest)}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 text-center">
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">{dictionary.lump_sum_value}</p>
                <p className="text-xl font-bold">{formatCurrency(result.lumpSumValue)}</p>
              </div>
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">{dictionary.annuity_value}</p>
                <p className="text-xl font-bold">{formatCurrency(result.annuityValue)}</p>
              </div>
            </div>


            <Tabs defaultValue="chart">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-grid">
                  <TabsTrigger value="chart">{dictionary.view_chart}</TabsTrigger>
                  <TabsTrigger value="table">{dictionary.view_table}</TabsTrigger>
                </TabsList>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleShare('whatsapp')}><WhatsAppIcon className="mr-2 h-4 w-4" /> WhatsApp</Button>
                  <Button variant="outline" size="sm" onClick={() => handleShare('twitter')}><Twitter className="mr-2 h-4 w-4" /> Twitter</Button>
                  <Button variant="outline" size="sm" onClick={handlePrint}><Printer className="mr-2 h-4 w-4" /> Print</Button>
                  <Button variant="outline" size="sm" onClick={handleCSVExport}><Download className="mr-2 h-4 w-4" />{dictionary.export_csv}</Button>
                </div>
              </div>

              <TabsContent value="chart" className="pt-4">
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={result.yearlyData} margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorInvestment" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} /><stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient>
                      <linearGradient id="colorInterest" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.8} /><stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} /></linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="age" label={{ value: dictionary.age_label, position: 'insideBottom', offset: -10 }} />
                    <YAxis tickFormatter={(value) => (value / 100000).toLocaleString('en-IN') + 'L'} label={{ value: dictionary.amount_in_lakhs, angle: -90, position: 'insideLeft' }} />
                    <RechartsTooltip
                      contentStyle={{ borderRadius: "var(--radius)", border: "1px solid hsl(var(--border))", background: "hsl(var(--background))" }}
                      formatter={(value: number, name: string) => [formatCurrency(value), chartConfig[name as keyof typeof chartConfig]?.label]}
                    />
                    <Legend />
                    <Area type="monotone" dataKey="totalInvestment" stackId="1" stroke="hsl(var(--primary))" fill="url(#colorInvestment)" name="totalInvestment" />
                    <Area type="monotone" dataKey="interest" stackId="1" stroke="hsl(var(--accent))" fill="url(#colorInterest)" name="totalInterest" />
                  </AreaChart>
                </ResponsiveContainer>
              </TabsContent>
              <TabsContent value="table" className="pt-4">
                <div className="overflow-x-auto max-h-[400px]">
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
      )}
    </TooltipProvider>
  );
}
