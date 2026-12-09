'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Briefcase, Info, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

function formatINR(val: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function GratuityCalculator() {
  const [monthlyWage, setMonthlyWage] = useState<number>(60000);
  const [years, setYears] = useState<number>(7);
  const [extraMonths, setExtraMonths] = useState<number>(7);
  const [employeeType, setEmployeeType] = useState<'covered' | 'uncovered' | 'fte'>('covered');
  const [sector, setSector] = useState<'private' | 'govt'>('private');

  const results = useMemo(() => {
    const wage = Math.max(1000, Number.isFinite(monthlyWage) ? monthlyWage : 60000);
    const y = Math.max(0, Math.min(50, Number.isFinite(years) ? years : 7));
    const m = Math.max(0, Math.min(11, Number.isFinite(extraMonths) ? extraMonths : 0));

    let eligibleYears = y;
    let gratuityAmount = 0;

    if (employeeType === 'covered') {
      // Under Payment of Gratuity Act / Social Security Code: > 6 months rounds up to next full year
      eligibleYears = m > 6 ? y + 1 : y;
      gratuityAmount = (wage * 15 * eligibleYears) / 26;
    } else if (employeeType === 'uncovered') {
      // Not covered by Act: completed full years only, 15/30 formula
      eligibleYears = y;
      gratuityAmount = (wage * 15 * eligibleYears) / 30;
    } else {
      // Fixed-Term Employee (FTE): pro-rata eligibility after 1+ completed year
      const totalYearsExact = y + m / 12;
      eligibleYears = Number(totalYearsExact.toFixed(2));
      gratuityAmount = (wage * 15 * totalYearsExact) / 26;
    }

    const totalServiceYears = y + m / 12;
    const isEligible = employeeType === 'fte' ? totalServiceYears >= 1 : totalServiceYears >= 5 || (employeeType === 'covered' && y === 4 && m >= 8);
    const statutoryExemptLimit = sector === 'govt' ? Infinity : 2000000;
    const exemptAmount = Math.min(gratuityAmount, statutoryExemptLimit);
    const taxableAmount = Math.max(0, gratuityAmount - exemptAmount);

    return {
      wage,
      eligibleYears,
      gratuityAmount,
      exemptAmount,
      taxableAmount,
      isEligible,
      roundedUpApplied: employeeType === 'covered' && m > 6,
    };
  }, [monthlyWage, years, extraMonths, employeeType, sector]);

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <div className="flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-primary" />
          <CardTitle className="text-xl">Gratuity Calculator India (15/26 & Tax Exemption)</CardTitle>
        </div>
        <CardDescription>
          Calculate eligible gratuity under 15/26, 15/30, and Fixed-Term Employee (FTE) pro-rata rules along with ₹20 lakh tax exemption.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="space-y-2 lg:col-span-2">
            <Label htmlFor="grat-wage">Last Drawn Monthly Basic + DA (₹)</Label>
            <Input
              id="grat-wage"
              type="number"
              min={1000}
              step={1000}
              value={monthlyWage}
              onChange={(e) => setMonthlyWage(Number(e.target.value))}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[30000, 60000, 100000, 150000].map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={monthlyWage === preset ? 'default' : 'outline'}
                  className="h-7 px-2 text-xs"
                  onClick={() => setMonthlyWage(preset)}
                >
                  ₹{preset.toLocaleString('en-IN')}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="grat-yrs">Completed Years</Label>
            <Input
              id="grat-yrs"
              type="number"
              min={0}
              max={50}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="grat-mos">Extra Months (0–11)</Label>
            <Input
              id="grat-mos"
              type="number"
              min={0}
              max={11}
              value={extraMonths}
              onChange={(e) => setExtraMonths(Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="grat-type">Coverage / Category</Label>
            <Select value={employeeType} onValueChange={(v: 'covered' | 'uncovered' | 'fte') => setEmployeeType(v)}>
              <SelectTrigger id="grat-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="covered">Act Covered (15/26)</SelectItem>
                <SelectItem value="fte">Fixed-Term Employee (FTE)</SelectItem>
                <SelectItem value="uncovered">Uncovered Employer (15/30)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant={sector === 'private' ? 'default' : 'outline'} onClick={() => setSector('private')}>
            Private / PSU Sector (₹20 Lakh Exempt Cap)
          </Button>
          <Button type="button" size="sm" variant={sector === 'govt' ? 'default' : 'outline'} onClick={() => setSector('govt')}>
            Central / State Govt (100% Tax-Exempt)
          </Button>
        </div>

        {!results.isEligible && (
          <Alert variant="destructive" className="bg-amber-50 text-amber-950 border-amber-300 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-800">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-xs">
              Standard permanent employees must complete 5 years of continuous service (or 4 years + 240 days in the 5th year in 5-day/6-day establishments) to qualify for gratuity, except in cases of death or permanent disablement. Fixed-Term Employees (FTEs) qualify after 1 year under the Code on Social Security.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-lg bg-primary/10 border border-primary/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">Calculated Gratuity</p>
            <p className="text-2xl font-bold text-primary mt-1">{formatINR(results.gratuityAmount)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Based on {results.eligibleYears} yr{results.roundedUpApplied ? ' (rounded up >6m)' : ''}
            </p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Tax-Exempt Gratuity</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.exemptAmount)}</p>
            <p className="text-xs text-muted-foreground mt-1">Sec 10(10) lifetime limit</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Taxable Portion</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.taxableAmount)}</p>
            <p className="text-xs text-muted-foreground mt-1">Added to salary slab if &gt; ₹0</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Formula Used</p>
            <p className="text-lg font-bold mt-1">{employeeType === 'uncovered' ? 'Wage × 15 × Yrs ÷ 30' : 'Wage × 15 × Yrs ÷ 26'}</p>
            <p className="text-xs text-muted-foreground mt-1">Basic + Dearness Allowance</p>
          </div>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            Under Indian wage-code rules, if excluded allowances exceed 50% of total CTC, the excess is added back to the Basic + DA wage base for gratuity calculation. Employer payments above ₹20 lakh lifetime ceiling are taxed at your slab rate.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
