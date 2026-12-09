'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Home, Info, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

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
  const [isMetro, setIsMetro] = useState<boolean>(true);
  const [regime, setRegime] = useState<'old' | 'new'>('old');

  const results = useMemo(() => {
    const salary = Math.max(0, Number.isFinite(annualBasicDa) ? annualBasicDa : 0);
    const hra = Math.max(0, Number.isFinite(annualHraReceived) ? annualHraReceived : 0);
    const rent = Math.max(0, Number.isFinite(annualRentPaid) ? annualRentPaid : 0);

    const limb1ActualHra = hra;
    const limb2RentMinus10Pct = Math.max(0, rent - 0.1 * salary);
    const limb3MetroCap = (isMetro ? 0.5 : 0.4) * salary;

    const exemptHra = regime === 'new' ? 0 : Math.min(limb1ActualHra, limb2RentMinus10Pct, limb3MetroCap);
    const taxableHra = Math.max(0, hra - exemptHra);
    const requiresLandlordPan = rent > 100000;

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
        <div className="flex items-center gap-2">
          <Home className="h-5 w-5 text-primary" />
          <CardTitle className="text-xl">HRA Exemption Calculator (Section 10(13A) & Rule 2A)</CardTitle>
        </div>
        <CardDescription>
          Calculate tax-exempt and taxable House Rent Allowance across Metro (50%) and Non-Metro (40%) cities under Old vs New Tax Regimes.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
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

        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant={isMetro ? 'default' : 'outline'} onClick={() => setIsMetro(true)}>
            Metro 50% (Mumbai, Delhi, Kolkata, Chennai)
          </Button>
          <Button type="button" size="sm" variant={!isMetro ? 'default' : 'outline'} onClick={() => setIsMetro(false)}>
            Non-Metro 40% (Bengaluru, Pune, Hyderabad, Others)
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant={regime === 'old' ? 'default' : 'outline'} onClick={() => setRegime('old')}>
            Old Tax Regime (HRA Allowed)
          </Button>
          <Button type="button" size="sm" variant={regime === 'new' ? 'default' : 'outline'} onClick={() => setRegime('new')}>
            New Tax Regime (Sec 115BAC — No HRA)
          </Button>
        </div>

        {regime === 'new' && (
          <Alert variant="destructive" className="bg-amber-50 text-amber-950 border-amber-300 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-800">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-xs">
              Under the default New Tax Regime (Section 115BAC), Section 10(13A) HRA exemption is <strong>not allowed</strong>—the entire {formatINR(results.limb1ActualHra)} HRA received becomes taxable unless you opt into the Old Tax Regime.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="rounded-lg bg-primary/10 border border-primary/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">Exempt HRA (Tax-Free)</p>
            <p className="text-2xl font-bold text-primary mt-1">{formatINR(results.exemptHra)}</p>
            <p className="text-xs text-muted-foreground mt-1">Least of the 3 Rule 2A limbs</p>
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
            {results.requiresLandlordPan
              ? 'Landlord PAN Required: Since your annual rent exceeds ₹1,00,000 (₹8,333/month), submitting your landlord’s PAN is mandatory for employer TDS exemption under Form 12BB.'
              : 'Your annual rent is within ₹1,00,000, so landlord PAN is not mandatory, though rent receipts should still be retained.'}
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
