'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calculator, AlertTriangle, Info } from 'lucide-react';
import { EPFO_STATUTORY_2026 } from '@/data/statutory-rates';

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    Math.round(amount)
  );

type EpsCeilingMode = 'post_sep_2026_25k' | 'new_entrant_above_25k_no_eps' | 'historical_15k';

export function EpfCalculator() {
  const [basicSalary, setBasicSalary] = useState<number>(45000);
  const [currentAge, setCurrentAge] = useState<number>(28);
  const [retirementAge, setRetirementAge] = useState<number>(58);
  const [currentBalance, setCurrentBalance] = useState<number>(200000);
  const [annualHike, setAnnualHike] = useState<number>(7);
  const [vpfPct, setVpfPct] = useState<number>(0);
  const [interestRate, setInterestRate] = useState<number>(EPFO_STATUTORY_2026.currentInterestRatePct);
  const [epsMode, setEpsMode] = useState<EpsCeilingMode>('post_sep_2026_25k');
  const [capTotalPfAtStatutoryCeiling, setCapTotalPfAtStatutoryCeiling] = useState<boolean>(false);

  const result = useMemo(() => {
    const safeBasic = Math.max(5000, basicSalary || 25000);
    const safeAge = Math.max(18, Math.min(57, currentAge || 28));
    const safeRetAge = Math.max(safeAge + 1, Math.min(60, retirementAge || 58));
    const years = safeRetAge - safeAge;
    const rate = Math.max(1, Math.min(15, interestRate || EPFO_STATUTORY_2026.currentInterestRatePct)) / 100;
    const hike = Math.max(0, Math.min(25, annualHike || 0)) / 100;
    const vpf = Math.max(0, Math.min(88, vpfPct || 0)) / 100;

    const statutoryWageCap =
      epsMode === 'historical_15k'
        ? EPFO_STATUTORY_2026.wageCeilingHistoricalPreSep2026
        : EPFO_STATUTORY_2026.wageCeilingPostSep2026;

    const maxEpsMonthly =
      epsMode === 'historical_15k'
        ? EPFO_STATUTORY_2026.maxEpsMonthlyPreSep2026
        : EPFO_STATUTORY_2026.maxEpsMonthlyPostSep2026;
    // For the new-entrant mode, EPS is zero only when monthly Basic + DA exceeds
    // the ₹25,000 ceiling (handled in computeMonthlySplit); at or below the ceiling
    // the normal post-Sep-2026 EPS cap applies.

    let epfBalance = Math.max(0, currentBalance || 0);
    let totalEmployeeShare = 0;
    let totalEmployerEpfShare = 0;
    let totalEpsCorpus = 0;
    let salary = safeBasic;

    const computeMonthlySplit = (monthlyBasic: number) => {
      const pfBaseWage = capTotalPfAtStatutoryCeiling ? Math.min(monthlyBasic, statutoryWageCap) : monthlyBasic;
      const empMonthly = pfBaseWage * 0.12 + monthlyBasic * vpf;
      const totalEmployerMonthly = pfBaseWage * 0.12;
      const epsMonthly =
        epsMode === 'new_entrant_above_25k_no_eps' && monthlyBasic > EPFO_STATUTORY_2026.wageCeilingPostSep2026
          ? 0
          : Math.min(maxEpsMonthly, Math.round(Math.min(monthlyBasic, statutoryWageCap) * 0.0833));
      const empEpfMonthly = Math.max(0, totalEmployerMonthly - epsMonthly);
      const edliMonthly = Math.round(Math.min(monthlyBasic, statutoryWageCap) * 0.005);
      return { empMonthly, empEpfMonthly, epsMonthly, edliMonthly };
    };

    for (let yr = 1; yr <= years; yr++) {
      let yearlyInterest = 0;
      const { empMonthly, empEpfMonthly, epsMonthly } = computeMonthlySplit(salary);

      let runningBalance = epfBalance;
      for (let m = 1; m <= 12; m++) {
        runningBalance += empMonthly + empEpfMonthly;
        yearlyInterest += (runningBalance * rate) / 12;
        totalEmployeeShare += empMonthly;
        totalEmployerEpfShare += empEpfMonthly;
        totalEpsCorpus += epsMonthly;
      }
      epfBalance = runningBalance + yearlyInterest;
      salary *= 1 + hike;
    }

    const totalInterest = epfBalance - (currentBalance || 0) - totalEmployeeShare - totalEmployerEpfShare;
    const yr1 = computeMonthlySplit(safeBasic);
    const firstYearEmpContrib = yr1.empMonthly * 12;

    return {
      years,
      statutoryWageCap,
      epfBalance,
      totalEmployeeShare,
      totalEmployerEpfShare,
      totalEpsCorpus,
      totalInterest,
      firstYearEmpContrib,
      firstYearEmpMonthly: yr1.empMonthly,
      firstYearEpsMonthly: yr1.epsMonthly,
      firstYearEmpEpfMonthly: yr1.empEpfMonthly,
      firstYearEdliMonthly: yr1.edliMonthly,
    };
  }, [
    basicSalary,
    currentAge,
    retirementAge,
    currentBalance,
    annualHike,
    vpfPct,
    interestRate,
    epsMode,
    capTotalPfAtStatutoryCeiling,
  ]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              EPF + EPS + VPF Inputs (₹25,000 Ceiling Updated)
            </CardTitle>
            <CardDescription>
              Updated for EPFO Gazette Notification S.O. 5109(E) (₹25,000/mo statutory ceiling w.e.f. 17 Sep 2026) &amp; 8.25% p.a. running-balance compounding.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="epf-basic">Monthly Basic + DA (₹)</Label>
                <Input
                  id="epf-basic"
                  type="number"
                  min={5000}
                  step={2500}
                  value={basicSalary}
                  onChange={(e) => setBasicSalary(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="epf-bal">Current EPF Balance (₹)</Label>
                <Input
                  id="epf-bal"
                  type="number"
                  min={0}
                  step={25000}
                  value={currentBalance}
                  onChange={(e) => setCurrentBalance(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="epf-age">Current Age</Label>
                <Input
                  id="epf-age"
                  type="number"
                  min={18}
                  max={57}
                  value={currentAge}
                  onChange={(e) => setCurrentAge(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="epf-ret">Retirement Age (58/60)</Label>
                <Input
                  id="epf-ret"
                  type="number"
                  min={19}
                  max={60}
                  value={retirementAge}
                  onChange={(e) => setRetirementAge(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label htmlFor="epf-hike">Salary Hike (%)</Label>
                <Input
                  id="epf-hike"
                  type="number"
                  min={0}
                  max={25}
                  value={annualHike}
                  onChange={(e) => setAnnualHike(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="epf-vpf">Extra VPF (%)</Label>
                <Input
                  id="epf-vpf"
                  type="number"
                  min={0}
                  max={88}
                  value={vpfPct}
                  onChange={(e) => setVpfPct(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="epf-rate">EPF Rate (%)</Label>
                <Input
                  id="epf-rate"
                  type="number"
                  min={4}
                  max={12}
                  step={0.05}
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <Label htmlFor="epf-ceiling-mode">Statutory Wage Ceiling &amp; EPS Rule</Label>
              <Select value={epsMode} onValueChange={(v: EpsCeilingMode) => setEpsMode(v)}>
                <SelectTrigger id="epf-ceiling-mode" className="text-xs sm:text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="post_sep_2026_25k">
                    Current Rule (w.e.f. 17 Sep 2026): ₹25,000 Ceiling — Max EPS ₹2,083/mo
                  </SelectItem>
                  <SelectItem value="new_entrant_above_25k_no_eps">
                    New Member Joining Post-17 Sep 2026 (&gt;₹25,000 Basic): 100% EPF-Only (₹0 EPS)
                  </SelectItem>
                  <SelectItem value="historical_15k">
                    Historical Rule (Pre-17 Sep 2026): ₹15,000 Ceiling — Max EPS ₹1,250/mo
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <label className="flex items-center gap-2 text-xs sm:text-sm cursor-pointer pt-1">
              <Checkbox
                checked={capTotalPfAtStatutoryCeiling}
                onCheckedChange={(c) => setCapTotalPfAtStatutoryCeiling(Boolean(c))}
              />
              <span>
                Cap Employee &amp; Employer total 12% PF at ₹{result.statutoryWageCap.toLocaleString('en-IN')}/mo statutory ceiling (₹
                {Math.round(result.statutoryWageCap * 0.12).toLocaleString('en-IN')}/mo each)
              </span>
            </label>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">Projected EPF Corpus at Age {retirementAge}</CardTitle>
            <CardDescription>Over {result.years} remaining working years</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Total EPF Maturity Corpus
              </p>
              <p className="text-3xl font-extrabold text-primary mt-1">{formatINR(result.epfBalance)}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Separate EPS Pension Pool Accumulated: <strong>{formatINR(result.totalEpsCorpus)}</strong> (EDLI Employer Cover Cost: {formatINR(result.firstYearEdliMonthly)}/mo)
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-3 border">
                <p className="text-xs text-muted-foreground">
                  Your Monthly Share (12%{vpfPct > 0 ? `+${vpfPct}% VPF` : ''})
                </p>
                <p className="text-base font-bold mt-0.5">{formatINR(result.firstYearEmpMonthly)}/mo</p>
              </div>
              <div className="rounded-lg bg-background p-3 border">
                <p className="text-xs text-muted-foreground">Employer Split (EPF / EPS)</p>
                <p className="text-sm font-bold mt-0.5">
                  {formatINR(result.firstYearEmpEpfMonthly)} / {formatINR(result.firstYearEpsMonthly)}
                </p>
              </div>
              <div className="rounded-lg bg-background p-3 border">
                <p className="text-xs text-muted-foreground">Total EPF Contributed</p>
                <p className="text-base font-bold mt-0.5">
                  {formatINR(result.totalEmployeeShare + result.totalEmployerEpfShare)}
                </p>
              </div>
              <div className="rounded-lg bg-background p-3 border">
                <p className="text-xs text-muted-foreground">Total Interest Earned</p>
                <p className="text-base font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                  {formatINR(result.totalInterest)}
                </p>
              </div>
            </div>

            <div className="rounded-lg border bg-background/80 p-3 text-xs text-muted-foreground flex items-start gap-2">
              <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <span>
                <strong>17 Sep 2026 Statutory Update (S.O. 5109(E)):</strong> Mandatory EPF/EPS/EDLI wage ceiling is{' '}
                <strong>₹25,000/month</strong> (max statutory PF ₹3,000/mo; max employer EPS 8.33% = ₹2,083/mo; employer EPF balance 3.67% = ₹917/mo; EDLI 0.5% = ₹125/mo; Central Govt 1.16% EPS subsidy stays capped at ₹15,000 = ₹174/mo).
              </span>
            </div>

            {result.firstYearEmpContrib > EPFO_STATUTORY_2026.taxFreeEmployeeAnnualContributionCap && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-50/60 dark:bg-amber-950/30 p-3 text-xs flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Your Year-1 employee + VPF deposit ({formatINR(result.firstYearEmpContrib)}/yr) exceeds ₹2,50,000. Interest earned on employee contributions above ₹2.5 Lakh/year is tracked in a separate taxable EPF sub-account.
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
