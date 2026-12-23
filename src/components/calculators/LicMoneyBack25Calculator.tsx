'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, Calculator, CheckCircle2, ShieldCheck } from 'lucide-react';
import {
  calculateMoneyBack25,
  PLAN_721_MAX_AGE,
  PLAN_721_MIN_AGE,
  PLAN_721_MIN_SA,
  PLAN_721_SA_STEP,
  type MoneyBack25Mode,
} from '@/lib/lic-money-back-25';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    amount
  );

const QUICK_SA = [200000, 500000, 1000000, 2500000];
const MODES: { value: MoneyBack25Mode; label: string }[] = [
  { value: 'yearly', label: 'Yearly (2% rebate)' },
  { value: 'half-yearly', label: 'Half-yearly (1% rebate)' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'monthly', label: 'Monthly (NACH)' },
];
const MODE_SUFFIX: Record<MoneyBack25Mode, string> = {
  yearly: '/ year',
  'half-yearly': '/ half-year',
  quarterly: '/ quarter',
  monthly: '/ month',
};

export function LicMoneyBack25Calculator() {
  const [entryAge, setEntryAge] = useState<number>(30);
  const [sumAssured, setSumAssured] = useState<number>(500000);
  const [paymentMode, setPaymentMode] = useState<MoneyBack25Mode>('yearly');
  const [quotedPremium, setQuotedPremium] = useState<string>('');
  const [srbRate, setSrbRate] = useState<string>('');
  const [fabRate, setFabRate] = useState<string>('0');
  const [showSchedule, setShowSchedule] = useState<boolean>(false);

  const ageError =
    entryAge < PLAN_721_MIN_AGE || entryAge > PLAN_721_MAX_AGE
      ? `Entry age must be between ${PLAN_721_MIN_AGE} and ${PLAN_721_MAX_AGE} years.`
      : null;
  const saError =
    sumAssured < PLAN_721_MIN_SA
      ? 'Minimum Basic Sum Assured is ₹2,00,000.'
      : sumAssured % PLAN_721_SA_STEP !== 0
        ? 'LIC accepts Basic Sum Assured in multiples of ₹25,000 — rounded for this estimate.'
        : null;

  const r = useMemo(
    () =>
      calculateMoneyBack25({
        entryAge,
        sumAssured,
        paymentMode,
        quotedAnnualPremium: quotedPremium.trim() ? Number(quotedPremium) : null,
        srbRatePer1000: srbRate.trim() ? Number(srbRate) : undefined,
        fabRatePer1000: fabRate.trim() ? Number(fabRate) : 0,
      }),
    [entryAge, sumAssured, paymentMode, quotedPremium, srbRate, fabRate]
  );

  const payoutRows = r.schedule.filter((row) => row.survivalBenefit > 0 || row.maturityBenefit > 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" aria-hidden="true" />
              Money Back 25 Years (Plan 721)
            </CardTitle>
            <CardDescription>
              25-year cover, 20 years of premiums. 15% back at years 5, 10, 15 &amp; 20, then 40% + bonuses at
              maturity.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="mb25-age">Your age at entry ({PLAN_721_MIN_AGE}–{PLAN_721_MAX_AGE} years)</Label>
              <Input
                id="mb25-age"
                type="number"
                inputMode="numeric"
                min={PLAN_721_MIN_AGE}
                max={PLAN_721_MAX_AGE}
                value={Number.isFinite(entryAge) ? entryAge : ''}
                onChange={(e) => setEntryAge(Number(e.target.value))}
                aria-invalid={Boolean(ageError)}
              />
              {ageError && <p className="text-xs text-destructive">{ageError}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="mb25-sa">Basic Sum Assured (min ₹2,00,000)</Label>
              <Input
                id="mb25-sa"
                type="number"
                inputMode="numeric"
                min={PLAN_721_MIN_SA}
                step={PLAN_721_SA_STEP}
                value={Number.isFinite(sumAssured) ? sumAssured : ''}
                onChange={(e) => setSumAssured(Number(e.target.value))}
                aria-invalid={Boolean(saError)}
              />
              <div className="flex flex-wrap gap-2">
                {QUICK_SA.map((v) => (
                  <Button
                    key={v}
                    type="button"
                    size="sm"
                    variant={sumAssured === v ? 'default' : 'outline'}
                    className="min-h-[40px]"
                    onClick={() => setSumAssured(v)}
                  >
                    {v >= 100000 ? `₹${v / 100000}L` : formatINR(v)}
                  </Button>
                ))}
              </div>
              {saError && <p className="text-xs text-muted-foreground">{saError}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="mb25-mode">Premium payment mode</Label>
              <select
                id="mb25-mode"
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as MoneyBack25Mode)}
              >
                {MODES.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mb25-quote">Annual premium from your LIC quote (optional)</Label>
              <Input
                id="mb25-quote"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="Leave blank to use our indicative estimate"
                value={quotedPremium}
                onChange={(e) => setQuotedPremium(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Paste the yearly premium from LIC&apos;s official quote or your agent&apos;s illustration for exact
                returns.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="mb25-srb">Bonus (SRB) ₹ per ₹1,000/yr</Label>
                <Input
                  id="mb25-srb"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  placeholder={String(sumAssured >= 500000 ? 41 : 40)}
                  value={srbRate}
                  onChange={(e) => setSrbRate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mb25-fab">Final Additional Bonus ₹ per ₹1,000</Label>
                <Input
                  id="mb25-fab"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={1000}
                  value={fabRate}
                  onChange={(e) => setFabRate(e.target.value)}
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Bonuses are not guaranteed. Default SRB uses LIC&apos;s latest reported rate for this plan (₹40, or ₹41 for
              ₹5L+). FAB is set to ₹0 because LIC does not publish a fixed FAB table.
            </p>
          </CardContent>
        </Card>

        <div className="space-y-4" aria-live="polite">
          <Card className="border-primary/30 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center justify-between gap-2">
                Premium you pay
                <Badge variant={r.usesQuotedPremium ? 'default' : 'secondary'}>
                  {r.usesQuotedPremium ? 'Your LIC quote' : 'Indicative estimate'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="text-2xl font-bold">
                {formatINR(r.installmentPremium)}{' '}
                <span className="text-sm font-normal text-muted-foreground">{MODE_SUFFIX[r.paymentMode]}</span>
              </p>
              <p>
                Annual: <strong>{formatINR(r.annualPremium)}</strong> · GST: <strong>₹0 (0%)</strong>
              </p>
              <p>
                Total over 20 years: <strong>{formatINR(r.totalPremiumsPaid)}</strong>
              </p>
              {!r.usesQuotedPremium && (
                <p className="text-xs text-muted-foreground">
                  Based on a BharatSaver approximation of ₹{r.indicativeRatePer1000.toFixed(2)} per ₹1,000 (before{' '}
                  {r.modeRebatePct}% mode rebate). This is not an official LIC rate and excludes high sum assured
                  rebates.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-green-600" aria-hidden="true" />
                Guaranteed (if all premiums are paid)
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <p>
                4 survival benefits of <strong>{formatINR(r.survivalBenefitEach)}</strong> ={' '}
                <strong>{formatINR(r.totalSurvivalBenefits)}</strong>
              </p>
              <p>
                40% of Sum Assured at maturity: <strong>{formatINR(r.guaranteedMaturityPortion)}</strong>
              </p>
              <p>
                Life cover (Sum Assured on Death): <strong>{formatINR(r.sumAssuredOnDeath)}</strong> + bonuses
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                Not guaranteed (depends on LIC bonuses)
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <p>
                Vested SRB over 25 years (₹{r.srbRateUsed}/₹1,000): <strong>{formatINR(r.estimatedVestedSrb)}</strong>
              </p>
              <p>
                Final Additional Bonus: <strong>{formatINR(r.estimatedFab)}</strong>
              </p>
              <p>
                Estimated maturity cheque (age {r.maturityAge}): <strong>{formatINR(r.estimatedMaturityPayout)}</strong>
              </p>
              <p className="pt-1 border-t">
                Total money back + maturity: <strong>{formatINR(r.estimatedTotalPayout)}</strong>
              </p>
              <p>
                Estimated return (IRR): <strong>{r.estimatedIrrPct !== null ? `${r.estimatedIrrPct}%` : '—'}</strong>{' '}
                <span className="text-muted-foreground">
                  (guaranteed-only: {r.guaranteedOnlyIrrPct !== null ? `${r.guaranteedOnlyIrrPct}%` : '—'})
                </span>
              </p>
            </CardContent>
          </Card>

          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              Section 10(10D) check: annual premium is {r.premiumToSaPct}% of Basic Sum Assured
              {r.withinTenPercentRule ? ' (within the 10% limit).' : ' (above 10% — payouts may be taxable).'} Payouts
              can also become taxable if your total premiums across non-ULIP policies issued after 1 April 2023
              exceed ₹5 lakh a year.
            </span>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Your payout timeline</CardTitle>
          <CardDescription>When the money comes back, assuming you start this year.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Policy year</TableHead>
                  <TableHead>Your age</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead className="text-right">Payout</TableHead>
                  <TableHead>Type</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payoutRows.map((row) => (
                  <TableRow key={row.policyYear}>
                    <TableCell>{row.policyYear}</TableCell>
                    <TableCell>{row.age}</TableCell>
                    <TableCell>{row.calendarYear}</TableCell>
                    <TableCell className="text-right font-medium">
                      {formatINR(row.survivalBenefit + row.maturityBenefit)}
                    </TableCell>
                    <TableCell className="text-xs">
                      {row.maturityBenefit > 0
                        ? '40% SA (guaranteed) + bonuses (not guaranteed)'
                        : '15% survival benefit (guaranteed)'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Button type="button" variant="outline" className="mt-4" onClick={() => setShowSchedule((s) => !s)}>
            {showSchedule ? 'Hide' : 'Show'} year-by-year premium, bonus &amp; death benefit table
          </Button>

          {showSchedule && (
            <div className="overflow-x-auto mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Year</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead className="text-right">Premium</TableHead>
                    <TableHead className="text-right">Payout</TableHead>
                    <TableHead className="text-right">Accrued SRB</TableHead>
                    <TableHead className="text-right">Death benefit</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {r.schedule.map((row) => (
                    <TableRow key={row.policyYear}>
                      <TableCell>{row.policyYear}</TableCell>
                      <TableCell>{row.age}</TableCell>
                      <TableCell className="text-right">{formatINR(row.premiumPaid)}</TableCell>
                      <TableCell className="text-right">
                        {formatINR(row.survivalBenefit + row.maturityBenefit)}
                      </TableCell>
                      <TableCell className="text-right">{formatINR(row.accruedSrb)}</TableCell>
                      <TableCell className="text-right">{formatINR(row.deathBenefit)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>This is an estimate, not an LIC quotation</AlertTitle>
        <AlertDescription className="text-xs">
          Survival benefits, the 40% maturity amount and the death cover rules come from LIC&apos;s Plan 721 terms.
          Premiums (unless you enter your own quote) and all bonuses are estimates. LIC declares bonuses every year
          and they can go up or down. Death benefit shown excludes Final Additional Bonus. Always confirm figures
          with LIC or an authorised agent before buying.
        </AlertDescription>
      </Alert>
    </div>
  );
}
