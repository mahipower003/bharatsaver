'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShieldCheck, Info } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

type RpliPlanId = 'gram-suraksha' | 'gram-santosh' | 'gram-sumangal';

const RPLI_DEFAULTS: Record<
  RpliPlanId,
  { name: string; subtitle: string; defaultBonus: number; baseRateFactor: number }
> = {
  'gram-suraksha': {
    name: 'RPLI Gram Suraksha (Whole Life Assurance)',
    subtitle: 'Rural whole-life cover up to age 80 with PPT ceasing at 55, 58, or 60',
    defaultBonus: 60,
    baseRateFactor: 0.90,
  },
  'gram-santosh': {
    name: 'RPLI Gram Santosh (Endowment Assurance)',
    subtitle: 'Sum Assured + Bonus paid at chosen maturity age (35 to 60)',
    defaultBonus: 48,
    baseRateFactor: 0.98,
  },
  'gram-sumangal': {
    name: 'RPLI Gram Sumangal (Rural Money Back)',
    subtitle: '20% periodic survival benefits + 40% Sum Assured & bonus at maturity',
    defaultBonus: 45,
    baseRateFactor: 1.06,
  },
};

function formatINR(val: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function RpliCalculator() {
  const [plan, setPlan] = useState<RpliPlanId>('gram-suraksha');
  const [age, setAge] = useState<number>(30);
  const [maturityAge, setMaturityAge] = useState<number>(58);
  const [sumangalTerm, setSumangalTerm] = useState<15 | 20>(20);
  const [sumAssured, setSumAssured] = useState<number>(500000);
  const [bonusRate, setBonusRate] = useState<number>(RPLI_DEFAULTS['gram-suraksha'].defaultBonus);

  const handlePlanChange = (nextPlan: RpliPlanId) => {
    setPlan(nextPlan);
    setBonusRate(RPLI_DEFAULTS[nextPlan].defaultBonus);
  };

  const results = useMemo(() => {
    const clampedAge = Math.max(19, Math.min(55, age || 30));
    const sa = Math.max(10000, Math.min(1000000, sumAssured || 10000));

    let ppt = 20;
    let bonusYears = 20;

    if (plan === 'gram-santosh') {
      const targetAge = Math.max(clampedAge + 5, maturityAge);
      ppt = targetAge - clampedAge;
      bonusYears = ppt;
    } else if (plan === 'gram-suraksha') {
      const pptAge = Math.max(clampedAge + 5, Math.min(60, maturityAge));
      ppt = pptAge - clampedAge;
      bonusYears = 80 - clampedAge;
    } else {
      ppt = sumangalTerm;
      bonusYears = sumangalTerm;
    }

    const ageAdj = 1 + (clampedAge - 25) * 0.015;
    const annualPremium = Math.max(600, Math.round((sa / ppt) * RPLI_DEFAULTS[plan].baseRateFactor * ageAdj));
    const monthlyPremium = Math.round((annualPremium / 12) * 1.02);
    const totalPremiumPaid = annualPremium * ppt;
    const vestedBonus = (sa / 1000) * (bonusRate || 0) * bonusYears;
    const survivalTotal = plan === 'gram-sumangal' ? sa * 0.6 : 0;
    const finalMaturityPayout = plan === 'gram-sumangal' ? sa * 0.4 + vestedBonus : sa + vestedBonus;
    const totalBenefit = survivalTotal + finalMaturityPayout;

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
      finalMaturityPayout,
      totalBenefit,
      approxIrr: Math.max(0, Math.min(12, approxIrr)),
    };
  }, [plan, age, maturityAge, sumangalTerm, sumAssured, bonusRate]);

  return (
    <Card className="shadow-lg border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
          <ShieldCheck className="h-6 w-6 text-primary" />
          Rural Postal Life Insurance (RPLI) Calculator
        </CardTitle>
        <CardDescription>
          Estimate premiums &amp; bonus maturity for RPLI Gram Suraksha, Gram Santosh, and Gram Sumangal (₹10,000 to ₹10,00,000).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {(['gram-suraksha', 'gram-santosh', 'gram-sumangal'] as RpliPlanId[]).map((id) => (
            <Button
              key={id}
              type="button"
              variant={plan === id ? 'default' : 'outline'}
              onClick={() => handlePlanChange(id)}
              className="font-semibold"
            >
              {id === 'gram-suraksha' && 'Gram Suraksha (Whole Life)'}
              {id === 'gram-santosh' && 'Gram Santosh (Endowment)'}
              {id === 'gram-sumangal' && 'Gram Sumangal (Money Back)'}
            </Button>
          ))}
        </div>

        <p className="text-sm text-muted-foreground bg-muted/40 rounded-lg px-3 py-2 border">
          <strong>{RPLI_DEFAULTS[plan].name}:</strong> {RPLI_DEFAULTS[plan].subtitle}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="rpli-sa">Basic Sum Assured (₹)</Label>
            <Input
              id="rpli-sa"
              type="number"
              min={10000}
              max={1000000}
              step={25000}
              value={sumAssured}
              onChange={(e) => setSumAssured(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">Min ₹10,000 | Max ₹10,00,000</p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rpli-age">Entry Age (Years)</Label>
            <Input
              id="rpli-age"
              type="number"
              min={19}
              max={55}
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">19 to 55 years</p>
          </div>

          {plan !== 'gram-sumangal' ? (
            <div className="space-y-1.5">
              <Label>{plan === 'gram-santosh' ? 'Maturity Age' : 'Premium Ceasing Age'}</Label>
              <Select value={String(maturityAge)} onValueChange={(v) => setMaturityAge(Number(v))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(plan === 'gram-santosh' ? [35, 40, 45, 50, 55, 58, 60] : [55, 58, 60]).map((m) => (
                    <SelectItem key={m} value={String(m)}>
                      Age {m} ({Math.max(5, m - age)} yrs PPT)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {plan === 'gram-suraksha' ? 'Life cover continues till Age 80' : 'Lump sum paid at maturity age'}
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label>Gram Sumangal Term</Label>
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
            <Label htmlFor="rpli-bonus">Bonus Rate (per ₹1,000 SA/yr)</Label>
            <Input
              id="rpli-bonus"
              type="number"
              min={20}
              max={100}
              value={bonusRate}
              onChange={(e) => setBonusRate(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">
              Standard: Gram Suraksha ₹60 | Gram Santosh ₹48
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

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            Illustrative estimate for rural postal policyholders. Check official RPLI tariff tables and medical limits at your nearest Post Office or pli.indiapost.gov.in.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
