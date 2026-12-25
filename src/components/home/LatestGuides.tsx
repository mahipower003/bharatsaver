import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import type { Dictionary } from '@/lib/types';
import type { Locale } from '@/lib/i18n-config';
import { ArrowRight, BookOpen, Clock, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';

type LatestGuidesProps = {
  lang: Locale;
  dictionary: Dictionary['home']['latest_guides'];
};

export function LatestGuides({ lang, dictionary }: LatestGuidesProps) {
  const guides = [
    {
      title: "LIC Plan Comparison Tool: 936 vs 915 vs 914 vs 920 vs 933",
      subtitle: "Compare LIC's top endowment, whole-life, and money-back plans side-by-side on PPT, bonus slabs, survival payouts, and tax-free IRR.",
      link: `/${lang}/lic-plan-comparison`,
      image: '/images/lic-maturity-calculator.png',
      alt: 'LIC Plan Comparison Tool 2026',
      category: "LIC Plan Comparison",
      readTime: "6 min read"
    },
    {
      title: "LIC IRR / XIRR Return Calculator & Surrender Decision",
      subtitle: "Find the true annualised return of your LIC policy after GST and bonuses — and compare continuing vs Paid-Up vs surrendering.",
      link: `/${lang}/lic-irr-calculator`,
      image: '/images/lic-maturity-calculator.png',
      alt: 'LIC IRR and XIRR Return Calculator',
      category: "Return Analysis",
      readTime: "5 min read"
    },
    {
      title: "NRI LIC Policy Guide 2026: NRE/NRO & Section 195 TDS",
      subtitle: "How NRIs can pay premiums, claim Section 10(10D) or DTAA Form 10F relief, and submit Form 5074 for maturity or surrender.",
      link: `/${lang}/nri-lic-policy-guide`,
      image: '/images/lic-surrender-value-calculator.png',
      alt: 'NRI LIC Policy Guide 2026',
      category: "NRI Guide",
      readTime: "7 min read"
    },
    {
      title: "SCSS 8.2% Guide & Quarterly Interest Calculator (Up to ₹30L)",
      subtitle: "Check quarterly payout dates (31 Mar, 30 Jun, 30 Sep, 31 Dec), 3-year extension, Form 15H, and premature closure rules.",
      link: `/${lang}/scss-calculator`,
      image: '/images/Bharat-saver-home-page-top.png',
      alt: 'Senior Citizen Savings Scheme SCSS 8.2 percent guide',
      category: "Post Office & Seniors",
      readTime: "5 min read"
    },
    {
      title: "EPF + EPS (8.25%) Split & ₹2.5 Lakh Tax Cap Explained",
      subtitle: "Understand how your employer's 12% splits into 8.33% EPS (statutory ceiling ₹2,083/month from 17 Sep 2026; was ₹1,250/month at the old ₹15,000 wage ceiling) and 3.67% EPF, plus monthly EPS pension math.",
      link: `/${lang}/epf-calculator`,
      image: '/images/calculate-ppf-online.png',
      alt: 'EPF and EPS 8.25 percent calculator guide',
      category: "Salaried Retirement",
      readTime: "6 min read"
    },
    {
      title: "PPF (7.1% EEE) vs NPS 2026: Corpus & 80CCD(2) Comparison",
      subtitle: "Compare 15-year tax-free PPF blocks against NPS Tier-I (60% lump sum + 40% annuity) and New Regime Section 80CCD(2) tax breaks.",
      link: `/${lang}/ppf-vs-nps-calculator`,
      image: '/images/calculate-ppf-online.png',
      alt: 'PPF vs NPS 2026 retirement comparison',
      category: "Tax & Retirement",
      readTime: "6 min read"
    },
  ];

  return (
    <section className="w-full py-20 bg-secondary/30 border-t">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider mb-2">
              <BookOpen className="h-4 w-4" />
              <span>Knowledge Center</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline text-foreground">
              {dictionary?.title || "Latest Financial Guides & Policy Insights"}
            </h2>
            <p className="mt-2 text-muted-foreground text-base max-w-2xl">
              Research-backed guides, worked actuarial examples, and step-by-step tutorials to help you optimize your insurance and investment portfolio.
            </p>
          </div>
          <Button asChild variant="outline" className="hidden md:flex gap-2 mt-4 md:mt-0 font-bold border-primary text-primary hover:bg-primary hover:text-primary-foreground">
            <Link href={`/${lang}/guides`}>
              <span>Explore All Guides</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {guides.map((guide, index) => (
            <Link key={index} href={guide.link} className="group flex flex-col h-full">
              <Card className="h-full flex flex-col transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1.5 overflow-hidden border-muted/80 hover:border-primary/40 bg-card">
                {/* Image Container with Aspect Ratio and Proper Scaling */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <Image
                    src={guide.image}
                    alt={guide.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Card Content with Generous Padding & Spacing */}
                <CardContent className="p-6 flex flex-col flex-grow">
                  {/* Category Pill & Read Time Meta Row */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-primary/10 text-primary text-[11px] font-bold tracking-wide">
                      <Tag className="h-3 w-3" />
                      <span>{guide.category}</span>
                    </span>
                    <div className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{guide.readTime}</span>
                    </div>
                  </div>

                  {/* Title with Generous Free Space Above & Below */}
                  <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug mb-3">
                    {guide.title}
                  </h3>

                  {/* Description */}
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3 mb-6 flex-grow">
                    {guide.subtitle}
                  </p>

                  {/* Footer Link Button */}
                  <div className="flex items-center justify-between text-primary text-xs font-bold pt-3 border-t border-muted/60 mt-auto">
                    <span>{dictionary?.read_guide || "Read Full Article"}</span>
                    <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center md:hidden">
          <Button asChild className="w-full bg-primary text-primary-foreground font-bold">
            <Link href={`/${lang}/guides`}>
              <span>Explore All Guides & Articles</span>
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
