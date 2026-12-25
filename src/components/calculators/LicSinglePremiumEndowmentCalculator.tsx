'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Info,
  Printer,
  ShieldCheck,
  Sparkles,
  Twitter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { INSURANCE_GST_RATES } from '@/data/statutory-rates';

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52s-.669-1.611-.916-2.207c-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
  </svg>
);

// Official sample tabular single premium rates (per ₹1,000 Basic Sum Assured) for LIC Plan 717 (UIN: 512N283V03)
// Source anchor points: Policy terms 10, 15, and 25 years across ages 10–60. Intermediate points use 2D bilinear interpolation.
const PLAN_717_AGES = [10, 20, 30, 40, 50, 60] as const;
const PLAN_717_TERMS = [10, 15, 25] as const;

const PLAN_717_RATE_MATRIX: Record<number, Record<number, number>> = {
  10: { 10: 779.10, 15: 666.50, 25: 500.05 },
  20: { 10: 779.85, 15: 667.75, 25: 502.55 },
  30: { 10: 780.10, 15: 668.65, 25: 506.95 },
  40: { 10: 781.80, 15: 673.35, 25: 526.95 },
  50: { 10: 788.00, 15: 688.00, 25: 561.60 },
  // Age 60 cannot take 25-year term (max maturity age 75); extrapolate slope gently for interpolation near boundary
  60: { 10: 799.65, 15: 714.05, 25: 598.00 },
};

const TERM_RIDER_RATES: Record<number, number> = {
  20: 1.5,
  30: 2.0,
  40: 3.0,
  50: 5.0,
  65: 8.0,
};

