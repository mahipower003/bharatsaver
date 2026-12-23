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
  calculateAdvanceAnnuityAmount,
  calculateAnnuityTax,
  calculateDeathBenefitInstalment,
  calculateLiquidityWithdrawal,
  calculateNewJeevanDharaII,
  calculatePaidUpAnnuity,
  DHARA_II_MODES,
  DHARA_II_OPTION_META,
  DHARA_II_OFFICIAL_PRESETS,
  DHARA_II_TAX_SLAB_PRESETS,
  estimateRevivalInterest,
  getMinimumRegularInstalmentPremium,
  getMinimumSinglePurchasePrice,
  getMaxVestingAge,
  getMinDefermentYears,
  getPaidUpDeathBenefit,
  isPaidUpAnnuityBelowMinimum,
  MODAL_ANNUITY_FACTOR,
  PLAN_892_UIN,
  PREMIUM_CONVERSION_FACTOR,
  validateTopUpRequest,
  type DharaIIMode,
  type DharaIIOption,
  type DharaIIPremiumType,
} from '@/lib/lic-new-jeevan-dhara-ii';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(Number.isFinite(amount) ? amount : 0));

const formatLakhs = (val: number) => {
  if (val >= 10000000) {
    return `₹${(val / 10000000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')} Cr`;
  }
  if (val >= 100000) {
    return `₹${(val / 100000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}L`;
  }
  return formatINR(val);
};

const MODE_LABELS: Record<DharaIIMode, string> = {
  yearly: 'Yearly',
  'half-yearly': 'Half-Yearly',
  quarterly: 'Quarterly',
  monthly: 'Monthly',
};

const MODE_FREQ: Record<DharaIIMode, number> = {
  yearly: 1,
  'half-yearly': 2,
  quarterly: 4,
  monthly: 12,
};

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getMinRequired(
  option: DharaIIOption,
  dp: number,
  age: number,
  premiumMode: DharaIIMode,
  divyangjan: boolean,
  premiumType: DharaIIPremiumType = DHARA_II_OPTION_META[option].premiumType
): number {
  return premiumType === 'single'
    ? getMinimumSinglePurchasePrice(option, dp, age, divyangjan && option === 10)
    : getMinimumRegularInstalmentPremium(option, dp, age, premiumMode);
}

const INITIAL_DEFAULTS = {
  option: 1 as DharaIIOption,
  primaryAge: 45,
  secondaryAge: 40,
  defermentYears: 10,
  premiumMode: 'yearly' as DharaIIMode,
  annuityMode: 'yearly' as DharaIIMode,
  premiumAmount: 50000,
  channel: 'offline' as 'online' | 'offline',
  existingPolicyholder: false,
  divyangjan: false,
  qrops: false,
  quote: '',
};

