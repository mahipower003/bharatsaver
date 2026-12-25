'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Building2, CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type JoinQuarter = 'jun-aug' | 'sep-nov' | 'dec-feb' | 'mar-may';

const PMJJBY_QUARTERS: Record<
  JoinQuarter,
  { label: string; premium: number; monthsCovered: string; nextRenewal: string }
> = {
  'jun-aug': {
    label: 'June – August (Full Year)',
    premium: 436,
    monthsCovered: 'Up to 12 months (till 31 May)',
    nextRenewal: '₹436 auto-debited between 25–31 May',
  },
  'sep-nov': {
    label: 'September – November (3 Quarters)',
    premium: 342,
    monthsCovered: 'Up to 9 months (till 31 May)',
    nextRenewal: '₹436 auto-debited between 25–31 May',
  },
  'dec-feb': {
    label: 'December – February (2 Quarters)',
    premium: 228,
    monthsCovered: 'Up to 6 months (till 31 May)',
    nextRenewal: '₹436 auto-debited between 25–31 May',
  },
  'mar-may': {
    label: 'March – May (1 Quarter)',
    premium: 114,
    monthsCovered: 'Up to 3 months (till 31 May)',
    nextRenewal: '₹436 auto-debited between 25–31 May',
  },
};

const formatINR = (val: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));

