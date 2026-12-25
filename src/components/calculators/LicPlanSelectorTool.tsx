'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Compass, ShieldCheck, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

type GoalId =
  | 'pure-term'
  | 'guaranteed-lumpsum'
  | 'lifelong-income'
  | 'money-back'
  | 'child-goal'
  | 'retirement-pension'
  | 'market-ulip'
  | 'micro-health';

interface PlanMatch {
  slug: string;
  name: string;
  planNo: string;
  uin: string;
  goals: GoalId[];
  minAge: number;
  maxAge: number;
  minAnnualBudget: number;
  isGuaranteed: boolean;
  taxFriendly1010D: boolean;
  whyPick: string;
}

const ACTIVE_CATALOG: PlanMatch[] = [
  {
    slug: 'lic-digi-term-calculator',
    name: "LIC's Digi Term",
    planNo: '876',
    uin: '512N356V02',
    goals: ['pure-term'],
    minAge: 18,
    maxAge: 45,
    minAnnualBudget: 4500,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Lowest-cost online direct LIC pure term cover (₹50L–₹5 Cr+) for buyers aged 18–45.',
  },
  {
    slug: 'lic-new-tech-term-calculator',
    name: "LIC's New Tech-Term",
    planNo: '954',
    uin: '512N351V02',
    goals: ['pure-term'],
    minAge: 18,
    maxAge: 65,
    minAnnualBudget: 6000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Best online direct LIC pure term plan for ages 46–65 or coverage extending up to age 80.',
  },
  {
    slug: 'lic-bima-kavach-calculator',
    name: "LIC's Bima Kavach",
    planNo: '887',
    uin: '512N360V01',
    goals: ['pure-term'],
    minAge: 18,
    maxAge: 65,
    minAnnualBudget: 22000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Built for ₹2 Crore+ protection with coverage up to Age 100, 5/10/15Y Limited Pay & Life Stage boosts.',
  },
  {
    slug: 'lic-saral-jeevan-bima-calculator',
    name: "LIC's Saral Jeevan Bima",
    planNo: '859',
    uin: '512N341V01',
    goals: ['pure-term'],
    minAge: 18,
    maxAge: 65,
    minAnnualBudget: 2500,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'IRDAI-standard starter pure term cover from ₹5 Lakh to ₹25 Lakh (or compare Jeevan Raksha 894).',
  },
  {
    slug: 'lic-nav-jeevan-shree-calculator',
    name: "LIC's Nav Jeevan Shree",
    planNo: '912',
    uin: '512N387V02',
    goals: ['guaranteed-lumpsum'],
    minAge: 0,
    maxAge: 60,
    minAnnualBudget: 40000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: '100% guaranteed lump sum with 8.5%–9.5% cumulative annual-premium Guaranteed Additions & 6–15Y PPT.',
  },
  {
    slug: 'lic-bima-jyoti-calculator',
    name: "LIC's New Bima Jyoti",
    planNo: '890',
    uin: '512N389V01',
    goals: ['guaranteed-lumpsum'],
    minAge: 0,
    maxAge: 60,
    minAnnualBudget: 15000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Limited-pay (Term − 5 yrs) guaranteed endowment starting from ₹1.25L Sum Assured.',
  },
  {
    slug: 'lic-jeevan-labh-calculator',
    name: "LIC's Jeevan Labh",
    planNo: '736',
    uin: '512N304V03',
    goals: ['guaranteed-lumpsum'],
    minAge: 8,
    maxAge: 59,
    minAnnualBudget: 12000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: 'LIC’s #1 limited-pay bonus endowment (16/10, 21/15, 25/16) — easily stays under 10% SA for Sec 10(10D).',
  },
  {
    slug: 'jeevan-utsav-calculator',
    name: "LIC's Jeevan Utsav",
    planNo: '771 / 883',
    uin: '512N363V02',
    goals: ['lifelong-income'],
    minAge: 0,
    maxAge: 65,
    minAnnualBudget: 45000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: '100% contractually guaranteed 10% of Basic Sum Assured annual income for life (Regular 771 & Single 883).',
  },
  {
    slug: 'lic-jeevan-umang-calculator',
    name: "LIC's Jeevan Umang",
    planNo: '745',
    uin: '512N312V03',
    goals: ['lifelong-income'],
    minAge: 0,
    maxAge: 55,
    minAnnualBudget: 18000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: '8% guaranteed annual tax-free survival payout after PPT till age 100 + bonus lump sum for family.',
  },
  {
    slug: 'lic-bima-ratna-calculator',
    name: "LIC's Bima Ratna",
    planNo: '764',
    uin: '512N345V02',
    goals: ['money-back', 'guaranteed-lumpsum'],
    minAge: 0,
    maxAge: 55,
    minAnnualBudget: 35000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: '100% guaranteed step-up Additions (₹50/₹55/₹60 per ₹1k SA) + two 25% money-back survival payouts.',
  },
  {
    slug: 'lic-money-back-20-years-calculator',
    name: "LIC's New Money Back 20 Yrs",
    planNo: '720',
    uin: '512N280V03',
    goals: ['money-back'],
    minAge: 13,
    maxAge: 50,
    minAnnualBudget: 14000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: '20% Basic SA survival payouts at Years 5, 10 & 15 + 40% SA and vested bonuses at Year 20 (or 25Y Plan 721).',
  },
  {
    slug: 'lic-bima-lakshmi-calculator',
    name: "LIC's Bima Lakshmi",
    planNo: '881',
    uin: '512N390V01',
    goals: ['money-back'],
    minAge: 18,
    maxAge: 50,
    minAnnualBudget: 20000,
    isGuaranteed: true,
    taxFriendly1010D: false,
    whyPick: 'Exclusive women’s guaranteed savings & flexible survival-payout plan with Female Critical Illness rider option.',
  },
  {
    slug: 'lic-amritbaal-calculator',
    name: "LIC's Amritbaal",
    planNo: '774',
    uin: '512N365V02',
    goals: ['child-goal'],
    minAge: 0,
    maxAge: 13,
    minAnnualBudget: 20000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Guaranteed ₹80 per ₹1,000 SA every year till college maturity (age 18–25), Single or 5/6/7Y Limited Pay.',
  },
  {
    slug: 'lic-jeevan-lakshya-calculator',
    name: "LIC's Jeevan Lakshya",
    planNo: '733',
    uin: '512N297V03',
    goals: ['child-goal'],
    minAge: 18,
    maxAge: 50,
    minAnnualBudget: 12000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: 'Bought in parent’s name: if parent dies, future premiums waive + 10% SA annual child income + 110% SA & bonuses at maturity!',
  },
  {
    slug: 'lic-smart-pension-calculator',
    name: "LIC's Smart Pension",
    planNo: '879',
    uin: '512N386V01',
    goals: ['retirement-pension'],
    minAge: 18,
    maxAge: 100,
    minAnnualBudget: 100000,
    isGuaranteed: true,
    taxFriendly1010D: false,
    whyPick: 'Flagship immediate annuity across 21 single/joint options with 60% liquidity & +3% NPS subscriber boost.',
  },
  {
    slug: 'lic-new-jeevan-dhara-ii-calculator',
    name: "LIC's New Jeevan Dhara-II",
    planNo: '892',
    uin: '512N398V01',
    goals: ['retirement-pension'],
    minAge: 20,
    maxAge: 75,
    minAnnualBudget: 24000,
    isGuaranteed: true,
    taxFriendly1010D: false,
    whyPick: 'Regular-pay or single-pay deferred annuity locking in guaranteed lifelong pension rates 5–15 years ahead.',
  },
  {
    slug: 'lic-siip-calculator',
    name: "LIC's SIIP",
    planNo: '752',
    uin: '512L334V02',
    goals: ['market-ulip'],
    minAge: 0,
    maxAge: 65,
    minAnnualBudget: 40000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: 'Regular-pay equity/debt 4-fund ULIP with Guaranteed Additions & 100% mortality refund (keep ≤ ₹2.5L/yr for 10(10D)).',
  },
  {
    slug: 'lic-protection-plus-calculator',
    name: "LIC's Protection Plus",
    planNo: '886',
    uin: '512L361V01',
    goals: ['market-ulip'],
    minAge: 18,
    maxAge: 65,
    minAnnualBudget: 36000,
    isGuaranteed: false,
    taxFriendly1010D: true,
    whyPick: 'Newest 6-fund flexible Limited-Pay (5/7/10/15Y PPT) ULIP with top-ups and 100% mortality refund.',
  },
  {
    slug: 'lic-jan-suraksha-calculator',
    name: "LIC's Jan Suraksha",
    planNo: '880',
    uin: '512N388V01',
    goals: ['micro-health', 'guaranteed-lumpsum'],
    minAge: 18,
    maxAge: 55,
    minAnnualBudget: 6000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Small-budget ₹1L–₹2L cover with no medical exam, 2-yr Auto Cover, 5-yr payment holiday & 4% annual GA.',
  },
  {
    slug: 'lic-health-shield-calculator',
    name: "LIC's Health Shield",
    planNo: '907',
    uin: '512N369V01',
    goals: ['micro-health'],
    minAge: 18,
    maxAge: 65,
    minAnnualBudget: 8000,
    isGuaranteed: true,
    taxFriendly1010D: true,
    whyPick: 'Fixed-benefit family hospital cash (₹2.5k–₹10k/day), 2× ICU & 100× Major Surgical Pool (pair with Cancer Cover 908).',
  },
];

