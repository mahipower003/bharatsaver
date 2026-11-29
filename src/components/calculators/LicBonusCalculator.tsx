'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, Info } from 'lucide-react';

type PlanPreset = {
  id: string;
  label: string;
  defaultSrb: number; // per ₹1,000 SA/year
  defaultFab: number; // per ₹1,000 SA (for 20+ yr term)
  stepUpThreshold: number;
};

const PLAN_PRESETS: PlanPreset[] = [
  { id: 'jeevan-labh', label: 'LIC Jeevan Labh (Plan 736 / 936)', defaultSrb: 47, defaultFab: 450, stepUpThreshold: 500000 },
  { id: 'jeevan-anand', label: 'LIC New Jeevan Anand (Plan 715 / 915)', defaultSrb: 45, defaultFab: 400, stepUpThreshold: 500000 },
  { id: 'jeevan-lakshya', label: 'LIC Jeevan Lakshya (Plan 733 / 933)', defaultSrb: 46, defaultFab: 400, stepUpThreshold: 500000 },
  { id: 'new-endowment', label: 'LIC New Endowment (Plan 714 / 914)', defaultSrb: 42, defaultFab: 350, stepUpThreshold: 500000 },
  { id: 'jeevan-umang', label: 'LIC Jeevan Umang (Plan 745 / 945)', defaultSrb: 52, defaultFab: 500, stepUpThreshold: 500000 },
  { id: 'money-back-20', label: 'LIC New Money Back 20 Yr (Plan 720 / 920)', defaultSrb: 39, defaultFab: 150, stepUpThreshold: 500000 },
  { id: 'custom', label: 'Custom Plan / Manual Bonus Rate', defaultSrb: 45, defaultFab: 300, stepUpThreshold: 0 },
];

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function LicBonusCalculator() {
  const [planId, setPlanId] = useState<string>('jeevan-labh');
  const [sumAssured, setSumAssured] = useState<number>(1000000);
  const [policyTerm, setPolicyTerm] = useState<number>(21);
  const [completedYears, setCompletedYears] = useState<number>(7);
  const [srbRate, setSrbRate] = useState<number>(49);
  const [fabRate, setFabRate] = useState<number>(450);

  const handlePlanChange = (newId: string) => {
    setPlanId(newId);
    const preset = PLAN_PRESETS.find((p) => p.id === newId);
    if (preset) {
      const stepUp =
        newId === 'jeevan-labh' && sumAssured >= 1000000
          ? 2
          : preset.stepUpThreshold > 0 && sumAssured >= preset.stepUpThreshold
            ? 1
            : 0;
      setSrbRate(preset.defaultSrb + stepUp);
      setFabRate(policyTerm >= 15 ? preset.defaultFab : 0);
    }
  };

  const results = useMemo(() => {
    const safeSA = Math.max(100000, sumAssured || 0);
    const safeTerm = Math.max(5, Math.min(40, policyTerm || 15));
    const safeCompleted = Math.max(0, Math.min(safeTerm, completedYears || 0));
    const safeSrb = Math.max(0, srbRate || 0);
    const safeFab = safeTerm >= 15 ? Math.max(0, fabRate || 0) : 0;

    const annualBonus = (safeSA / 1000) * safeSrb;
    const vestedBonusSoFar = annualBonus * safeCompleted;
    const totalSrbAtMaturity = annualBonus * safeTerm;
    const totalFab = (safeSA / 1000) * safeFab;
    const totalMaturityValue = safeSA + totalSrbAtMaturity + totalFab;

    const milestones = [1, 3, 5, 10, 15, 20, safeTerm]
      .filter((yr, idx, arr) => yr <= safeTerm && arr.indexOf(yr) === idx)
      .sort((a, b) => a - b)
      .map((yr) => ({
        year: yr,
        annualBonus,
        vestedBonus: annualBonus * yr,
        fabEligible: yr >= 15 ? totalFab : 0,
      }));

    return {
      safeSA,
      safeTerm,
      safeCompleted,
      annualBonus,
      vestedBonusSoFar,
      totalSrbAtMaturity,
      totalFab,
      totalMaturityValue,
      milestones,
    };
  }, [sumAssured, policyTerm, completedYears, srbRate, fabRate]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Inputs */}
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              Policy & Bonus Inputs
            </CardTitle>
            <CardDescription>
              Select your LIC plan or enter your policy bond&apos;s declared SRB & FAB rates.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="lic-plan">LIC Plan</Label>
              <Select value={planId} onValueChange={handlePlanChange}>
                <SelectTrigger id="lic-plan">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PLAN_PRESETS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sum-assured">Basic Sum Assured (₹)</Label>
              <Input
                id="sum-assured"
                type="number"
                min={100000}
                step={50000}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="policy-term">Policy Term (Years)</Label>
                <Input
                  id="policy-term"
                  type="number"
                  min={5}
                  max={40}
                  value={policyTerm}
                  onChange={(e) => setPolicyTerm(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="completed-years">Completed Years</Label>
                <Input
                  id="completed-years"
                  type="number"
                  min={0}
                  max={policyTerm}
                  value={completedYears}
                  onChange={(e) => setCompletedYears(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="srb-rate">SRB Rate (₹ / ₹1,000 SA)</Label>
                <Input
                  id="srb-rate"
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={srbRate}
                  onChange={(e) => setSrbRate(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fab-rate">FAB Rate (₹ / ₹1,000 SA)</Label>
                <Input
                  id="fab-rate"
                  type="number"
                  min={0}
                  max={5000}
                  step={25}
                  value={fabRate}
                  onChange={(e) => setFabRate(Number(e.target.value))}
                  disabled={policyTerm < 15}
                />
              </div>
            </div>
            {policyTerm < 15 && (
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 shrink-0" />
                Final Additional Bonus (FAB) usually applies only on terms of 15 years or more.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        <Card className="bg-muted/30 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">Estimated LIC Bonus Breakdown</CardTitle>
            <CardDescription>
              Based on {formatINR(results.safeSA)} Sum Assured over {results.safeTerm} years
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Annual Bonus (Every Year)</p>
                <p className="text-xl font-bold text-primary mt-1">{formatINR(results.annualBonus)}</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Vested Bonus ({results.safeCompleted} yrs)</p>
                <p className="text-xl font-bold text-foreground mt-1">{formatINR(results.vestedBonusSoFar)}</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Total SRB at Maturity</p>
                <p className="text-lg font-bold text-foreground mt-1">{formatINR(results.totalSrbAtMaturity)}</p>
              </div>
              <div className="rounded-lg bg-background p-3.5 border">
                <p className="text-xs text-muted-foreground">Final Additional Bonus (FAB)</p>
                <p className="text-lg font-bold text-foreground mt-1">{formatINR(results.totalFab)}</p>
              </div>
            </div>

            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Estimated Total Maturity Payout (SA + SRB + FAB)
              </p>
              <p className="text-3xl font-extrabold text-primary mt-1">
                {formatINR(results.totalMaturityValue)}
              </p>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              <strong>Remember:</strong> LIC Simple Reversionary Bonus does <em>not</em> compound. It adds a flat{' '}
              {formatINR(results.annualBonus)} per year on top of your Basic Sum Assured.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Year-by-year table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Year-by-Year Vested Bonus Accumulation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Completed Policy Year</TableHead>
                  <TableHead>Annual Bonus Added</TableHead>
                  <TableHead>Total Vested SRB</TableHead>
                  <TableHead>Projected FAB (On Exit ≥15 Yrs)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.milestones.map((row) => (
                  <TableRow key={row.year}>
                    <TableCell className="font-medium">Year {row.year}</TableCell>
                    <TableCell>{formatINR(row.annualBonus)}</TableCell>
                    <TableCell className="font-semibold text-primary">{formatINR(row.vestedBonus)}</TableCell>
                    <TableCell>{row.fabEligible > 0 ? formatINR(row.fabEligible) : '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
