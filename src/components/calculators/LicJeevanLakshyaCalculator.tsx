'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, ShieldCheck, AlertTriangle } from 'lucide-react';
import { evaluateSection10_10D } from '@/data/statutory-rates';

// Approximate tabular base premium per ₹1,000 Sum Assured for LIC Jeevan Lakshya (Plan 733 / 933)
// Indexed by Policy Term (PPT = Term - 3) and Age brackets
const BASE_RATES: Record<number, Record<number, number>> = {
  13: { 20: 93.2, 25: 93.5, 30: 94.1, 35: 95.3, 40: 97.6, 45: 101.4, 50: 107.2 },
  15: { 20: 78.4, 25: 78.8, 30: 79.5, 35: 80.9, 40: 83.4, 45: 87.5, 50: 93.8 },
  18: { 20: 63.1, 25: 63.6, 30: 64.5, 35: 66.1, 40: 68.9, 45: 73.4, 50: 79.5 },
  21: { 20: 52.8, 25: 53.4, 30: 54.4, 35: 56.2, 40: 59.3, 45: 64.2, 50: 70.8 },
  25: { 20: 43.2, 25: 43.9, 30: 45.1, 35: 47.2, 40: 50.6, 45: 55.8, 50: 62.5 },
};

function interpolateRate(age: number, term: number): number {
  const terms = Object.keys(BASE_RATES).map(Number).sort((a, b) => a - b);
  const nearestTerm = terms.reduce((prev, curr) =>
    Math.abs(curr - term) < Math.abs(prev - term) ? curr : prev
  );
  const ageMap = BASE_RATES[nearestTerm];
  const ages = Object.keys(ageMap).map(Number).sort((a, b) => a - b);
  const clampedAge = Math.max(ages[0], Math.min(ages[ages.length - 1], age));
  for (let i = 0; i < ages.length; i++) {
    if (clampedAge <= ages[i]) return ageMap[ages[i]];
  }
  return ageMap[ages[ages.length - 1]];
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function LicJeevanLakshyaCalculator() {
  const [age, setAge] = useState<number>(32);
  const [term, setTerm] = useState<number>(21);
  const [sumAssured, setSumAssured] = useState<number>(1000000);
  const [addbRider, setAddbRider] = useState<boolean>(false);
  const [termRider, setTermRider] = useState<boolean>(false);

  const result = useMemo(() => {
    const safeAge = Math.max(18, Math.min(50, age || 30));
    const maxAllowedTerm = Math.min(25, 65 - safeAge);
    const safeTerm = Math.max(13, Math.min(maxAllowedTerm, term || 21));
    const ppt = safeTerm - 3; // Core rule of Jeevan Lakshya: PPT is always Policy Term - 3
    const safeSA = Math.max(200000, sumAssured || 200000);

    // High SA rebate (approx ₹2 per ₹1,000 for ₹5L+, ₹3 for ₹10L+) + 2% annual mode rebate
    const baseRate = interpolateRate(safeAge, safeTerm);
    const saRebate = safeSA >= 1000000 ? 3 : safeSA >= 500000 ? 2 : 0;
    const riderRate = (addbRider ? 1.0 : 0) + (termRider ? 2.5 : 0);
    const netRate = Math.max(10, baseRate - saRebate + riderRate);

    const annualBasePremium = Math.round((safeSA / 1000) * netRate * 0.98);
    // 0% GST on individual life & rider premiums w.e.f. 22 Sep 2025 (CBIC Notification No. 16/2025)
    const firstYearTotal = annualBasePremium;
    const renewalYearTotal = annualBasePremium;
    const totalPremiumPaid = firstYearTotal + renewalYearTotal * Math.max(0, ppt - 1);

    // Bonus rates for Jeevan Lakshya (Plan 733 / 933)
    const srbPerThousand = (safeTerm >= 21 ? 46 : safeTerm >= 16 ? 43 : 40) + (safeSA >= 500000 ? 1 : 0);
    const fabPerThousand = safeTerm >= 21 ? 400 : safeTerm >= 15 ? 200 : 0;

    const totalSrb = (safeSA / 1000) * srbPerThousand * safeTerm;
    const totalFab = (safeSA / 1000) * fabPerThousand;
    const maturityAmount = safeSA + totalSrb + totalFab;
    const taxEval = evaluateSection10_10D({
      annualizedPremium: firstYearTotal,
      basicSumAssured: safeSA * 1.1,
      totalPremiumPaid,
      projectedMaturityOrPayout: maturityAmount,
    });

    // Death Benefit ("Kanyadan" Protection Structure)
    const annualIncomeOnDeath = safeSA * 0.1; // 10% of Basic SA every year
    const finalMaturityOnDeath = safeSA * 1.1 + totalSrb + totalFab; // 110% of Basic SA + Bonuses

    return {
      safeAge,
      safeTerm,
      ppt,
      safeSA,
      firstYearTotal,
      renewalYearTotal,
      totalPremiumPaid,
      totalSrb,
      totalFab,
      maturityAmount,
      annualIncomeOnDeath,
      finalMaturityOnDeath,
      srbPerThousand,
      taxEval,
    };
  }, [age, term, sumAssured, addbRider, termRider]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Inputs */}
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              Plan 733 / 933 Inputs
            </CardTitle>
            <CardDescription>
              Premium Paying Term (PPT) is automatically <strong>3 years less</strong> than Policy Term.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="jl-age">Parent&apos;s Age (18–50)</Label>
                <Input
                  id="jl-age"
                  type="number"
                  min={18}
                  max={50}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jl-term">Policy Term (13–25 Yrs)</Label>
                <Input
                  id="jl-term"
                  type="number"
                  min={13}
                  max={Math.min(25, 65 - Math.max(18, Math.min(50, age || 30)))}
                  value={term}
                  onChange={(e) => setTerm(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="rounded-lg bg-muted/50 px-3 py-2 text-sm flex justify-between items-center">
              <span className="text-muted-foreground">Premium Paying Term (PPT):</span>
              <span className="font-bold text-primary">{result.ppt} Years (3 Premium-Free Years)</span>
            </div>

            <div className="space-y-2">
              <Label htmlFor="jl-sa">Basic Sum Assured (Min ₹2,00,000)</Label>
              <Input
                id="jl-sa"
                type="number"
                min={200000}
                step={50000}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value))}
              />
            </div>

            <div className="space-y-2 pt-1">
              <Label className="text-sm font-medium">Optional Riders</Label>
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox checked={addbRider} onCheckedChange={(c) => setAddbRider(Boolean(c))} />
                  <span>Accidental Death &amp; Disability Benefit (ADDB)</span>
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox checked={termRider} onCheckedChange={(c) => setTermRider(Boolean(c))} />
                  <span>New Term Assurance Rider</span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Outputs */}
        <Card className="bg-muted/30 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">Estimated Premium &amp; Maturity</CardTitle>
            <CardDescription>
              Age {result.safeAge} | Term {result.safeTerm} yrs | Pay for {result.ppt} yrs
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">1st Year Annual Premium (0% GST)</p>
                <p className="text-xl font-bold text-primary mt-1">{formatINR(result.firstYearTotal)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">~{formatINR(result.firstYearTotal / 12)}/mo</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">2nd+ Year Premium (0% GST)</p>
                <p className="text-xl font-bold text-foreground mt-1">{formatINR(result.renewalYearTotal)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">~{formatINR(result.renewalYearTotal / 12)}/mo</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Total Premium Paid ({result.ppt} yrs)</p>
                <p className="text-lg font-bold text-foreground mt-1">{formatINR(result.totalPremiumPaid)}</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Est. Bonus + FAB (at ₹{result.srbPerThousand}/1k)</p>
                <p className="text-lg font-bold text-foreground mt-1">{formatINR(result.totalSrb + result.totalFab)}</p>
              </div>
            </div>

            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {result.taxEval.isMaturityTaxFree
                  ? `Estimated Maturity (Year ${result.safeTerm} · Sec 10(10D) Eligible)`
                  : `Estimated Maturity (Year ${result.safeTerm} · Taxable · Fails Sec 10(10D))`}
              </p>
              <p className="text-3xl font-extrabold text-primary mt-1">{formatINR(result.maturityAmount)}</p>
            </div>

            {!result.taxEval.isMaturityTaxFree && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-50/60 dark:bg-amber-950/30 p-3 text-xs flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{result.taxEval.explanation}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Death Protection ("Kanyadan") Breakdown */}
      <Card className="border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            If Something Happens to the Policyholder During the Term
          </CardTitle>
          <CardDescription>
            This triple-benefit death protection is why agents call Plan 733/933 the &quot;Kanyadan&quot; policy:
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Benefit Triggered</TableHead>
                <TableHead>What Your Family Receives</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">1. Future Premiums</TableCell>
                <TableCell>100% of remaining premiums are waived — policy stays active automatically</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">2. Annual Family Income (10% of SA)</TableCell>
                <TableCell className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {formatINR(result.annualIncomeOnDeath)} every year until 1 year before maturity
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">3. Final Maturity Lump Sum (110% SA + Bonus)</TableCell>
                <TableCell className="font-semibold text-primary">
                  {formatINR(result.finalMaturityOnDeath)} paid on the original maturity date
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
