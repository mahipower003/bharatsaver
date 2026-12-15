import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, TrendingUp, ShieldCheck, UserCheck, Banknote } from 'lucide-react';
import type { Locale } from '@/lib/i18n-config';
import type { Dictionary } from '@/lib/types';

const stats = [
  { icon: TrendingUp, key: 'high_roi' },
  { icon: ShieldCheck, key: 'tax_saved' },
  { icon: UserCheck, key: 'retirement_ready' },
  { icon: Banknote, key: 'loan_emi' },
];

const topCalculators = [
  { href: 'lic-surrender-value-calculator', title: 'LIC Surrender Value Calculator', desc: 'Get GSV, SSV & net payout instantly' },
  { href: 'lic-jeevan-labh-calculator', title: 'LIC Jeevan Labh Calculator', desc: 'Plan 936 & 736 premium & bonus' },
  { href: 'lic-jeevan-anand-calculator', title: 'LIC Jeevan Anand Calculator', desc: 'Plan 915 & 715 maturity & cover' },
  { href: 'lic-maturity-calculator', title: 'LIC Maturity Calculator', desc: 'Calculate maturity + bonus for any plan' },
  { href: 'apy-calculator', title: 'APY Calculator', desc: 'Atal Pension Yojana monthly chart' },
  { href: 'retirement-corpus-calculator', title: 'Retirement Corpus Calculator', desc: 'Inflation-adjusted retirement target' },
];

type HeroProps = {
  lang: Locale;
  dictionary: Dictionary['home']['hero'];
}

export function Hero({ lang, dictionary }: HeroProps) {
  return (
    <section className="w-full bg-background py-8 sm:py-12 lg:py-16">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12">
          <div className="space-y-4 sm:space-y-6">
            <h1 className="font-headline text-3xl font-bold tracking-tight sm:text-5xl md:text-5xl lg:text-6xl leading-tight">
              {dictionary.title}
            </h1>
            <p className="max-w-xl text-muted-foreground text-base md:text-lg leading-relaxed">
              {dictionary.subtitle}
            </p>
            <div className="flex flex-col items-center gap-3 sm:flex-row pt-1">
              <Button asChild size="lg" className="w-full sm:w-auto font-bold shadow-md bg-primary hover:bg-primary/90 text-primary-foreground">
                <Link href={`/${lang}/lic-surrender-value-calculator`}>LIC Surrender Value Calculator</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto font-bold border-primary text-primary hover:bg-primary/10">
                <Link href={`/${lang}/calculators`}>
                  {dictionary.cta_secondary} <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Explore by Goal · Verified against RBI, PFRDA & LIC rules
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Calculate LIC Benefits', href: '#lic-insurance' },
                  { label: 'Save Tax', href: '#tax-savings' },
                  { label: 'Plan Retirement', href: '#pension-retirement' },
                  { label: 'Compare Investments', href: '#mutual-funds' },
                  { label: 'Manage Loans', href: '#loans-credit' },
                ].map((goal) => (
                  <a
                    key={goal.href}
                    href={goal.href}
                    className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground hover:border-primary hover:text-primary transition-colors"
                  >
                    {goal.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="relative hidden md:block">
            <Card className="overflow-hidden rounded-2xl border-2 shadow-xl bg-card">
              <Image
                src="/images/Bharat-saver-home-page-top.png"
                alt="Illustration of an Indian family planning their finances together, with icons representing savings and growth."
                width={960}
                height={640}
                className="h-auto w-full object-cover"
                priority
                fetchPriority="high"
                data-ai-hint="family finance"
              />
            </Card>
          </div>
        </div>

        {/* Most Popular Calculators — Above-the-Fold Quick Access */}
        <div className="mt-8 sm:mt-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg sm:text-xl font-bold text-foreground">Most Popular Calculators</h2>
            <Link href={`/${lang}/calculators`} className="text-sm font-semibold text-primary hover:underline flex items-center gap-1">
              All Calculators <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {topCalculators.map((calc) => (
              <Link
                key={calc.href}
                href={`/${lang}/${calc.href}`}
                className="group block rounded-xl border bg-card p-4 transition-all hover:border-primary/50 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-sm sm:text-base text-foreground group-hover:text-primary transition-colors">
                    {calc.title}
                  </h3>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all mt-0.5" />
                </div>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{calc.desc}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Feature & High Returns Cards with Generous Free Space */}
        <div className="mt-16 sm:mt-20">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <Card key={stat.key} className="transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-muted/80 hover:border-primary/40 rounded-xl bg-card">
                <CardContent className="p-6 sm:p-7 flex flex-col justify-between h-full">
                  <div className="flex items-start gap-4">
                    <div className="rounded-xl bg-primary/10 p-3 shrink-0 text-primary mt-0.5">
                      <stat.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="pt-0.5">
                      <h3 className="text-base font-bold text-foreground leading-snug">
                        {dictionary.stats[stat.key as keyof typeof dictionary.stats].title}
                      </h3>
                      <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                        {dictionary.stats[stat.key as keyof typeof dictionary.stats].description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