const SA_QUICK_CHIPS = [
  { label: '₹1L', value: 100000 },
  { label: '₹5L', value: 500000 },
  { label: '₹10L', value: 1000000 },
  { label: '₹25L', value: 2500000 },
  { label: '₹50L', value: 5000000 },
  { label: '₹1 Cr', value: 10000000 },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getInterpolatedRate(age: number, term: number): number {
  const clampedAge = Math.max(10, Math.min(60, age));
  const clampedTerm = Math.max(10, Math.min(25, term));

  let a0: number = PLAN_717_AGES[0];
  let a1: number = PLAN_717_AGES[PLAN_717_AGES.length - 1];
  for (let i = 0; i < PLAN_717_AGES.length - 1; i++) {
    if (clampedAge >= PLAN_717_AGES[i] && clampedAge <= PLAN_717_AGES[i + 1]) {
      a0 = PLAN_717_AGES[i];
      a1 = PLAN_717_AGES[i + 1];
      break;
    }
  }

  let t0: number = PLAN_717_TERMS[0];
  let t1: number = PLAN_717_TERMS[PLAN_717_TERMS.length - 1];
  for (let i = 0; i < PLAN_717_TERMS.length - 1; i++) {
    if (clampedTerm >= PLAN_717_TERMS[i] && clampedTerm <= PLAN_717_TERMS[i + 1]) {
      t0 = PLAN_717_TERMS[i];
      t1 = PLAN_717_TERMS[i + 1];
      break;
    }
  }

  const ta = a1 === a0 ? 0 : (clampedAge - a0) / (a1 - a0);
  const tt = t1 === t0 ? 0 : (clampedTerm - t0) / (t1 - t0);

  const r00 = PLAN_717_RATE_MATRIX[a0][t0];
  const r01 = PLAN_717_RATE_MATRIX[a0][t1];
  const r10 = PLAN_717_RATE_MATRIX[a1][t0];
  const r11 = PLAN_717_RATE_MATRIX[a1][t1];

  const r0 = lerp(r00, r01, tt);
  const r1 = lerp(r10, r11, tt);
  return lerp(r0, r1, ta);
}

function getRiderRateForAge(age: number, rates: Record<number, number>): number {
  const keys = Object.keys(rates).map(Number).sort((a, b) => a - b);
  for (const k of keys) {
    if (age <= k) return rates[k];
  }
  return rates[keys[keys.length - 1]];
}

// LIC Plan 717/917 illustrative Simple Reversionary Bonus rates per ₹1,000 SA
function getIllustrativeBonusRate(term: number, sumAssured: number): number {
  const highSa = sumAssured >= 500000 ? 1 : 0;
  if (term <= 15) return 38 + highSa;
  if (term <= 20) return 43 + highSa;
  return 48 + highSa;
}

// Illustrative Final Additional Bonus (FAB) per ₹1,000 SA for participating endowment plans
function getIllustrativeFabRate(term: number): number {
  if (term < 15) return 0;
  if (term <= 17) return 20;
  if (term <= 20) return 70;
  if (term <= 23) return 110;
  return 150;
}

function formatCurrency(value: number): string {
  return value.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function LicSinglePremiumEndowmentCalculator({ dictionary }: { dictionary: any }) {
  const [planVersion, setPlanVersion] = useState<'717' | '917'>('717');
  const [age, setAge] = useState<number>(30);
  const [term, setTerm] = useState<number>(15);
  const [sumAssured, setSumAssured] = useState<number>(500000);
  const [addb, setAddb] = useState<boolean>(false);
  const [termRider, setTermRider] = useState<boolean>(false);

  const minSa = planVersion === '717' ? 100000 : 50000;
  const maxAllowedTerm = Math.min(25, Math.max(10, 75 - age));

  const effectiveTerm = Math.min(term, maxAllowedTerm);
  const effectiveSa = Math.max(minSa, sumAssured || minSa);
  const effectiveAge = Math.max(0, Math.min(65, age || 0));

  const result = useMemo(() => {
    const ratePer1000 = getInterpolatedRate(effectiveAge, effectiveTerm);
    const units = effectiveSa / 1000;
    const basePremium = units * ratePer1000;

    let riderPremium = 0;
    if (addb && effectiveAge >= 18) {
      riderPremium += units * 1.0;
    }
    if (termRider && effectiveAge >= 18) {
      riderPremium += units * getRiderRateForAge(effectiveAge, TERM_RIDER_RATES);
    }

    // 0% GST on individual life insurance policies & attached riders (effective 22 Sep 2025)
    const gst = 0;
    const totalPayable = basePremium + riderPremium + gst;
    // Historical comparison only (pre-22 Sep 2025): 4.5% on single-premium endowment + 18% on riders
    const oldGstSavings =
      basePremium * INSURANCE_GST_RATES.historicalPreSep2025.singlePremiumEndowment +
      riderPremium * INSURANCE_GST_RATES.historicalPreSep2025.termAndRidersAndUlipCharges;

    const bonusRate = getIllustrativeBonusRate(effectiveTerm, effectiveSa);
    const fabRate = getIllustrativeFabRate(effectiveTerm);
    const vestedBonus = units * bonusRate * effectiveTerm;
    const finalAdditionalBonus = units * fabRate;
    const maturityValue = effectiveSa + vestedBonus + finalAdditionalBonus;

    // Annualized pre-tax CAGR / IRR
    const irr = totalPayable > 0 ? (Math.pow(maturityValue / totalPayable, 1 / effectiveTerm) - 1) * 100 : 0;

    // Sum Assured on Death: Plan 717 gives 1.25× (<50) or 1.10× (50+); Plan 917 gave 1.25× for all ages
    const deathMultiple = planVersion === '717' && effectiveAge >= 50 ? 1.1 : 1.25;
    const minDeathBenefit = Math.max(effectiveSa, basePremium * deathMultiple);

    // Guaranteed Surrender Value (GSV) of base single premium (excluding vested bonus GSV)
    const gsvYr1To3 = basePremium * 0.75;
    const gsvYr4Plus = basePremium * 0.90;

    // Loan % of Surrender Value (Plan 717): 50% (Yrs 1-5), 60% (Yrs 6-9), 80% (Yr 10+)
    const approxLoanYr1 = gsvYr1To3 * 0.50;
    const approxLoanYr10 = gsvYr4Plus * 0.80;

    // Tax check: Section 10(10D) requires premium ≤ 10% of SA (single premium plans fail this)
    const premiumToSaRatio = (basePremium / effectiveSa) * 100;
    const isMaturityTaxable = basePremium > effectiveSa * 0.1;
    const netTaxableGain = Math.max(0, maturityValue - totalPayable);
    const approxTds194DA = isMaturityTaxable && maturityValue >= 100000 ? netTaxableGain * 0.02 : 0;

    const currentYear = new Date().getFullYear();
    const maturityYear = currentYear + effectiveTerm;

    return {
      ratePer1000,
      basePremium,
      riderPremium,
      gst,
      oldGstSavings,
      totalPayable,
      bonusRate,
      fabRate,
      vestedBonus,
      finalAdditionalBonus,
      maturityValue,
      irr,
      deathMultiple,
      minDeathBenefit,
      gsvYr1To3,
      gsvYr4Plus,
      approxLoanYr1,
      approxLoanYr10,
      premiumToSaRatio,
      isMaturityTaxable,
      netTaxableGain,
      approxTds194DA,
      maturityYear,
    };
  }, [effectiveAge, effectiveTerm, effectiveSa, addb, termRider, planVersion]);

  const handlePlanChange = (next: '717' | '917') => {
    setPlanVersion(next);
    if (next === '717' && sumAssured < 100000) {
      setSumAssured(100000);
    }
  };

  const handlePrint = () => window.print();

  const handleShare = (platform: 'whatsapp' | 'twitter') => {
    if (typeof window === 'undefined') return;
    const url = window.location.href;
    const text = `LIC Single Premium Endowment Plan ${planVersion}: ${formatCurrency(result.totalPayable)} one-time premium (0% GST) → approx. ${formatCurrency(result.maturityValue)} maturity (${result.irr.toFixed(2)}% pre-tax IRR). Check yours:`;
    const shareUrl =
      platform === 'twitter'
        ? `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
        : `https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`;
    window.open(shareUrl, '_blank');
  };

  const handleCSVExport = () => {
    const rows = [
      ['Parameter', 'Value'],
      ['Plan Version', `LIC Plan ${planVersion}`],
      ['Entry Age', `${effectiveAge} years`],
      ['Policy Term', `${effectiveTerm} years`],
      ['Basic Sum Assured', String(effectiveSa)],
      ['Indicative Tabular Rate (per ₹1,000 SA)', result.ratePer1000.toFixed(2)],
      ['Base Single Premium', result.basePremium.toFixed(0)],
      ['Rider Premium', result.riderPremium.toFixed(0)],
      ['GST (0% Individual Life Reform)', '0'],
      ['Total One-Time Payable', result.totalPayable.toFixed(0)],
      ['Guaranteed Maturity Portion (Basic SA)', String(effectiveSa)],
      ['Estimated Vested SRB (Non-Guaranteed)', result.vestedBonus.toFixed(0)],
      ['Estimated FAB (Non-Guaranteed)', result.finalAdditionalBonus.toFixed(0)],
      ['Total Estimated Maturity', result.maturityValue.toFixed(0)],
      ['Pre-Tax IRR (%)', result.irr.toFixed(2)],
      ['Min Death Benefit Cover', result.minDeathBenefit.toFixed(0)],
      ['GSV (Years 1-3, excl. bonus GSV)', result.gsvYr1To3.toFixed(0)],
      ['GSV (Year 4+, excl. bonus GSV)', result.gsvYr4Plus.toFixed(0)],
      ['Approx 2% TDS u/s 194DA (with PAN)', result.approxTds194DA.toFixed(0)],
    ];
    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `lic_plan_${planVersion}_single_premium.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <Card className="shadow-lg border-primary/20">
          <CardHeader className="pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
                  {dictionary?.title || 'LIC Single Premium Endowment Calculator'}
                </CardTitle>
                <CardDescription className="mt-1">
                  Instant Plan 717 (active) &amp; Plan 917 (legacy) estimates — 0% GST on individual policies.
                </CardDescription>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                0% GST (Sep 2025 Reform)
              </div>
            </div>

            {/* Plan 717 vs 917 Toggle */}
            <div className="flex flex-wrap gap-2 pt-3">
              <button
                type="button"
                onClick={() => handlePlanChange('717')}
                className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                  planVersion === '717'
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background hover:bg-muted text-foreground'
                }`}
              >
                Plan 717 (Active — Min ₹1L)
              </button>
              <button
                type="button"
                onClick={() => handlePlanChange('917')}
                className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                  planVersion === '917'
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background hover:bg-muted text-foreground'
                }`}
              >
                Plan 917 (Legacy — Min ₹50K)
              </button>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Sum Assured Input + Quick Chips */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="sp-sa" className="font-semibold">
                  {dictionary?.sum_assured_label || 'Basic Sum Assured (₹)'}
                </Label>
                <span className="text-sm font-bold text-primary">{formatCurrency(effectiveSa)}</span>
              </div>
              <Input
                id="sp-sa"
                type="number"
                min={minSa}
                step={10000}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value) || 0)}
                className="text-base font-semibold"
              />
              <div className="flex flex-wrap gap-2">
                {SA_QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip.value}
                    type="button"
                    onClick={() => setSumAssured(chip.value)}
                    className={`min-h-[38px] min-w-[54px] rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                      effectiveSa === chip.value
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted/40 hover:bg-muted text-foreground'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Age & Policy Term Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="sp-age" className="font-semibold">
                    Entry Age {planVersion === '717' ? '(30 days – 65 yrs)' : '(90 days – 65 yrs)'}
                  </Label>
                  <span className="text-sm font-bold text-foreground">{effectiveAge} yrs</span>
                </div>
                <Slider
                  min={0}
                  max={65}
                  step={1}
                  value={[effectiveAge]}
                  onValueChange={(vals) => {
                    const nextAge = vals[0];
                    setAge(nextAge);
                    const nextMaxTerm = Math.min(25, Math.max(10, 75 - nextAge));
                    if (term > nextMaxTerm) setTerm(nextMaxTerm);
                  }}
                  className="py-2"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0 yrs (child)</span>
                  <span>65 yrs</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="sp-term" className="font-semibold flex items-center gap-1.5">
                    Policy Term (10 – {maxAllowedTerm} yrs)
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button type="button" aria-label="Max maturity age rule">
                          <Info className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs text-xs">
                          Maximum maturity age under Plan {planVersion} is 75 years (Entry Age + Term ≤ 75).
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </Label>
                  <span className="text-sm font-bold text-foreground">
                    {effectiveTerm} yrs (Matures {result.maturityYear})
                  </span>
                </div>
                <Slider
                  min={10}
                  max={maxAllowedTerm}
                  step={1}
                  value={[effectiveTerm]}
                  onValueChange={(vals) => setTerm(vals[0])}
                  className="py-2"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>10 yrs</span>
                  <span>{maxAllowedTerm} yrs</span>
                </div>
              </div>
            </div>

            {/* Riders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="flex items-center justify-between rounded-lg border p-3.5">
                <div className="pr-3">
                  <Label htmlFor="sp-addb" className="text-sm font-medium cursor-pointer">
                    {dictionary?.addb_rider_label || 'Accidental Death & Disability Rider'}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {effectiveAge < 18 ? 'Available from age 18' : '+₹1 / ₹1,000 SA (0% GST)'}
                  </p>
                </div>
                <Switch
                  id="sp-addb"
                  checked={effectiveAge >= 18 && addb}
                  onCheckedChange={setAddb}
                  disabled={effectiveAge < 18}
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-3.5">
                <div className="pr-3">
                  <Label htmlFor="sp-term-rider" className="text-sm font-medium cursor-pointer">
                    {dictionary?.term_rider_label || 'Term Assurance Rider'}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {effectiveAge < 18 ? 'Available from age 18' : 'Extra life cover (0% GST)'}
                  </p>
                </div>
                <Switch
                  id="sp-term-rider"
                  checked={effectiveAge >= 18 && termRider}
                  onCheckedChange={setTermRider}
                  disabled={effectiveAge < 18}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Results Card */}
        <Card className="shadow-lg border-emerald-500/20 print-container">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg sm:text-xl">
              Your Plan {planVersion} One-Time Premium &amp; Maturity Estimate
            </CardTitle>
            <CardDescription>
              Indicative tabular rate: <strong>₹{result.ratePer1000.toFixed(2)}</strong> per ₹1,000 Basic Sum Assured
              (before high-SA rebate).
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Top 4 KPI Tiles */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 border p-3.5 text-center">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  One-Time Premium
                </p>
                <p className="text-lg sm:text-2xl font-extrabold text-foreground mt-1">
                  {formatCurrency(result.totalPayable)}
                </p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium mt-0.5">
                  ₹0 GST (saves ~{formatCurrency(result.oldGstSavings)})
                </p>
              </div>

              <div className="rounded-xl bg-primary/10 border border-primary/20 p-3.5 text-center">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Est. Maturity ({result.maturityYear})
                </p>
                <p className="text-lg sm:text-2xl font-extrabold text-primary mt-1">
                  {formatCurrency(result.maturityValue)}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Incl. SRB + FAB (non-guaranteed)
                </p>
              </div>

              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5 text-center">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                  Pre-Tax IRR (CAGR)
                </p>
                <p className="text-lg sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                  {result.irr.toFixed(2)}%
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Per annum compounded
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5 text-center">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wide text-blue-800 dark:text-blue-300">
                  Min. Death Cover
                </p>
                <p className="text-lg sm:text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">
                  {formatCurrency(result.minDeathBenefit)}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {result.deathMultiple}× single premium or SA*
                </p>
              </div>
            </div>

            {/* Tax Warning Banner */}
            {result.isMaturityTaxable && (
              <div className="flex items-start gap-3 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-3.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Important Section 10(10D) Tax Check</p>
                  <p className="mt-0.5 leading-relaxed">
                    Your single premium is <strong>{result.premiumToSaRatio.toFixed(1)}% of Basic Sum Assured</strong> (above the 10% limit). That means maturity &amp; surrender gains (~{formatCurrency(result.netTaxableGain)}) are typically <strong>taxable as per your slab</strong>, with <strong>2% TDS u/s 194DA</strong> (~{formatCurrency(result.approxTds194DA)} if PAN is linked). Death benefit payouts remain 100% tax-free.
                  </p>
                </div>
              </div>
            )}

            {/* Breakdown Tables */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="overflow-x-auto rounded-lg border">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead className="font-bold">Premium &amp; Liquidity</TableHead>
                      <TableHead className="text-right font-bold">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>Base Single Premium</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(result.basePremium)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Optional Rider Premium</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(result.riderPremium)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>GST (Individual Policy Reform)</TableCell>
                      <TableCell className="text-right font-semibold text-emerald-700 dark:text-emerald-400">₹0 (0%)</TableCell>
                    </TableRow>
                    <TableRow className="bg-muted/40 font-bold">
                      <TableCell>Total One-Time Outgo</TableCell>
                      <TableCell className="text-right">{formatCurrency(result.totalPayable)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>GSV (Years 1–3, 75% of base)</TableCell>
                      <TableCell className="text-right">{formatCurrency(result.gsvYr1To3)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>GSV (Year 4+, 90% of base)</TableCell>
                      <TableCell className="text-right">{formatCurrency(result.gsvYr4Plus)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Loan Range (50% Yr 1 → 80% Yr 10+)</TableCell>
                      <TableCell className="text-right text-xs">
                        {formatCurrency(result.approxLoanYr1)} – {formatCurrency(result.approxLoanYr10)}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              <div className="overflow-x-auto rounded-lg border">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead className="font-bold">Guaranteed vs Non-Guaranteed</TableHead>
                      <TableHead className="text-right font-bold">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <span className="font-medium">Basic Sum Assured</span>
                        <span className="block text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">Guaranteed</span>
                      </TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(effectiveSa)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <span className="font-medium">Vested Bonus (SRB @ ₹{result.bonusRate}/₹1K)</span>
                        <span className="block text-[11px] text-amber-700 dark:text-amber-400 font-semibold">Non-Guaranteed</span>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(result.vestedBonus)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <span className="font-medium">Final Addl. Bonus (FAB @ ₹{result.fabRate}/₹1K)</span>
                        <span className="block text-[11px] text-amber-700 dark:text-amber-400 font-semibold">Non-Guaranteed</span>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(result.finalAdditionalBonus)}</TableCell>
                    </TableRow>
                    <TableRow className="bg-primary/10 font-bold">
                      <TableCell>Est. Total Maturity Value</TableCell>
                      <TableCell className="text-right text-primary">{formatCurrency(result.maturityValue)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Guaranteed Return Share</TableCell>
                      <TableCell className="text-right">
                        {((effectiveSa / result.maturityValue) * 100).toFixed(1)}%
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Total Profit Before Tax</TableCell>
                      <TableCell className="text-right font-semibold text-emerald-700 dark:text-emerald-400">
                        +{formatCurrency(Math.max(0, result.maturityValue - result.totalPayable))}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2 print-hide">
              <Button variant="outline" size="sm" onClick={() => handleShare('whatsapp')}>
                <WhatsAppIcon className="mr-1.5 h-4 w-4" /> WhatsApp
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleShare('twitter')}>
                <Twitter className="mr-1.5 h-4 w-4" /> Twitter
              </Button>
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="mr-1.5 h-4 w-4" /> Print / PDF
              </Button>
              <Button variant="outline" size="sm" onClick={handleCSVExport}>
                <Download className="mr-1.5 h-4 w-4" /> Export CSV
              </Button>
            </div>

            <p className="text-xs text-center text-muted-foreground leading-relaxed">
              *Based on LIC Plan 717 (UIN: 512N283V03) published sample tabular rates interpolated by age &amp; term, excluding high-SA rebate. SRB &amp; FAB are non-guaranteed annual valuation bonuses. Verify your exact quote on <a href="https://licindia.in/" target="_blank" rel="noopener noreferrer" className="text-primary underline">licindia.in</a>.
            </p>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );
}
