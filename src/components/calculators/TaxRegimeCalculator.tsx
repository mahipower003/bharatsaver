'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, FileText, Twitter, Printer, Download, Info } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Dictionary } from '@/lib/types';
import { Alert, AlertDescription } from '../ui/alert';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { INCOME_TAX_2026_27, computeIncomeTax2026_27 } from '@/data/statutory-rates';

const formSchema = z.object({
  grossSalary: z.coerce.number().min(0, 'Salary must be positive'),
  basicSalary: z.coerce.number().min(0, 'Basic salary must be positive'),
  otherIncome: z.coerce.number().min(0, 'Income must be positive').default(0),
  age: z.coerce.number().min(18),
  deductions: z.object({
    section80C: z.coerce.number().min(0).max(150000).default(0),
    section80D: z.coerce.number().min(0).max(100000).default(0),
    section80CCD1B: z.coerce.number().min(0).max(50000).default(0),
    employerNps80CCD2: z.coerce.number().min(0).default(0),
    section80TTA: z.coerce.number().min(0).max(50000).default(0),
    hra: z.coerce.number().min(0).default(0),
    rentPaid: z.coerce.number().min(0).default(0),
    isMetro: z.boolean().default(true),
    homeLoanInterest: z.coerce.number().min(0).max(200000).default(0),
    lta: z.coerce.number().min(0).default(0),
  }),
});

type FormValues = z.infer<typeof formSchema>;

type TaxResult = {
  regime: string;
  standardDeduction: number;
  grossTaxableIncome: number;
  slabTax: number;
  rebateAndRelief: number;
  taxPayable: number;
  cess: number;
  totalTax: number;
  netIncome: number;
};

type CalculationResult = {
  oldRegime: TaxResult;
  newRegime: TaxResult;
  winner: string;
  savings: number;
  chartData: { name: string; tax: number }[];
};

type CalculatorProps = {
  dictionary: Dictionary['tax_regime_calculator'];
};

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52s-.669-1.611-.916-2.207c-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
  </svg>
);

