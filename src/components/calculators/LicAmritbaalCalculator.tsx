'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, ShieldCheck, AlertTriangle } from 'lucide-react';
import { evaluateSection10_10D } from '@/data/statutory-rates';

// Approximate tabular premium per ₹1,000 SA for LIC Amritbaal (Plan 774 / 874)
// Guaranteed Additions = ₹80 per ₹1,000 Basic Sum Assured every policy year
const PPT_BASE_RATES: Record<string, Record<number, number>> = {
  // Policy Term -> rate per ₹1,000 SA
  single: { 10: 760, 12: 745, 15: 725, 18: 710, 20: 700, 25: 685 },
  '5': { 10: 198, 12: 194, 15: 189, 18: 185, 20: 182, 25: 176 },
  '6': { 10: 168, 12: 164, 15: 160, 18: 156, 20: 154, 25: 149 },
  '7': { 10: 146, 12: 143, 15: 139, 18: 136, 20: 134, 25: 130 },
};

function getAmritbaalRate(ppt: string, term: number): number {
  const map = PPT_BASE_RATES[ppt] || PPT_BASE_RATES['7'];
  const terms = Object.keys(map).map(Number).sort((a, b) => a - b);
  const clamped = Math.max(terms[0], Math.min(terms[terms.length - 1], term));
  for (let i = 0; i < terms.length; i++) {
    if (clamped <= terms[i]) return map[terms[i]];
  }
  return map[terms[terms.length - 1]];
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function LicAmritbaalCalculator() {
  const [childAge, setChildAge] = useState<number>(5);
  const [maturityAge, setMaturityAge] = useState<number>(21);
  const [pptOption, setPptOption] = useState<string>('7');
  const [sumAssured, setSumAssured] = useState<number>(1000000);

  const result = useMemo(() => {
    const safeChildAge = Math.max(0, Math.min(13, childAge || 0));
    const minMatAge = Math.max(18, safeChildAge + (pptOption === 'single' ? 5 : Number(pptOption) + 1));
    const safeMatAge = Math.max(minMatAge, Math.min(25, maturityAge || 21));
    const policyTerm = safeMatAge - safeChildAge;
    const safeSA = Math.max(200000, sumAssured || 200000);

    // Guaranteed Additions: ₹80 per ₹1,000 SA per year
    const annualGA = (safeSA / 1000) * 80;
    const totalGA = annualGA * policyTerm;
    const guaranteedMaturity = safeSA + totalGA;

    const baseRate = getAmritbaalRate(pptOption, policyTerm);
    const saRebate = safeSA >= 1000000 ? 3 : safeSA >= 500000 ? 1.5 : 0;
    const netRate = Math.max(50, baseRate - saRebate);

    const basePremium = Math.round((safeSA / 1000) * netRate);
    const isSingle = pptOption === 'single';
    // 0% GST on individual life insurance policies w.e.f. 22 Sep 2025 (CBIC Notification No. 16/2025-Central Tax (Rate))
    const firstYearTotal = basePremium;
    const renewalYearTotal = isSingle ? 0 : basePremium;
    const pptYears = isSingle ? 1 : Number(pptOption);
    const totalPremiumPaid = isSingle
      ? firstYearTotal
      : firstYearTotal + renewalYearTotal * Math.max(0, pptYears - 1);

    const netGain = guaranteedMaturity - totalPremiumPaid;
    // Note: Amritbaal Option II (Limited Pay) & Option IV (Single Pay) offer 10x Tabular Annualized/Single Premium Death SA
    // specifically to satisfy the 10% Death Sum Assured test under Section 10(10D) / Section 11 (Schedule II).
    const taxEvalOption10x = evaluateSection10_10D({
      annualizedPremium: firstYearTotal,
      basicSumAssured: firstYearTotal * 10,
      totalPremiumPaid,
      projectedMaturityOrPayout: guaranteedMaturity,
      isSinglePay: isSingle,
    });

    return {
      safeChildAge,
      safeMatAge,
      policyTerm,
      pptYears,
      isSingle,
      safeSA,
      annualGA,
      totalGA,
      guaranteedMaturity,
      firstYearTotal,
      renewalYearTotal,
      totalPremiumPaid,
      netGain,
      taxEvalOption10x,
    };
  }, [childAge, maturityAge, pptOption, sumAssured]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              LIC Amritbaal (Plan 774 / 874) Inputs
            </CardTitle>
            <CardDescription>
              Non-participating child plan with fixed <strong>₹80 / ₹1,000 SA</strong> Guaranteed Additions every year.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ab-age">Child&apos;s Age (0–13 Yrs)</Label>
                <Input
                  id="ab-age"
                  type="number"
                  min={0}
                  max={13}
                  value={childAge}
                  onChange={(e) => setChildAge(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ab-mat">Maturity Age (18–25 Yrs)</Label>
                <Input
                  id="ab-mat"
                  type="number"
                  min={18}
                  max={25}
                  value={maturityAge}
                  onChange={(e) => setMaturityAge(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ab-ppt">Premium Payment Term</Label>
                <Select value={pptOption} onValueChange={setPptOption}>
                  <SelectTrigger id="ab-ppt">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">Limited Pay — 5 Years</SelectItem>
                    <SelectItem value="6">Limited Pay — 6 Years</SelectItem>
                    <SelectItem value="7">Limited Pay — 7 Years</SelectItem>
                    <SelectItem value="single">Single Premium (One-Time)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ab-sa">Basic Sum Assured (Min ₹2L)</Label>
                <Input
                  id="ab-sa"
                  type="number"
                  min={200000}
                  step={50000}
                  value={sumAssured}
                  onChange={(e) => setSumAssured(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="rounded-lg bg-muted/50 px-3 py-2 text-sm flex justify-between">
              <span>Policy Term: <strong>{result.policyTerm} Years</strong></span>
              <span>GA Rate: <strong>₹80 / ₹1,000 SA</strong></span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">100% Guaranteed Maturity Breakdown</CardTitle>
            <CardDescription>
              Unlike bonus plans, these numbers are fixed in the contract on Day 1.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">
                  {result.isSingle ? 'One-Time Single Premium (0% GST)' : '1st Year Annual Premium (0% GST)'}
                </p>
                <p className="text-xl font-bold text-primary mt-1">{formatINR(result.firstYearTotal)}</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">
                  {result.isSingle ? 'Renewal Premium' : '2nd+ Year Premium (0% GST)'}
                </p>
                <p className="text-xl font-bold text-foreground mt-1">
                  {result.isSingle ? '₹0' : formatINR(result.renewalYearTotal)}
                </p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Total Premium Paid</p>
                <p className="text-lg font-bold text-foreground mt-1">{formatINR(result.totalPremiumPaid)}</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Guaranteed Additions ({result.policyTerm} yrs)</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                  +{formatINR(result.totalGA)}
                </p>
                <p className="text-xs text-muted-foreground">({formatINR(result.annualGA)}/yr)</p>
              </div>
            </div>

            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Guaranteed Maturity at Child&apos;s Age {result.safeMatAge}
              </p>
              <p className="text-3xl font-extrabold text-primary mt-1">{formatINR(result.guaranteedMaturity)}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Guaranteed Net Gain: <strong>{formatINR(result.netGain)}</strong>
              </p>
            </div>

            <div className="rounded-lg border border-amber-500/30 bg-amber-50/60 dark:bg-amber-950/30 p-3 text-xs space-y-1">
              <p className="font-semibold flex items-center gap-1.5 text-amber-900 dark:text-amber-200">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                <span>Section 10(10D) / Sec 11 &amp; Old-Regime 80C Tax Check</span>
              </p>
              <p className="text-muted-foreground leading-relaxed">
                {result.taxEvalOption10x.isMaturityTaxFree
                  ? 'Select Option II (10x Annualized Premium Death Cover) or Option IV (10x Single Premium) at purchase so premium stays ≤10% of Death Sum Assured; aggregate non-ULIP premiums must also remain ≤₹5,00,000/yr for tax-free maturity. Option I / III (7x Death Cover) fails the 10% threshold.'
                  : result.taxEvalOption10x.explanation}{' '}
                Section 80C (Sec 123 of Income-tax Act, 2025) deduction up to ₹1.5L applies under the <strong>Old Tax Regime only</strong>.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Amritbaal Guaranteed Additions Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Component</TableHead>
                <TableHead>Calculation Formula</TableHead>
                <TableHead>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">Basic Sum Assured</TableCell>
                <TableCell>Chosen base cover</TableCell>
                <TableCell>{formatINR(result.safeSA)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Annual Guaranteed Addition</TableCell>
                <TableCell>₹80 × ({formatINR(result.safeSA)} / 1,000)</TableCell>
                <TableCell>{formatINR(result.annualGA)} / year</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Total Guaranteed Additions ({result.policyTerm} yrs)</TableCell>
                <TableCell>{formatINR(result.annualGA)} × {result.policyTerm} years</TableCell>
                <TableCell className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  {formatINR(result.totalGA)}
                </TableCell>
              </TableRow>
              <TableRow className="bg-primary/5">
                <TableCell className="font-bold">Total Maturity Payout</TableCell>
                <TableCell>Sum Assured + Total Guaranteed Additions</TableCell>
                <TableCell className="font-bold text-primary">{formatINR(result.guaranteedMaturity)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
