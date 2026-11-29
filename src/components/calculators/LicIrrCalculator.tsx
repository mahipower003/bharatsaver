'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, TrendingUp } from 'lucide-react';

/**
 * Solves IRR for annual cashflows using bisection over [-50%, +100%]
 */
function calculateIRR(cashflows: number[]): number {
  const npv = (rate: number) =>
    cashflows.reduce((sum, cf, t) => sum + cf / Math.pow(1 + rate, t), 0);

  let low = -0.5;
  let high = 1.0;
  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    const val = npv(mid);
    if (Math.abs(val) < 1e-6) return mid * 100;
    if (val > 0) low = mid;
    else high = mid;
  }
  return ((low + high) / 2) * 100;
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function LicIrrCalculator() {
  const [annualPremium, setAnnualPremium] = useState<number>(50000);
  const [ppt, setPpt] = useState<number>(16);
  const [policyTerm, setPolicyTerm] = useState<number>(25);
  const [maturityAmount, setMaturityAmount] = useState<number>(2250000);
  const [annualSurvivalIncome, setAnnualSurvivalIncome] = useState<number>(0);

  const result = useMemo(() => {
    const safePrem = Math.max(1000, annualPremium || 1000);
    const safeTerm = Math.max(5, Math.min(50, policyTerm || 20));
    const safePpt = Math.max(1, Math.min(safeTerm, ppt || 15));
    const safeMat = Math.max(0, maturityAmount || 0);
    const safeSb = Math.max(0, annualSurvivalIncome || 0);

    // Build annual cashflows: t = 0 .. safeTerm
    // Premiums paid at start of year 0 .. safePpt - 1 (negative)
    // Survival benefits received after PPT ends (t = safePpt .. safeTerm - 1) if money-back/umang
    // Maturity received at t = safeTerm (positive)
    const cashflows: number[] = Array(safeTerm + 1).fill(0);
    for (let t = 0; t < safePpt; t++) {
      cashflows[t] -= safePrem;
    }
    if (safeSb > 0) {
      for (let t = safePpt; t < safeTerm; t++) {
        cashflows[t] += safeSb;
      }
    }
    cashflows[safeTerm] += safeMat;

    const irr = calculateIRR(cashflows);
    const totalPaid = safePrem * safePpt;
    const totalReceived = safeMat + safeSb * Math.max(0, safeTerm - safePpt);
    const netProfit = totalReceived - totalPaid;

    // What the exact same premiums would grow to in PPF (7.1%) and Equity SIP (12%)
    const simulateAlternative = (ratePct: number) => {
      const r = ratePct / 100;
      let corpus = 0;
      for (let t = 0; t < safeTerm; t++) {
        if (t < safePpt) corpus += safePrem;
        corpus *= 1 + r;
      }
      return corpus;
    };

    const ppfCorpus = simulateAlternative(7.1);
    const sipCorpus = simulateAlternative(12.0);
    const taxEquivalent30Pct = irr / 0.7; // Effective pre-tax FD equivalent for 30% slab

    return {
      safePrem,
      safePpt,
      safeTerm,
      totalPaid,
      totalReceived,
      netProfit,
      irr,
      taxEquivalent30Pct,
      ppfCorpus,
      sipCorpus,
    };
  }, [annualPremium, ppt, policyTerm, maturityAmount, annualSurvivalIncome]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              Enter Your Policy Cashflows
            </CardTitle>
            <CardDescription>
              Check the true annualized return (IRR / XIRR) of any LIC endowment, money-back, or whole-life policy.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="irr-prem">Annual Premium Paid (₹, incl. GST)</Label>
              <Input
                id="irr-prem"
                type="number"
                min={1000}
                step={1000}
                value={annualPremium}
                onChange={(e) => setAnnualPremium(Number(e.target.value))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="irr-ppt">Premium Paying Years (PPT)</Label>
                <Input
                  id="irr-ppt"
                  type="number"
                  min={1}
                  max={45}
                  value={ppt}
                  onChange={(e) => setPpt(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="irr-term">Policy Term (Years)</Label>
                <Input
                  id="irr-term"
                  type="number"
                  min={5}
                  max={50}
                  value={policyTerm}
                  onChange={(e) => setPolicyTerm(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="irr-mat">Expected Maturity / Surrender Payout (₹)</Label>
              <Input
                id="irr-mat"
                type="number"
                min={0}
                step={25000}
                value={maturityAmount}
                onChange={(e) => setMaturityAmount(Number(e.target.value))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="irr-sb">Annual Survival Benefit After PPT (₹, Optional — 0 for Endowment)</Label>
              <Input
                id="irr-sb"
                type="number"
                min={0}
                step={5000}
                value={annualSurvivalIncome}
                onChange={(e) => setAnnualSurvivalIncome(Number(e.target.value))}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-primary" />
              Your Policy&apos;s True Annualized Return
            </CardTitle>
            <CardDescription>
              Tax-free IRR under Section 10(10D) vs PPF &amp; Equity SIP
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Policy IRR / XIRR (Tax-Free)
              </p>
              <p className="text-4xl font-extrabold text-primary mt-1">{result.irr.toFixed(2)}% p.a.</p>
              <p className="text-xs text-muted-foreground mt-1">
                Pre-tax FD equivalent for 30% tax bracket: <strong>{result.taxEquivalent30Pct.toFixed(2)}%</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Total Premium Paid</p>
                <p className="text-lg font-bold text-foreground mt-1">{formatINR(result.totalPaid)}</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Total Payout Received</p>
                <p className="text-lg font-bold text-foreground mt-1">{formatINR(result.totalReceived)}</p>
              </div>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Net gain is <strong>{formatINR(result.netProfit)}</strong> over {result.safeTerm} years. Remember that
              part of your premium also pays for life insurance cover during the policy term.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Same {formatINR(result.safePrem)}/yr for {result.safePpt} Years — Alternative Comparison ({result.safeTerm}-Year Horizon)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Option</TableHead>
                <TableHead>Assumed Annual Return</TableHead>
                <TableHead>Projected Value at Year {result.safeTerm}</TableHead>
                <TableHead>Key Trade-Off</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow className="bg-primary/5 font-medium">
                <TableCell>Your LIC Policy</TableCell>
                <TableCell>{result.irr.toFixed(2)}% (Tax-Free)</TableCell>
                <TableCell>{formatINR(result.totalReceived)}</TableCell>
                <TableCell>Includes life cover + guaranteed base</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Public Provident Fund (PPF)</TableCell>
                <TableCell>7.10% (EEE Tax-Free)</TableCell>
                <TableCell>{formatINR(result.ppfCorpus)}</TableCell>
                <TableCell>Govt-backed, no life insurance cover</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Equity Mutual Fund SIP</TableCell>
                <TableCell>12.00% (Pre-LTCG Tax)</TableCell>
                <TableCell className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {formatINR(result.sipCorpus)}
                </TableCell>
                <TableCell>Market-linked volatility, pair with Term Plan</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