export function LicNewJeevanDharaIICalculator() {
  const [option, setOption] = useState<DharaIIOption>(INITIAL_DEFAULTS.option);
  const [primaryAge, setPrimaryAge] = useState<number>(INITIAL_DEFAULTS.primaryAge);
  const [secondaryAge, setSecondaryAge] = useState<number>(INITIAL_DEFAULTS.secondaryAge);
  const [defermentYears, setDefermentYears] = useState<number>(INITIAL_DEFAULTS.defermentYears);
  const [premiumMode, setPremiumMode] = useState<DharaIIMode>(INITIAL_DEFAULTS.premiumMode);
  const [annuityMode, setAnnuityMode] = useState<DharaIIMode>(INITIAL_DEFAULTS.annuityMode);
  const [premiumAmount, setPremiumAmount] = useState<number>(INITIAL_DEFAULTS.premiumAmount);
  const [channel, setChannel] = useState<'online' | 'offline'>(INITIAL_DEFAULTS.channel);
  const [existingPolicyholder, setExistingPolicyholder] = useState<boolean>(INITIAL_DEFAULTS.existingPolicyholder);
  const [divyangjan, setDivyangjan] = useState<boolean>(INITIAL_DEFAULTS.divyangjan);
  const [qrops, setQrops] = useState<boolean>(INITIAL_DEFAULTS.qrops);
  const [quote, setQuote] = useState<string>(INITIAL_DEFAULTS.quote);
  const [showFullSchedule, setShowFullSchedule] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  // Rule-tool local states
  const [deathClaimInput, setDeathClaimInput] = useState<string>('');
  const [deathInstMode, setDeathInstMode] = useState<DharaIIMode>('yearly');
  const [deathInstYears, setDeathInstYears] = useState<5 | 10 | 15>(5);
  const [paidUpYears, setPaidUpYears] = useState<number>(2);
  const [overdueMonths, setOverdueMonths] = useState<number>(6);
  const [topUpAmount, setTopUpAmount] = useState<number>(50000);
  const [liqYears, setLiqYears] = useState<number>(5);
  const [liqTimes, setLiqTimes] = useState<number>(0);
  const [liqCum, setLiqCum] = useState<number>(0);
  const [liqPct, setLiqPct] = useState<number>(10);
  const [liqBaseSv, setLiqBaseSv] = useState<string>('');
  const [advYears, setAdvYears] = useState<number>(5);
  const [advPct, setAdvPct] = useState<number>(100);
  const [taxSlab, setTaxSlab] = useState<number>(20);

  useEffect(() => {
    setMounted(true);
  }, []);

  const meta = DHARA_II_OPTION_META[option];
  const premiumType = meta.premiumType;
  const isJointLife = meta.lifeType === 'joint';
  const minDp = getMinDefermentYears(premiumType);
  const maxVestingAge = getMaxVestingAge(option);
  const minPrimaryAge = Math.max(18, 30 - defermentYears);
  const maxPrimaryAge = Math.max(minPrimaryAge, maxVestingAge - defermentYears);
  const secondaryMaxAge = Math.max(18, (option === 8 ? 65 : 70) - defermentYears);

  const parsedQuote = useMemo(() => {
    const trimmed = quote.trim();
    if (trimmed === '') return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  }, [quote]);

  const result = useMemo(
    () =>
      calculateNewJeevanDharaII({
        option,
        primaryAge,
        secondaryAge: isJointLife ? secondaryAge : undefined,
        defermentYears,
        premiumMode,
        annuityMode,
        premiumAmount,
        channel,
        existingPolicyholder,
        divyangjan,
        exactAnnualAnnuityQuote: parsedQuote,
        qrops,
      }),
    [
      option,
      primaryAge,
      secondaryAge,
      isJointLife,
      defermentYears,
      premiumMode,
      annuityMode,
      premiumAmount,
      channel,
      existingPolicyholder,
      divyangjan,
      parsedQuote,
      qrops,
    ]
  );

  const minRequired = useMemo(
    () => getMinRequired(option, defermentYears, primaryAge, premiumMode, divyangjan, premiumType),
    [option, defermentYears, primaryAge, premiumMode, divyangjan, premiumType]
  );

  const quickPremiums = useMemo(() => {
    const candidates = premiumType === 'single'
      ? [50000, 100000, 500000, 1000000, 2500000]
      : [minRequired, 50000, 100000, 200000, 500000];
    return Array.from(new Set(candidates.filter((v) => v >= minRequired && v > 0)))
      .sort((a, b) => a - b)
      .slice(0, 5);
  }, [premiumType, minRequired]);

  const adjustPremiumIfBelowMin = (
    nextOption: DharaIIOption,
    nextDp: number,
    nextAge: number,
    nextMode: DharaIIMode,
    nextDivyangjan: boolean,
    currentPremium: number
  ) => {
    const minReq = getMinRequired(nextOption, nextDp, nextAge, nextMode, nextDivyangjan);
    return currentPremium < minReq ? minReq : currentPremium;
  };

  const handleDpChange = (nextDp: number) => {
    const dpClamped = clampNumber(Math.round(nextDp), minDp, 15);
    const nextMinAge = Math.max(18, 30 - dpClamped);
    const nextMaxAge = Math.max(nextMinAge, maxVestingAge - dpClamped);
    const nextAge = clampNumber(primaryAge, nextMinAge, nextMaxAge);
    const nextSecMax = Math.max(18, (option === 8 ? 65 : 70) - dpClamped);
    const nextSec = clampNumber(secondaryAge, 18, nextSecMax);
    setDefermentYears(dpClamped);
    setPrimaryAge(nextAge);
    setSecondaryAge(nextSec);
    setPremiumAmount((p) => adjustPremiumIfBelowMin(option, dpClamped, nextAge, premiumMode, divyangjan, p));
  };

  const handlePrimaryAgeChange = (nextAge: number) => {
    const ageClamped = clampNumber(Math.round(nextAge), minPrimaryAge, maxPrimaryAge);
    setPrimaryAge(ageClamped);
    setPremiumAmount((p) => adjustPremiumIfBelowMin(option, defermentYears, ageClamped, premiumMode, divyangjan, p));
  };

  const handleOptionChange = (nextOption: DharaIIOption) => {
    const nextMeta = DHARA_II_OPTION_META[nextOption];
    const nextType = nextMeta.premiumType;
    const nextMaxVesting = getMaxVestingAge(nextOption);
    const nextMinAge = Math.max(18, 30 - defermentYears);
    const nextMaxAge = Math.max(nextMinAge, nextMaxVesting - defermentYears);
    const nextAge = clampNumber(primaryAge, nextMinAge, nextMaxAge);
    const nextSecMax = Math.max(18, (nextOption === 8 ? 65 : 70) - defermentYears);
    const nextSec = clampNumber(secondaryAge, 18, nextSecMax);
    const nextDiv = nextOption === 10 ? divyangjan : false;
    let nextPremium = premiumAmount;
    if (nextType !== premiumType) {
      nextPremium = nextType === 'single' ? 500000 : 50000;
    }
    nextPremium = adjustPremiumIfBelowMin(nextOption, defermentYears, nextAge, premiumMode, nextDiv, nextPremium);
    setOption(nextOption);
    setPrimaryAge(nextAge);
    setSecondaryAge(nextSec);
    if (nextOption !== 10) setDivyangjan(false);
    if (nextOption !== 10 && nextOption !== 11) setQrops(false);
    setPremiumAmount(Math.round(nextPremium));
  };

  const handlePremiumModeChange = (nextMode: DharaIIMode) => {
    setPremiumMode(nextMode);
    if (premiumType === 'regular') {
      setPremiumAmount((p) => adjustPremiumIfBelowMin(option, defermentYears, primaryAge, nextMode, divyangjan, p));
    }
  };

  const handleChannelChange = (nextChannel: 'online' | 'offline') => {
    setChannel(nextChannel);
    if (nextChannel === 'online') setExistingPolicyholder(false);
  };

  const handleDivyangjanChange = (checked: boolean) => {
    setDivyangjan(checked && option === 10);
    if (checked && option === 10 && premiumType === 'single' && premiumAmount < 50000) {
      setPremiumAmount(50000);
    }
  };

  const handleReset = () => {
    setOption(INITIAL_DEFAULTS.option);
    setPrimaryAge(INITIAL_DEFAULTS.primaryAge);
    setSecondaryAge(INITIAL_DEFAULTS.secondaryAge);
    setDefermentYears(INITIAL_DEFAULTS.defermentYears);
    setPremiumMode(INITIAL_DEFAULTS.premiumMode);
    setAnnuityMode(INITIAL_DEFAULTS.annuityMode);
    setPremiumAmount(INITIAL_DEFAULTS.premiumAmount);
    setChannel(INITIAL_DEFAULTS.channel);
    setExistingPolicyholder(INITIAL_DEFAULTS.existingPolicyholder);
    setDivyangjan(INITIAL_DEFAULTS.divyangjan);
    setQrops(INITIAL_DEFAULTS.qrops);
    setQuote(INITIAL_DEFAULTS.quote);
    setShowFullSchedule(false);
    setDeathClaimInput('');
    setDeathInstMode('yearly');
    setDeathInstYears(5);
    setPaidUpYears(2);
    setOverdueMonths(6);
    setTopUpAmount(50000);
    setLiqYears(5);
    setLiqTimes(0);
    setLiqCum(0);
    setLiqPct(10);
    setLiqBaseSv('');
    setAdvYears(5);
    setAdvPct(100);
    setTaxSlab(20);
  };

  const applyPreset = (presetId: string) => {
    const preset = DHARA_II_OFFICIAL_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const input = preset.input;
    setOption(input.option);
    setPrimaryAge(input.primaryAge);
    setSecondaryAge(input.secondaryAge ?? 40);
    setDefermentYears(input.defermentYears);
    setPremiumMode(input.premiumMode);
    setAnnuityMode(input.annuityMode);
    setPremiumAmount(input.premiumAmount);
    setChannel(input.channel);
    setExistingPolicyholder(Boolean(input.existingPolicyholder));
    setDivyangjan(Boolean(input.divyangjan));
    setQrops(false);
    setQuote('');
    setShowFullSchedule(false);
  };

  // ---- Derived tool outputs ----
  const deathClaimAmount = deathClaimInput.trim() === ''
    ? result.deathBenefitDuringDeferment
    : Math.max(0, Number(deathClaimInput) || 0);

  const deathInstResult = useMemo(
    () => calculateDeathBenefitInstalment(deathClaimAmount, deathInstMode, deathInstYears),
    [deathClaimAmount, deathInstMode, deathInstYears]
  );

  const effectivePaidYears = clampNumber(Math.round(paidUpYears), 0, Math.max(1, result.pptYears));
  const paidUpAnnuity = premiumType === 'regular'
    ? calculatePaidUpAnnuity(result.annualAnnuity, effectivePaidYears, result.pptYears)
    : 0;
  const paidUpDeathBenefit = premiumType === 'regular'
    ? getPaidUpDeathBenefit(option, result.totalPremiumsPaid, 0, true)
    : 0;
  const paidUpPostDeathBenefit = premiumType === 'regular'
    ? getPaidUpDeathBenefit(option, result.totalPremiumsPaid, result.totalEarlyRop, false)
    : 0;
  const revivalInterest = premiumType === 'regular'
    ? estimateRevivalInterest(result.premiumAmount, overdueMonths)
    : 0;
  const taxResult = useMemo(
    () => calculateAnnuityTax(result.annualPayoutAmount, taxSlab),
    [result.annualPayoutAmount, taxSlab]
  );

  const topUpValidation = useMemo(
    () =>
      validateTopUpRequest({
        additionalPremium: Number.isFinite(topUpAmount) ? topUpAmount : 0,
        baseInForce: true,
        inDeferment: true,
        yearsRemainingInDeferment: result.defermentYears,
      }),
    [topUpAmount, result.defermentYears]
  );

  const defaultLiquiditySv = useMemo(() => {
    const firstAnnuityRow = result.schedule.find((r) => r.policyYear === result.defermentYears + 1);
    return firstAnnuityRow?.gsv ?? result.gsvAtVesting;
  }, [result.schedule, result.defermentYears, result.gsvAtVesting]);

  const liquidityBaseSv = liqBaseSv.trim() === ''
    ? defaultLiquiditySv
    : Math.max(0, Number(liqBaseSv) || 0);

  const liquidityResult = useMemo(
    () =>
      calculateLiquidityWithdrawal({
        option,
        yearsSinceFirstAnnuity: liqYears,
        timesUsed: liqTimes,
        cumulativePctUsed: liqCum,
        requestedPctOfPremiums: liqPct,
        basePolicySurrenderValue: liquidityBaseSv,
        totalPremiumsPaid: result.totalPremiumsPaid,
      }),
    [option, liqYears, liqTimes, liqCum, liqPct, liquidityBaseSv, result.totalPremiumsPaid]
  );

  const advancedAnnuityAmount = useMemo(
    () => calculateAdvanceAnnuityAmount(option, result.annualAnnuity, annuityMode, advYears, advPct),
    [option, result.annualAnnuity, annuityMode, advYears, advPct]
  );

  // ---- Chart and schedule rows ----
  const chartData = useMemo(() => {
    const rows = result.schedule;
    if (rows.length === 0) return [];
    const dp = result.defermentYears;
    const lastYear = rows[rows.length - 1]?.policyYear ?? 1;
    const wanted = new Set<number>([
      1, 2, 3, dp - 1, dp, dp + 1, dp + 2,
      5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, lastYear,
    ]);
    return rows
      .filter((r) => wanted.has(r.policyYear))
      .map((r) => ({
        label: `Y${r.policyYear} (${r.primaryAge})`,
        'Total Premiums': r.totalPremiumsPaid,
        'GSV Floor': r.gsv,
        'Death Benefit': r.deathBenefit,
      }));
  }, [result.schedule, result.defermentYears]);

  const displaySchedule = useMemo(() => {
    const rows = result.schedule;
    if (rows.length === 0) return [];
    if (showFullSchedule) return rows;
    const dp = result.defermentYears;
    const ropYears = new Set(result.earlyRopEvents.map((e) => e.policyYear));
    return rows.filter(
      (r, idx) =>
        idx === 0 ||
        idx === rows.length - 1 ||
        r.policyYear <= 3 ||
        r.policyYear === dp - 1 ||
        r.policyYear === dp ||
        r.policyYear === dp + 1 ||
        r.policyYear === dp + 2 ||
        r.policyYear === 5 ||
        r.policyYear % 5 === 0 ||
        ropYears.has(r.policyYear)
    );
  }, [result.schedule, result.defermentYears, result.earlyRopEvents, showFullSchedule]);

  const handleShare = async () => {
    const summary = [
      `LIC New Jeevan Dhara-II (Plan 892, UIN ${PLAN_892_UIN})`,
      `Option ${result.option}: ${result.optionName}`,
      `${result.premiumType === 'single' ? 'Single Premium' : `Regular Premium (${MODE_LABELS[result.premiumMode]})`} · ${result.channel.toUpperCase()}${result.existingPolicyholder ? ' · Existing policyholder' : ''}${result.divyangjan ? ' · Divyangjan' : ''}`,
      `Primary Age ${result.primaryAge}${result.secondaryAge !== null ? ` / Secondary ${result.secondaryAge}` : ''} · DP/PPT ${result.defermentYears} yrs · Vesting Age ${result.vestingAge}`,
      `Total Paid: ${formatINR(result.totalPremiumsPaid)} · AEP/PP: ${formatINR(result.annualEquivalentPremium)} · Base rate basis: ${result.rateSourceLabel}`,
      `Annual Annuity: ${formatINR(result.annualAnnuity)} · ${MODE_LABELS[result.annuityMode]} modal: ${formatINR(result.modalAnnuity)} (${result.annuityFrequency}/yr → ${formatINR(result.annualPayoutAmount)}/yr)`,
      `Death Benefit: During deferment ${formatINR(result.deathBenefitDuringDeferment)} · After deferment ${formatINR(result.deathBenefitAfterDeferment)}`,
      `GSV floor at vesting: ${formatINR(result.gsvAtVesting)} (actual SV = higher of GSV and non-guaranteed SSV)`,
      result.exactAnnualAnnuityQuote !== null
        ? 'Using exact LIC annual annuity quote entered by user.'
        : result.exactOfficialAnchor
          ? result.exactOfficialAnchorLabel
          : 'ESTIMATE ONLY — not a binding LIC quote. Enter exact LIC annual annuity quote to override.',
      `Calculated on BharatSaver: https://bharatsaver.com/en/lic-new-jeevan-dhara-ii-calculator`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCsv = () => {
    const headers = [
      'Policy Year',
      'Primary Age',
      'Secondary Age',
      'Phase',
      'Premium Paid This Year (INR)',
      'Annual Equivalent Premium (INR)',
      'Total Premiums Paid (INR)',
      'Annual Annuity (INR)',
      'Modal Annuity (INR)',
      'Annual Payout (INR)',
      'Cumulative Annuity Paid (INR)',
      'Early ROP Paid This Year (INR)',
      'Cumulative Early ROP Paid (INR)',
      'Death Benefit (INR)',
      'GSV Floor (INR)',
      'Loan Eligible',
      'Max Loan (GSV Floor Cap, INR)',
      'Rate Source',
    ];
    const lines = [
      headers.join(','),
      ...result.schedule.map((r) =>
        [
          r.policyYear,
          r.primaryAge,
          r.secondaryAge ?? '',
          r.phase,
          r.premiumPaidThisYear,
          r.annualEquivalentPremium,
          r.totalPremiumsPaid,
          r.annualAnnuity,
          r.modalAnnuity,
          r.annualPayout,
          r.cumulativeAnnuityPaid,
          r.earlyRopPaidThisYear,
          r.cumulativeEarlyRopPaid,
          r.deathBenefit,
          r.gsv,
          r.loanEligible ? 'Yes' : 'No',
          r.maxLoanGsVFloor,
          result.rateSource,
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lic-new-jeevan-dhara-ii-892-${result.premiumType}-opt${result.option}-dp${result.defermentYears}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const primaryPeriodText = premiumType === 'single' ? 'Single' : `${result.defermentYears} yrs`;

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                <Calculator className="h-5 w-5 text-primary" />
                LIC New Jeevan Dhara-II (Plan 892) Calculator
              </CardTitle>
              <CardDescription className="mt-1">
                UIN: {PLAN_892_UIN} · Non-Par Deferred Annuity · 11 Options · Official sample rates &amp; illustrations + exact quote override
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                0% GST (w.e.f. 22 Sep 2025)
              </Badge>
              <Badge variant="outline">Active Plan · Launched 13 Oct 2026</Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* ================= CONTROLS ================= */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* LEFT: INPUT CONTROLS */}
            <div className="space-y-5 lg:col-span-5">
              {/* Premium Type */}
              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Premium Type
                </legend>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['regular', 'single'] as const).map((t) => {
                    const targetOption: DharaIIOption = t === 'regular' ? 1 : 10;
                    const active = premiumType === t;
                    return (
                      <Button
                        key={t}
                        type="button"
                        size="sm"
                        variant={active ? 'default' : 'outline'}
                        onClick={() => handleOptionChange(targetOption)}
                        className="h-9 text-xs"
                      >
                        {t === 'regular' ? 'Regular (Opt 1–9)' : 'Single (Opt 10–11)'}
                      </Button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Annuity Option selector */}
              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Annuity Option ({premiumType === 'regular' ? 'Regular Premium' : 'Single Premium'})
                </legend>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {(premiumType === 'regular' ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [10, 11]).map((optNum) => {
                    const opt = optNum as DharaIIOption;
                    const m = DHARA_II_OPTION_META[opt];
                    const active = option === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleOptionChange(opt)}
                        className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                          active
                            ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                            : 'border-border hover:bg-muted/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-semibold">Option {opt}</span>
                          {m.lifeType === 'joint' && (
                            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">Joint</span>
                          )}
                        </div>
                        <div className="mt-0.5 text-[11px] leading-tight text-muted-foreground">{m.shortName}</div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Selected: <strong>{meta.name}</strong>
                  {meta.hasReturnOfPremium ? ' · ROP option' : ' · No return of premium'}
                  {meta.loanAvailable ? ' · Loan' : ''}
                  {meta.liquidityAvailable ? ' · Liquidity' : ''}
                  {meta.advancedAnnuityAvailable ? ' · Advanced annuity' : ''}
                </p>
              </fieldset>

              {/* Official quick example presets */}
              <div className="space-y-2 rounded-lg border bg-muted/30 p-2.5">
                <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Quick Official Presets
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DHARA_II_OFFICIAL_PRESETS.map((preset) => (
                    <Button
                      key={preset.id}
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-auto whitespace-normal px-2 py-1 text-left text-[11px] leading-tight"
                      title={preset.description}
                      onClick={() => applyPreset(preset.id)}
                    >
                      {preset.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Entry ages */}
              <div className={`grid gap-4 ${isJointLife ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label htmlFor="d892-primary-age" className="font-medium">
                      Primary Annuitant Age
                    </Label>
                    <span className="font-semibold text-primary">{primaryAge} yrs</span>
                  </div>
                  <Slider
                    id="d892-primary-age"
                    min={minPrimaryAge}
                    max={maxPrimaryAge}
                    step={1}
                    value={[clampNumber(primaryAge, minPrimaryAge, maxPrimaryAge)]}
                    onValueChange={([val]) => handlePrimaryAgeChange(val)}
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>{minPrimaryAge} yrs</span>
                    <span>
                      Vesting {primaryAge + defermentYears} (max {maxVestingAge})
                    </span>
                    <span>{maxPrimaryAge} yrs</span>
                  </div>
                </div>

                {isJointLife && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <Label htmlFor="d892-secondary-age" className="font-medium">
                        Secondary Annuitant Age
                      </Label>
                      <span className="font-semibold text-primary">{secondaryAge} yrs</span>
                    </div>
                    <Slider
                      id="d892-secondary-age"
                      min={18}
                      max={secondaryMaxAge}
                      step={1}
                      value={[clampNumber(secondaryAge, 18, secondaryMaxAge)]}
                      onValueChange={([val]) => setSecondaryAge(val)}
                    />
                    <div className="flex justify-between text-[11px] text-muted-foreground">
                      <span>Min 18</span>
                      <span>
                        Vesting {secondaryAge + defermentYears}
                      </span>
                      <span>Max {secondaryMaxAge}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Deferment period */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label htmlFor="d892-dp" className="font-medium">
                    Deferment Period (DP)
                  </Label>
                  <span className="font-semibold text-primary">
                    {defermentYears} yrs {premiumType === 'regular' ? `· PPT ${primaryPeriodText}` : '· Single premium'}
                  </span>
                </div>
                <Slider
                  id="d892-dp"
                  min={minDp}
                  max={15}
                  step={1}
                  value={[clampNumber(defermentYears, minDp, 15)]}
                  onValueChange={([val]) => handleDpChange(val)}
                />
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>{minDp} yrs (Option 892 min)</span>
                  <span>Max 15 yrs</span>
                </div>
              </div>

              {/* Regular premium payment mode */}
              {premiumType === 'regular' && (
                <fieldset className="space-y-2">
                  <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Premium Payment Mode
                  </legend>
                  <div className="grid grid-cols-4 gap-1.5">
                    {DHARA_II_MODES.map((m) => (
                      <Button
                        key={m}
                        type="button"
                        size="sm"
                        variant={premiumMode === m ? 'default' : 'outline'}
                        onClick={() => handlePremiumModeChange(m)}
                        className="h-9 px-1 text-[11px]"
                      >
                        {MODE_LABELS[m]}
                      </Button>
                    ))}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Conversion factor: {PREMIUM_CONVERSION_FACTOR[premiumMode].toFixed(4)} · AEP = Instalment ÷ factor
                    {result.annualEquivalentPremium > 0 ? ` = ${formatINR(result.annualEquivalentPremium)}` : ''}
                  </p>
                </fieldset>
              )}

              {/* Premium amount */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="d892-premium" className="text-sm font-medium">
                    {premiumType === 'single' ? 'Single Purchase Price (₹)' : `${MODE_LABELS[premiumMode]} Instalment Premium (₹)`}
                  </Label>
                  <span className="text-[11px] text-muted-foreground">
                    Min {formatINR(minRequired)} · No max (subject to underwriting)
                  </span>
                </div>
                <Input
                  id="d892-premium"
                  type="number"
                  min={minRequired}
                  step={premiumType === 'single' ? 25000 : 500}
                  value={premiumAmount}
                  onChange={(e) => setPremiumAmount(Number(e.target.value) || 0)}
                  className="text-base font-semibold"
                />
                <div className="flex flex-wrap gap-1.5">
                  {quickPremiums.map((amt) => (
                    <Button
                      key={amt}
                      type="button"
                      size="sm"
                      variant={premiumAmount === amt ? 'secondary' : 'outline'}
                      onClick={() => setPremiumAmount(amt)}
                      className="h-8 px-2.5 text-xs"
                    >
                      {formatLakhs(amt)}
                      {amt === minRequired ? ' (min)' : ''}
                    </Button>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {premiumType === 'regular'
                    ? `Total premiums paid over ${defermentYears} yrs (${MODE_LABELS[premiumMode]}): ${formatINR(result.totalPremiumsPaid)} · Rate-based AEP: ${formatINR(result.annualEquivalentPremium)}`
                    : `Purchase price: ${formatINR(premiumAmount)} · ROP based on purchase price (excl. top-up & taxes)`}
                </p>
              </div>

              {/* Annuity payout mode */}
              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Annuity Payout Mode (in arrears)
                </legend>
                <div className="grid grid-cols-4 gap-1.5">
                  {DHARA_II_MODES.map((m) => (
                    <Button
                      key={m}
                      type="button"
                      size="sm"
                      variant={annuityMode === m ? 'default' : 'outline'}
                      onClick={() => setAnnuityMode(m)}
                      className="h-9 px-1 text-[11px]"
                    >
                      {MODE_LABELS[m]}
                    </Button>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {MODE_LABELS[annuityMode]}: modal factor {MODAL_ANNUITY_FACTOR[annuityMode].toFixed(2)} × {MODE_FREQ[annuityMode]}/yr
                  {result.annualAnnuity > 0 ? ` → ${formatINR(result.modalAnnuity)} per instalment` : ''}
                </p>
              </fieldset>

              {/* Channel / existing / divyangjan / QROPS */}
              <div className="space-y-3 rounded-lg border bg-muted/30 p-3">
                <fieldset className="space-y-2">
                  <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Distribution Channel
                  </legend>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['online', 'offline'] as const).map((c) => (
                      <Button
                        key={c}
                        type="button"
                        size="sm"
                        variant={channel === c ? 'default' : 'outline'}
                        onClick={() => handleChannelChange(c)}
                        className="h-9 text-xs capitalize"
                      >
                        {c === 'online' ? 'Online (2–4%)' : 'Offline / Agent'}
                      </Button>
                    ))}
                  </div>
                </fieldset>

                <label className="flex items-start gap-2 text-xs">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 accent-primary"
                    checked={existingPolicyholder}
                    disabled={channel === 'online'}
                    onChange={(e) => setExistingPolicyholder(e.target.checked)}
                  />
                  <span>
                    Existing LIC policyholder / nominee / beneficiary
                    <span className="block text-[11px] text-muted-foreground">
                      +0.50% regular / +0.25% single · agent or intermediary only · not online
                    </span>
                  </span>
                </label>

                {option === 10 && (
                  <label className="flex items-start gap-2 text-xs">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 accent-primary"
                      checked={divyangjan}
                      onChange={(e) => handleDivyangjanChange(e.target.checked)}
                    />
                    <span>
                      Purchased for dependant Divyangjan (Option 10 special)
                      <span className="block text-[11px] text-muted-foreground">
                        Min purchase price ₹50,000 · +2.00% tabular-rate incentive · no minimum annuity limit
                      </span>
                    </span>
                  </label>
                )}

                {(option === 10 || option === 11) && (
                  <label className="flex items-start gap-2 text-xs">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 accent-primary"
                      checked={qrops}
                      onChange={(e) => setQrops(e.target.checked)}
                    />
                    <span>
                      QROPS purchase (UK transfer)
                      <span className="block text-[11px] text-muted-foreground">
                        Options 10/11 only · minimum vesting age 55 · HMRC conditions apply
                      </span>
                    </span>
                  </label>
                )}
              </div>

              {/* Exact LIC quote override */}
              <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-900 dark:bg-emerald-950/20">
                <Label htmlFor="d892-quote" className="text-sm font-medium">
                  Exact LIC Annual Annuity Quote (₹/year) — optional
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="d892-quote"
                    type="number"
                    min={0}
                    step={100}
                    placeholder="e.g. 51975"
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                  />
                  {quote !== '' && (
                    <Button type="button" variant="outline" size="sm" onClick={() => setQuote('')}>
                      Clear
                    </Button>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Enter the yearly-equivalent annual annuity quoted by LIC for this age, option, DP and premium. It overrides every table/illustration/incentive estimate. Modal payout is converted using LIC&apos;s modal factor.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1 print-hide">
                <Button type="button" variant="outline" size="sm" onClick={handleShare}>
                  <Share2 className="mr-1.5 h-3.5 w-3.5" />
                  {copied ? 'Copied!' : 'Copy Summary'}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={handleDownloadCsv}>
                  <Download className="mr-1.5 h-3.5 w-3.5" />
                  CSV
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
                  <Printer className="mr-1.5 h-3.5 w-3.5" />
                  Print
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                  Reset
                </Button>
              </div>
            </div>

            {/* RIGHT: RESULTS */}
            <div className="space-y-4 lg:col-span-7">
              {/* Input / quote errors */}
              {result.errors.length > 0 && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle className="text-sm">Check these inputs</AlertTitle>
                  <AlertDescription>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs">
                      {result.errors.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {/* Rate-source honesty banner */}
              {result.exactAnnualAnnuityQuote !== null ? (
                <Alert className="border-sky-300/70 bg-sky-50/70 dark:border-sky-900 dark:bg-sky-950/25">
                  <CheckCircle2 className="h-4 w-4 text-sky-700 dark:text-sky-300" />
                  <AlertTitle className="text-xs font-semibold uppercase tracking-wide text-sky-900 dark:text-sky-200">
                    Using your exact LIC annual annuity quote
                  </AlertTitle>
                  <AlertDescription className="text-xs text-sky-900/90 dark:text-sky-100/80">
                    Entered <strong>{formatINR(result.exactAnnualAnnuityQuote)}/year</strong> is applied as the annual annuity equivalent — all table, illustration and incentive estimates are overridden. Your selected {MODE_LABELS[result.annuityMode]} payout = <strong>{formatINR(result.modalAnnuity)}</strong> per instalment.
                  </AlertDescription>
                </Alert>
              ) : result.rateSource === 'planning-reference' ? (
                <Alert className="border-amber-300/70 bg-amber-50/70 dark:border-amber-900 dark:bg-amber-950/25">
                  <AlertTriangle className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                  <AlertTitle className="text-xs font-semibold uppercase tracking-wide text-amber-900 dark:text-amber-200">
                    Planning reference only — NOT an LIC quote
                  </AlertTitle>
                  <AlertDescription className="space-y-1 text-xs text-amber-900/90 dark:text-amber-100/80">
                    <p>{result.rateBasisNote}</p>
                    {result.warnings.filter((w) => w !== result.rateBasisNote).length > 0 && (
                      <ul className="list-disc space-y-0.5 pl-4">
                        {result.warnings
                          .filter((w) => w !== result.rateBasisNote)
                          .map((w) => (
                            <li key={w}>{w}</li>
                          ))}
                      </ul>
                    )}
                  </AlertDescription>
                </Alert>
              ) : result.exactOfficialAnchor ? (
                <Alert className="border-emerald-300/70 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/25">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
                  <AlertTitle className="text-xs font-semibold uppercase tracking-wide text-emerald-900 dark:text-emerald-200">
                    Exact official LIC sample / illustration match
                  </AlertTitle>
                  <AlertDescription className="text-xs text-emerald-900/90 dark:text-emerald-100/80">
                    {result.exactOfficialAnchorLabel}. Annuity value matches LIC&apos;s published yearly, offline new-customer figure for the stated profile; statutory taxes (currently GST-exempt) are extra and exclusions/underwriting still apply.
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert className="border-amber-300/70 bg-amber-50/70 dark:border-amber-900 dark:bg-amber-950/25">
                  <Info className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                  <AlertTitle className="text-xs font-semibold uppercase tracking-wide text-amber-900 dark:text-amber-200">
                    Estimate from official base rate + published incentives — not a binding quote
                  </AlertTitle>
                  <AlertDescription className="space-y-1 text-xs text-amber-900/90 dark:text-amber-100/80">
                    <p>{result.rateBasisNote}</p>
                    {result.warnings.length > 0 && (
                      <ul className="list-disc space-y-0.5 pl-4">
                        {result.warnings.map((w) => (
                          <li key={w}>{w}</li>
                        ))}
                      </ul>
                    )}
                    <p>Enter the exact annual annuity quoted by LIC to replace this estimate.</p>
                  </AlertDescription>
                </Alert>
              )}

              {/* Hero KPIs */}
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                <div className="rounded-xl border bg-primary/5 p-3">
                  <div className="text-[11px] text-muted-foreground">Annual Annuity (Equivalent)</div>
                  <div className="mt-1 text-lg font-bold text-primary sm:text-xl">{formatLakhs(result.annualAnnuity)}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {formatINR(result.modalAnnuity)} × {result.annuityFrequency}/yr ({MODE_LABELS[result.annuityMode]})
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {result.yieldOnTotalPremiumsPct.toFixed(2)}% of total paid
                  </div>
                </div>
                <div className="rounded-xl border bg-muted/40 p-3">
                  <div className="text-[11px] text-muted-foreground">Total Premiums Paid</div>
                  <div className="mt-1 text-lg font-bold sm:text-xl">{formatLakhs(result.totalPremiumsPaid)}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {premiumType === 'single' ? 'Single purchase price' : `${MODE_LABELS[premiumMode]} × ${result.defermentYears} yrs`}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    AEP/PP: {formatLakhs(result.annualEquivalentPremium)}
                  </div>
                </div>
                <div className="rounded-xl border bg-amber-50/60 p-3 dark:bg-amber-950/20">
                  <div className="text-[11px] text-muted-foreground">Death Benefit During Deferment</div>
                  <div className="mt-1 text-lg font-bold sm:text-xl">{formatLakhs(result.deathBenefitDuringDeferment)}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    105% floor · after deferment:{' '}
                    {result.deathBenefitAfterDeferment > 0 ? formatLakhs(result.deathBenefitAfterDeferment) : 'Nil'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {result.deathBenefitDuringDeferment > 0 ? formatINR(result.deathBenefitDuringDeferment) : '—'}
                  </div>
                </div>
                <div className="rounded-xl border bg-emerald-50/60 p-3 dark:bg-emerald-950/20">
                  <div className="text-[11px] text-muted-foreground">GSV Floor at Vesting</div>
                  <div className="mt-1 text-lg font-bold sm:text-xl">{formatLakhs(result.gsvAtVesting)}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    At end of Year {result.defermentYears} (age {result.vestingAge})
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    Actual SV = higher of GSV &amp; non-guaranteed SSV
                  </div>
                </div>
              </div>

              {/* Annuity rate build-up */}
              <Card className="border-border/80">
                <CardContent className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">Annuity Rate Build-up (Transparent)</h3>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="outline">
                        {result.rateSource === 'user-quote'
                          ? 'Exact LIC quote'
                          : result.rateSource === 'official-sample'
                            ? 'Official sample base'
                            : result.rateSource === 'official-illustration'
                              ? 'Official illustration base'
                              : 'Planning reference'}
                      </Badge>
                      {result.exactOfficialAnchor && (
                        <Badge variant="secondary" className="border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                          Official exact anchor
                        </Badge>
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    <strong>{result.rateSourceLabel}</strong> — {result.rateBasisNote}
                  </p>

                  {result.exactAnnualAnnuityQuote === null ? (
                    <>
                      <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                        <div className="rounded-md border p-2">
                          <div className="text-[10px] text-muted-foreground">Base tabular rate</div>
                          <div className="mt-0.5 font-semibold">
                            {result.baseRatePer1000 !== null ? `₹${result.baseRatePer1000.toFixed(1)}` : '—'}
                            <span className="font-normal text-muted-foreground"> / ₹1,000</span>
                          </div>
                        </div>
                        <div className="rounded-md border p-2">
                          <div className="text-[10px] text-muted-foreground">Online incentive</div>
                          <div className="mt-0.5 font-semibold">
                            {result.onlineIncentivePct > 0 ? `+${result.onlineIncentivePct.toFixed(2)}%` : 'Not applied'}
                          </div>
                        </div>
                        <div className="rounded-md border p-2">
                          <div className="text-[10px] text-muted-foreground">Existing policyholder</div>
                          <div className="mt-0.5 font-semibold">
                            {result.existingIncentivePct > 0 ? `+${result.existingIncentivePct.toFixed(2)}%` : 'Not applied'}
                          </div>
                        </div>
                        <div className="rounded-md border p-2">
                          <div className="text-[10px] text-muted-foreground">Divyangjan incentive</div>
                          <div className="mt-0.5 font-semibold">
                            {result.divyangjanIncentivePct > 0 ? `+${result.divyangjanIncentivePct.toFixed(2)}%` : 'Not applied'}
                          </div>
                        </div>
                        <div className="rounded-md border p-2">
                          <div className="text-[10px] text-muted-foreground">High-premium incentive</div>
                          <div className="mt-0.5 font-semibold">
                            ₹{result.highPremiumIncentivePer1000.toFixed(2)}
                            <span className="font-normal text-muted-foreground"> / ₹1,000</span>
                          </div>
                        </div>
                        <div className="rounded-md border p-2">
                          <div className="text-[10px] text-muted-foreground">Applied tabular rate</div>
                          <div className="mt-0.5 font-semibold">
                            {result.appliedRatePer1000 !== null ? `₹${result.appliedRatePer1000.toFixed(2)}` : '—'}
                            <span className="font-normal text-muted-foreground"> / ₹1,000</span>
                          </div>
                        </div>
                        <div className="rounded-md border p-2">
                          <div className="text-[10px] text-muted-foreground">Effective rate</div>
                          <div className="mt-0.5 font-semibold">
                            {result.effectiveRatePer1000 !== null ? `₹${result.effectiveRatePer1000.toFixed(2)}` : '—'}
                            <span className="font-normal text-muted-foreground"> / ₹1,000</span>
                          </div>
                        </div>
                        <div className="rounded-md border p-2">
                          <div className="text-[10px] text-muted-foreground">Modal annuity factor</div>
                          <div className="mt-0.5 font-semibold">
                            × {result.modalAnnuityFactor.toFixed(2)}
                            <span className="font-normal text-muted-foreground"> ({MODE_LABELS[result.annuityMode]})</span>
                          </div>
                        </div>
                      </div>
                      <div className="overflow-x-auto rounded-md bg-muted/40 p-2.5 font-mono text-[11px] leading-relaxed">
                        <div className="whitespace-nowrap">
                          Annual annuity = [₹{result.baseRatePer1000?.toFixed(2)} × (1 + {result.totalIncentivePct.toFixed(2)}%/100) + ₹
                          {result.highPremiumIncentivePer1000.toFixed(2)}] × ({formatINR(result.annualEquivalentPremium)} ÷ ₹1,000)
                        </div>
                        <div className="whitespace-nowrap">
                          = {formatINR(result.annualAnnuity)}/yr annual equivalent → {formatINR(result.modalAnnuity)} × {result.annuityFrequency}/yr = {formatINR(result.annualPayoutAmount)}/yr payout
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="overflow-x-auto rounded-md bg-muted/40 p-2.5 font-mono text-[11px] leading-relaxed">
                      <div className="whitespace-nowrap">
                        Your exact annual quote = {formatINR(result.annualAnnuity)}/yr × {result.modalAnnuityFactor.toFixed(2)} ÷ {result.annuityFrequency} = {formatINR(result.modalAnnuity)} per {MODE_LABELS[result.annuityMode]} instalment
                      </div>
                      <div className="whitespace-nowrap">
                        Actual payout = {formatINR(result.modalAnnuity)} × {result.annuityFrequency}/yr = {formatINR(result.annualPayoutAmount)}/yr
                      </div>
                    </div>
                  )}

                  <div className="grid gap-1.5 text-[11px] text-muted-foreground sm:grid-cols-2">
                    <div>
                      <strong>Total premiums / purchase price:</strong> {formatINR(result.totalPremiumsPaid)} ({premiumType === 'regular' ? `${MODE_LABELS[premiumMode]} instalment × ${result.defermentYears} years; AEP is only for rate calculation` : 'single purchase price'})
                    </div>
                    <div>
                      <strong>Premium paying term:</strong> {premiumType === 'single' ? 'Single premium' : `${result.defermentYears} years (= DP)`} · <strong>Vesting age:</strong> {result.vestingAge} · <strong>First annuity year:</strong> Year {result.firstAnnuityYear} (in arrears)
                    </div>
                    <div>
                      <strong>Minimum required:</strong> {formatINR(result.minRequiredPremium)} {premiumType === 'regular' ? `per ${MODE_LABELS[premiumMode]} instalment (min yearly ${formatINR(result.minYearlyPremium ?? 0)})` : 'single purchase price'}
                    </div>
                    <div>
                      <strong>Minimum annuity check:</strong>{' '}
                      {result.minAnnuityApplies ? (
                        result.minAnnuityMet ? (
                          <span className="text-emerald-700 dark:text-emerald-300">
                            {formatINR(result.modalAnnuity)} {MODE_LABELS[result.annuityMode]} ≥ {formatINR(result.minRequiredModalAnnuity)} ✓
                          </span>
                        ) : (
                          <span className="text-red-700 dark:text-red-300">
                            {formatINR(result.modalAnnuity)} {MODE_LABELS[result.annuityMode]} below {formatINR(result.minRequiredModalAnnuity)} minimum
                          </span>
                        )
                      ) : (
                        <span className="text-sky-700 dark:text-sky-300">Not applicable — Divyangjan Option 10 special case</span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Tabs defaultValue="payout" className="w-full">
                <TabsList className="grid h-auto w-full grid-cols-2 sm:grid-cols-4">
                  <TabsTrigger value="payout" className="py-2 text-xs">Payout &amp; GSV</TabsTrigger>
                  <TabsTrigger value="benefits" className="py-2 text-xs">Option Benefits</TabsTrigger>
                  <TabsTrigger value="tools" className="py-2 text-xs">Tools &amp; Tax</TabsTrigger>
                  <TabsTrigger value="schedule" className="py-2 text-xs">Year Schedule</TabsTrigger>
                </TabsList>

                {/* ---------- PAYOUT & GSV TAB ---------- */}
                <TabsContent value="payout" className="space-y-4">
                  <div className="rounded-xl border p-3">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold">
                        Premiums · GSV Floor · Death Benefit Projection
                      </h3>
                      <span className="text-[11px] text-muted-foreground">
                        Years 1–{result.schedule[result.schedule.length - 1]?.policyYear ?? result.defermentYears} (to age {result.schedule[result.schedule.length - 1]?.primaryAge ?? result.vestingAge})
                      </span>
                    </div>
                    <div className="h-[280px] w-full">
                      {mounted ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 8 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="label" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                            <YAxis tickFormatter={(v) => formatLakhs(Number(v))} tick={{ fontSize: 10 }} width={62} />
                            <Tooltip formatter={(value) => formatINR(Number(value))} />
                            <Legend wrapperStyle={{ fontSize: '11px' }} />
                            <Bar dataKey="Total Premiums" fill="#2563eb" radius={[3, 3, 0, 0]} />
                            <Bar dataKey="GSV Floor" fill="#059669" radius={[3, 3, 0, 0]} />
                            <Bar dataKey="Death Benefit" fill="#d97706" radius={[3, 3, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="flex h-full items-center justify-center rounded-lg bg-muted/40 text-xs text-muted-foreground">
                          Loading projection chart…
                        </div>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      GSV is the guaranteed surrender value floor only. Actual surrender value = higher of GSV and non-guaranteed SSV (reduced by outstanding loan if any). Death benefit during deferment is 105% of premiums paid; after deferment it follows the chosen option. Projection assumes all premiums are paid and no top-ups/withdrawals/loans; it is not a maturity benefit (none exists).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border p-3">
                      <div className="text-[11px] text-muted-foreground">GSV Floor at Vesting (Yr {result.defermentYears})</div>
                      <div className="mt-1 text-base font-bold">{formatLakhs(result.gsvAtVesting)}</div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {option === 1 || option === 8
                          ? `During deferment only; after deferment no surrender value is payable under Option ${option}.`
                          : 'During deferment: GSV factor × premiums/purchase price paid. After deferment: 90% of total premiums/PP less annuities due/paid (less early ROPs for Options 3–7).'}
                      </p>
                    </div>
                    <div className="rounded-lg border p-3">
                      <div className="text-[11px] text-muted-foreground">GSV Floor After 1st Annuity Deduction (Yr {result.defermentYears + 2})</div>
                      <div className="mt-1 text-base font-bold">
                        {formatLakhs(result.schedule.find((r) => r.policyYear === result.defermentYears + 2)?.gsv ?? 0)}
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {option === 1 || option === 8
                          ? 'Nil — no post-deferment surrender value.'
                          : 'After deferment, annuities due and paid reduce the 90% GSV; any early ROP paid also reduces it.'}
                      </p>
                    </div>
                    <div className="rounded-lg border p-3">
                      <div className="text-[11px] text-muted-foreground">Policy Loan Capacity (GSV-Floor Cap)</div>
                      <div className="mt-1 text-base font-bold">
                        {result.loanAvailable ? formatLakhs(result.maxLoanAtVesting) : 'Not available'}
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {result.loanAvailable
                          ? `At vesting: min(80% of GSV floor, 50% of annual annuity ÷ ${result.loanEffectiveAnnualRatePct.toFixed(4)}% effective). Rate 9.50% p.a. compounding half-yearly (2026–27). Actual cap can be higher if SSV is higher; excludes top-up SV.`
                          : `Loan is not available under Option ${option}.`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <Badge variant="outline">No maturity benefit</Badge>
                    <Badge variant="outline">Annuities paid in arrears</Badge>
                    <Badge variant="outline">{result.surrenderAfterDeferment ? 'Surrender after deferment: ROP options' : 'Surrender after deferment: Nil'}</Badge>
                    <Badge variant="outline">Loan: {result.loanAvailable ? 'Available' : 'Not available'}</Badge>
                    <Badge variant="outline">Liquidity: {result.liquidityAvailable ? 'Available' : 'Not available'}</Badge>
                    <Badge variant="outline">Advanced annuity: {result.advancedAnnuityAvailable ? 'Available' : 'Not available'}</Badge>
                    <Badge variant="outline">Riders: None</Badge>
                  </div>

                  {result.earlyRopEvents.length > 0 && (
                    <div className="rounded-lg border p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold">Early Return of Premium Schedule</h3>
                        <span className="text-[11px] text-muted-foreground">
                          Total early ROP: {formatINR(result.totalEarlyRop)} ({result.earlyRopEvents.length} payment{result.earlyRopEvents.length > 1 ? 's' : ''})
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Payable on survival on the policy anniversary coinciding with or immediately following the attained age, in addition to the annuity, after deferment. It is not available if the policy has lapsed/terminated earlier, and it reduces the death benefit and GSV.
                      </p>
                      <div className="mt-2 max-h-52 overflow-auto rounded border">
                        <table className="w-full text-[11px]">
                          <thead className="sticky top-0 bg-muted/70">
                            <tr>
                              <th className="px-2 py-1.5 text-left font-semibold">Attained age</th>
                              <th className="px-2 py-1.5 text-right font-semibold">Policy year</th>
                              <th className="px-2 py-1.5 text-right font-semibold">% of total premiums</th>
                              <th className="px-2 py-1.5 text-right font-semibold">Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {result.earlyRopEvents.map((ev) => (
                              <tr key={ev.age} className="border-t">
                                <td className="px-2 py-1.5">{ev.age}</td>
                                <td className="px-2 py-1.5 text-right">{ev.policyYear}</td>
                                <td className="px-2 py-1.5 text-right">{(ev.pctOfTotalPremiums * 100).toFixed(0)}%</td>
                                <td className="px-2 py-1.5 text-right font-medium">{formatINR(ev.amount)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* ---------- OPTION BENEFITS TAB ---------- */}
                <TabsContent value="benefits" className="space-y-3">
                  <div className="rounded-lg border p-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold">Option {option}: {meta.name}</h3>
                      <Badge variant="secondary">{premiumType === 'single' ? 'Single Premium' : 'Regular Premium'}</Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {isJointLife
                        ? 'Joint Life: annuity continues at 100% to the survivor after the first death; the secondary annuitant must be a spouse, sibling, parent-in-law, or lineal descendant/ascendant (grandparent, parent, child, grandchild) of the same family.'
                        : 'Single Life: annuity is payable in arrears for as long as the annuitant is alive.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border p-3 text-xs">
                      <h4 className="font-semibold">Survival Benefit</h4>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-muted-foreground">
                        <li><strong>During deferment:</strong> Nothing payable on survival (no annuity before vesting).</li>
                        <li>
                          <strong>After deferment:</strong> {formatINR(result.annualAnnuity)}/year annual equivalent; {formatINR(result.modalAnnuity)} per {MODE_LABELS[result.annuityMode]} instalment ({result.annuityFrequency}/yr) in arrears, continued for life{isJointLife ? ' of the primary and/or secondary annuitant (full amount to the survivor)' : ''}.
                        </li>
                        <li><strong>Maturity benefit:</strong> None — the plan is a pure deferred annuity (no lump sum at vesting unless surrendered).</li>
                      </ul>
                    </div>

                    <div className="rounded-lg border p-3 text-xs">
                      <h4 className="font-semibold">Death Benefit</h4>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-muted-foreground">
                        <li>
                          <strong>During deferment:</strong> Higher of 105% of total premiums/purchase price paid to date and surrender value ({formatINR(result.deathBenefitDuringDeferment)} at full term). {isJointLife ? 'On first death no benefit is payable and the policy continues; payable on death of the last survivor.' : ''}
                        </li>
                        <li>
                          <strong>After deferment:</strong>{' '}
                          {option === 1 || option === 8 ? (
                            <>No death benefit is payable; annuity payments cease on death{isJointLife ? ' of the last survivor' : ''} and the policy terminates.</>
                          ) : option === 2 || option === 9 ? (
                            <>{isJointLife ? 'On first death no death benefit (100% annuity continues); on death of the last survivor, ' : ''}100% of total premiums paid = <strong>{formatINR(result.deathBenefitAfterDeferment)}</strong> payable to nominee(s).</>
                          ) : option >= 3 && option <= 7 ? (
                            <>100% of total premiums paid less sum of early ROP already paid = <strong>{formatINR(result.deathBenefitAfterDeferment)}</strong> currently payable; ongoing early ROP payments reduce it.</>
                          ) : (
                            <>{isJointLife ? 'On first death 100% annuity continues; on death of the last survivor, ' : ''}100% of purchase price = <strong>{formatINR(result.deathBenefitAfterDeferment)}</strong> payable to nominee(s).</>
                          )}
                        </li>
                        <li><strong>Death benefit payout modes:</strong> Lumpsum; annuitisation for nominee (if eligibility/minimum immediate annuity fails, lump sum with 2.00% tabular-rate increase); or instalments over 5/10/15 years (see Tools tab).</li>
                      </ul>
                    </div>

                    <div className="rounded-lg border p-3 text-xs">
                      <h4 className="font-semibold">Surrender Value &amp; Paid-up</h4>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-muted-foreground">
                        <li><strong>During deferment:</strong> Surrender allowed under all Options (regular policy conditions: PPT &lt; 5 after ≥1 full year&apos;s premium; PPT ≥ 5 after completion of first policy year; single anytime). GSV acquired after at least two consecutive years&apos; premiums paid for regular policies.</li>
                        <li>
                          <strong>After deferment:</strong>{' '}
                          {result.surrenderAfterDeferment
                            ? 'Allowed under this ROP option; GSV = 90% of total premiums/purchase price less annuities due and paid, less any early ROP already paid (Options 3–7).'
                            : `Nothing is payable on surrender after deferment under Option ${option}.`}
                        </li>
                        <li><strong>Surrender value:</strong> Higher of GSV and non-guaranteed SSV. GSV floor at vesting is {formatINR(result.gsvAtVesting)}; SSV is reviewed per IRDAI Master Circular dated 12 Jun 2024.</li>
                        <li><strong>Paid-up:</strong> Regular policies that have paid at least one full year&apos;s premium continue as paid-up; paid-up annuity = original annual annuity × paid years ÷ PPT. Early ROP still applies pro-rata. Top-up is not included in paid-up calculation.</li>
                      </ul>
                    </div>

                    <div className="rounded-lg border p-3 text-xs">
                      <h4 className="font-semibold">Loan, Liquidity &amp; Advanced Annuity</h4>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-muted-foreground">
                        <li>
                          <strong>Policy loan:</strong>{' '}
                          {meta.loanAvailable
                            ? `Available (Options 2–7, 9, 10, 11). Regular PPT < 5: after 3 months from completion or free-look expiry whichever later, with one full year premium received; PPT ≥ 5: after first policy year with one full year premium received; Options 3–7: not on/after early ROP due date; single: after 3 months/free-look expiry. Max loan at vesting (GSV-floor cap): ${formatINR(result.maxLoanAtVesting)}; interest 9.50% p.a. compounding half-yearly (2026–27); annual interest ≤ 50% annuity and total outstanding ≤ 80% of surrender value incl. top-up SV.`
                            : `Not available under Option ${option}.`}
                        </li>
                        <li>
                          <strong>Liquidity Option:</strong>{' '}
                          {meta.liquidityAvailable
                            ? 'Available (Options 2, 9, 10, 11): after 5 years from first annuity, max 3 times, cumulative ≤ 60% of total premiums paid (excluding top-up). Withdrawal = x% of base policy surrender value; future annuity, death and surrender benefits reduce to (100−x)% and revised annuity must meet the minimum annuity limit.'
                            : `Not available under Option ${option} (only Options 2, 9, 10, 11).`}
                        </li>
                        <li>
                          <strong>Advanced Annuity:</strong>{' '}
                          {meta.advancedAnnuityAvailable
                            ? 'Available (Options 9, 11): after deferment, within 6 months of first death, survivor may take up to 5 years (or 1%–100% portion) of annuities in advance, discounted at max 6.78% p.a. compounding half-yearly (1 May 2026–30 Apr 2027). Current-year annuity continues; later surrender/death benefit is reduced under the formula.'
                            : `Not available under Option ${option} (only Options 9, 11).`}
                        </li>
                        <li>
                          <strong>Top-up Annuity:</strong> All options, during deferment only, while base policy is in-force, with at least one full year of deferment remaining; min additional premium ₹50,000; priced per prevailing Option 10/11 single-premium rates; each tranche has separate benefits, cannot be surrendered independently, and all top-ups surrender with the base policy. Minimum annuity limits do not apply to top-up.
                        </li>
                        {(meta.surrenderAfterDeferment && (option === 10 || option === 11)) && (
                          <li>
                            <strong>QROPS:</strong> Option 10/11 can be purchased as QROPS through UK tax-relieved transfer; min vesting age 55; HMRC rules and cancellation transfer-back conditions apply.
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>

                  {result.warnings.length > 0 && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3 text-[11px] text-amber-900 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-100">
                      <div className="font-semibold">Notes for this profile</div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4">
                        {result.warnings.map((w) => (
                          <li key={w}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </TabsContent>

                {/* ---------- TOOLS & TAX TAB ---------- */}
                <TabsContent value="tools" className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {/* Death benefit payout planner */}
                    <div className="space-y-2.5 rounded-lg border p-3">
                      <h3 className="text-sm font-semibold">Death Benefit Payout Planner</h3>
                      <p className="text-[11px] text-muted-foreground">
                        Nominee may take a lump sum, buy an immediate annuity (2.00% tabular-rate boost may apply if the claim is insufficient for the minimum annuity), or receive instalments over 5, 10 or 15 years. Instalments are paid in advance and discounted at 5.11% p.a. effective (1 May 2026 – 30 Apr 2027).
                      </p>
                      <div className="space-y-1">
                        <Label htmlFor="d892-death-claim" className="text-xs">Claim amount (₹) — leave blank to use the current deferment death benefit</Label>
                        <Input
                          id="d892-death-claim"
                          type="number"
                          min={0}
                          step={1000}
                          placeholder={String(result.deathBenefitDuringDeferment)}
                          value={deathClaimInput}
                          onChange={(e) => setDeathClaimInput(e.target.value)}
                          className="h-8 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <div className="mb-1 text-[11px] font-medium text-muted-foreground">Instalment mode</div>
                          <div className="grid grid-cols-2 gap-1">
                            {DHARA_II_MODES.map((m) => (
                              <Button
                                key={m}
                                type="button"
                                size="sm"
                                variant={deathInstMode === m ? 'default' : 'outline'}
                                onClick={() => setDeathInstMode(m)}
                                className="h-7 px-1 text-[10px]"
                              >
                                {MODE_LABELS[m]}
                              </Button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 text-[11px] font-medium text-muted-foreground">Payout period</div>
                          <div className="grid grid-cols-3 gap-1">
                            {([5, 10, 15] as const).map((y) => (
                              <Button
                                key={y}
                                type="button"
                                size="sm"
                                variant={deathInstYears === y ? 'default' : 'outline'}
                                onClick={() => setDeathInstYears(y)}
                                className="h-7 px-1 text-[10px]"
                              >
                                {y} yrs
                              </Button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="rounded-md bg-muted/50 p-2.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-muted-foreground">Claim used</span>
                          <span className="font-semibold">{formatINR(deathClaimAmount)}</span>
                        </div>
                        {deathInstResult.eligible ? (
                          <>
                            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                              <span className="text-muted-foreground">
                                {MODE_LABELS[deathInstMode]} instalment × {deathInstResult.payments}
                              </span>
                              <span className="font-bold text-emerald-700 dark:text-emerald-300">
                                {formatINR(deathInstResult.instalmentAmount)}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                              <span className="text-muted-foreground">Total instalments paid</span>
                              <span>{formatINR(deathInstResult.totalPaid)}</span>
                            </div>
                            <p className="mt-1 text-[11px] text-muted-foreground">
                              Minimum required: {formatINR(deathInstResult.minimumInstalment)} per {MODE_LABELS[deathInstMode]} instalment.
                            </p>
                          </>
                        ) : (
                          <p className="mt-1 text-[11px] text-amber-800 dark:text-amber-200">
                            Computed instalment is below the minimum of {formatINR(deathInstResult.minimumInstalment)} per {MODE_LABELS[deathInstMode]} instalment, so LIC pays the claim as a lump sum of {formatINR(deathInstResult.lumpSumFallback)}.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Tax on annuity */}
                    <div className="space-y-2.5 rounded-lg border p-3">
                      <h3 className="text-sm font-semibold">Annuity Income Tax &amp; Post-Tax Payout</h3>
                      <p className="text-[11px] text-muted-foreground">
                        Annuity payments are taxable as income at your slab rate. This quick view excludes surcharge, cess, senior-citizen basic exemption adjustments and any TDS already deducted.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {DHARA_II_TAX_SLAB_PRESETS.map((slab) => (
                          <Button
                            key={slab}
                            type="button"
                            size="sm"
                            variant={taxSlab === slab ? 'default' : 'outline'}
                            onClick={() => setTaxSlab(slab)}
                            className="h-7 px-2 text-[11px]"
                          >
                            {slab}% slab
                          </Button>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="rounded-md bg-muted/40 p-2">
                          <div className="text-[10px] text-muted-foreground">Gross annual payout</div>
                          <div className="mt-0.5 font-semibold">{formatINR(taxResult.annualAnnuity)}</div>
                        </div>
                        <div className="rounded-md bg-muted/40 p-2">
                          <div className="text-[10px] text-muted-foreground">Illustrative annual tax @ {taxResult.slabPct}%</div>
                          <div className="mt-0.5 font-semibold">{formatINR(taxResult.annualTax)}</div>
                        </div>
                        <div className="rounded-md bg-emerald-50/60 p-2 dark:bg-emerald-950/20">
                          <div className="text-[10px] text-muted-foreground">Post-tax annual payout</div>
                          <div className="mt-0.5 font-semibold">{formatINR(taxResult.postTaxAnnual)}</div>
                        </div>
                        <div className="rounded-md bg-emerald-50/60 p-2 dark:bg-emerald-950/20">
                          <div className="text-[10px] text-muted-foreground">Post-tax monthly average</div>
                          <div className="mt-0.5 font-semibold">{formatINR(taxResult.postTaxMonthly)}</div>
                        </div>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Premiums may qualify for deduction under Section 80CCC only in the old tax regime (within the combined Section 80CCE limit), subject to prevailing law. Statutory taxes are excluded from all illustrated benefits.
                      </p>
                    </div>

                    {/* Paid-up planner */}
                    {premiumType === 'regular' && (
                      <div className="space-y-2.5 rounded-lg border p-3">
                        <h3 className="text-sm font-semibold">Paid-Up Annuity Projection</h3>
                        <p className="text-[11px] text-muted-foreground">
                          If you stop paying after at least one full year&apos;s premium, the policy becomes paid-up. Paid-up annual annuity = original annual annuity × premium-paying years completed ÷ PPT ({result.pptYears}).
                        </p>
                        <div className="flex justify-between text-xs">
                          <span className="font-medium">Premium-paying years completed</span>
                          <span className="font-semibold text-primary">{effectivePaidYears} of {result.pptYears}</span>
                        </div>
                        <Slider
                          min={0}
                          max={Math.max(1, result.pptYears)}
                          step={1}
                          value={[effectivePaidYears]}
                          onValueChange={([v]) => setPaidUpYears(v)}
                        />
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="rounded-md bg-muted/40 p-2">
                            <div className="text-[10px] text-muted-foreground">Paid-up annual annuity</div>
                            <div className="mt-0.5 font-semibold">{formatINR(paidUpAnnuity)}</div>
                            <div className="text-[10px] text-muted-foreground">{formatINR(Math.round((paidUpAnnuity * result.modalAnnuityFactor) / result.annuityFrequency))} per {MODE_LABELS[result.annuityMode]}</div>
                          </div>
                          <div className="rounded-md bg-muted/40 p-2">
                            <div className="text-[10px] text-muted-foreground">Death benefit (during deferment)</div>
                            <div className="mt-0.5 font-semibold">{formatINR(paidUpDeathBenefit)}</div>
                            <div className="text-[10px] text-muted-foreground">After deferment: {paidUpPostDeathBenefit > 0 ? formatINR(paidUpPostDeathBenefit) : 'Nil'}</div>
                          </div>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          Early ROP (Options 3–7) applies pro-rata to paid-up policies. If a paid-up annuity falls below LIC&apos;s minimum even after the 5-year revival period, the applicable surrender value is paid and the policy terminates.
                          {isPaidUpAnnuityBelowMinimum(paidUpAnnuity, result.annuityMode, result.divyangjan) && (
                            <span className="font-medium text-amber-800 dark:text-amber-200"> Current paid-up instalment is below the minimum annuity.</span>
                          )}
                        </p>
                      </div>
                    )}

                    {/* Revival interest */}
                    {premiumType === 'regular' && (
                      <div className="space-y-2.5 rounded-lg border p-3">
                        <h3 className="text-sm font-semibold">Revival Interest Estimate</h3>
                        <p className="text-[11px] text-muted-foreground">
                          A lapsed policy can be revived within 5 consecutive years of the first unpaid premium, subject to continued insurability and LIC approval. Estimated interest on one instalment of {formatINR(result.premiumAmount)} at 9.50% p.a. compounding half-yearly:
                        </p>
                        <div className="flex justify-between text-xs">
                          <span className="font-medium">Months overdue</span>
                          <span className="font-semibold text-primary">{overdueMonths} months</span>
                        </div>
                        <Slider min={1} max={60} step={1} value={[overdueMonths]} onValueChange={([v]) => setOverdueMonths(v)} />
                        <div className="rounded-md bg-muted/40 p-2 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-muted-foreground">Estimated interest on one instalment</span>
                            <span className="font-bold">{formatINR(revivalInterest)}</span>
                          </div>
                          <p className="mt-1 text-[10px] text-muted-foreground">
                            Estimate only: total arrears may include multiple unpaid instalments, and the 9.50% p.a. rate applies for 1 May 2026 – 30 Apr 2027 (subject to change). On revival after deferment, LIC also pays the difference between in-force and paid-up annuity already paid.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Top-up validation */}
                    <div className="space-y-2.5 rounded-lg border p-3">
                      <h3 className="text-sm font-semibold">Top-Up Annuity Check</h3>
                      <p className="text-[11px] text-muted-foreground">
                        Top-ups are allowed during deferment while the base policy is in force with at least one full year of deferment remaining. Minimum additional premium is ₹50,000; each top-up is priced at the prevailing Option 10/11 single-premium rates and has separate benefits.
                      </p>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          min={50000}
                          step={10000}
                          value={topUpAmount}
                          onChange={(e) => setTopUpAmount(Number(e.target.value) || 0)}
                          className="h-8 text-xs"
                        />
                        {[50000, 100000, 500000].map((amt) => (
                          <Button
                            key={amt}
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setTopUpAmount(amt)}
                            className="h-8 shrink-0 px-2 text-[10px]"
                          >
                            {formatLakhs(amt)}
                          </Button>
                        ))}
                      </div>
                      <div className={`rounded-md p-2 text-[11px] ${topUpValidation.eligible ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100' : 'bg-amber-50 text-amber-900 dark:bg-amber-950/30 dark:text-amber-100'}`}>
                        {topUpValidation.eligible
                          ? 'Amount meets the ₹50,000 minimum. Final acceptance depends on base policy in-force status, at least 1 full year of deferment remaining, and then-prevailing LIC rates.'
                          : topUpValidation.reasons.join(' ')}
                      </div>
                    </div>

                    {/* Liquidity check */}
                    <div className="space-y-2.5 rounded-lg border p-3">
                      <h3 className="text-sm font-semibold">Liquidity Option Check</h3>
                      <p className="text-[11px] text-muted-foreground">
                        Available only under Options 2, 9, 10 and 11 after 5 years from the first annuity: up to 3 withdrawals, cumulative lump sum not exceeding 60% of total premiums paid (excluding top-up). Future benefits reduce to (100 − x)%.
                      </p>
                      {!meta.liquidityAvailable ? (
                        <div className="rounded-md bg-amber-50 p-2 text-[11px] text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
                          Liquidity withdrawal is not available under Option {option}. Choose Option 2, 9, 10 or 11 to test it.
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-2 gap-2 text-[11px]">
                            <div>
                              <div className="flex justify-between"><span className="text-muted-foreground">Years since first annuity</span><span className="font-semibold">{liqYears}</span></div>
                              <Slider min={0} max={15} step={1} value={[liqYears]} onValueChange={([v]) => setLiqYears(v)} />
                            </div>
                            <div>
                              <div className="flex justify-between"><span className="text-muted-foreground">Withdrawals already used</span><span className="font-semibold">{liqTimes}</span></div>
                              <Slider min={0} max={3} step={1} value={[liqTimes]} onValueChange={([v]) => setLiqTimes(v)} />
                            </div>
                            <div>
                              <div className="flex justify-between"><span className="text-muted-foreground">Cumulative % already used</span><span className="font-semibold">{liqCum}%</span></div>
                              <Slider min={0} max={60} step={1} value={[liqCum]} onValueChange={([v]) => setLiqCum(v)} />
                            </div>
                            <div>
                              <div className="flex justify-between"><span className="text-muted-foreground">Requested x% of premiums</span><span className="font-semibold">{liqPct}%</span></div>
                              <Slider min={1} max={60} step={1} value={[liqPct]} onValueChange={([v]) => setLiqPct(v)} />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="d892-liq-sv" className="text-[11px]">Base policy surrender value (₹) — blank uses modelled GSV floor after deferment</Label>
                            <Input
                              id="d892-liq-sv"
                              type="number"
                              min={0}
                              step={1000}
                              placeholder={String(defaultLiquiditySv)}
                              value={liqBaseSv}
                              onChange={(e) => setLiqBaseSv(e.target.value)}
                              className="h-8 text-xs"
                            />
                          </div>
                          <div className={`rounded-md p-2 text-[11px] ${liquidityResult.eligible ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100' : 'bg-amber-50 text-amber-900 dark:bg-amber-950/30 dark:text-amber-100'}`}>
                            {liquidityResult.eligible ? (
                              <>
                                Eligible for a lump sum of <strong>{formatINR(liquidityResult.computedLumpSum)}</strong> (x = {liqPct}% of base surrender value). Cumulative % used after: {liquidityResult.cumulativePctAfter}%. Remaining future benefits: {liquidityResult.remainingBenefitsPct}%. Headroom before 60% cap: {liquidityResult.maxAdditionalPct} percentage points.
                              </>
                            ) : (
                              liquidityResult.reasons.join(' ')
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Advanced annuity */}
                    {meta.advancedAnnuityAvailable && (
                      <div className="space-y-2.5 rounded-lg border p-3">
                        <h3 className="text-sm font-semibold">Advanced Annuity Illustration (Options 9 &amp; 11)</h3>
                        <p className="text-[11px] text-muted-foreground">
                          After deferment, the survivor may request annuity payments in advance within 6 months of the first death. Up to 5 years (or a 1%–100% proportion) can be advanced, discounted at a maximum 6.78% p.a. compounding half-yearly (1 May 2026 – 30 Apr 2027). The current year&apos;s annuity continues; later surrender/death benefits are reduced under LIC&apos;s formula.
                        </p>
                        <div className="grid grid-cols-2 gap-3 text-[11px]">
                          <div>
                            <div className="flex justify-between"><span className="text-muted-foreground">Years advanced</span><span className="font-semibold">{advYears}</span></div>
                            <Slider min={1} max={5} step={1} value={[advYears]} onValueChange={([v]) => setAdvYears(v)} />
                          </div>
                          <div>
                            <div className="flex justify-between"><span className="text-muted-foreground">Proportion advanced</span><span className="font-semibold">{advPct}%</span></div>
                            <Slider min={1} max={100} step={1} value={[advPct]} onValueChange={([v]) => setAdvPct(v)} />
                          </div>
                        </div>
                        <div className="rounded-md bg-muted/40 p-2 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-muted-foreground">Estimated present value of advance</span>
                            <span className="font-bold">{formatINR(advancedAnnuityAmount)}</span>
                          </div>
                          <p className="mt-1 text-[10px] text-muted-foreground">
                            Based on the selected payout mode ({MODE_LABELS[annuityMode]}) and annual annuity of {formatINR(result.annualAnnuity)}. Actual amount subject to LIC&apos;s prevailing discount rate and approval.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    All tools above are independent planning illustrations based on LIC&apos;s published Plan 892 brochure parameters. They do not alter the main projection and are not binding quotes. Confirm all figures with LIC or your adviser before acting.
                  </p>
                </TabsContent>

                {/* ---------- SCHEDULE TAB ---------- */}
                <TabsContent value="schedule" className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">Year-by-Year Policy Schedule</h3>
                      <p className="text-[11px] text-muted-foreground">
                        {result.premiumType === 'regular' ? `${result.defermentYears} premium-paying years, then annuity in arrears from Year ${result.defermentYears + 1}` : `Single premium, annuity in arrears from Year ${result.defermentYears + 1}`} · showing {displaySchedule.length} of {result.schedule.length} years
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setShowFullSchedule((v) => !v)}
                      className="h-8 text-xs"
                    >
                      {showFullSchedule ? 'Show key years' : 'Show all years'}
                    </Button>
                  </div>
                  <div className="max-h-[430px] overflow-auto rounded-lg border">
                    <table className="w-full min-w-[860px] text-[11px]">
                      <thead className="sticky top-0 z-10 bg-muted/90 text-muted-foreground backdrop-blur">
                        <tr>
                          <th className="px-2 py-2 text-left font-semibold">Year</th>
                          <th className="px-2 py-2 text-left font-semibold">Age(s)</th>
                          <th className="px-2 py-2 text-left font-semibold">Phase</th>
                          <th className="px-2 py-2 text-right font-semibold">Premium paid</th>
                          <th className="px-2 py-2 text-right font-semibold">Total paid</th>
                          <th className="px-2 py-2 text-right font-semibold">Annual annuity</th>
                          <th className="px-2 py-2 text-right font-semibold">Modal payout</th>
                          <th className="px-2 py-2 text-right font-semibold">Death benefit</th>
                          <th className="px-2 py-2 text-right font-semibold">GSV floor</th>
                          <th className="px-2 py-2 text-right font-semibold">Loan cap*</th>
                        </tr>
                      </thead>
                      <tbody>
                        {displaySchedule.map((row) => (
                          <tr key={row.policyYear} className="border-t">
                            <td className="px-2 py-1.5 font-medium">Y{row.policyYear}</td>
                            <td className="px-2 py-1.5">
                              {row.primaryAge}{row.secondaryAge !== null ? ` / ${row.secondaryAge}` : ''}
                            </td>
                            <td className="px-2 py-1.5">
                              <span className={row.phase === 'deferment' ? 'text-muted-foreground' : 'font-medium text-emerald-700 dark:text-emerald-300'}>
                                {row.phase === 'deferment' ? 'Deferment' : 'Annuity'}
                              </span>
                            </td>
                            <td className="px-2 py-1.5 text-right">{row.premiumPaidThisYear > 0 ? formatINR(row.premiumPaidThisYear) : '—'}</td>
                            <td className="px-2 py-1.5 text-right">{formatINR(row.totalPremiumsPaid)}</td>
                            <td className="px-2 py-1.5 text-right">{row.annualAnnuity > 0 ? formatINR(row.annualAnnuity) : '—'}</td>
                            <td className="px-2 py-1.5 text-right">{row.modalAnnuity > 0 ? `${formatINR(row.modalAnnuity)} × ${result.annuityFrequency}` : '—'}</td>
                            <td className="px-2 py-1.5 text-right">{row.deathBenefit > 0 ? formatINR(row.deathBenefit) : 'Nil'}</td>
                            <td className="px-2 py-1.5 text-right">{row.gsv > 0 ? formatINR(row.gsv) : 'Nil'}</td>
                            <td className="px-2 py-1.5 text-right">{row.loanEligible && row.maxLoanGsVFloor > 0 ? formatINR(row.maxLoanGsVFloor) : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    *Loan cap is a conservative GSV-floor estimate only: min(80% of GSV floor, 50% of annual annuity ÷ effective annual loan rate of {result.loanEffectiveAnnualRatePct.toFixed(4)}%). Actual surrender value can be higher if LIC&apos;s non-guaranteed Special Surrender Value (SSV) exceeds GSV; the actual loan limit includes top-up surrender value where applicable. GSV is the guaranteed floor, not a promise of the exact surrender amount. Modelled assuming all premiums are paid, no top-ups, no loans, no liquidity withdrawals, and no policy changes.
                  </p>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
