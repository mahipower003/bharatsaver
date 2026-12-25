'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calculator, Info } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

function formatINR(val: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function LicRevivalLateFeeCalculator() {
  const [installmentPremium, setInstallmentPremium] = useState<number>(25000);
  const [paymentMode, setPaymentMode] = useState<'yearly' | 'half-yearly' | 'quarterly' | 'monthly'>('yearly');
  const [monthsOverdue, setMonthsOverdue] = useState<number>(14);
  const [interestRatePct, setInterestRatePct] = useState<number>(9.5);
  const [campaignDiscountPct, setCampaignDiscountPct] = useState<number>(0);

  const results = useMemo(() => {
    const prem = Math.max(500, Number.isFinite(installmentPremium) ? installmentPremium : 25000);
    const months = Math.max(1, Math.min(60, Number.isFinite(monthsOverdue) ? monthsOverdue : 14));
    const rate = Math.max(5, Math.min(18, Number.isFinite(interestRatePct) ? interestRatePct : 9.5));
    const discount = Math.max(0, Math.min(100, Number.isFinite(campaignDiscountPct) ? campaignDiscountPct : 0));

    const modeMonths = paymentMode === 'yearly' ? 12 : paymentMode === 'half-yearly' ? 6 : paymentMode === 'quarterly' ? 3 : 1;
    // Number of due installments from FUP till today (at least 1)
    const missedInstallments = Math.max(1, Math.floor((months - 1) / modeMonths) + 1);
    const totalArrearPremium = prem * missedInstallments;

    // Half-yearly compounding interest per overdue installment based on exact months elapsed since each due date
    const halfYearRate = rate / 100 / 2;
    let grossInterest = 0;
    for (let i = 0; i < missedInstallments; i++) {
      const m = months - i * modeMonths;
      if (m > 0) {
        const halfYearPeriods = m / 6;
        grossInterest += prem * (Math.pow(1 + halfYearRate, halfYearPeriods) - 1);
      }
    }

    const concessionAmount = (grossInterest * discount) / 100;
    const netLateFee = Math.max(0, grossInterest - concessionAmount);
    // Individual life insurance arrear premiums attract 0% GST effective 22 Sep 2025;
    // tax treatment of penal revival interest/late-fee should be verified on the LIC quote.
    const gstOnLateFee = 0;
    const totalRevivalAmount = totalArrearPremium + netLateFee;

    const requiresDGH = months > 6;
    const overFiveYearsLimit = months >= 60;

    return {
      prem,
      months,
      missedInstallments,
      totalArrearPremium,
      grossInterest,
      concessionAmount,
      netLateFee,
      gstOnLateFee,
      totalRevivalAmount,
      requiresDGH,
      overFiveYearsLimit,
    };
  }, [installmentPremium, paymentMode, monthsOverdue, interestRatePct, campaignDiscountPct]);

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <div className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-primary" />
          <CardTitle className="text-xl">LIC Revival Late Fee & Interest Calculator</CardTitle>
        </div>
        <CardDescription>
          Estimate overdue arrear premiums, 9.5% half-yearly compounded revival interest, campaign concession, and DGH medical requirement.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="space-y-2 lg:col-span-2">
            <Label htmlFor="rev-prem">Installment Premium (₹)</Label>
            <Input
              id="rev-prem"
              type="number"
              min={500}
              step={500}
              value={installmentPremium}
              onChange={(e) => setInstallmentPremium(Number(e.target.value))}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[5000, 12000, 25000, 50000].map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={installmentPremium === preset ? 'default' : 'outline'}
                  className="h-7 px-2 text-xs"
                  onClick={() => setInstallmentPremium(preset)}
                >
                  ₹{preset.toLocaleString('en-IN')}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="rev-mode">Payment Mode</Label>
            <Select value={paymentMode} onValueChange={(v: 'yearly' | 'half-yearly' | 'quarterly' | 'monthly') => setPaymentMode(v)}>
              <SelectTrigger id="rev-mode">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yearly">Yearly</SelectItem>
                <SelectItem value="half-yearly">Half-Yearly</SelectItem>
                <SelectItem value="quarterly">Quarterly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="rev-months">Months Overdue (1–60)</Label>
            <Input
              id="rev-months"
              type="number"
              min={1}
              max={60}
              value={monthsOverdue}
              onChange={(e) => setMonthsOverdue(Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="rev-rate">Late Fee Rate (% p.a.)</Label>
            <Input
              id="rev-rate"
              type="number"
              min={5}
              max={18}
              step={0.5}
              value={interestRatePct}
              onChange={(e) => setInterestRatePct(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground mr-1">Campaign Concession Preset:</span>
          {[
            { label: 'No Campaign (0%)', val: 0 },
            { label: 'Typical LIC Campaign (30%)', val: 30 },
            { label: 'Micro-Insurance (100%)', val: 100 },
          ].map((preset) => (
            <Button
              key={preset.val}
              type="button"
              size="sm"
              variant={campaignDiscountPct === preset.val ? 'default' : 'outline'}
              className="h-7 text-xs"
              onClick={() => setCampaignDiscountPct(preset.val)}
            >
              {preset.label}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-lg bg-primary/10 border border-primary/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">Est. Total Revival Payable</p>
            <p className="text-2xl font-bold text-primary mt-1">{formatINR(results.totalRevivalAmount)}</p>
            <p className="text-xs text-muted-foreground mt-1">{results.missedInstallments} missed installment(s)</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Total Arrear Premiums</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.totalArrearPremium)}</p>
            <p className="text-xs text-muted-foreground mt-1">{results.missedInstallments} × {formatINR(results.prem)}</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Net Revival Interest (Excl. Tax)</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.netLateFee)}</p>
            <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1">
              0% GST on arrear premiums (verify late-fee interest GST on LIC quote)
            </p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Health / DGH Requirement</p>
            <p className="text-lg font-bold mt-1">{results.requiresDGH ? 'Form 680 (DGH) Needed' : 'No DGH (Under 6 Mo)'}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {results.overFiveYearsLimit ? 'At 5-year revival limit!' : 'Eligible within 5 years of FUP'}
            </p>
          </div>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            LIC charges revival interest (typically ~9.5% p.a. compounded half-yearly, subject to active LIC circular and policy terms). Under CBIC Notification No. 16/2025-Central Tax (Rate) w.e.f. 22 Sep 2025 and DFS Clarification FAQs (5 Jan 2026), revived individual life insurance <strong>arrear premiums attract 0% GST</strong>; however, penal late-fee revival interest may carry separate GST treatment under LIC&apos;s branch billing rules — always verify the exact tax line on your official LIC revival quotation receipt. Revival concession caps (e.g., ₹3,000–₹5,000) vary by campaign.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