export function LicGroupSchemesPmjjbyTool({ lang = 'en' }: { lang?: string }) {
  // Tab 1: PMJJBY state
  const [pmAge, setPmAge] = useState<number>(32);
  const [joinQuarter, setJoinQuarter] = useState<JoinQuarter>('jun-aug');
  const [bankEnrollments, setBankEnrollments] = useState<number>(1);

  // Tab 2: Employer Group Gratuity & OYRGTA state
  const [employees, setEmployees] = useState<number>(50);
  const [avgBasicDa, setAvgBasicDa] = useState<number>(45000);
  const [avgTenureYrs, setAvgTenureYrs] = useState<number>(6);
  const [groupCoverPerEmp, setGroupCoverPerEmp] = useState<number>(1000000);

  const pmResult = useMemo(() => {
    const eligibleNewJoin = pmAge >= 18 && pmAge <= 50;
    const yearsTo55 = Math.max(0, 55 - pmAge);
    const firstYearOutlay = PMJJBY_QUARTERS[joinQuarter].premium * bankEnrollments;
    const wastedDuplicatePremium = Math.max(0, bankEnrollments - 1) * 436;
    const totalPremiumTo55 =
      eligibleNewJoin && yearsTo55 > 0
        ? PMJJBY_QUARTERS[joinQuarter].premium + Math.max(0, yearsTo55 - 1) * 436
        : 0;
    return {
      eligibleNewJoin,
      yearsTo55,
      quarterInfo: PMJJBY_QUARTERS[joinQuarter],
      firstYearOutlay,
      wastedDuplicatePremium,
      maxClaimPayout: eligibleNewJoin ? 200000 : 0,
      totalPremiumTo55,
    };
  }, [pmAge, joinQuarter, bankEnrollments]);

  const groupResult = useMemo(() => {
    // Statutory gratuity formula: (15 / 26) * Basic+DA * Tenure * Employees
    const perEmployeeGratuity = (15 / 26) * avgBasicDa * avgTenureYrs;
    const totalPastServiceGratuity = perEmployeeGratuity * employees;
    // Annual incremental gratuity accrual (~8.33% max u/s 36(1)(v); 15/26 month = 4.81% of annual Basic+DA)
    const annualIncrementalGratuity = (15 / 26) * avgBasicDa * employees;
    const maxSec36DeductionCap = avgBasicDa * 12 * 0.0833 * employees;
    // Indicative OYRGTA group pure term rate (~₹1.60 to ₹2.40 per ₹1,000 SA depending on group age/industry)
    const totalGroupLifeCover = groupCoverPerEmp * employees;
    const indicativeOyrgtaAnnualOutlay = (totalGroupLifeCover / 1000) * 1.85;
    // EPFO EDLI statutory employer contribution comparison (0.50% of wage capped at ₹25,000/mo w.e.f. 17 Sep 2026 per S.O. 5109(E) = ₹125/mo = ₹1,500/yr/emp)
    const statutoryEdliCost = Math.min(avgBasicDa, 25000) * 0.005 * 12 * employees;

    return {
      perEmployeeGratuity,
      totalPastServiceGratuity,
      annualIncrementalGratuity,
      maxSec36DeductionCap,
      totalGroupLifeCover,
      indicativeOyrgtaAnnualOutlay,
      statutoryEdliCost,
    };
  }, [employees, avgBasicDa, avgTenureYrs, groupCoverPerEmp]);

  return (
    <Card className="shadow-lg border-primary/20">
      <CardHeader className="pb-4 border-b bg-primary/5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
              <Users className="h-5 w-5 text-primary shrink-0" />
              LIC PMJJBY (₹436) &amp; Employer Group Schemes Estimator
            </CardTitle>
            <CardDescription className="mt-1">
              Switch between individual PMJJBY (UIN: 512G300V01) quarter pro-rata eligibility and Employer Group Gratuity / OYRGTA / EDLI funding math.
            </CardDescription>
          </div>
          <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            15 Official LIC P&amp;GS Schemes + PMJJBY
          </span>
        </div>
      </CardHeader>

      <CardContent className="pt-5">
        <Tabs defaultValue="pmjjby" className="space-y-5">
          <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 h-auto">
            <TabsTrigger value="pmjjby" className="py-2 text-xs sm:text-sm font-semibold">
              1. PMJJBY (₹436 / ₹2 Lakh Bank Scheme)
            </TabsTrigger>
            <TabsTrigger value="employer" className="py-2 text-xs sm:text-sm font-semibold">
              2. Employer Gratuity, OYRGTA &amp; EDLI (B2B)
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pmjjby" className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label className="font-semibold">Account Holder Age</Label>
                  <span className="font-bold">{pmAge} yrs</span>
                </div>
                <Slider min={18} max={56} step={1} value={[pmAge]} onValueChange={(v) => setPmAge(v[0])} />
                <p className="text-[11px] text-muted-foreground">New join: 18–50 yrs · Renewable till age 55</p>
              </div>

              <div className="space-y-2">
                <Label className="font-semibold text-sm">Enrollment Quarter</Label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.keys(PMJJBY_QUARTERS) as JoinQuarter[]).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setJoinQuarter(q)}
                      className={`rounded-md border px-2 py-1.5 text-[11px] font-semibold text-left ${
                        joinQuarter === q ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-muted'
                      }`}
                    >
                      {q.toUpperCase()} · ₹{PMJJBY_QUARTERS[q].premium}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label className="font-semibold">Banks Auto-Debiting PMJJBY</Label>
                  <span className="font-bold">{bankEnrollments} bank(s)</span>
                </div>
                <Slider min={1} max={3} step={1} value={[bankEnrollments]} onValueChange={(v) => setBankEnrollments(v[0])} />
                <p className="text-[11px] text-muted-foreground">Check if multiple savings accounts debit ₹436!</p>
              </div>
            </div>

            {bankEnrollments > 1 && (
              <Alert className="border-amber-300 bg-amber-50/90 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <AlertTitle className="font-bold text-xs sm:text-sm">
                  Duplicate Bank Auto-Debit Trap: ₹{pmResult.wastedDuplicatePremium}/yr Wasted!
                </AlertTitle>
                <AlertDescription className="text-xs mt-1">
                  Under PMJJBY Master Policy rules, maximum death benefit across <strong>all bank accounts combined is strictly ₹2,00,000 per person</strong> — NOT ₹{bankEnrollments * 2} Lakh! Submit a written PMJJBY opt-out at your secondary bank(s) before May 20.
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">First Pro-Rata Bank Debit</p>
                <p className="text-2xl font-bold text-primary mt-1">
                  {pmResult.eligibleNewJoin ? formatINR(pmResult.quarterInfo.premium) : 'Age > 50 (Ineligible)'}
                </p>
                <p className="text-[11px] text-muted-foreground mt-1">{pmResult.quarterInfo.monthsCovered}</p>
              </div>

              <div className="rounded-xl border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">Max Life Cover (Any Cause)</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  {formatINR(pmResult.maxClaimPayout)}
                </p>
                <p className="text-[11px] text-muted-foreground mt-1">30-day lien on new join (0-day wait for accident)</p>
              </div>

              <div className="rounded-xl border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">Cumulative Cost Till Age 55</p>
                <p className="text-2xl font-bold mt-1">{formatINR(pmResult.totalPremiumTo55)}</p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  {pmResult.yearsTo55} yrs remaining · For ₹50L+ cover use{' '}
                  <Link href={`/${lang}/lic-digi-term-calculator`} className="text-primary underline font-semibold">
                    Digi Term 876
                  </Link>
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="employer" className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <Label>Total Employees</Label>
                  <span>{employees}</span>
                </div>
                <Slider min={10} max={1000} step={5} value={[employees]} onValueChange={(v) => setEmployees(v[0])} />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <Label>Avg Monthly Basic + DA</Label>
                  <span>{formatINR(avgBasicDa)}</span>
                </div>
                <Slider min={15000} max={150000} step={2500} value={[avgBasicDa]} onValueChange={(v) => setAvgBasicDa(v[0])} />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <Label>Avg Past Service</Label>
                  <span>{avgTenureYrs} yrs</span>
                </div>
                <Slider min={1} max={25} step={1} value={[avgTenureYrs]} onValueChange={(v) => setAvgTenureYrs(v[0])} />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <Label>OYRGTA Cover / Staff</Label>
                  <span>{formatINR(groupCoverPerEmp)}</span>
                </div>
                <Slider
                  min={500000}
                  max={5000000}
                  step={250000}
                  value={[groupCoverPerEmp]}
                  onValueChange={(v) => setGroupCoverPerEmp(v[0])}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5 text-primary" />
                  Accrued Statutory Gratuity Liability
                </p>
                <p className="text-xl sm:text-2xl font-bold text-primary mt-1">
                  {formatINR(groupResult.totalPastServiceGratuity)}
                </p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  {formatINR(groupResult.perEmployeeGratuity)}/emp (15/26 rule · UIN 512N281V04)
                </p>
              </div>

              <div className="rounded-xl border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Annual Gratuity Funding (Sec 36(1)(v))
                </p>
                <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  {formatINR(groupResult.annualIncrementalGratuity)}/yr
                </p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  100% deductible up to 8.33% cap ({formatINR(groupResult.maxSec36DeductionCap)}/yr)
                </p>
              </div>

              <div className="rounded-xl border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  Indicative OYRGTA Group Term Cost
                </p>
                <p className="text-xl sm:text-2xl font-bold mt-1">
                  ~{formatINR(groupResult.indicativeOyrgtaAnnualOutlay)}/yr
                </p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  vs {formatINR(groupResult.statutoryEdliCost)}/yr mandatory EPFO EDLI (max ₹7.02L cover)
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
