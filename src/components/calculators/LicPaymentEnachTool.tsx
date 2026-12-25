'use client';

import { useMemo, useState } from 'react';
import { CalendarClock, CreditCard, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

function formatInr(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function LicPaymentEnachTool() {
  const [tabularAnnualPremium, setTabularAnnualPremium] = useState<number>(60000);
  const [pptYears, setPptYears] = useState<number>(15);
  const [overdueMonths, setOverdueMonths] = useState<number>(0);

  const result = useMemo(() => {
    const yearlyPayable = Math.round(tabularAnnualPremium * 0.98); // 2% mode rebate on standard traditional plans
    const halfYearlyInstallment = Math.round((tabularAnnualPremium * 0.99) / 2); // 1% mode rebate
    const halfYearlyTotal = halfYearlyInstallment * 2;
    const quarterlyInstallment = Math.round(tabularAnnualPremium / 4); // Nil rebate
    const monthlyEnachInstallment = Math.round(tabularAnnualPremium / 12); // Nil rebate under standard NACH

    const savingsYearlyVsMonthlyPerYr = tabularAnnualPremium - yearlyPayable;
    const savingsYearlyVsMonthlyOverPpt = savingsYearlyVsMonthlyPerYr * pptYears;

    // Late fee (~9.5% p.a. compounding half-yearly, min ₹5) if paid after 15d/30d grace period
    const estLateFee =
      overdueMonths > 0
        ? Math.max(5, Math.round(yearlyPayable * (0.095 / 12) * overdueMonths))
        : 0;

    return {
      yearlyPayable,
      halfYearlyInstallment,
      halfYearlyTotal,
      quarterlyInstallment,
      monthlyEnachInstallment,
      savingsYearlyVsMonthlyPerYr,
      savingsYearlyVsMonthlyOverPpt,
      estLateFee,
    };
  }, [tabularAnnualPremium, pptYears, overdueMonths]);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary shrink-0" />
                LIC Payment Mode Rebate, eNACH vs Yearly &amp; Grace-Period Calculator
              </CardTitle>
              <CardDescription className="mt-1">
                Compare Yearly (2% rebate), Half-Yearly (1% rebate) &amp; Monthly eNACH outflow — plus overdue late-fee check (0% GST).
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              0% GST on All Modes
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="en-prem" className="font-semibold">Base Tabular Annual Premium (₹)</Label>
              <Input
                id="en-prem"
                type="number"
                min={5000}
                step={5000}
                value={tabularAnnualPremium}
                onChange={(e) => setTabularAnnualPremium(Number(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="en-ppt" className="font-semibold">Remaining Premium Years (PPT)</Label>
              <Input
                id="en-ppt"
                type="number"
                min={1}
                max={40}
                value={pptYears}
                onChange={(e) => setPptYears(Math.max(1, Number(e.target.value) || 1))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="en-late" className="font-semibold">Months Overdue Past Grace (0 if on time)</Label>
              <Input
                id="en-late"
                type="number"
                min={0}
                max={6}
                value={overdueMonths}
                onChange={(e) => setOverdueMonths(Math.max(0, Number(e.target.value) || 0))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center pt-2">
            <div className="rounded-xl bg-primary/10 border border-primary/20 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">Yearly Mode (2% Rebate)</p>
              <p className="text-lg sm:text-2xl font-extrabold text-primary mt-1">{formatInr(result.yearlyPayable)}/yr</p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                Saves {formatInr(result.savingsYearlyVsMonthlyOverPpt)} over {pptYears} yrs!
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-blue-800 dark:text-blue-300">Monthly eNACH Auto-Debit</p>
              <p className="text-lg sm:text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">
                {formatInr(result.monthlyEnachInstallment)}/mo
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">15-day grace · Debit on 7th / 15th / 28th</p>
            </div>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 border p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground flex items-center justify-center gap-1">
                <CalendarClock className="h-3.5 w-3.5" /> Overdue Late Fee (~9.5%)
              </p>
              <p className="text-lg sm:text-2xl font-extrabold text-foreground mt-1">{formatInr(result.estLateFee)}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {overdueMonths === 0 ? '₹0 within 15d / 30d grace' : `For ${overdueMonths} mo past grace`}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="font-bold">Payment Frequency</TableHead>
                  <TableHead className="font-bold">Standard LIC Rebate</TableHead>
                  <TableHead className="font-bold">Grace Period</TableHead>
                  <TableHead className="text-right font-bold">Installment</TableHead>
                  <TableHead className="text-right font-bold">Annual Outflow</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-semibold">Yearly (Pay Direct / UPI / NetBanking)</TableCell>
                  <TableCell className="text-emerald-700 dark:text-emerald-400 font-semibold">2% Rebate</TableCell>
                  <TableCell>30 Days (or 1 calendar month)</TableCell>
                  <TableCell className="text-right">{formatInr(result.yearlyPayable)}</TableCell>
                  <TableCell className="text-right font-bold text-primary">{formatInr(result.yearlyPayable)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-semibold">Half-Yearly</TableCell>
                  <TableCell className="text-emerald-700 dark:text-emerald-400 font-semibold">1% Rebate</TableCell>
                  <TableCell>30 Days</TableCell>
                  <TableCell className="text-right">{formatInr(result.halfYearlyInstallment)}</TableCell>
                  <TableCell className="text-right font-bold">{formatInr(result.halfYearlyTotal)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-semibold">Quarterly</TableCell>
                  <TableCell>Nil</TableCell>
                  <TableCell>30 Days</TableCell>
                  <TableCell className="text-right">{formatInr(result.quarterlyInstallment)}</TableCell>
                  <TableCell className="text-right">{formatInr(tabularAnnualPremium)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-semibold">Monthly (Mandatory eNACH / NACH)</TableCell>
                  <TableCell>Nil</TableCell>
                  <TableCell>15 Days</TableCell>
                  <TableCell className="text-right">{formatInr(result.monthlyEnachInstallment)}</TableCell>
                  <TableCell className="text-right">{formatInr(tabularAnnualPremium)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
