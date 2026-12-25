'use client';

import { useMemo, useState } from 'react';
import { AlertOctagon, Scale, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const FRAUD_FLAGS = [
  'Caller claims to be from "IRDAI / RBI / LIC Head Office Bonus Release Cell"',
  'Promises "Unclaimed Bonus / Agent Commission Refund / Fund Value" if you buy one new policy or pay a fee',
  'Asks you to surrender an old LIC policy and transfer money to another company/account for "double return"',
  'Sends a WhatsApp payment link, personal UPI ID, or asks for OTP / Customer Portal password',
];

export function LicGrievanceFraudTool() {
  const [daysSinceComplaint, setDaysSinceComplaint] = useState<number>(20);
  const [disputeAmount, setDisputeAmount] = useState<number>(800000);
  const [checkedFlags, setCheckedFlags] = useState<number[]>([0]);

  const toggleFlag = (idx: number) => {
    setCheckedFlags((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
  };

  const status = useMemo(() => {
    const ombudsmanEligible = disputeAmount <= 5000000; // ₹50 Lakh Ombudsman award ceiling
    let stageTitle = 'Stage 1: File Written Complaint with Branch GRO & LIC Integrated Grievance Portal';
    let stageAdvice =
      'Log your complaint on LIC’s online Grievance Redressal Portal (or via registered email to Branch Manager / GRO) to obtain an official Token Number. Insurers must acknowledge within 3 days and resolve within 14–15 days.';

    if (daysSinceComplaint >= 15 && daysSinceComplaint < 30) {
      stageTitle = 'Stage 2 (15+ Days Unresolved): Escalate to Divisional CRM & IRDAI Bima Bharosa';
      stageAdvice =
        '15 days have passed! Escalate immediately to LIC Divisional Manager (CRM) AND register your token on IRDAI Bima Bharosa (bimabharosa.irdai.gov.in or Toll-Free 155255 / 1800-4254-732).';
    } else if (daysSinceComplaint >= 30) {
      stageTitle = ombudsmanEligible
        ? 'Stage 3 (30+ Days or Unsatisfactory Reply): File Free Insurance Ombudsman Complaint!'
        : 'Stage 3 (Dispute > ₹50 Lakh): Consumer Commission / Civil Jurisdiction';
      stageAdvice = ombudsmanEligible
        ? 'Because 30 days have elapsed since your written representation to LIC (and your claim is ≤ ₹50 Lakh), you can file directly online at cioins.co.in before your regional Insurance Ombudsman — ₹0 court fee and no lawyer required!'
        : 'Insurance Ombudsman monetary award jurisdiction is capped at ₹50,00,000. For disputes above ₹50 Lakh, escalate via IRDAI Bima Bharosa and the District/State/National Consumer Disputes Redressal Commission.';
    }

    return { ombudsmanEligible, stageTitle, stageAdvice };
  }, [daysSinceComplaint, disputeAmount]);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
            <Scale className="h-5 w-5 text-primary shrink-0" />
            LIC Grievance Escalation &amp; Spurious-Call Fraud Verifier
          </CardTitle>
          <CardDescription>
            Check your exact statutory escalation route (GRO → Bima Bharosa → ₹50L Insurance Ombudsman) &amp; verify suspicious phone calls.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="grv-days" className="font-semibold">Days Elapsed Since Written LIC Complaint</Label>
              <Input
                id="grv-days"
                type="number"
                min={0}
                max={365}
                value={daysSinceComplaint}
                onChange={(e) => setDaysSinceComplaint(Math.max(0, Number(e.target.value) || 0))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="grv-amt" className="font-semibold">Disputed Claim / Compensation Amount (₹)</Label>
              <Input
                id="grv-amt"
                type="number"
                min={10000}
                step={50000}
                value={disputeAmount}
                onChange={(e) => setDisputeAmount(Math.max(0, Number(e.target.value) || 0))}
              />
            </div>
          </div>

          <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-1.5">
            <p className="text-sm font-bold text-primary flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              {status.stageTitle}
            </p>
            <p className="text-xs sm:text-sm text-foreground leading-relaxed">{status.stageAdvice}</p>
          </div>

          {/* Spurious Call Checker */}
          <div className="rounded-xl border bg-muted/30 p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <AlertOctagon className="h-4 w-4 text-destructive" />
              Received a Phone Call About Your LIC Policy? Tick Any Matching Signs:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FRAUD_FLAGS.map((txt, idx) => {
                const on = checkedFlags.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleFlag(idx)}
                    className={`text-left rounded-lg border p-2.5 text-xs transition-all ${
                      on
                        ? 'border-destructive bg-destructive/10 font-semibold text-foreground'
                        : 'border-border bg-background text-muted-foreground'
                    }`}
                  >
                    {on ? '⚠️ ' : '☐ '}
                    {txt}
                  </button>
                );
              })}
            </div>
            {checkedFlags.length > 0 && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs font-medium text-destructive">
                <span className="font-bold flex items-center gap-1 mb-0.5">
                  <ShieldAlert className="h-4 w-4" /> 100% Spurious / Scam Call Detected ({checkedFlags.length} Red Flag{checkedFlags.length > 1 ? 's' : ''})!
                </span>
                Hang up immediately. Neither IRDAI nor LIC Central Office EVER calls policyholders offering special bonus releases, commission refunds, or asking you to surrender an existing policy. Report the number to <code>spuriouscalls@licindia.com</code> and Cybercrime Helpline <strong>1930</strong>.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
