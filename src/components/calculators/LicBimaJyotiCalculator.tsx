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

export function LicBimaJyotiCalculator() {
  const [entryAge, setEntryAge] = useState<number>(30);
  const [policyTerm, setPolicyTerm] = useState<number>(20);
  const [sumAssured, setSumAssured] = useState<number>(500000);
  const [paymentMode, setPaymentMode] = useState<'yearly' | 'half-yearly' | 'quarterly' | 'monthly'>('yearly');

  const results = useMemo(() => {
    const age = Math.max(0, Math.min(60, Number.isFinite(entryAge) ? entryAge : 30));
    const term = Math.max(15, Math.min(20, Number.isFinite(policyTerm) ? policyTerm : 20));
    const ppt = term - 5; // LIC Bima Jyoti PPT = Policy Term - 5 years
    const sa = Math.max(125000, Number.isFinite(sumAssured) ? sumAssured : 500000);

    // Guaranteed Additions: ₹50 per ₹1,000 Basic Sum Assured for each completed policy year
    const annualGA = (sa / 1000) * 50;
    const totalGA = annualGA * term;
    const guaranteedMaturity = sa + totalGA;

    // Indicative tabular premium approximation (per ₹1,000 SA) scaled by entry age and PPT
    const baseRatePerThousand = term === 15 ? 81.5 : term === 16 ? 78.2 : term === 17 ? 75.4 : term === 18 ? 72.9 : term === 19 ? 70.7 : 68.8;
    const ageFactor = 1 + Math.max(0, age - 25) * 0.0045;
    const saRebate = sa >= 1000000 ? 0.96 : sa >= 500000 ? 0.98 : 1.0;
    const approxAnnualPremium = Math.round((sa / 1000) * baseRatePerThousand * ageFactor * saRebate);

    const modeDivisor = paymentMode === 'yearly' ? 1 : paymentMode === 'half-yearly' ? 2 : paymentMode === 'quarterly' ? 4 : 12;
    const modeFactor = paymentMode === 'yearly' ? 1 : paymentMode === 'half-yearly' ? 1.018 : paymentMode === 'quarterly' ? 1.032 : 1.045;
    const installmentPremium = Math.round((approxAnnualPremium * modeFactor) / modeDivisor);
    const totalPremiumPaid = approxAnnualPremium * ppt;

    // Death Benefit = Higher of 125% of Basic SA or 7x Annualized Premium + Accrued GA
    const sumAssuredOnDeath = Math.max(sa * 1.25, approxAnnualPremium * 7);
    const maxDeathBenefitAtEnd = sumAssuredOnDeath + totalGA;

    // Simple approximate IRR using cashflows (-approxAnnualPremium for ppt years, +guaranteedMaturity at term)
    let irr = 0.05;
    for (let iter = 0; iter < 40; iter++) {
      let npv = guaranteedMaturity / Math.pow(1 + irr, term);
      let dNpv = (-term * guaranteedMaturity) / Math.pow(1 + irr, term + 1);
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

    const netGain = guaranteedMaturity - totalPremiumPaid;
    const maturityAge = age + term;

    return {
      age,
      term,
      ppt,
      sa,
      annualGA,
      totalGA,
      guaranteedMaturity,
      approxAnnualPremium,
      installmentPremium,
      totalPremiumPaid,
      sumAssuredOnDeath,
      maxDeathBenefitAtEnd,
      irrPct: (irr * 100).toFixed(2),
      netGain,
      maturityAge,
    };
  }, [entryAge, policyTerm, sumAssured, paymentMode]);

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <CardTitle className="text-xl">LIC Bima Jyoti (Plan 860 / 760) Calculator</CardTitle>
        </div>
        <CardDescription>
          Calculate Guaranteed Additions (₹50 per ₹1,000 SA/year), maturity amount, and limited-pay schedule.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label htmlFor="bj-sa">Basic Sum Assured (₹)</Label>
            <Input
              id="bj-sa"
              type="number"
              min={125000}
              step={25000}
              value={sumAssured}
              onChange={(e) => setSumAssured(Number(e.target.value))}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[200000, 500000, 1000000, 2500000].map((preset) => (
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
            <Label htmlFor="bj-term">Policy Term (Years)</Label>
            <Select value={String(policyTerm)} onValueChange={(v) => setPolicyTerm(Number(v))}>
              <SelectTrigger id="bj-term">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[15, 16, 17, 18, 19, 20].map((t) => (
                  <SelectItem key={t} value={String(t)}>
                    {t} Years (Pay {t - 5} Yrs)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">PPT is always Term minus 5 years.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bj-age">Entry Age (Years)</Label>
            <Input
              id="bj-age"
              type="number"
              min={0}
              max={60}
              value={entryAge}
              onChange={(e) => setEntryAge(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">Allowed: 30 days to 60 years</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bj-mode">Premium Payment Mode</Label>
            <Select value={paymentMode} onValueChange={(v: 'yearly' | 'half-yearly' | 'quarterly' | 'monthly') => setPaymentMode(v)}>
              <SelectTrigger id="bj-mode">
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
            <p className="text-xs font-medium text-muted-foreground">Guaranteed Maturity Value</p>
            <p className="text-2xl font-bold text-primary mt-1">{formatINR(results.guaranteedMaturity)}</p>
            <p className="text-xs text-muted-foreground mt-1">At age {results.maturityAge} (exact GA formula)</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Total Guaranteed Additions</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.totalGA)}</p>
            <p className="text-xs text-muted-foreground mt-1">{formatINR(results.annualGA)}/yr × {results.term} yrs</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Approx. {paymentMode} Premium</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.installmentPremium)}</p>
            <p className="text-xs text-muted-foreground mt-1">Paid for {results.ppt} years (excl. GST)</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Estimated Net Return (IRR)</p>
            <p className="text-2xl font-bold mt-1">{results.irrPct}% p.a.</p>
            <p className="text-xs text-muted-foreground mt-1">Net gain: {formatINR(results.netGain)}</p>
          </div>
        </div>

        <div className="rounded-lg border p-4 bg-background text-sm space-y-2">
          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-muted-foreground">Basic Sum Assured:</span>
            <span className="font-medium">{formatINR(results.sa)}</span>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-muted-foreground">Estimated Total Premiums Paid ({results.ppt} yrs):</span>
            <span className="font-medium">{formatINR(results.totalPremiumPaid)}</span>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-muted-foreground">Minimum Sum Assured on Death (125% SA or 7× Premium):</span>
            <span className="font-medium">{formatINR(results.sumAssuredOnDeath)} (+ Accrued GA)</span>
          </div>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            Guaranteed Additions (₹50 per ₹1,000 Basic Sum Assured/year) and Maturity Value ({formatINR(results.guaranteedMaturity)}) are exact under LIC Bima Jyoti (UIN: 512N339V02). Premium and IRR figures above are indicative illustrations excluding GST; confirm exact tabular premium with LIC before buying.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
