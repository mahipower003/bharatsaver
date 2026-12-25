'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Home, Info, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { HRA_STATUTORY_2026 } from '@/data/statutory-rates';

function formatINR(val: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function HraExemptionCalculator() {
  const [annualBasicDa, setAnnualBasicDa] = useState<number>(600000);
  const [annualHraReceived, setAnnualHraReceived] = useState<number>(240000);
  const [annualRentPaid, setAnnualRentPaid] = useState<number>(216000);
  const [taxYear, setTaxYear] = useState<'ty_2026_27' | 'fy_2025_26'>('ty_2026_27');
  const [isMetro, setIsMetro] = useState<boolean>(true);
  const [regime, setRegime] = useState<'old' | 'new'>('old');

  const metroListLabel =
    taxYear === 'ty_2026_27'
      ? HRA_STATUTORY_2026.metros50PctTaxYear2026_27.join(', ')
      : HRA_STATUTORY_2026.metros50PctHistoricalFY2025_26.join(', ');

  const nonMetroExamplesLabel =
    taxYear === 'ty_2026_27'
      ? 'Gurugram, Noida, Ghaziabad, Faridabad, Jaipur, Kochi, Others'
      : 'Bengaluru, Hyderabad, Pune, Ahmedabad, Gurugram, Noida, Others';

  const results = useMemo(() => {
    const salary = Math.max(0, Number.isFinite(annualBasicDa) ? annualBasicDa : 0);
    const hra = Math.max(0, Number.isFinite(annualHraReceived) ? annualHraReceived : 0);
    const rent = Math.max(0, Number.isFinite(annualRentPaid) ? annualRentPaid : 0);

    const limb1ActualHra = hra;
    const limb2RentMinus10Pct = Math.max(0, rent - 0.1 * salary);
    const limb3MetroCap = (isMetro ? HRA_STATUTORY_2026.metroRate : HRA_STATUTORY_2026.nonMetroRate) * salary;

    const exemptHra = regime === 'new' ? 0 : Math.min(limb1ActualHra, limb2RentMinus10Pct, limb3MetroCap);
    const taxableHra = Math.max(0, hra - exemptHra);
    const requiresLandlordPan = rent > HRA_STATUTORY_2026.landlordPanAnnualRentThreshold;

    return {
      limb1ActualHra,
      limb2RentMinus10Pct,
      limb3MetroCap,
      exemptHra,
      taxableHra,
      requiresLandlordPan,
    };
  }, [annualBasicDa, annualHraReceived, annualRentPaid, isMetro, regime]);

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Home className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg sm:text-xl">
              HRA Exemption Calculator (Rule 279 · 8-Metro 50% Rule Updated)
            </CardTitle>
          </div>
          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Tax Year 2026–27 Ready
          </span>
        </div>
        <CardDescription>
          Updated for Income-tax Rules, 2026 (Rule 279, w.e.f. 1 April 2026): 50% HRA salary cap now covers 8 metros — Mumbai, Delhi, Kolkata, Chennai, Bengaluru, Hyderabad, Pune &amp; Ahmedabad (Old Tax Regime only).
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        {/* Tax Year Selector */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            1. Select Applicable Tax Year / Rule
          </Label>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={taxYear === 'ty_2026_27' ? 'default' : 'outline'}
              onClick={() => setTaxYear('ty_2026_27')}
            >
              Tax Year 2026–27 Onward (8 Metros @ 50% — Rule 279)
            </Button>
            <Button
              type="button"
              size="sm"
              variant={taxYear === 'fy_2025_26' ? 'default' : 'outline'}
              onClick={() => setTaxYear('fy_2025_26')}
            >
              FY 2025–26 / Earlier (4 Metros @ 50% — Legacy Rule 2A)
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="hra-sal">Annual Basic Salary + Eligible DA (₹)</Label>
            <Input
              id="hra-sal"
              type="number"
              min={0}
              step={10000}
              value={annualBasicDa}
              onChange={(e) => setAnnualBasicDa(Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hra-rec">Annual HRA Received (₹)</Label>
            <Input
              id="hra-rec"
              type="number"
              min={0}
              step={5000}
              value={annualHraReceived}
              onChange={(e) => setAnnualHraReceived(Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hra-rent">Annual Rent Paid (₹)</Label>
            <Input
              id="hra-rent"
              type="number"
              min={0}
              step={5000}
              value={annualRentPaid}
              onChange={(e) => setAnnualRentPaid(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            2. City Category ({taxYear === 'ty_2026_27' ? '8 Metros w.e.f. 1 Apr 2026' : 'Legacy 4 Metros'})
          </Label>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              className="h-auto py-2 text-left whitespace-normal"
              variant={isMetro ? 'default' : 'outline'}
              onClick={() => setIsMetro(true)}
            >
              Metro 50% ({metroListLabel})
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-auto py-2 text-left whitespace-normal"
              variant={!isMetro ? 'default' : 'outline'}
              onClick={() => setIsMetro(false)}
            >
              Non-Metro 40% ({nonMetroExamplesLabel})
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant={regime === 'old' ? 'default' : 'outline'} onClick={() => setRegime('old')}>
            Old Tax Regime (HRA Allowed)
          </Button>
          <Button type="button" size="sm" variant={regime === 'new' ? 'default' : 'outline'} onClick={() => setRegime('new')}>
            New Tax Regime (Sec 202 / 115BAC — No HRA)
          </Button>
        </div>

        {regime === 'new' && (
          <Alert variant="destructive" className="bg-amber-50 text-amber-950 border-amber-300 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-800">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-xs">
              Under the default New Tax Regime (Section 202 of the Income-tax Act, 2025; formerly Section 115BAC), HRA exemption is <strong>not permitted</strong> — the entire {formatINR(results.limb1ActualHra)} HRA received is taxable unless you opt into the Old Tax Regime.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="rounded-lg bg-primary/10 border border-primary/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">Exempt HRA (Tax-Free)</p>
            <p className="text-2xl font-bold text-primary mt-1">{formatINR(results.exemptHra)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Least of the 3 {taxYear === 'ty_2026_27' ? 'Rule 279' : 'Rule 2A'} limbs
            </p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Taxable HRA</p>
            <p className="text-2xl font-bold mt-1">{formatINR(results.taxableHra)}</p>
            <p className="text-xs text-muted-foreground mt-1">Added to gross salary</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Limb 1: Actual HRA</p>
            <p className="text-lg font-bold mt-1">{formatINR(results.limb1ActualHra)}</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Limb 2: Rent − 10% Salary</p>
            <p className="text-lg font-bold mt-1">{formatINR(results.limb2RentMinus10Pct)}</p>
          </div>

          <div className="rounded-lg bg-muted/50 border p-4">
            <p className="text-xs font-medium text-muted-foreground">Limb 3: {isMetro ? '50%' : '40%'} of Salary</p>
            <p className="text-lg font-bold mt-1">{formatINR(results.limb3MetroCap)}</p>
          </div>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            <strong>NCR Satellite Cities Note:</strong> Gurugram, Noida, Ghaziabad, and Faridabad remain in the <strong>40% Non-Metro</strong> category even under Rule 279 (only municipal limits of the 8 notified metro cities qualify for 50%).{' '}
            {results.requiresLandlordPan
              ? 'Landlord PAN Required: Since your annual rent exceeds ₹1,00,000 (₹8,333/month), submitting your landlord’s PAN is mandatory for employer TDS exemption.'
              : 'Your annual rent is within ₹1,00,000, so landlord PAN is not mandatory, though signed rent receipts should be retained.'}
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
