'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { GitCompareArrows } from 'lucide-react';

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function PpfVsNpsCalculator() {
  const [annualInvestment, setAnnualInvestment] = useState<number>(150000);
  const [currentAge, setCurrentAge] = useState<number>(30);
  const [npsReturn, setNpsReturn] = useState<number>(10.0);
  const [ppfRate, setPpfRate] = useState<number>(7.1);
  const [annuityPct, setAnnuityPct] = useState<number>(40);
  const [annuityRate, setAnnuityRate] = useState<number>(6.2);

  const result = useMemo(() => {
    const safeInv = Math.max(5000, annualInvestment || 50000);
    const safeAge = Math.max(18, Math.min(55, currentAge || 30));
    const years = 60 - safeAge;
    const totalInvested = safeInv * years;

    // PPF (EEE — 100% tax-free lump sum at exit; cap ₹1.5L/yr for tax-exempt PPF rules)
    const rPpf = (ppfRate || 7.1) / 100;
    let ppfCorpus = 0;
    for (let y = 0; y < years; y++) {
      ppfCorpus = (ppfCorpus + safeInv) * (1 + rPpf);
    }

    // NPS (60% tax-free lump sum + min 40% annuity)
    const rNps = (npsReturn || 10) / 100;
    let npsCorpus = 0;
    for (let y = 0; y < years; y++) {
      npsCorpus = (npsCorpus + safeInv) * (1 + rNps);
    }

    const safeAnnuityPct = Math.max(40, Math.min(100, annuityPct || 40));
    const npsLumpSum = npsCorpus * ((100 - safeAnnuityPct) / 100);
    const npsAnnuityCorpus = npsCorpus * (safeAnnuityPct / 100);
    const npsMonthlyPension = (npsAnnuityCorpus * ((annuityRate || 6.2) / 100)) / 12;

    return {
      years,
      safeAge,
      totalInvested,
      ppfCorpus,
      npsCorpus,
      npsLumpSum,
      npsAnnuityCorpus,
      npsMonthlyPension,
      safeAnnuityPct,
      corpusDiff: npsCorpus - ppfCorpus,
    };
  }, [annualInvestment, currentAge, npsReturn, ppfRate, annuityPct, annuityRate]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <GitCompareArrows className="h-5 w-5 text-primary" />
              PPF vs NPS Comparison Inputs
            </CardTitle>
            <CardDescription>
              Compare investing the same annual amount from your current age until age 60.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pn-inv">Yearly Investment (₹)</Label>
                <Input
                  id="pn-inv"
                  type="number"
                  min={5000}
                  step={10000}
                  value={annualInvestment}
                  onChange={(e) => setAnnualInvestment(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pn-age">Current Age (18–55)</Label>
                <Input
                  id="pn-age"
                  type="number"
                  min={18}
                  max={55}
                  value={currentAge}
                  onChange={(e) => setCurrentAge(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pn-ppf">PPF Rate (% p.a.)</Label>
                <Input
                  id="pn-ppf"
                  type="number"
                  min={4}
                  max={12}
                  step={0.1}
                  value={ppfRate}
                  onChange={(e) => setPpfRate(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pn-nps">Expected NPS Return (% p.a.)</Label>
                <Input
                  id="pn-nps"
                  type="number"
                  min={5}
                  max={15}
                  step={0.5}
                  value={npsReturn}
                  onChange={(e) => setNpsReturn(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pn-ann">NPS Annuity % (Min 40%)</Label>
                <Input
                  id="pn-ann"
                  type="number"
                  min={40}
                  max={100}
                  step={5}
                  value={annuityPct}
                  onChange={(e) => setAnnuityPct(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pn-annrate">Annuity Rate (% p.a.)</Label>
                <Input
                  id="pn-annrate"
                  type="number"
                  min={4}
                  max={10}
                  step={0.2}
                  value={annuityRate}
                  onChange={(e) => setAnnuityRate(Number(e.target.value))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">Corpus at Age 60 ({result.years}-Year Horizon)</CardTitle>
            <CardDescription>
              Total Invested: {formatINR(result.totalInvested)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-4 border">
                <p className="text-xs text-muted-foreground">PPF Maturity (100% Tax-Free)</p>
                <p className="text-2xl font-extrabold text-primary mt-1">{formatINR(result.ppfCorpus)}</p>
                <p className="text-xs text-muted-foreground mt-1">Full lump sum, zero annuity lock-in</p>
              </div>
              <div className="rounded-lg bg-background p-4 border">
                <p className="text-xs text-muted-foreground">NPS Total Corpus</p>
                <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                  {formatINR(result.npsCorpus)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  +{formatINR(result.corpusDiff)} vs PPF
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                NPS Exit Split at Age 60 ({100 - result.safeAnnuityPct}% / {result.safeAnnuityPct}%)
              </p>
              <p className="text-sm">
                Tax-Free Lump Sum: <strong className="text-primary">{formatINR(result.npsLumpSum)}</strong>
              </p>
              <p className="text-sm">
                Monthly Annuity Pension (Taxable): <strong>{formatINR(result.npsMonthlyPension)}/mo</strong>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">PPF vs NPS — Key Tax &amp; Liquidity Differences</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Parameter</TableHead>
                <TableHead>Public Provident Fund (PPF)</TableHead>
                <TableHead>National Pension System (NPS Tier-1)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">Return Type</TableCell>
                <TableCell>Fixed Sovereign Rate (7.1% p.a.)</TableCell>
                <TableCell>Market-Linked Equity + Debt (9%–12% historical)</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Tax Deduction</TableCell>
                <TableCell>Up to ₹1.5L u/s 80C (Old Regime)</TableCell>
                <TableCell>₹1.5L (80C) + extra ₹50,000 u/s 80CCD(1B)</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Lock-In &amp; Liquidity</TableCell>
                <TableCell>15 years (extendable in 5-yr blocks)</TableCell>
                <TableCell>Locked until age 60 (40% must buy annuity)</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Maturity Taxation</TableCell>
                <TableCell>100% Tax-Free (EEE)</TableCell>
                <TableCell>60% lump sum tax-free; 40% annuity pension taxed per slab</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
