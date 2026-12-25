'use client';

import { useTransition, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Loader2,
  AlertTriangle,
  CalculatorIcon,
  Download,
  Printer,
  Twitter,
  Link as LinkIcon,
  Mail,
  Info,
  ShieldCheck,
} from 'lucide-react';
import {
  useLicSurrenderCalculator,
  estimateDefaultAnnualBasePremium,
  SURRENDER_PLAN_SPECS,
  type LicSurrenderFormValues,
} from '@/hooks/use-lic-surrender-calculator';
import { useToast } from '@/hooks/use-toast';
import { licPlans } from '@/data/lic-plans';

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52s-.669-1.611-.916-2.207c-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
  </svg>
);

const formSchema = z.object({
  plan: z.string().min(1, 'Please select a plan'),
  basicSumAssured: z.coerce.number().min(50000, 'Sum Assured must be at least ₹50,000'),
  policyTerm: z.coerce.number().min(5, 'Policy term must be at least 5 years'),
  premiumsPaid: z.coerce.number().min(1, 'At least 1 full policy year completed is required'),
  totalPremiumsPayable: z.coerce.number().min(1, 'Total payable years must be at least 1'),
  annualBasePremium: z.coerce.number().min(1000, 'Enter annual/single base premium (excl. taxes & riders)'),
  vestedBonus: z.coerce.number().min(0).default(0),
  survivalBenefitsReceived: z.coerce.number().min(0).default(0),
  loanPrincipal: z.coerce.number().min(0).default(0),
});

