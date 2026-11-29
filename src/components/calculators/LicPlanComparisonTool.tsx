'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { GitCompareArrows } from 'lucide-react';
import type { Locale } from '@/lib/i18n-config';

type LicPlanSpec = {
  id: string;
  name: string;
  tableNo: string;
  slug: string;
  termExample: string;
  pptExample: string;
  ratePerThousandAge30: number; // approx annual rate/1k SA at age 30
  pptYears: number;
  estMaturityMultiplier: number; // approx total payout / SA for standard term
  payoutType: string;
  irrRange: string;
  bestFor: string;
};

const LIC_PLANS: LicPlanSpec[] = [
  {
    id: 'jeevan-labh',
    name: 'LIC Jeevan Labh',
    tableNo: 'Plan 736 / 936',
    slug: 'lic-jeevan-labh-calculator',
    termExample: '25 Years',
    pptExample: '16 Years',
    ratePerThousandAge30: 45.0,
    pptYears: 16,
    estMaturityMultiplier: 2.65,
    payoutType: 'Tax-free lump sum at maturity',
    irrRange: '5.3% – 5.8%',
    bestFor: 'Limited-pay lump-sum wealth + bonus',
  },
  {
    id: 'jeevan-anand',
    name: 'LIC New Jeevan Anand',
    tableNo: 'Plan 715 / 915',
    slug: 'lic-jeevan-anand-calculator',
    termExample: '25 Years',
    pptExample: '25 Years (Regular)',
    ratePerThousandAge30: 41.5,
    pptYears: 25,
    estMaturityMultiplier: 2.55,
    payoutType: 'Maturity lump sum + lifelong 100% death cover',
    irrRange: '5.0% – 5.5% (+ lifelong cover)',
    bestFor: 'Lump sum at 55–60 + legacy cover till age 100',
  },
  {
    id: 'jeevan-umang',
    name: 'LIC Jeevan Umang',
    tableNo: 'Plan 745 / 945',
    slug: 'lic-jeevan-umang-calculator',
    termExample: 'Till Age 100',
    pptExample: '20 Years',
    ratePerThousandAge30: 54.0,
    pptYears: 20,
    estMaturityMultiplier: 2.8,
    payoutType: '8% SA guaranteed every year after PPT + maturity at 100',
    irrRange: '5.2% – 5.7%',
    bestFor: 'Tax-free annual retirement pension stream',
  },
  {
    id: 'jeevan-utsav',
    name: 'LIC Jeevan Utsav',
    tableNo: 'Plan 771 / 883',
    slug: 'jeevan-utsav-calculator',
    termExample: 'Whole Life',
    pptExample: '12 Years (5–16 yrs)',
    ratePerThousandAge30: 84.0,
    pptYears: 12,
    estMaturityMultiplier: 2.9,
    payoutType: '10% SA guaranteed lifelong income (Regular or Flexi)',
    irrRange: '5.3% – 5.9%',
    bestFor: 'Guaranteed 10% income without bonus uncertainty',
  },
  {
    id: 'jeevan-lakshya',
    name: 'LIC Jeevan Lakshya',
    tableNo: 'Plan 733 / 933',
    slug: 'lic-jeevan-lakshya-calculator',
    termExample: '21 Years',
    pptExample: '18 Years (Term - 3)',
    ratePerThousandAge30: 54.4,
    pptYears: 18,
    estMaturityMultiplier: 2.25,
    payoutType: 'Lump sum + 10% annual income & waiver on death',
    irrRange: '5.0% – 5.5%',
    bestFor: 'Child education / Kanyadan family protection',
  },
  {
    id: 'new-endowment',
    name: 'LIC New Endowment',
    tableNo: 'Plan 714 / 914',
    slug: 'lic-new-endowment-calculator',
    termExample: '20 Years',
    pptExample: '20 Years (Regular)',
    ratePerThousandAge30: 49.7,
    pptYears: 20,
    estMaturityMultiplier: 1.95,
    payoutType: 'Lump sum at maturity',
    irrRange: '4.6% – 5.1%',
    bestFor: 'Basic low-ticket endowment cover',
  },
  {
    id: 'money-back-20',
    name: 'LIC Money Back (20 Yrs)',
    tableNo: 'Plan 720 / 920',
    slug: 'lic-money-back-20-years-calculator',
    termExample: '20 Years',
    pptExample: '15 Years',
    ratePerThousandAge30: 77.9,
    pptYears: 15,
    estMaturityMultiplier: 1.9,
    payoutType: '20% SA at Yrs 5, 10, 15 + 40% & bonus at Yr 20',
    irrRange: '4.3% – 4.8%',
    bestFor: 'Periodic cash payouts every 5 years',
  },
];

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export function LicPlanComparisonTool({ lang }: { lang: Locale }) {
  const [sumAssured, setSumAssured] = useState<number>(1000000);
  const [planAId, setPlanAId] = useState<string>('jeevan-labh');
  const [planBId, setPlanBId] = useState<string>('jeevan-anand');

  const safeSA = Math.max(200000, sumAssured || 1000000);
  const planA = LIC_PLANS.find((p) => p.id === planAId) || LIC_PLANS[0];
  const planB = LIC_PLANS.find((p) => p.id === planBId) || LIC_PLANS[1];

  const estAnnualPrem = (p: LicPlanSpec) => (safeSA / 1000) * p.ratePerThousandAge30;
  const estTotalPaid = (p: LicPlanSpec) => estAnnualPrem(p) * p.pptYears;
  const estTotalBenefit = (p: LicPlanSpec) => safeSA * p.estMaturityMultiplier;

  return (
    <div className="space-y-6">
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <GitCompareArrows className="h-5 w-5 text-primary" />
            Side-by-Side LIC Plan Comparison (Age 30 Benchmark)
          </CardTitle>
          <CardDescription>
            Pick any two LIC plans and your Sum Assured to compare premium commitment, payout style, and IRR.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cmp-sa">Basic Sum Assured (₹)</Label>
              <Input
                id="cmp-sa"
                type="number"
                min={200000}
                step={100000}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cmp-a">Plan A</Label>
              <Select value={planAId} onValueChange={setPlanAId}>
                <SelectTrigger id="cmp-a">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LIC_PLANS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} ({p.tableNo})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cmp-b">Plan B</Label>
              <Select value={planBId} onValueChange={setPlanBId}>
                <SelectTrigger id="cmp-b">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LIC_PLANS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} ({p.tableNo})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Comparison Metric</TableHead>
                  <TableHead className="text-primary font-bold">{planA.name} ({planA.tableNo})</TableHead>
                  <TableHead className="text-emerald-700 dark:text-emerald-400 font-bold">{planB.name} ({planB.tableNo})</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Standard Policy Term / PPT</TableCell>
                  <TableCell>{planA.termExample} / {planA.pptExample}</TableCell>
                  <TableCell>{planB.termExample} / {planB.pptExample}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Est. Annual Premium (Age 30)</TableCell>
                  <TableCell className="font-semibold">{formatINR(estAnnualPrem(planA))}/yr</TableCell>
                  <TableCell className="font-semibold">{formatINR(estAnnualPrem(planB))}/yr</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Approx. Total Premium Paid</TableCell>
                  <TableCell>{formatINR(estTotalPaid(planA))}</TableCell>
                  <TableCell>{formatINR(estTotalPaid(planB))}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Est. Maturity / Total Value</TableCell>
                  <TableCell className="font-bold text-primary">{formatINR(estTotalBenefit(planA))}</TableCell>
                  <TableCell className="font-bold text-emerald-700 dark:text-emerald-400">{formatINR(estTotalBenefit(planB))}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Payout Structure</TableCell>
                  <TableCell>{planA.payoutType}</TableCell>
                  <TableCell>{planB.payoutType}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Typical Tax-Free IRR</TableCell>
                  <TableCell>{planA.irrRange}</TableCell>
                  <TableCell>{planB.irrRange}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Best For</TableCell>
                  <TableCell>{planA.bestFor}</TableCell>
                  <TableCell>{planB.bestFor}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Dedicated Calculator</TableCell>
                  <TableCell>
                    <Link href={`/${lang}/${planA.slug}`} className="text-primary font-semibold underline">
                      Open {planA.name} Calculator →
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link href={`/${lang}/${planB.slug}`} className="text-emerald-700 dark:text-emerald-400 font-semibold underline">
                      Open {planB.name} Calculator →
                    </Link>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All 7 Popular LIC Plans at a Glance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plan</TableHead>
                  <TableHead>Table No.</TableHead>
                  <TableHead>Typical IRR</TableHead>
                  <TableHead>Best Use Case</TableHead>
                  <TableHead>Calculator</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {LIC_PLANS.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>{p.tableNo}</TableCell>
                    <TableCell>{p.irrRange}</TableCell>
                    <TableCell>{p.bestFor}</TableCell>
                    <TableCell>
                      <Link href={`/${lang}/${p.slug}`} className="text-primary underline text-sm font-medium">
                        Calculate →
                      </Link>
                    </TableCell>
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
