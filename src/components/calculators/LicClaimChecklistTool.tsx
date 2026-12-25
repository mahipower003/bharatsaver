'use client';

import { useMemo, useState } from 'react';
import { CheckSquare, Clock, FileCheck2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type ClaimType = 'maturity' | 'survival' | 'death_non_early' | 'death_early' | 'death_accident';
type TitleStatus = 'valid_nominee' | 'minor_nominee' | 'no_nominee' | 'assigned_loan';

function formatInr(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function LicClaimChecklistTool() {
  const [claimType, setClaimType] = useState<ClaimType>('maturity');
  const [titleStatus, setTitleStatus] = useState<TitleStatus>('valid_nominee');
  const [claimAmount, setClaimAmount] = useState<number>(1000000);
  const [delayDaysPastDeadline, setDelayDaysPastDeadline] = useState<number>(0);

  const checklist = useMemo(() => {
    const docs: string[] = [];
    let statutoryDays = 15;

    if (claimType === 'maturity') {
      docs.push('Form No. 3825 (Maturity Discharge Voucher) signed across ₹1 revenue stamp with witness signature');
      docs.push('Original Policy Bond (if lost, Indemnity Bond Form 3815 + KYC)');
      docs.push('NEFT Mandate Form + Cancelled Cheque leaf (with printed policyholder name & IFSC) or Bank Passbook copy');
      docs.push('Self-attested PAN Card & Aadhaar / Passport address proof');
      statutoryDays = 15;
    } else if (claimType === 'survival') {
      docs.push('NEFT Mandate + Cancelled Cheque (if not already active in LIC customer portal)');
      docs.push('Original Policy Bond verification (only if survival installment ≥ branch threshold or bank details changed)');
      docs.push('Discharge Form 5180 (where requested by servicing branch)');
      statutoryDays = 15;
    } else {
      docs.push('Form No. 3783 / 3783A (Claimant’s Statement by Registered Nominee / Legal Heir)');
      docs.push('Certified Original Death Certificate issued by Municipal Corporation / Registrar of Births & Deaths');
      docs.push('Original Policy Bond');
      docs.push('Claimant KYC: Self-attested PAN, Aadhaar/Passport & NEFT Mandate + Cancelled Cheque with claimant name printed');
      statutoryDays = 15;

      if (claimType === 'death_early') {
        docs.push('Form No. 3784 (Medical Attendant’s Certificate — cause & history of last illness)');
        docs.push('Form No. 3816 (Hospital Treatment Certificate with indoor case papers / discharge/death summary)');
        docs.push('Form No. 3785 (Employer’s Certificate of leave/medical records, if deceased was salaried)');
        docs.push('Form No. 3801 (Certificate of Identity & Burial/Cremation by respectable person)');
        statutoryDays = 45; // IRDAI investigation window (30d inquiry + 15d settlement)
      }

      if (claimType === 'death_accident') {
        docs.push('Certified copies of Police FIR, Panchnama / Inquest Report & Final Police Investigation Report');
        docs.push('Post-Mortem Report (PMR) & Viscera/Chemical report (if conducted) proving accidental cause within 180 days');
        docs.push('Driving Licence copy (if insured was driving at time of road accident)');
        statutoryDays = 45;
      }
    }

    if (titleStatus === 'minor_nominee') {
      docs.push('Appointee KYC & Signature (Section 39 appointee named on bond receives claim on behalf of minor nominee)');
      docs.push('Minor’s Birth Certificate / School Age Proof');
    } else if (titleStatus === 'no_nominee') {
      docs.push('Form No. 3806 (Declaration regarding Legal Heirs) / Registered Will / Succession Certificate or Letter of Administration per branch claim-amount waiver slab');
    } else if (titleStatus === 'assigned_loan') {
      docs.push('Loan Closure NOC & Re-Assignment endorsement (Section 38) from the assignee Bank / LIC HFL, OR direct settlement mandate to assignee lender');
    }

    // IRDAI Protection of Policyholders' Interests: Penal interest at Bank Rate + 2% (~8.75% p.a.) for insurer delay beyond statutory timeline
    const penalAnnualRate = 0.0875;
    const estPenalInterest =
      delayDaysPastDeadline > 0
        ? Math.round(claimAmount * penalAnnualRate * (delayDaysPastDeadline / 365))
        : 0;

    return { docs, statutoryDays, estPenalInterest };
  }, [claimType, titleStatus, claimAmount, delayDaysPastDeadline]);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-primary shrink-0" />
            Interactive LIC Claim Document &amp; Nomination Checklist Generator
          </CardTitle>
          <CardDescription>
            Select your claim category and nomination status to generate exact official LIC Form numbers &amp; IRDAI turnaround deadlines.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label className="font-semibold">1. Select Claim Type</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {(
                [
                  ['maturity', 'Maturity Claim'],
                  ['survival', 'Money-Back / Survival'],
                  ['death_non_early', 'Death (>3 Yrs Old)'],
                  ['death_early', 'Early Death (<3 Yrs)'],
                  ['death_accident', 'Accidental / AD&DB'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setClaimType(id)}
                  className={`min-h-[40px] rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                    claimType === id ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-muted'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="font-semibold">2. Nomination / Policy Title Status (Section 39 / 38)</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {(
                [
                  ['valid_nominee', 'Adult Nominee Registered'],
                  ['minor_nominee', 'Minor Nominee (Appointee)'],
                  ['no_nominee', 'Open Title / No Nominee'],
                  ['assigned_loan', 'Assigned to Bank / Loan'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTitleStatus(id)}
                  className={`min-h-[38px] rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                    titleStatus === id ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-muted'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="space-y-1.5">
              <Label htmlFor="clm-amt" className="font-semibold">Claim Amount (₹ — for Delay Interest Check)</Label>
              <Input
                id="clm-amt"
                type="number"
                min={50000}
                step={50000}
                value={claimAmount}
                onChange={(e) => setClaimAmount(Number(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="clm-delay" className="font-semibold">
                Days Delayed Past All Docs Submitted (0 if on time)
              </Label>
              <Input
                id="clm-delay"
                type="number"
                min={0}
                max={1000}
                value={delayDaysPastDeadline}
                onChange={(e) => setDelayDaysPastDeadline(Math.max(0, Number(e.target.value) || 0))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-emerald-500/20">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-emerald-600" />
              Required LIC Forms &amp; Document Packet ({checklist.docs.length} Items)
            </CardTitle>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
              <Clock className="h-3.5 w-3.5" />
              IRDAI Turnaround Limit: {checklist.statutoryDays} Days
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-2.5">
            {checklist.docs.map((doc, idx) => (
              <li key={idx} className="flex items-start gap-2.5 rounded-lg border bg-muted/30 p-3 text-xs sm:text-sm">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-bold text-primary">
                  {idx + 1}
                </span>
                <span className="leading-relaxed text-foreground">{doc}</span>
              </li>
            ))}
          </ul>

          {checklist.estPenalInterest > 0 && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs sm:text-sm">
              <strong>IRDAI Delayed-Claim Interest Protection:</strong> For a {delayDaysPastDeadline}-day insurer delay after final document receipt, IRDAI regulations mandate penal interest at <strong>Bank Rate + 2% (~8.75% p.a.)</strong> ≈ <strong>{formatInr(checklist.estPenalInterest)}</strong> automatically payable on top of your claim!
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