export function LicSurrenderValueCalculator({ dictionary }: { dictionary: any }) {
  const { result, isLoading, error, performCalculation } = useLicSurrenderCalculator();
  const { toast } = useToast();
  const [, startTransition] = useTransition();
  const toolDict = dictionary?.tool || {};

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      plan: '715',
      basicSumAssured: 1000000,
      policyTerm: 20,
      premiumsPaid: 5,
      totalPremiumsPayable: 20,
      annualBasePremium: 53500,
      vestedBonus: 225000,
      survivalBenefitsReceived: 0,
      loanPrincipal: 0,
    },
  });

  useEffect(() => {
    startTransition(() => {
      performCalculation(form.getValues() as LicSurrenderFormValues);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(values: z.infer<typeof formSchema>) {
    startTransition(() => {
      performCalculation(values as LicSurrenderFormValues);
    });
  }

  const formatCurrency = (value: number) =>
    Math.round(value).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

  const handlePrint = () => window.print();

  const handleShare = (platform: 'whatsapp' | 'twitter') => {
    if (!result) return;
    const url = window.location.href;
    const text = (toolDict.share_text || 'Estimated LIC surrender payout: {payout}').replace(
      '{payout}',
      formatCurrency(result.netPayout)
    );
    const shareUrl =
      platform === 'twitter'
        ? `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
        : `https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`;
    window.open(shareUrl, '_blank');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: toolDict.copy_success_title || 'Link Copied',
      description: toolDict.copy_success_description || 'Calculator link copied to clipboard.',
    });
  };

  const handleCSVExport = () => {
    if (!result) return;
    const rows = [
      ['Parameter', 'Value'],
      ['Selected Plan', `"${result.planCodeLabel}"`],
      ['Completed Policy Years', String(result.policyYearCompleted)],
      ['Total Base Premiums Paid (excl. tax/riders)', String(Math.round(result.totalBasePremiumsPaid))],
      ['Paid-Up Sum Assured', String(Math.round(result.paidUpSumAssured))],
      ['GSV (Premium Component)', String(Math.round(result.gsv.premiumComponent))],
      ['GSV (Bonus Component)', String(Math.round(result.gsv.bonusComponent))],
      ['Survival Benefits Deducted', String(Math.round(result.gsv.survivalDeduction))],
      ['Total Guaranteed Surrender Value (GSV)', String(Math.round(result.gsv.total))],
      ['Indicative Special Surrender Value (SSV)', String(Math.round(result.ssv))],
      ['Gross Surrender Value (Higher of GSV / SSV)', String(Math.round(result.grossSurrenderValue))],
      ['Outstanding Policy Loan Deducted', String(Math.round(result.loanAdjustments.principal))],
      ['Estimated Net Surrender Payout', String(Math.round(result.netPayout))],
    ];
    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'lic_surrender_value_summary.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const applyPreset = (preset: {
    plan: string;
    basicSumAssured: number;
    policyTerm: number;
    premiumsPaid: number;
    totalPremiumsPayable: number;
    annualBasePremium: number;
    vestedBonus: number;
    survivalBenefitsReceived?: number;
  }) => {
    form.setValue('plan', preset.plan);
    form.setValue('basicSumAssured', preset.basicSumAssured);
    form.setValue('policyTerm', preset.policyTerm);
    form.setValue('premiumsPaid', preset.premiumsPaid);
    form.setValue('totalPremiumsPayable', preset.totalPremiumsPayable);
    form.setValue('annualBasePremium', preset.annualBasePremium);
    form.setValue('vestedBonus', preset.vestedBonus);
    form.setValue('survivalBenefitsReceived', preset.survivalBenefitsReceived ?? 0);
    startTransition(() => {
      performCalculation(form.getValues() as LicSurrenderFormValues);
    });
  };

  const selectedPlan = form.watch('plan');
  const selectedSpec = SURRENDER_PLAN_SPECS[selectedPlan] || SURRENDER_PLAN_SPECS['715'];
  const isMoneyBack = selectedSpec.category === 'money-back';
  const isSinglePay = selectedSpec.category === 'single-premium' || selectedPlan === 'nivesh_plus';

  return (
    <>
      <Card className="shadow-lg border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <CalculatorIcon className="h-6 w-6 text-primary" />
            {toolDict.title || 'LIC Surrender Value Calculator (GSV vs IRDAI 2024 Indicative SSV)'}
          </CardTitle>
          <CardDescription className="pt-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mr-2">
              Quick Verified Plan Presets:
            </span>
            <span className="inline-flex flex-wrap gap-2 mt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  applyPreset({
                    plan: 'new_endowment_plan',
                    basicSumAssured: 500000,
                    policyTerm: 20,
                    premiumsPaid: 5,
                    totalPremiumsPayable: 20,
                    annualBasePremium: 24400,
                    vestedBonus: 105000,
                  })
                }
              >
                Plan 714/914 (New Endowment)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  applyPreset({
                    plan: '715',
                    basicSumAssured: 1000000,
                    policyTerm: 20,
                    premiumsPaid: 5,
                    totalPremiumsPayable: 20,
                    annualBasePremium: 53500,
                    vestedBonus: 225000,
                  })
                }
              >
                Plan 715/915 (Jeevan Anand)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  applyPreset({
                    plan: 'lic-jeevan-labh-calculator',
                    basicSumAssured: 1000000,
                    policyTerm: 25,
                    premiumsPaid: 6,
                    totalPremiumsPayable: 16,
                    annualBasePremium: 47000,
                    vestedBonus: 282000,
                  })
                }
              >
                Plan 736/936 (Jeevan Labh)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  applyPreset({
                    plan: 'new_money_back_20',
                    basicSumAssured: 500000,
                    policyTerm: 20,
                    premiumsPaid: 6,
                    totalPremiumsPayable: 15,
                    annualBasePremium: 37500,
                    vestedBonus: 117000,
                    survivalBenefitsReceived: 100000,
                  })
                }
              >
                Plan 720/920 (Money Back 20 Yrs)
              </Button>
            </span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isMoneyBack && (
            <Alert className="mb-6 border-amber-300 bg-amber-50/70 dark:bg-amber-950/30">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertTitle>Money-Back Survival Benefit Deduction Rule</AlertTitle>
              <AlertDescription className="text-xs sm:text-sm">
                For LIC Money-Back plans (720, 721, 732, 734, 748, 881, 764, 863), any periodic survival benefits already paid out before surrender are deducted from your Paid-Up / Surrender Value per policy bond rules. Enter any survival payouts received below.
              </AlertDescription>
            </Alert>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="plan"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{toolDict.plan_label || 'LIC Policy Plan'}</FormLabel>
                      <Select
                        onValueChange={(newPlan) => {
                          field.onChange(newPlan);
                          const sa = Number(form.getValues('basicSumAssured')) || 1000000;
                          const spec = SURRENDER_PLAN_SPECS[newPlan] || SURRENDER_PLAN_SPECS['715'];
                          const nextPpt =
                            spec.category === 'single-premium' || newPlan === 'nivesh_plus'
                              ? 1
                              : Number(form.getValues('totalPremiumsPayable')) || 20;
                          if (spec.category === 'single-premium' || newPlan === 'nivesh_plus') {
                            form.setValue('totalPremiumsPayable', 1);
                          }
                          form.setValue('annualBasePremium', estimateDefaultAnnualBasePremium(newPlan, sa, nextPpt));
                        }}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select an LIC Plan" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {licPlans.map((group) => (
                            <SelectGroup key={group.label}>
                              <h3 className="pl-8 pr-2 py-1.5 text-sm font-semibold text-muted-foreground">
                                {group.label}
                              </h3>
                              {group.plans.map((plan) => (
                                <SelectItem key={plan.value} value={plan.value}>
                                  {plan.label}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="basicSumAssured"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{toolDict.basic_sa_label || 'Basic Sum Assured (₹)'}</FormLabel>
                      <FormControl>
                        <Input type="number" step={50000} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="annualBasePremium"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {isSinglePay
                          ? 'Single Base Premium Paid (₹, excl. tax/riders)'
                          : 'Annual Base Premium Paid (₹/yr, excl. tax/riders)'}
                      </FormLabel>
                      <FormControl>
                        <Input type="number" step={1000} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="policyTerm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{toolDict.policy_term_label || 'Policy Term (Years)'}</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="premiumsPaid"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {isSinglePay
                          ? 'Completed Policy Years Held'
                          : toolDict.premiums_paid_label || 'Full Policy Years Paid'}
                      </FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="totalPremiumsPayable"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{toolDict.total_premiums_payable_label || 'Premium Paying Term (PPT Years)'}</FormLabel>
                      <FormControl>
                        <Input type="number" disabled={isSinglePay} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="vestedBonus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {selectedSpec.category === 'guaranteed-addition'
                          ? 'Accrued Guaranteed Additions (₹)'
                          : toolDict.vested_bonus_label || 'Accrued Vested Bonus / GA (₹)'}
                      </FormLabel>
                      <FormControl>
                        <Input type="number" step={5000} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {isMoneyBack && (
                  <FormField
                    control={form.control}
                    name="survivalBenefitsReceived"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Money-Back Payouts Already Received (₹)</FormLabel>
                        <FormControl>
                          <Input type="number" step={10000} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="loanPrincipal"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{toolDict.loan_principal_label || 'Outstanding Policy Loan + Interest (₹)'}</FormLabel>
                      <FormControl>
                        <Input type="number" step={5000} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {toolDict.calculating || 'Calculating...'}
                  </>
                ) : (
                  toolDict.calculate_button || 'Calculate GSV & Indicative SSV'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive" className="mt-8">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && (
        <Card className="mt-8 animate-in fade-in-50 border-primary/20 shadow-lg">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>{toolDict.results_title || 'Surrender Value Breakdown (Higher of GSV vs SSV)'}</CardTitle>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {result.planCodeLabel}
              </span>
            </div>

            {result.advisoryNotice && (
              <Alert className="mt-3 border-amber-400/50 bg-amber-50/70 dark:bg-amber-950/30">
                <Info className="h-4 w-4 text-amber-600" />
                <AlertTitle className="text-xs sm:text-sm font-bold">Regulatory &amp; Policy Bond Rule</AlertTitle>
                <AlertDescription className="text-xs leading-relaxed">{result.advisoryNotice}</AlertDescription>
              </Alert>
            )}
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-center">
              <div className="border p-4 rounded-xl bg-muted/60">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {toolDict.gsv_label || 'Guaranteed Surrender Value (GSV — Min 2 Yrs)'}
                </p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(result.gsv.total)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {result.category === 'ulip'
                    ? 'N/A — ULIPs pay Unit / Discontinuance Fund Value'
                    : `${Math.round(result.gsvFactorPrem * 100)}% of base premiums (${formatCurrency(
                        result.gsv.premiumComponent
                      )}) + ${Math.round(result.gsvFactorBonus * 100)}% of bonus (${formatCurrency(
                        result.gsv.bonusComponent
                      )})${
                        result.gsv.survivalDeduction > 0
                          ? ` − ${formatCurrency(result.gsv.survivalDeduction)} Money-Back received`
                          : ''
                      }`}
                </p>
              </div>

              <div className="border border-primary/30 p-4 rounded-xl bg-primary/10">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  {result.category === 'ulip'
                    ? 'Indicative ULIP Unit / Discontinuance Fund Value'
                    : toolDict.ssv_label || 'Indicative Special Surrender Value (SSV — IRDAI 2024)'}
                </p>
                <p className="text-2xl font-bold text-primary mt-1">{formatCurrency(result.ssv)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {result.category === 'ulip'
                    ? '0% surrender penalty after 5 completed policy years'
                    : `PV factor ${(result.ssvDiscountFactor * 100).toFixed(1)}% at ${result.ssvBenchmarkRatePct.toFixed(
                        2
                      )}% (10-yr G-Sec + 50 bps) × Paid-Up Value`}
                </p>
              </div>
            </div>

            <div className="text-center border-t pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {toolDict.net_payout_label || 'Estimated Net Surrender Payout (LIC Pays Higher of GSV or SSV)'}
              </p>
              <p className="text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {formatCurrency(result.netPayout)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Gross {result.winningMethod === 'GSV' ? 'GSV' : 'SSV'} ({formatCurrency(result.grossSurrenderValue)}) −
                Loan ({formatCurrency(result.loanAdjustments.principal)}) | Total Base Premiums Paid:{' '}
                <strong>{formatCurrency(result.totalBasePremiumsPaid)}</strong>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-muted/40 p-3.5 rounded-xl border">
              <div>
                <span className="text-muted-foreground block">{toolDict.paid_up_sa_label || 'Paid-Up Sum Assured'}:</span>
                <strong className="text-sm text-foreground">{formatCurrency(result.paidUpSumAssured)}</strong>
                <span className="text-[11px] text-muted-foreground block">
                  ({(result.paidUpRatio * 100).toFixed(1)}% proportionate cover if made Paid-Up instead of surrendering)
                </span>
              </div>
              <div>
                <span className="text-muted-foreground block">Section 80C / Sec 123 Reversal Check:</span>
                <strong className={`text-sm ${result.taxNote.reverses80C ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {result.taxNote.reverses80C
                    ? result.category === 'ulip'
                      ? 'Reverses (< 5 Yrs ULIP)'
                      : 'Reverses (< 2 Full Yrs)'
                    : 'Safe (No 80C Reversal)'}
                </strong>
                <span className="text-[11px] text-muted-foreground block">Old Tax Regime deductions claimed earlier</span>
              </div>
              <div>
                <span className="text-muted-foreground block">Section 10(10D) / Sec 11 &amp; 194DA TDS:</span>
                <strong
                  className={`text-sm ${
                    (result.taxNote.exceeds5LCap || result.taxNote.exceeds10PctSa) &&
                    result.taxNote.netGainOverPremiums > 0
                      ? 'text-amber-600'
                      : 'text-emerald-600'
                  }`}
                >
                  {(result.taxNote.exceeds5LCap || result.taxNote.exceeds10PctSa) &&
                  result.taxNote.netGainOverPremiums > 0
                    ? `Net Gain Taxable (2% TDS on ${formatCurrency(result.taxNote.netGainOverPremiums)})`
                    : 'No Taxable Net Gain'}
                </strong>
                <span className="text-[11px] text-muted-foreground block">
                  ₹5L non-ULIP / ₹2.5L ULIP &amp; 10% SA cap check
                </span>
              </div>
            </div>

            <Alert className="bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500/30">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <AlertTitle className="text-xs font-bold">Alternative Before Surrendering: Paid-Up Conversion or Policy Loan</AlertTitle>
              <AlertDescription className="text-xs text-muted-foreground">
                Converting to a <strong>Reduced Paid-Up Policy</strong> stops all future premium payments while preserving{' '}
                <strong>{formatCurrency(result.netPaidUpSumAssuredAfterSb)}</strong> Paid-Up Sum Assured plus{' '}
                <strong>{formatCurrency(result.gsv.bonusComponent > 0 ? form.getValues('vestedBonus') : 0)}</strong>{' '}
                already-vested bonuses till maturity — or you can borrow up to 75%–85% of surrender value via an LIC Policy Loan without terminating cover. Verify your exact day-wise SSV quote at your LIC branch or Customer Portal.
              </AlertDescription>
            </Alert>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => handleShare('whatsapp')}>
                <WhatsAppIcon className="mr-2 h-4 w-4" /> WhatsApp
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleShare('twitter')}>
                <Twitter className="mr-2 h-4 w-4" /> Twitter
              </Button>
              <Button variant="outline" size="sm" onClick={handleCopyLink}>
                <LinkIcon className="mr-2 h-4 w-4" /> {toolDict.copy_link_cta || 'Copy Link'}
              </Button>
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" /> {toolDict.print_cta || 'Print'}
              </Button>
              <Button variant="outline" size="sm" onClick={handleCSVExport}>
                <Download className="mr-2 h-4 w-4" /> {toolDict.export_csv_cta || 'Export CSV'}
              </Button>
              <Button variant="outline" size="sm" onClick={() => (window.location.href = 'mailto:')}>
                <Mail className="mr-2 h-4 w-4" /> {toolDict.email_cta || 'Email'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
