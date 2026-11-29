'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, AlertTriangle } from 'lucide-react';

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function EpfCalculator() {
  const [basicSalary, setBasicSalary] = useState<number>(45000);
  const [currentAge, setCurrentAge] = useState<number>(28);
  const [retirementAge, setRetirementAge] = useState<number>(58);
  const [currentBalance, setCurrentBalance] = useState<number>(200000);
  const [annualHike, setAnnualHike] = useState<number>(7);
  const [vpfPct, setVpfPct] = useState<number>(0);
  const [interestRate, setInterestRate] = useState<number>(8.25);
  const [capEpsAt15k, setCapEpsAt15k] = useState<boolean>(true);

  const result = useMemo(() => {
    const safeBasic = Math.max(5000, basicSalary || 15000);
    const safeAge = Math.max(18, Math.min(57, currentAge || 28));
    const safeRetAge = Math.max(safeAge + 1, Math.min(60, retirementAge || 58));
    const years = safeRetAge - safeAge;
    const rate = Math.max(1, Math.min(15, interestRate || 8.25)) / 100;
    const hike = Math.max(0, Math.min(25, annualHike || 0)) / 100;
    const vpf = Math.max(0, Math.min(88, vpfPct || 0)) / 100;

    let epfBalance = Math.max(0, currentBalance || 0);
    let totalEmployeeShare = 0;
    let totalEmployerEpfShare = 0;
    let totalEpsCorpus = 0;
    let salary = safeBasic;

    const milestones: { year: number; age: number; salary: number; epfBalance: number; epsTotal: number }[] = [];

    for (let yr = 1; yr <= years; yr++) {
      let yearlyInterest = 0;
      const empMonthly = salary * (0.12 + vpf);
      const totalEmployerMonthly = salary * 0.12;
      const epsMonthly = capEpsAt15k ? Math.min(1250, salary * 0.0833) : salary * 0.0833;
      const empEpfMonthly = Math.max(0, totalEmployerMonthly - epsMonthly);

      // Monthly running balance compounding (EPFO credits interest annually on Mar 31)
      let runningBalance = epfBalance;
      for (let m = 1; m <= 12; m++) {
        runningBalance += empMonthly + empEpfMonthly;
        yearlyInterest += (runningBalance * rate) / 12;
        totalEmployeeShare += empMonthly;
        totalEmployerEpfShare += empEpfMonthly;
        totalEpsCorpus += epsMonthly;
      }
      epfBalance = runningBalance + yearlyInterest;

      if (yr === 1 || yr % 5 === 0 || yr === years) {
        milestones.push({
          year: yr,
          age: safeAge + yr,
          salary: Math.round(salary),
          epfBalance,
          epsTotal: totalEpsCorpus,
        });
      }
      salary *= 1 + hike;
    }

    const totalInterest = epfBalance - (currentBalance || 0) - totalEmployeeShare - totalEmployerEpfShare;
    const firstYearEmpContrib = safeBasic * (0.12 + vpf) * 12;
    const firstYearEpsMonthly = capEpsAt15k ? Math.min(1250, safeBasic * 0.0833) : safeBasic * 0.0833;
    const firstYearEmpEpfMonthly = Math.max(0, safeBasic * 0.12 - firstYearEpsMonthly);

    return {
      years,
      epfBalance,
      totalEmployeeShare,
      totalEmployerEpfShare,
      totalEpsCorpus,
      totalInterest,
      firstYearEmpContrib,
      firstYearEmpMonthly: safeBasic * (0.12 + vpf),
      firstYearEpsMonthly,
      firstYearEmpEpfMonthly,
    };
  }, [basicSalary, currentAge, retirementAge, currentBalance, annualHike, vpfPct, interestRate, capEpsAt15k]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              EPF + EPS + VPF Inputs
            </CardTitle>
            <CardDescription>
              Uses EPFO&apos;s monthly running-balance formula at 8.25% p.a.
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

            <label className="flex items-center gap-2 text-sm cursor-pointer pt-1">
              <Checkbox checked={capEpsAt15k} onCheckedChange={(c) => setCapEpsAt15k(Boolean(c))} />
              <span>Cap Employer EPS at ₹1,250/mo (₹15,000 statutory ceiling)</span>
            </label>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">Projected EPF Corpus at Age {retirementAge}</CardTitle>
            <CardDescription>
              Over {result.years} remaining working years
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Total EPF Maturity Corpus
              </p>
              <p className="text-3xl font-extrabold text-primary mt-1">{formatINR(result.epfBalance)}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Separate EPS Pension Pool Accumulated: <strong>{formatINR(result.totalEpsCorpus)}</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-3 border">
                <p className="text-xs text-muted-foreground">Your Monthly Share (12%{vpfPct > 0 ? `+${vpfPct}% VPF` : ''})</p>
                <p className="text-base font-bold mt-0.5">{formatINR(result.firstYearEmpMonthly)}/mo</p>
              </div>
              <div className="rounded-lg bg-background p-3 border">
                <p className="text-xs text-muted-foreground">Employer Split (EPF / EPS)</p>
                <p className="text-sm font-bold mt-0.5">
                  {formatINR(result.firstYearEmpEpfMonthly)} / {formatINR(result.firstYearEpsMonthly)}
                </p>
              </div>
              <div className="rounded-lg bg-background p-3 border">
                <p className="text-xs text-muted-foreground">Total Contributed</p>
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

            {result.firstYearEmpContrib > 250000 && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-50/60 dark:bg-amber-950/30 p-3 text-xs flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Your Year-1 employee + VPF deposit ({formatINR(result.firstYearEmpContrib)}/yr) exceeds ₹2,50,000.
                  Interest earned on contributions above ₹2.5 Lakh/year is taxable.
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
