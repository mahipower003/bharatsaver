'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, Calculator, CheckCircle2, Info, ShieldCheck } from 'lucide-react';
import {
  calculateSmartPension,
  PLAN_879_MIN_AGE,
  PLAN_879_MIN_PURCHASE_PRICE,
  POMIS_RATE_PCT,
  SCSS_RATE_PCT,
  SMART_PENSION_OPTION_LIST,
  SMART_PENSION_OPTIONS,
  type SmartPensionIncentive,
  type SmartPensionMode,
  type SmartPensionOptionId,
} from '@/lib/lic-smart-pension';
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

const QUICK_CORPUS = [100000, 500000, 1000000, 2500000, 5000000];
const TAX_SLABS = [0, 5, 10, 15, 20, 30];
const MODES: { value: SmartPensionMode; label: string; suffix: string }[] = [
  { value: 'yearly', label: 'Yearly (in arrears)', suffix: '/ year' },
  { value: 'half-yearly', label: 'Half-yearly', suffix: '/ half-year' },
  { value: 'quarterly', label: 'Quarterly', suffix: '/ quarter' },
  { value: 'monthly', label: 'Monthly', suffix: '/ month' },
];

export function LicSmartPensionCalculator() {
  const [option, setOption] = useState<SmartPensionOptionId>('A');
  const [entryAge, setEntryAge] = useState<number>(60);
  const [secondaryAge, setSecondaryAge] = useState<number>(56);
  const [purchasePrice, setPurchasePrice] = useState<number>(1000000);
  const [mode, setMode] = useState<SmartPensionMode>('yearly');
  const [incentive, setIncentive] = useState<SmartPensionIncentive>('none');
  const [taxSlabPct, setTaxSlabPct] = useState<number>(0);
  const [quotedAnnuity, setQuotedAnnuity] = useState<string>('');
  const [assumedRate, setAssumedRate] = useState<string>('8.5');
  const [liquidityPct, setLiquidityPct] = useState<number>(0);
  const [showFullTable, setShowFullTable] = useState<boolean>(false);

  const meta = SMART_PENSION_OPTIONS[option];

  const handleOptionChange = (next: SmartPensionOptionId) => {
    setOption(next);
    const nextMeta = SMART_PENSION_OPTIONS[next];
    setAssumedRate(String(nextMeta.suggestedDefaultYieldPct));
    if (entryAge > nextMeta.maxEntryAge) {
      setEntryAge(nextMeta.maxEntryAge);
    }
    if (!nextMeta.liquidityAndLoanAllowed) {
      setLiquidityPct(0);
    }
  };

  const ageError =
    entryAge < PLAN_879_MIN_AGE || entryAge > meta.maxEntryAge
      ? `For ${meta.id}, entry age must be between ${PLAN_879_MIN_AGE} and ${meta.maxEntryAge} years.`
      : null;

  const ppError =
    purchasePrice < PLAN_879_MIN_PURCHASE_PRICE
      ? 'Standard minimum Purchase Price is ₹1,00,000 (₹50,000 only under special Divyangjan criteria).'
      : null;

  const r = useMemo(
    () =>
      calculateSmartPension({
        option,
        entryAge,
        secondaryAge,
        purchasePrice,
        mode,
        incentive,
        taxSlabPct,
        quotedAnnualAnnuity: quotedAnnuity.trim() ? Number(quotedAnnuity) : null,
        assumedBaseRatePct: assumedRate.trim() ? Number(assumedRate) : null,
        liquidityWithdrawalPctAtYr5: liquidityPct,
      }),
    [option, entryAge, secondaryAge, purchasePrice, mode, incentive, taxSlabPct, quotedAnnuity, assumedRate, liquidityPct]
  );

  const modeSuffix = MODES.find((m) => m.value === r.mode)?.suffix ?? '/ year';
  const singleOptions = SMART_PENSION_OPTION_LIST.filter((id) => !SMART_PENSION_OPTIONS[id].isJoint);
  const jointOptions = SMART_PENSION_OPTION_LIST.filter((id) => SMART_PENSION_OPTIONS[id].isJoint);
  const visibleRows = showFullTable ? r.projection : r.projection.slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" aria-hidden="true" />
              LIC Smart Pension (Plan 879) Inputs
            </CardTitle>
            <CardDescription>
              Single-premium immediate annuity (UIN: 512N386V01) · 0% GST · 21 Single &amp; Joint-Life Options
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sp879-option">Annuity option (Single Life A–F · Joint Life G1–J)</Label>
              <select
                id="sp879-option"
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={option}
                onChange={(e) => handleOptionChange(e.target.value as SmartPensionOptionId)}
              >
                <optgroup label="Single Life Options (A – F)">
                  {singleOptions.map((id) => (
                    <option key={id} value={id}>
                      {SMART_PENSION_OPTIONS[id].shortName}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Joint Life Options (G1 – J)">
                  {jointOptions.map((id) => (
                    <option key={id} value={id}>
                      {SMART_PENSION_OPTIONS[id].shortName}
                    </option>
                  ))}
                </optgroup>
              </select>
              <p className="text-xs text-muted-foreground">{meta.description}</p>
            </div>

            <div className={`grid gap-3 ${meta.isJoint ? 'grid-cols-2' : 'grid-cols-1'}`}>
              <div className="space-y-2">
                <Label htmlFor="sp879-age">
                  {meta.isJoint ? 'Primary age' : 'Entry age'} ({PLAN_879_MIN_AGE}–{meta.maxEntryAge} yrs)
                </Label>
                <Input
                  id="sp879-age"
                  type="number"
                  inputMode="numeric"
                  min={PLAN_879_MIN_AGE}
                  max={meta.maxEntryAge}
                  value={Number.isFinite(entryAge) ? entryAge : ''}
                  onChange={(e) => setEntryAge(Number(e.target.value))}
                  aria-invalid={Boolean(ageError)}
                />
              </div>
              {meta.isJoint && (
                <div className="space-y-2">
                  <Label htmlFor="sp879-sec-age">Secondary age (18–{meta.maxEntryAge} yrs)</Label>
                  <Input
                    id="sp879-sec-age"
                    type="number"
                    inputMode="numeric"
                    min={PLAN_879_MIN_AGE}
                    max={meta.maxEntryAge}
                    value={Number.isFinite(secondaryAge) ? secondaryAge : ''}
                    onChange={(e) => setSecondaryAge(Number(e.target.value))}
                  />
                </div>
              )}
            </div>
            {ageError && <p className="text-xs text-destructive">{ageError}</p>}

            <div className="space-y-2">
              <Label htmlFor="sp879-pp">Single Purchase Price (min ₹1,00,000 · 0% GST)</Label>
              <Input
                id="sp879-pp"
                type="number"
                inputMode="numeric"
                min={PLAN_879_MIN_PURCHASE_PRICE}
                step={50000}
                value={Number.isFinite(purchasePrice) ? purchasePrice : ''}
                onChange={(e) => setPurchasePrice(Number(e.target.value))}
                aria-invalid={Boolean(ppError)}
              />
              <div className="flex flex-wrap gap-2">
                {QUICK_CORPUS.map((val) => (
                  <Button
                    key={val}
                    type="button"
                    size="sm"
                    variant={purchasePrice === val ? 'default' : 'outline'}
                    className="min-h-[40px]"
                    onClick={() => setPurchasePrice(val)}
                  >
                    ₹{val >= 100000 ? `${val / 100000}L` : val.toLocaleString('en-IN')}
                  </Button>
                ))}
              </div>
              {ppError && <p className="text-xs text-destructive">{ppError}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="sp879-mode">Payout frequency</Label>
                <select
                  id="sp879-mode"
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  value={mode}
                  onChange={(e) => setMode(e.target.value as SmartPensionMode)}
                >
                  {MODES.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sp879-incentive">Channel / NPS incentive</Label>
                <select
                  id="sp879-incentive"
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  value={incentive}
                  onChange={(e) => setIncentive(e.target.value as SmartPensionIncentive)}
                >
                  <option value="none">Standard (Agent / Branch)</option>
                  <option value="online">Online Direct (+2.5% boost)</option>
                  <option value="nps">NPS Subscriber (+3.0% boost)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="sp879-quote">Your official LIC yearly quote (optional)</Label>
                <Input
                  id="sp879-quote"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  placeholder="Paste exact ₹/yr from licindia.in"
                  value={quotedAnnuity}
                  onChange={(e) => setQuotedAnnuity(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sp879-rate">Assumed base gross rate (% p.a.)</Label>
                <Input
                  id="sp879-rate"
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={20}
                  step={0.1}
                  disabled={Boolean(quotedAnnuity.trim())}
                  value={assumedRate}
                  onChange={(e) => setAssumedRate(e.target.value)}
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Option A at Age 60 (₹10L, Yearly) uses LIC&apos;s verified brochure sample of ₹85,000/yr (8.50%). For
              other ages/options, paste your exact quote from licindia.in or adjust the assumed yield %.
            </p>

            <div className="space-y-2">
              <Label htmlFor="sp879-tax">Your income-tax slab (annuity is taxable as income)</Label>
              <div className="flex flex-wrap gap-2" id="sp879-tax">
                {TAX_SLABS.map((slab) => (
                  <Button
                    key={slab}
                    type="button"
                    size="sm"
                    variant={taxSlabPct === slab ? 'default' : 'outline'}
                    className="min-h-[38px]"
                    onClick={() => setTaxSlabPct(slab)}
                  >
                    {slab}%
                  </Button>
                ))}
              </div>
            </div>

            {r.liquidityAndLoanAllowed && (
              <div className="rounded-lg border border-primary/20 bg-muted/30 p-3 space-y-2">
                <Label htmlFor="sp879-liq" className="text-xs font-semibold">
                  5-Year Liquidity Withdrawal Simulator (Options F &amp; J — up to 60% of corpus)
                </Label>
                <div className="flex flex-wrap gap-2" id="sp879-liq">
                  {[0, 20, 40, 60].map((pct) => (
                    <Button
                      key={pct}
                      type="button"
                      size="sm"
                      variant={liquidityPct === pct ? 'default' : 'outline'}
                      onClick={() => setLiquidityPct(pct)}
                    >
                      {pct === 0 ? 'No withdrawal' : `Withdraw ${pct}% at Yr 5`}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Plan 879 permits up to 3 partial withdrawals after 5 completed policy years (capped at 60% of Purchase
                  Price in total). Withdrawing capital scales down future pension and remaining death refund.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4" aria-live="polite">
          <Card className="border-primary/30 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center justify-between gap-2 flex-wrap">
                <span>Guaranteed Year-1 Pension Payout</span>
                <Badge variant={r.isOfficialBrochureSample || r.isUserQuote ? 'default' : 'secondary'}>
                  {r.isUserQuote
                    ? 'Your Official LIC Quote'
                    : r.isOfficialBrochureSample
                      ? 'Official Brochure Sample (Age 60 · ₹10L)'
                      : 'Illustrative Yield Estimate'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="text-2xl font-bold">
                {formatINR(r.periodicGrossInstallment)}{' '}
                <span className="text-sm font-normal text-muted-foreground">{modeSuffix} (gross)</span>
              </p>
              <p>
                Annual gross: <strong>{formatINR(r.year1GrossAnnualAnnuity)}</strong> ({r.effectiveYear1YieldPct}% p.a.)
                · Monthly equiv.: <strong>{formatINR(r.monthlyGrossEquivalent)}/mo</strong>
              </p>
              <p>
                After {r.taxSlabPct}% income tax:{' '}
                <strong>
                  {formatINR(r.periodicPostTaxInstallment)} {modeSuffix}
                </strong>{' '}
                ({r.year1PostTaxYieldPct}% net yield)
              </p>
              <p className="text-xs text-muted-foreground">
                GST payable on Purchase Price: <strong>₹0 (0% effective 22 Sep 2025)</strong> — saves{' '}
                <strong>{formatINR(r.old18GstSaved)}</strong> compared to the earlier 1.8% single-premium GST.
              </p>
              {!r.meetsMinAnnuity && (
                <p className="text-xs text-destructive font-medium">
                  Below LIC&apos;s minimum annuity for {r.mode} mode ({formatINR(r.minAnnuityForMode)}). Increase
                  Purchase Price.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-green-600" aria-hidden="true" />
                Capital Return, Liquidity &amp; Loan Rules ({r.option})
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1.5">
              <p>
                <strong>Death / Capital Refund:</strong>{' '}
                {meta.ropType === 'full_on_death'
                  ? `100% of remaining Purchase Price (${formatINR(r.purchasePrice - r.simulatedWithdrawalAmountYr5)}) returned on death${meta.isJoint ? ' of last survivor' : ''}.`
                  : meta.ropType === 'balance_on_death'
                    ? 'Purchase Price minus cumulative annuity already paid is refunded to nominee.'
                    : meta.ropType === 'milestone_age'
                      ? `${meta.milestoneRopPct}% of Purchase Price refunded alive at age ${meta.milestoneAge}; remaining unrefunded balance paid on earlier death.`
                      : meta.ropType === 'annual_76_95'
                        ? '5% of Purchase Price refunded alive every year from age 76 to 95 (remaining balance on death).'
                        : meta.guaranteedYears > 0
                          ? `Annuity guaranteed for ${meta.guaranteedYears} years even if death occurs earlier; no lump-sum ROP.`
                          : 'No lump-sum return of Purchase Price on death (maximizes living pension).'}
              </p>
              <p>
                <strong>5-Year Liquidity &amp; Loan:</strong>{' '}
                {r.liquidityAndLoanAllowed
                  ? `Eligible — max 60% partial withdrawal cap (${formatINR(r.maxLiquidityWithdrawalCap60Pct)} after 5 yrs). Loan allowed after 3 months (annual loan interest capped at 50% of yearly pension = ${formatINR(r.maxLoanInterestCapAnnual)}/yr).`
                  : 'Not available under this option (choose Option F for Single Life or Option J for Joint Life if you need liquidity or loan access).'}
              </p>
              {r.simulatedWithdrawalAmountYr5 > 0 && (
                <p className="text-xs text-primary font-medium pt-1">
                  Simulated Year-5 withdrawal: {formatINR(r.simulatedWithdrawalAmountYr5)} lump sum taken → Gross annual
                  pension from Year 6 scales to {formatINR(r.postWithdrawalGrossAnnualAnnuity)}/yr.
                </p>
              )}
              {meta.advancedAnnuityAllowed && (
                <p className="text-xs text-muted-foreground">
                  <strong>Advanced Annuity Option (Option J):</strong> On death of the first annuitant, the surviving
                  annuitant may draw discounted lump-sum value of up to 5 future years of annuity in advance.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Info className="h-4 w-4 text-blue-600" aria-hidden="true" />
                Fixed-Income Comparison (Same Corpus &amp; {r.taxSlabPct}% Tax Slab)
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <p>
                <strong>SCSS ({SCSS_RATE_PCT}%, Age 60+, max ₹30L):</strong>{' '}
                {formatINR(r.scssAnnualPostTax)}/yr post-tax on {formatINR(r.scssEligibleCorpus)} (5-yr reset, 100%
                principal back)
              </p>
              <p>
                <strong>Post Office MIS ({POMIS_RATE_PCT}%, max {meta.isJoint ? '₹15L' : '₹9L'}):</strong>{' '}
                {formatINR(r.pomisAnnualPostTax)}/yr post-tax on {formatINR(r.pomisEligibleCorpus)} (5-yr reset, 100%
                principal back)
              </p>
              <p className="text-xs text-muted-foreground pt-1">
                Key difference: SCSS and POMIS face reinvestment rate risk every 5 years, whereas Smart Pension locks
                your annuity rate for life with no upper investment cap.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Year-by-Year Pension, Milestone Refund &amp; Death Claim Table</CardTitle>
          <CardDescription>
            Shows how escalation (+3% / +6%), milestone refunds (E1–E5), or a Year-5 liquidity withdrawal affect cash
            flows.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Policy Yr</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead className="text-right">Gross Pension</TableHead>
                  <TableHead className="text-right">Post-Tax ({r.taxSlabPct}%)</TableHead>
                  <TableHead className="text-right">Capital Refund (Alive)</TableHead>
                  <TableHead className="text-right">Death Refund (Yr End)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleRows.map((row) => (
                  <TableRow key={row.year}>
                    <TableCell>{row.year}</TableCell>
                    <TableCell>{row.age}</TableCell>
                    <TableCell className="text-right">{formatINR(row.grossAnnuity)}</TableCell>
                    <TableCell className="text-right font-medium">{formatINR(row.postTaxAnnuity)}</TableCell>
                    <TableCell className="text-right">
                      {row.aliveCapitalRefund > 0 ? formatINR(row.aliveCapitalRefund) : '—'}
                    </TableCell>
                    <TableCell className="text-right">{formatINR(row.deathBenefitIfClaimAtYearEnd)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {r.projection.length > 10 && (
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={() => setShowFullTable((prev) => !prev)}
            >
              {showFullTable ? 'Show first 10 years' : `Show all ${r.projection.length} years`}
            </Button>
          )}
        </CardContent>
      </Card>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Important Accuracy &amp; Quotation Note</AlertTitle>
        <AlertDescription className="text-xs">
          Once issued, LIC Smart Pension payouts are 100% contractually guaranteed for life (there are no bonuses or
          market links). However, apart from the verified brochure illustration for Option A at Age 60 (₹10,00,000 →
          ₹85,000/yr), LIC&apos;s full 21-option rate matrix depends on exact age(s), purchase price slab incentives,
          and channel. Always fetch your exact quotation on licindia.in or from an authorised LIC branch and paste it
          above to verify post-tax income and liquidity impact.
        </AlertDescription>
      </Alert>
    </div>
  );
}
