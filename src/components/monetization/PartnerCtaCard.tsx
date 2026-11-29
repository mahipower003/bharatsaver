import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, ShieldCheck, TrendingUp } from 'lucide-react';
import type { Locale } from '@/lib/i18n-config';

type PartnerCtaVariant = 'term_and_sip' | 'retirement_sip' | 'direct_mf_demat';

type PartnerCtaCardProps = {
  lang: Locale;
  variant: PartnerCtaVariant;
};

export function PartnerCtaCard({ lang, variant }: PartnerCtaCardProps) {
  const termPartnerUrl = process.env.NEXT_PUBLIC_TERM_AFFILIATE_URL || '';
  const mfPartnerUrl = process.env.NEXT_PUBLIC_MF_AFFILIATE_URL || '';

  const isExternal = (url: string) => url.startsWith('http://') || url.startsWith('https://');

  const termHref = termPartnerUrl || `/${lang}/lic-term-insurance`;
  const mfHref = mfPartnerUrl || `/${lang}/mutual-fund-screener`;

  const copy = {
    term_and_sip: {
      title: 'Want Higher Protection + Better Returns Than a Bundled Policy?',
      subtitle:
        'Many Indian investors separate insurance from investing: buy a low-cost pure term plan for family cover, and invest the remaining premium into a Direct Mutual Fund SIP (0% distributor commission).',
      primaryLabel: 'Compare Pure Term Plans',
      secondaryLabel: 'Explore Direct Mutual Funds',
    },
    retirement_sip: {
      title: 'Next Step: Build Your Retirement Corpus With Zero-Commission Direct Funds',
      subtitle:
        'Saving even 1% in annual expense ratio by choosing Direct Mutual Funds over Regular plans can add lakhs to your 20-year retirement corpus.',
      primaryLabel: 'Screen Direct Mutual Funds',
      secondaryLabel: 'Check Term Cover Gap',
    },
    direct_mf_demat: {
      title: 'Cut Duplicate Fees: Consolidate Into Low-Cost Direct Index & Flexi-Cap Funds',
      subtitle:
        'If two funds overlap by 45%+, you are paying double expense ratios for the same Nifty 50 stocks. Review your holdings on a zero-commission Direct MF / Demat platform.',
      primaryLabel: 'Compare Direct Funds',
      secondaryLabel: 'Calculate SIP vs LIC Returns',
    },
  }[variant];

  const primaryHref = variant === 'term_and_sip' ? termHref : mfHref;
  const secondaryHref =
    variant === 'term_and_sip'
      ? mfHref
      : variant === 'retirement_sip'
        ? termHref
        : `/${lang}/lic-vs-sip-calculator`;

  return (
    <Card className="my-8 border-primary/25 bg-primary/5 print-hide">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
          {variant === 'term_and_sip' ? (
            <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
          ) : (
            <TrendingUp className="h-5 w-5 text-primary shrink-0" />
          )}
          {copy.title}
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed text-muted-foreground">
          {copy.subtitle}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-3">
          {isExternal(primaryHref) ? (
            <Button asChild>
              <a href={primaryHref} target="_blank" rel="noopener noreferrer sponsored">
                {copy.primaryLabel} <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
          ) : (
            <Button asChild>
              <Link href={primaryHref}>
                {copy.primaryLabel} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          )}

          {isExternal(secondaryHref) ? (
            <Button asChild variant="outline">
              <a href={secondaryHref} target="_blank" rel="noopener noreferrer sponsored">
                {copy.secondaryLabel}
              </a>
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link href={secondaryHref}>{copy.secondaryLabel}</Link>
            </Button>
          )}
        </div>

        <p className="text-[11px] text-muted-foreground leading-relaxed border-t pt-2.5">
          <strong>Disclosure:</strong> BharatSaver is an independent financial education platform, not a
          SEBI-registered investment adviser or IRDAI-licensed broker. Mutual fund investments are subject to market
          risks. Some external partner links may earn a referral fee at no extra cost to you.
        </p>
      </CardContent>
    </Card>
  );
}