export function TaxRegimeCalculator({ dictionary }: CalculatorProps) {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      grossSalary: 1500000,
      basicSalary: 750000,
      otherIncome: 0,
      age: 30,
      deductions: {
        section80C: 150000,
        section80D: 25000,
        section80CCD1B: 50000,
        employerNps80CCD2: 0,
        section80TTA: 10000,
        hra: 0,
        rentPaid: 0,
        isMetro: true,
        homeLoanInterest: 0,
        lta: 0,
      },
    },
  });

  useEffect(() => {
    runComparison(form.getValues());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const calculateHraExemption = (basic: number, hraReceived: number, rentPaid: number, isMetro: boolean) => {
    const limit1 = hraReceived;
    const limit2 = rentPaid - basic * 0.10;
    const limit3 = isMetro ? basic * 0.50 : basic * 0.40;
    return Math.max(0, Math.min(limit1, limit2, limit3));
  };

  function runComparison(values: FormValues) {
    setIsLoading(true);
    const totalIncome = values.grossSalary + values.otherIncome;

    // 1. Old Tax Regime (₹50,000 Salaried Standard Deduction + Chapter VI-A / Schedule XV + Rule 279 8-Metro HRA)
    const standardDeductionOld =
      values.grossSalary > 0
        ? Math.min(values.grossSalary, INCOME_TAX_2026_27.oldRegime.standardDeductionSalaried)
        : 0;
    const hraExemption = calculateHraExemption(
      values.basicSalary,
      values.deductions.hra,
      values.deductions.rentPaid,
      values.deductions.isMetro
    );
    const capped80TTAorTTB = Math.min(
      values.age >= 60 ? 50000 : 10000,
      values.deductions.section80TTA || 0
    );
    const employerNpsOld = Math.min(values.deductions.employerNps80CCD2 || 0, values.basicSalary * 0.10);

    const totalDeductionsOld =
      standardDeductionOld +
      values.deductions.section80C +
      values.deductions.section80D +
      values.deductions.section80CCD1B +
      employerNpsOld +
      capped80TTAorTTB +
      hraExemption +
      values.deductions.homeLoanInterest +
      values.deductions.lta;

    const taxableIncomeOld = Math.max(0, totalIncome - totalDeductionsOld);
    const taxOld = computeIncomeTax2026_27(taxableIncomeOld, values.age, 'old');

    const oldRegimeResult: TaxResult = {
      regime: 'Old',
      standardDeduction: standardDeductionOld,
      grossTaxableIncome: taxableIncomeOld,
      slabTax: taxOld.slabTax,
      rebateAndRelief: taxOld.rebate + taxOld.marginalRelief,
      taxPayable: taxOld.taxAfterRelief,
      cess: taxOld.cess,
      totalTax: taxOld.totalTax,
      netIncome: totalIncome - taxOld.totalTax,
    };

    // 2. New Tax Regime — Tax Year 2026–27 (₹75,000 Salaried Standard Deduction + 14% Employer NPS + ₹60,000 Rebate up to ₹12L + Marginal Relief)
    const standardDeductionNew =
      values.grossSalary > 0
        ? Math.min(values.grossSalary, INCOME_TAX_2026_27.newRegime.standardDeductionSalaried)
        : 0;
    const employerNpsNew = Math.min(
      values.deductions.employerNps80CCD2 || 0,
      values.basicSalary * INCOME_TAX_2026_27.newRegime.employerNps80CCD2MaxPctPrivate
    );

    const taxableIncomeNew = Math.max(0, totalIncome - standardDeductionNew - employerNpsNew);
    const taxNew = computeIncomeTax2026_27(taxableIncomeNew, values.age, 'new');

    const newRegimeResult: TaxResult = {
      regime: 'New',
      standardDeduction: standardDeductionNew,
      grossTaxableIncome: taxableIncomeNew,
      slabTax: taxNew.slabTax,
      rebateAndRelief: taxNew.rebate + taxNew.marginalRelief,
      taxPayable: taxNew.taxAfterRelief,
      cess: taxNew.cess,
      totalTax: taxNew.totalTax,
      netIncome: totalIncome - taxNew.totalTax,
    };

    const winner =
      oldRegimeResult.totalTax < newRegimeResult.totalTax
        ? dictionary?.old_regime || 'Old Tax Regime'
        : dictionary?.new_regime || 'New Tax Regime';
    const savings = Math.abs(oldRegimeResult.totalTax - newRegimeResult.totalTax);

    const chartData = [
      { name: dictionary?.old_regime || 'Old Regime', tax: Math.round(oldRegimeResult.totalTax) },
      { name: dictionary?.new_regime || 'New Regime', tax: Math.round(newRegimeResult.totalTax) },
    ];

    setResult({
      oldRegime: oldRegimeResult,
      newRegime: newRegimeResult,
      winner,
      savings,
      chartData,
    });
    setIsLoading(false);
  }

  const handlePrint = () => window.print();

  const handleShare = (platform: 'whatsapp' | 'twitter') => {
    if (!result) return;
    const url = window.location.href;
    const text = `I compared Tax Year 2026–27 tax regimes on BharatSaver! ${result.winner} saves me ${formatCurrency(result.savings)}:`;
    const shareUrl =
      platform === 'twitter'
        ? `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
        : `https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`;
    window.open(shareUrl, '_blank');
  };

  const handleCSVExport = () => {
    if (!result) return;
    const headers = ['Regime', 'Std Deduction', 'Taxable Income', 'Slab Tax', 'Rebate/Marginal Relief', 'Cess (4%)', 'Total Tax', 'Net Income'];
    const oldRow = [
      'Old Regime (FY 2026-27)',
      result.oldRegime.standardDeduction,
      Math.round(result.oldRegime.grossTaxableIncome),
      Math.round(result.oldRegime.slabTax),
      Math.round(result.oldRegime.rebateAndRelief),
      Math.round(result.oldRegime.cess),
      Math.round(result.oldRegime.totalTax),
      Math.round(result.oldRegime.netIncome),
    ];
    const newRow = [
      'New Regime (Tax Year 2026-27)',
      result.newRegime.standardDeduction,
      Math.round(result.newRegime.grossTaxableIncome),
      Math.round(result.newRegime.slabTax),
      Math.round(result.newRegime.rebateAndRelief),
      Math.round(result.newRegime.cess),
      Math.round(result.newRegime.totalTax),
      Math.round(result.newRegime.netIncome),
    ];
    const csvContent = [headers.join(','), oldRow.join(','), newRow.join(',')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'tax_regime_comparison_2026_27.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatCurrency = (value: number) =>
    Math.round(value).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

  return (
    <>
      <Card className="shadow-lg border-primary/20">
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <FileText className="h-6 w-6 text-primary" />
              <span>{dictionary?.title || 'Old vs New Tax Regime Calculator (Tax Year 2026–27)'}</span>
            </h2>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 w-fit">
              Income-tax Act, 2025 · ₹12.75L Salaried Zero-Tax
            </span>
          </div>
          <CardDescription>
            {dictionary?.form_description ||
              'Updated for Tax Year 2026–27 (FY 2026–27): ₹75,000 New Regime standard deduction (₹50,000 Old), 7 New Regime slabs (0% up to ₹4L, 30% above ₹24L), ₹60,000 rebate up to ₹12L taxable income + marginal relief, and 8-Metro 50% HRA.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(runComparison)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <FormField
                  control={form.control}
                  name="grossSalary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{dictionary?.gross_salary_label || 'Annual Gross Salary (₹)'}</FormLabel>
                      <FormControl>
                        <Input type="number" step={50000} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="basicSalary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{dictionary?.basic_salary_label || 'Annual Basic Salary + DA (₹)'}</FormLabel>
                      <FormControl>
                        <Input type="number" step={25000} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="otherIncome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{dictionary?.other_income_label || 'Other Annual Income (Interest / Rental, ₹)'}</FormLabel>
                      <FormControl>
                        <Input type="number" step={10000} {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{dictionary?.age_label || 'Age Bracket'}</FormLabel>
                      <Select onValueChange={(val) => field.onChange(Number(val))} defaultValue={String(field.value)}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="30">{dictionary?.age_below_60 || 'Below 60 Years'}</SelectItem>
                          <SelectItem value="65">{dictionary?.age_60_to_80 || 'Senior Citizen (60–79 Years)'}</SelectItem>
                          <SelectItem value="85">{dictionary?.age_above_80 || 'Super Senior Citizen (80+ Years)'}</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>

              <div className="pt-4 border-t">
                <h3 className="text-base sm:text-lg font-semibold mb-4">
                  {dictionary?.deductions_title || 'Deductions & Exemptions (80C/80D/HRA apply to Old Regime; Employer NPS 80CCD(2) applies to Both)'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                  <FormField
                    control={form.control}
                    name="deductions.section80C"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{dictionary?.section80C_label || 'Section 80C / Sec 123 (Max ₹1,50,000 — Old Only)'}</FormLabel>
                        <FormControl>
                          <Input type="number" max={150000} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="deductions.section80D"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{dictionary?.section80D_label || 'Section 80D Health Insurance (Old Only)'}</FormLabel>
                        <FormControl>
                          <Input type="number" max={100000} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="deductions.section80CCD1B"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{dictionary?.section80CCD1B_label || 'Self NPS u/s 80CCD(1B) (Max ₹50,000 — Old Only)'}</FormLabel>
                        <FormControl>
                          <Input type="number" max={50000} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="deductions.employerNps80CCD2"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Employer NPS u/s 80CCD(2) (Up to 14% Basic in New / 10% in Old)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="deductions.section80TTA"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{dictionary?.section80TTA_label || 'Savings Interest 80TTA / 80TTB (Old Only)'}</FormLabel>
                        <FormControl>
                          <Input type="number" max={50000} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="deductions.homeLoanInterest"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{dictionary?.home_loan_interest_label || 'Self-Occupied Home Loan Interest Sec 24(b) (Max ₹2L — Old Only)'}</FormLabel>
                        <FormControl>
                          <Input type="number" max={200000} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="deductions.hra"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{dictionary?.hra_label || 'Annual HRA Received (₹ — Old Only)'}</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="deductions.rentPaid"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{dictionary?.rent_paid_label || 'Annual Rent Paid (₹ — Old Only)'}</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="deductions.isMetro"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          8-Metro City (50% HRA — Mumbai, Delhi, Kolkata, Chennai, Bengaluru, Hyderabad, Pune, Ahmedabad)
                        </FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={(val) => field.onChange(val === 'true')}
                            defaultValue={String(field.value)}
                            className="flex gap-4 pt-2"
                          >
                            <FormItem className="flex items-center space-x-2">
                              <FormControl>
                                <RadioGroupItem value="true" />
                              </FormControl>
                              <FormLabel className="font-normal">Yes (50%)</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-2">
                              <FormControl>
                                <RadioGroupItem value="false" />
                              </FormControl>
                              <FormLabel className="font-normal">No (40%)</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="deductions.lta"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{dictionary?.lta_label || 'Leave Travel Allowance (LTA, ₹ — Old Only)'}</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Button type="submit" disabled={isLoading} className="w-full md:w-auto">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {dictionary?.loading || 'Comparing...'}
                  </>
                ) : (
                  dictionary?.calculate_button || 'Compare Old vs New Tax Regime'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {result && (
        <Card className="mt-8 animate-in fade-in-50 slide-in-from-bottom-5 shadow-lg border-primary/20">
          <CardHeader>
            <CardTitle>{dictionary?.results_title || 'Tax Year 2026–27 Comparison Results'}</CardTitle>
            <CardDescription className="text-lg text-primary font-semibold">
              {result.savings === 0
                ? 'Both tax regimes result in identical tax liability for your inputs.'
                : (dictionary?.result_recommendation || '{winner} saves you {savings}')
                    .replace('{winner}', result.winner)
                    .replace('{savings}', formatCurrency(result.savings))}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border p-4 rounded-xl bg-secondary/30">
                <h3 className="text-lg font-semibold text-center mb-3">
                  {dictionary?.old_regime || 'Old Tax Regime'} (₹50k Std Ded.)
                </h3>
                <div className="space-y-2 text-sm">
                  <p className="flex justify-between">
                    <span>{dictionary?.total_tax_label || 'Total Tax (incl. 4% Cess)'}</span>
                    <span className="font-bold text-lg">{formatCurrency(result.oldRegime.totalTax)}</span>
                  </p>
                  <p className="flex justify-between text-muted-foreground">
                    <span>{dictionary?.taxable_income_label || 'Net Taxable Income'}</span>
                    <span>{formatCurrency(result.oldRegime.grossTaxableIncome)}</span>
                  </p>
                  <p className="flex justify-between text-muted-foreground">
                    <span>Rebate u/s 87A</span>
                    <span>−{formatCurrency(result.oldRegime.rebateAndRelief)}</span>
                  </p>
                  <p className="flex justify-between text-muted-foreground">
                    <span>{dictionary?.net_income_label || 'Post-Tax Take-Home'}</span>
                    <span className="font-semibold text-foreground">{formatCurrency(result.oldRegime.netIncome)}</span>
                  </p>
                </div>
              </div>

              <div className="border border-primary/30 p-4 rounded-xl bg-primary/10">
                <h3 className="text-lg font-semibold text-center mb-3 text-primary">
                  {dictionary?.new_regime || 'New Tax Regime'} (₹75k Std Ded.)
                </h3>
                <div className="space-y-2 text-sm">
                  <p className="flex justify-between">
                    <span>{dictionary?.total_tax_label || 'Total Tax (incl. 4% Cess)'}</span>
                    <span className="font-bold text-lg text-primary">{formatCurrency(result.newRegime.totalTax)}</span>
                  </p>
                  <p className="flex justify-between text-muted-foreground">
                    <span>{dictionary?.taxable_income_label || 'Net Taxable Income'}</span>
                    <span>{formatCurrency(result.newRegime.grossTaxableIncome)}</span>
                  </p>
                  <p className="flex justify-between text-muted-foreground">
                    <span>Sec 87A / Sec 157 Rebate &amp; Marginal Relief</span>
                    <span>−{formatCurrency(result.newRegime.rebateAndRelief)}</span>
                  </p>
                  <p className="flex justify-between text-muted-foreground">
                    <span>{dictionary?.net_income_label || 'Post-Tax Take-Home'}</span>
                    <span className="font-semibold text-foreground">{formatCurrency(result.newRegime.netIncome)}</span>
                  </p>
                </div>
              </div>
            </div>

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription className="text-xs">
                <strong>Tax Year 2026–27 Slabs Applied (Section 202, Income-tax Act, 2025):</strong> 0% up to ₹4L · 5% ₹4–8L · 10% ₹8–12L · 15% ₹12–16L · 20% ₹16–20L · 25% ₹20–24L · 30% above ₹24L. Salaried individuals with gross salary up to <strong>₹12,75,000</strong> pay <strong>₹0 tax</strong> under the New Regime (₹75,000 standard deduction + ₹60,000 Section 157 / 87A rebate), with marginal relief protecting incomes slightly above ₹12.75L.
              </AlertDescription>
            </Alert>

            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={result.chartData} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tickFormatter={(value) => (value / 1000).toLocaleString('en-IN') + 'k'} />
                <YAxis type="category" dataKey="name" width={100} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 'var(--radius)',
                    border: '1px solid hsl(var(--border))',
                    background: 'hsl(var(--background))',
                  }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Bar dataKey="tax" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Button variant="outline" size="sm" onClick={() => handleShare('whatsapp')}>
                <WhatsAppIcon className="mr-2 h-4 w-4" /> WhatsApp
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleShare('twitter')}>
                <Twitter className="mr-2 h-4 w-4" /> Twitter
              </Button>
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" /> Print
              </Button>
              <Button variant="outline" size="sm" onClick={handleCSVExport}>
                <Download className="mr-2 h-4 w-4" /> {dictionary?.next_steps?.cta1_title || 'Export CSV'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
