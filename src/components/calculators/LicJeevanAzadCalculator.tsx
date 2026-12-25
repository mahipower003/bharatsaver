'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShieldCheck, Info } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

function formatINR(val: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function LicJeevanAzadCalculator() {
  const [entryAge, setEntryAge] = useState<number>(30);
  const [policyTerm, setPolicyTerm] = useState<number>(18);
  const [sumAssured, setSumAssured] = useState<number>(300000);
  const [paymentMode, setPaymentMode] = useState<'yearly' | 'half-yearly' | 'quarterly' | 'monthly'>('yearly');

  const results = useMemo(() => {
    const age = Math.max(0, Math.min(50, Number.isFinite(entryAge) ? entryAge : 30));
    const term = Math.max(15, Math.min(20, Number.isFinite(policyTerm) ? policyTerm : 18));
    const ppt = term - 8; // LIC Jeevan Azad PPT = Policy Term - 8 years (7 to 12 years)
    const sa = Math.max(200000, Math.min(500000, Number.isFinite(sumAssured) ? sumAssured : 300000));

    // Indicative tabular premium per ₹1,000 SA (non-participating guaranteed plan, no bonus)
    const baseRatePerThousand = term === 15 ? 77.5 : term === 16 ? 70.4 : term === 17 ? 64.5 : term === 18 ? 59.6 : term === 19 ? 55.4 : 51.9;
    const ageFactor = 1 + Math.max(0, age - 25) * 0.0055;
    const saRebate = sa >= 500000 ? 0.97 : sa >= 300000 ? 0.985 : 1.0;
    const approxAnnualPremium = Math.round((sa / 1000) * baseRatePerThousand * ageFactor * saRebate);

    const modeDivisor = paymentMode === 'yearly' ? 1 : paymentMode === 'half-yearly' ? 2 : paymentMode === 'quarterly' ? 4 : 12;
    const modeFactor = paymentMode === 'yearly' ? 1 : paymentMode === 'half-yearly' ? 1.015 : paymentMode === 'quarterly' ? 1.028 : 1.04;
    const installmentPremium = Math.round((approxAnnualPremium * modeFactor) / modeDivisor);
    const totalPremiumPaid = approxAnnualPremium * ppt;

    // Guaranteed Maturity = Basic Sum Assured
    const maturityBenefit = sa;
    const sumAssuredOnDeath = Math.max(sa, approxAnnualPremium * 7);
    const netGain = maturityBenefit - totalPremiumPaid;
    const maturityAge = age + term;

    let irr = 0.04;
    for (let iter = 0; iter < 40; iter++) {
      let npv = maturityBenefit / Math.pow(1 + irr, term);
      let dNpv = (-term * maturityBenefit) / Math.pow(1 + irr, term + 1);
      for (let t = 0; t < ppt; t++) {
        npv -= approxAnnualPremium / Math.pow(1 + irr, t);
        if (t > 0) dNpv += (t * approxAnnualPremium) / Math.pow(1 + irr, t + 1);
      }
      const next = irr - npv / dNpv;
      if (Math.abs(next - irr) < 1e-6) {
        irr = next;
        break;
      }
      irr = Math.max(0.001, Math.min(0.25, next));
    }

    return {
      age,
      term,
      ppt,
      sa,
      approxAnnualPremium,
      installmentPremium,
      totalPremiumPaid,
      maturityBenefit,
      sumAssuredOnDeath,
      netGain,
      irrPct: (irr * 100).toFixed(2),
      maturityAge,
    };
  }, [entryAge, policyTerm, sumAssured, paymentMode]);

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <CardTitle className="text-xl">LIC Jeevan Azad (Plan 868 / 768) Servicing Calculator</CardTitle>
          </div>
          <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            Withdrawn / Legacy Plan · Existing Policyholders
          </span>
        </div>
        <CardDescription>
          Jeevan Azad (868 / 768, UIN: 512N348V01) is withdrawn for new purchases — existing policyholders continue receiving 100% guaranteed maturity (₹2L–₹5L). New buyers can compare active{' '}
          <a href="lic-jan-suraksha-calculator" className="text-primary font-semibold underline">
            Jan Suraksha (Plan 880)
          </a>{' '}
          or{' '}
          <a href="lic-bima-jyoti-calculator" className="text-primary font-semibold underline">
            New Bima Jyoti (890)
          </a>.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label htmlFor="ja-sa">Basic Sum Assured (₹2L – ₹5L)</Label>
            <Input
              id="ja-sa"
              type="number"
              min={200000}
              max={500000}
              step={25000}
              value={sumAssured}
              onChange={(e) => setSumAssured(Number(e.target.value))}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[200000, 300000, 400000, 500000].map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={sumAssured === preset ? 'default' : 'outline'}
                  className="h-7 px-2 text-xs"
                  onClick={() => setSumAssured(preset)}
                >
                  ₹{preset / 100000}L
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ja-term">Policy Term (Years)</Label>
            <Select value={String(policyTerm)} onValueChange={(v) => setPolicyTerm(Number(v))}>
              <SelectTrigger id="ja-term">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[15, 16, 17, 18, 19, 20].map((t) => (
                  <SelectItem key={t} value={String(t)}>
                    {t} Years (Pay {t - 8} Yrs)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">PPT is always Term minus 8 years.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ja-age">Entry Age (Years)</Label>
            <Input
              id="ja-age"
              type="number"
              min={0}
              max={50}
              value={entryAge}
              onChange={(e) => setEntryAge(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">Allowed: 90 days to 50 years</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ja-mode">Payment Mode</Label>
            <Select value={paymentMode} onValueChange={(v: 'yearly' | 'half-yearly' | 'quarterly' | 'monthly') => setPaymentMode(v)}>
              <SelectTrigger id="ja-mode">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yearly">Yearly</SelectItem>
                <SelectItem value="half-yearly">Half-Yearly</SelectItem>
                <SelectItem value="quarterly">Quarterly</SelectItem>
                <SelectItem value="monthly">Monthly (NACH)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
          <div className="rounded-lg bg-primary/10 border border-primary/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">Guaranteed Maturity Amount</p>
            <p className="text-2xl font-bold text-primary mt-1">{formatINR(results.maturityBenefit)}</p>
            <p className="text-xs text-muted-foreground mt-1">Equal to Basic SA at age {results.maturityAge}</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Approx. {paymentMode} Premium</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.installmentPremium)}</p>
            <p className="text-xs text-muted-foreground mt-1">Pay for {results.ppt} years only (excl. GST)</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Estimated Total Outflow</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.totalPremiumPaid)}</p>
            <p className="text-xs text-muted-foreground mt-1">Net gain: {formatINR(results.netGain)}</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Minimum Death Cover</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.sumAssuredOnDeath)}</p>
            <p className="text-xs text-muted-foreground mt-1">Indicative IRR: {results.irrPct}% p.a.</p>
          </div>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            LIC Jeevan Azad (UIN: 512N348V01) is a non-participating plan capped at ₹5,00,000 Basic Sum Assured per life across all policies. Maturity equals Basic Sum Assured with no bonuses. Premium values shown are indicative estimates excluding GST.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