const GOALS: { id: GoalId; label: string }[] = [
  { id: 'pure-term', label: 'Pure High-Cover Family Protection' },
  { id: 'guaranteed-lumpsum', label: 'Lump-Sum Maturity Savings' },
  { id: 'lifelong-income', label: 'Lifelong Annual Income (Till Age 100)' },
  { id: 'money-back', label: 'Periodic Money-Back Survival Cash' },
  { id: 'child-goal', label: "Child's Higher Education / Marriage" },
  { id: 'retirement-pension', label: 'Guaranteed Retirement Pension' },
  { id: 'market-ulip', label: 'Market-Linked Equity ULIP Growth' },
  { id: 'micro-health', label: 'Micro-Savings (₹1L–₹2L) or Health/Cancer' },
];

export function LicPlanSelectorTool({ lang = 'en' }: { lang?: string }) {
  const [goal, setGoal] = useState<GoalId>('pure-term');
  const [age, setAge] = useState<number>(32);
  const [annualBudget, setAnnualBudget] = useState<number>(50000);
  const [preferGuaranteedOnly, setPreferGuaranteedOnly] = useState<boolean>(true);

  const matches = useMemo(() => {
    return ACTIVE_CATALOG.map((p) => {
      let score = 0;
      if (p.goals.includes(goal)) score += 60;
      if (age >= p.minAge && age <= p.maxAge) score += 20;
      else if (goal === 'child-goal' && p.minAge === 0 && p.maxAge === 13) score += 18; // parent entering own age for child plan
      if (annualBudget >= p.minAnnualBudget) score += 12;
      if (preferGuaranteedOnly && p.isGuaranteed) score += 10;
      if (!preferGuaranteedOnly && !p.isGuaranteed) score += 8;
      if (annualBudget <= 500000 && p.taxFriendly1010D) score += 4;
      return { ...p, score };
    })
      .filter((p) => p.goals.includes(goal))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [goal, age, annualBudget, preferGuaranteedOnly]);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <Compass className="h-5 w-5 text-primary shrink-0" />
                Interactive LIC Insurance &amp; Plan Selector (2026 Active Lineup)
              </CardTitle>
              <CardDescription className="mt-1">
                Answer 4 quick inputs — we match your age, goal, budget, and guarantee preference against all 43 active LIC plans.
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Withdrawn Plans Filtered Out
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label className="font-semibold">1. What is your primary financial goal?</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id)}
                  className={`rounded-xl border p-2.5 text-left text-xs font-semibold transition-all ${
                    goal === g.id
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-card hover:border-primary/40'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">2. Insured Age</Label>
                <span className="font-bold">{age} years</span>
              </div>
              <Slider min={1} max={70} step={1} value={[age]} onValueChange={(v) => setAge(v[0])} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label className="font-semibold">3. Annual Budget</Label>
                <span className="font-bold text-primary">₹{annualBudget.toLocaleString('en-IN')}/yr</span>
              </div>
              <Slider min={5000} max={600000} step={5000} value={[annualBudget]} onValueChange={(v) => setAnnualBudget(v[0])} />
            </div>

            <div className="space-y-1.5">
              <Label className="font-semibold">4. Return Style</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPreferGuaranteedOnly(true)}
                  className={`min-h-[38px] rounded-md border text-xs font-semibold ${
                    preferGuaranteedOnly ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                  }`}
                >
                  100% Fixed Guarantee
                </button>
                <button
                  type="button"
                  onClick={() => setPreferGuaranteedOnly(false)}
                  className={`min-h-[38px] rounded-md border text-xs font-semibold ${
                    !preferGuaranteedOnly ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'
                  }`}
                >
                  Bonus / Market Upside
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {matches.map((m, idx) => (
          <Card key={m.slug} className="border-emerald-500/25 shadow-md flex flex-col">
            <CardContent className="p-5 flex flex-col flex-grow">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                  #{idx + 1} Best Match · Plan {m.planNo}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">UIN: {m.uin}</span>
              </div>
              <h3 className="text-base font-bold text-foreground flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                {m.name}
              </h3>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed flex-grow">{m.whyPick}</p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[10px]">
                <span className="rounded bg-muted px-2 py-0.5 font-medium">
                  Ages {m.minAge}–{m.maxAge}
                </span>
                <span className="rounded bg-muted px-2 py-0.5 font-medium">
                  {m.isGuaranteed ? '100% Contractual Guarantee' : 'Bonus / Market Linked'}
                </span>
                <span className="rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 font-semibold">
                  0% GST
                </span>
              </div>
              <Link
                href={`/${lang}/${m.slug}`}
                className="mt-4 inline-flex items-center justify-between pt-3 border-t text-xs font-bold text-primary hover:underline"
              >
                <span>Open {m.name} Calculator</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
