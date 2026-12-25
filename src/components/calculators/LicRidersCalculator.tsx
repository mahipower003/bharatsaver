'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, ShieldAlert, ShieldPlus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

// Illustrative pricing assumption only: PWB rider cost ≈ 4.5% of base annual premium.
// This is NOT a GST rate (individual life rider GST is 0% from 22 Sep 2025).
const PWB_ILLUSTRATIVE_ANNUAL_RATE = 0.045;

interface RiderSpec {
  id: string;
  name: string;
  uin: string;
  isHealthCategory: boolean;
  maxSaCap: number;
  approxRatePer1000: number; // illustrative annual cost per ₹1,000 rider SA
  attachedTo: string;
  payoutSummary: string;
}

const OFFICIAL_RIDERS: RiderSpec[] = [
  {
    id: 'addb',
    name: "LIC's Accidental Death & Disability Benefit (AD&DB) Rider",
    uin: '512B209V02',
    isHealthCategory: false,
    maxSaCap: 10000000,
    approxRatePer1000: 1.0,
    attachedTo: 'Non-linked Endowment / Money Back / Whole Life',
    payoutSummary: '100% Rider SA on accidental death; OR 10-yr monthly installments (Rider SA / 120) + future base premium waiver on permanent disability',
  },
  {
    id: 'ab',
    name: "LIC's Accident Benefit Rider",
    uin: '512B203V03',
    isHealthCategory: false,
    maxSaCap: 10000000,
    approxRatePer1000: 0.55,
    attachedTo: 'Term plans (954, 876, 875, 887) & Savings plans (mutually exclusive with AD&DB)',
    payoutSummary: 'Additional 100% Rider SA lump sum on accidental death within 180 days of accident (cover up to age 70)',
  },
  {
    id: 'linked_adb',
    name: "LIC's Linked Accidental Death Benefit Rider",
    uin: '512A211V02',
    isHealthCategory: false,
    maxSaCap: 10000000,
    approxRatePer1000: 0.4,
    attachedTo: 'Active ULIPs (SIIP 752, Nivesh Plus 749, Index Plus 873, Protection Plus 886)',
    payoutSummary: '₹0.40 per ₹1,000 Rider SA p.a. deducted monthly via unit cancellation; pays extra Rider SA on accidental death',
  },
  {
    id: 'new_term',
    name: "LIC's New Term Assurance Rider",
    uin: '512B210V02',
    isHealthCategory: false,
    maxSaCap: 2500000,
    approxRatePer1000: 3.2,
    attachedTo: 'Endowment / Money Back / Whole Life (at inception only)',
    payoutSummary: 'Extra pure death cover (₹1L to ₹25L, ≤ Base SA) payable on death from any cause during term (max 35 yrs / age 75)',
  },
  {
    id: 'pwb',
    name: "LIC's Premium Waiver Benefit (PWB) Rider",
    uin: '512B204V04',
    isHealthCategory: false,
    maxSaCap: 0, // scales off base annual premium
    approxRatePer1000: 0,
    attachedTo: 'Child policies (Amritbaal 774, Child Money Back 732, Jeevan Tarun 734) on Proposer life',
    payoutSummary: 'Waives all future base policy premiums if the parent/proposer dies, keeping child payouts & bonuses intact',
  },
  {
    id: 'ci_health',
    name: "LIC's Critical Illness Health Rider",
    uin: '512B227V01',
    isHealthCategory: true,
    maxSaCap: 2500000,
    approxRatePer1000: 3.8,
    attachedTo: 'Eligible non-linked policies at inception',
    payoutSummary: '100% Rider SA fixed lump sum upon first diagnosis of 15 listed major critical illnesses (90-day wait, 30-day survival)',
  },
  {
    id: 'female_ci',
    name: "LIC's Female Critical Illness Benefit Rider",
    uin: '512B226V01',
    isHealthCategory: true,
    maxSaCap: 2500000,
    approxRatePer1000: 2.6,
    attachedTo: 'Female-focused plans (e.g., Bima Lakshmi Plan 881)',
    payoutSummary: 'Fixed lump-sum protection against listed female-specific cancers, autoimmune & maternity/congenital complications',
  },
];

