'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShieldCheck, Info } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

type PliPlanId = 'santosh' | 'suraksha' | 'sumangal';

const PLAN_DEFAULTS: Record<
  PliPlanId,
  { name: string; subtitle: string; defaultBonus: number; baseRateFactor: number }
> = {
  santosh: {
    name: 'PLI Santosh (Endowment Assurance)',
    subtitle: 'Full Sum Assured + Bonus paid at chosen maturity age (35–60)',
    defaultBonus: 52,
    baseRateFactor: 0.96,
  },
  suraksha: {
    name: 'PLI Suraksha (Whole Life Assurance)',
    subtitle: 'Highest PLI bonus (₹76/1000); cover till age 80 with PPT till 55/58/60',
    defaultBonus: 76,
    baseRateFactor: 0.88,
  },
  sumangal: {
    name: 'PLI Sumangal (Money Back)',
    subtitle: '20% survival payouts at 3 intervals + 40% & full bonus at maturity',
    defaultBonus: 48,
    baseRateFactor: 1.05,
  },
};

function formatINR(val: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function PliCalculator() {
  const [plan, setPlan] = useState<PliPlanId>('santosh');
  const [age, setAge] = useState<number>(30);
  const [maturityAge, setMaturityAge] = useState<number>(58);
  const [sumangalTerm, setSumangalTerm] = useState<15 | 20>(20);
  const [sumAssured, setSumAssured] = useState<number>(1000000);
  const [bonusRate, setBonusRate] = useState<number>(PLAN_DEFAULTS.santosh.defaultBonus);

  const handlePlanChange = (nextPlan: PliPlanId) => {
    setPlan(nextPlan);
    setBonusRate(PLAN_DEFAULTS[nextPlan].defaultBonus);
  };

  const results = useMemo(() => {
    const clampedAge = Math.max(19, Math.min(55, age || 30));
    const sa = Math.max(20000, Math.min(5000000, sumAssured || 20000));

    let ppt = 20;
    let bonusYears = 20;

    if (plan === 'santosh') {
      const targetAge = Math.max(clampedAge + 5, maturityAge);
      ppt = targetAge - clampedAge;
      bonusYears = ppt;
    } else if (plan === 'suraksha') {
      const pptAge = Math.max(clampedAge + 5, Math.min(60, maturityAge));
      ppt = pptAge - clampedAge;
      bonusYears = 80 - clampedAge;
    } else {
      ppt = sumangalTerm;
      bonusYears = sumangalTerm;
    }

    // Indicative PLI tariff approximation based on SA, PPT, and entry age
    const ageAdj = 1 + (clampedAge - 25) * 0.015;
    const annualBase = (sa / ppt) * PLAN_DEFAULTS[plan].baseRateFactor * ageAdj;
    const annualPremium = Math.max(1000, Math.round(annualBase));
    const monthlyPremium = Math.round((annualPremium / 12) * 1.02);
    const totalPremiumPaid = annualPremium * ppt;

    const vestedBonus = (sa / 1000) * (bonusRate || 0) * bonusYears;
    const survivalTotal = plan === 'sumangal' ? sa * 0.6 : 0;
    const finalMaturityPayout = plan === 'sumangal' ? sa * 0.4 + vestedBonus : sa + vestedBonus;
    const totalBenefit = survivalTotal + finalMaturityPayout;
    const netGain = totalBenefit - totalPremiumPaid;

    // Approximate effective annualised return (IRR estimate)
    const avgDuration = ppt / 2 + (bonusYears - ppt) + 0.5;
    const approxIrr =
      totalPremiumPaid > 0 && avgDuration > 0
        ? (Math.pow(totalBenefit / totalPremiumPaid, 1 / Math.max(1, avgDuration)) - 1) * 100
        : 0;

    return {
      ppt,
      bonusYears,
      annualPremium,
      monthlyPremium,
      totalPremiumPaid,
      vestedBonus,
      survivalTotal,
      finalMaturityPayout,
      totalBenefit,
      netGain,
      approxIrr: Math.max(0, Math.min(12, approxIrr)),
    };
  }, [plan, age, maturityAge, sumangalTerm, sumAssured, bonusRate]);

  return (
    <Card className="shadow-lg border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
          <ShieldCheck className="h-6 w-6 text-primary" />
          Postal Life Insurance (PLI) Calculator
        </CardTitle>
        <CardDescription>
          Switch between PLI Santosh, Suraksha, and Sumangal (Sum Assured ₹20,000 to ₹50,00,000).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {(['santosh', 'suraksha', 'sumangal'] as PliPlanId[]).map((id) => (
            <Button
              key={id}
              type="button"
              variant={plan === id ? 'default' : 'outline'}
              onClick={() => handlePlanChange(id)}
              className="font-semibold"
            >
              {id === 'santosh' && 'Santosh (Endowment)'}
              {id === 'suraksha' && 'Suraksha (Whole Life)'}
              {id === 'sumangal' && 'Sumangal (Money Back)'}
            </Button>
          ))}
        </div>

        <p className="text-sm text-muted-foreground bg-muted/40 rounded-lg px-3 py-2 border">
          <strong>{PLAN_DEFAULTS[plan].name}:</strong> {PLAN_DEFAULTS[plan].subtitle}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="pli-sa">Basic Sum Assured (₹)</Label>
            <Input
              id="pli-sa"
              type="number"
              min={20000}
              max={5000000}
              step={50000}
              value={sumAssured}
              onChange={(e) => setSumAssured(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">Min ₹20,000 | Max ₹50,00,000</p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pli-age">Entry Age (Years)</Label>
            <Input
              id="pli-age"
              type="number"
              min={19}
              max={55}
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">19 to 55 years</p>
          </div>

          {plan !== 'sumangal' ? (
            <div className="space-y-1.5">
              <Label>{plan === 'santosh' ? 'Maturity Age' : 'Premium Ceasing Age'}</Label>
              <Select value={String(maturityAge)} onValueChange={(v) => setMaturityAge(Number(v))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(plan === 'santosh' ? [35, 40, 45, 50, 55, 58, 60] : [55, 58, 60]).map((m) => (
                    <SelectItem key={m} value={String(m)}>
                      Age {m} ({Math.max(5, m - age)} yrs PPT)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {plan === 'suraksha' ? 'Policy cover continues till Age 80' : 'Lump sum paid at maturity age'}
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label>Sumangal Policy Term</Label>
              <Select value={String(sumangalTerm)} onValueChange={(v) => setSumangalTerm(Number(v) as 15 | 20)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 Years (Payouts Yr 6, 9, 12)</SelectItem>
                  <SelectItem value="20">20 Years (Payouts Yr 8, 12, 16)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">20% × 3 survival payouts + 40% at end</p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="pli-bonus">Bonus Rate (per ₹1,000 SA/yr)</Label>
            <Input
              id="pli-bonus"
              type="number"
              min={20}
              max={120}
              value={bonusRate}
              onChange={(e) => setBonusRate(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">
              Standard: Santosh ₹52 | Suraksha ₹76 | Sumangal ₹48
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="rounded-xl border bg-primary/5 p-4">
            <p className="text-xs text-muted-foreground font-medium">Est. Monthly / Annual Premium</p>
            <p className="text-xl font-bold text-primary mt-1">{formatINR(results.monthlyPremium)}/mo</p>
            <p className="text-xs text-muted-foreground mt-0.5">~{formatINR(results.annualPremium)}/yr ({results.ppt} yrs)</p>
          </div>
          <div className="rounded-xl border bg-muted/30 p-4">
            <p className="text-xs text-muted-foreground font-medium">Total Premiums Paid</p>
            <p className="text-xl font-bold text-foreground mt-1">{formatINR(results.totalPremiumPaid)}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Over {results.ppt} years</p>
          </div>
          <div className="rounded-xl border bg-muted/30 p-4">
            <p className="text-xs text-muted-foreground font-medium">Accumulated Bonus ({results.bonusYears} yrs)</p>
            <p className="text-xl font-bold text-foreground mt-1">{formatINR(results.vestedBonus)}</p>
            <p className="text-xs text-muted-foreground mt-0.5">At ₹{bonusRate}/₹1,000 SA</p>
          </div>
          <div className="rounded-xl border bg-emerald-500/10 border-emerald-500/30 p-4">
            <p className="text-xs text-muted-foreground font-medium">Total Maturity + Survival Benefit</p>
            <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">
              {formatINR(results.totalBenefit)}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">Est. IRR ~{results.approxIrr.toFixed(1)}% p.a.</p>
          </div>
        </div>

        {plan === 'sumangal' && (
          <div className="rounded-lg border bg-muted/20 p-4 text-sm text-muted-foreground">
            <strong>Sumangal Survival Schedule ({sumangalTerm} Years):</strong> You receive{' '}
            <strong>{formatINR(sumAssured * 0.2)}</strong> (20%) at{' '}
            {sumangalTerm === 15 ? 'Years 6, 9, and 12' : 'Years 8, 12, and 16'}, plus{' '}
            <strong>{formatINR(results.finalMaturityPayout)}</strong> (final 40% Sum Assured + {formatINR(results.vestedBonus)} bonus) at maturity.
          </div>
        )}

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            Illustrative estimate for planning. Actual PLI tariff tables include minor rebates for annual advance payment and medical/non-medical slabs. Verify your exact quote on the official India Post PLI portal (pli.indiapost.gov.in).
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