function formatInr(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function LicRidersCalculator() {
  const [baseSa, setBaseSa] = useState<number>(1500000);
  const [baseAnnualPremium, setBaseAnnualPremium] = useState<number>(72000);
  const [selectedIds, setSelectedIds] = useState<string[]>(['addb', 'new_term']);

  const toggleRider = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      // AD&DB and AB cannot be held simultaneously on the same base policy
      let next = [...prev, id];
      if (id === 'addb') next = next.filter((x) => x !== 'ab');
      if (id === 'ab') next = next.filter((x) => x !== 'addb');
      return next;
    });
  };

  const result = useMemo(() => {
    const nonHealthCap = Math.round(baseAnnualPremium * 0.3); // IRDAI 30% cap
    const healthCap = Math.round(baseAnnualPremium * 1.0); // IRDAI 100% cap

    let estNonHealthPrem = 0;
    let estHealthPrem = 0;
    let extraNaturalDeathCover = 0;
    let extraAccidentOnlyCover = 0;
    let ciLumpSumCover = 0;

    const breakdown = OFFICIAL_RIDERS.filter((r) => selectedIds.includes(r.id)).map((r) => {
      const eligibleSa = r.maxSaCap > 0 ? Math.min(baseSa, r.maxSaCap) : 0;
      const estPrem =
        r.id === 'pwb'
          ? Math.round(baseAnnualPremium * PWB_ILLUSTRATIVE_ANNUAL_RATE)
          : Math.round((eligibleSa / 1000) * r.approxRatePer1000);

      if (r.isHealthCategory) {
        estHealthPrem += estPrem;
        ciLumpSumCover += eligibleSa;
      } else {
        estNonHealthPrem += estPrem;
        if (r.id === 'new_term') extraNaturalDeathCover += eligibleSa;
        if (r.id === 'addb' || r.id === 'ab' || r.id === 'linked_adb') extraAccidentOnlyCover += eligibleSa;
      }

      return { ...r, eligibleSa, estPrem };
    });

    return {
      nonHealthCap,
      healthCap,
      estNonHealthPrem,
      estHealthPrem,
      nonHealthWithinCap: estNonHealthPrem <= nonHealthCap,
      healthWithinCap: estHealthPrem <= healthCap,
      totalNaturalDeathPayout: baseSa + extraNaturalDeathCover,
      totalAccidentalDeathPayout: baseSa + extraNaturalDeathCover + extraAccidentOnlyCover,
      ciLumpSumCover,
      breakdown,
    };
  }, [baseSa, baseAnnualPremium, selectedIds]);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
            <ShieldPlus className="h-5 w-5 text-primary shrink-0" />
            LIC Official 7-Rider Eligibility, 30% Cap &amp; Benefit Simulator
          </CardTitle>
          <CardDescription>
            Select riders to check max eligible Rider Sum Assured, IRDAI 30% / 100% premium cap rules, and combined payout with 0% GST.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <Label htmlFor="rd-sa" className="font-semibold">Base Policy Basic Sum Assured (₹)</Label>
                <span className="text-sm font-bold text-primary">{formatInr(baseSa)}</span>
              </div>
              <Input
                id="rd-sa"
                type="number"
                min={100000}
                step={100000}
                value={baseSa}
                onChange={(e) => setBaseSa(Number(e.target.value) || 500000)}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <Label htmlFor="rd-prem" className="font-semibold">Base Policy Annual Premium (₹)</Label>
                <span className="text-sm font-bold text-primary">{formatInr(baseAnnualPremium)}/yr</span>
              </div>
              <Input
                id="rd-prem"
                type="number"
                min={5000}
                step={5000}
                value={baseAnnualPremium}
                onChange={(e) => setBaseAnnualPremium(Number(e.target.value) || 25000)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="font-semibold">Toggle Official Active LIC Riders (AD&amp;DB and AB are mutually exclusive)</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {OFFICIAL_RIDERS.map((r) => {
                const active = selectedIds.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => toggleRider(r.id)}
                    className={`text-left rounded-xl border p-3 transition-all ${
                      active
                        ? 'border-primary bg-primary/10 shadow-sm'
                        : 'border-border bg-card hover:border-primary/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-foreground">{r.name}</span>
                      <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                        {r.uin}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2">{r.payoutSummary}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-emerald-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg sm:text-xl">Combined Protection &amp; IRDAI Cap Verification</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl bg-primary/10 border border-primary/20 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">Natural Death Cover</p>
              <p className="text-lg sm:text-2xl font-extrabold text-primary mt-1">
                {formatInr(result.totalNaturalDeathPayout)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Base + Term Rider</p>
            </div>
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-blue-800 dark:text-blue-300">Accidental Death Cover</p>
              <p className="text-lg sm:text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">
                {formatInr(result.totalAccidentalDeathPayout)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Includes Accident Rider</p>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">Non-Health Rider Cap (30%)</p>
              <p className="text-base sm:text-lg font-extrabold text-emerald-700 dark:text-emerald-400 mt-1 flex items-center justify-center gap-1">
                {result.nonHealthWithinCap ? <CheckCircle2 className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4 text-amber-600" />}
                ~{formatInr(result.estNonHealthPrem)} / {formatInr(result.nonHealthCap)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {result.nonHealthWithinCap ? 'Passes 30% base premium cap' : 'Exceeds 30% cap — lower rider SA'}
              </p>
            </div>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 border p-3.5">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">Health/CI Rider Cap (100%)</p>
              <p className="text-base sm:text-lg font-extrabold text-foreground mt-1">
                ~{formatInr(result.estHealthPrem)} / {formatInr(result.healthCap)}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">CI Cover: {formatInr(result.ciLumpSumCover)}</p>
            </div>
          </div>

          {result.breakdown.length > 0 && (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="font-bold">Selected Rider &amp; UIN</TableHead>
                    <TableHead className="text-right font-bold">Max Eligible Rider SA</TableHead>
                    <TableHead className="text-right font-bold">Indicative Rider Cost (0% GST)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.breakdown.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">
                        {b.name} <span className="font-mono text-xs text-muted-foreground">({b.uin})</span>
                      </TableCell>
                      <TableCell className="text-right">
                        {b.id === 'pwb' ? 'Waives Base Premiums' : formatInr(b.eligibleSa)}
                      </TableCell>
                      <TableCell className="text-right font-bold text-primary">~{formatInr(b.estPrem)}/yr</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
