import type { Metadata } from "next";
import Link from "next/link";
import { i18nConfig, type Locale } from "@/lib/i18n-config";
import { getDictionary } from "@/lib/dictionaries";
import { CalculatorPageLayout } from "@/components/layout/CalculatorPageLayout";
import { ArticleSectionsRenderer } from "@/components/layout/ArticleSectionsRenderer";
import { buildAlternates, buildOpenGraph, buildTwitterCard, buildLocaleRobots } from '@/lib/seo';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, CheckCircle, Globe } from "lucide-react";

export async function generateStaticParams() {
  return i18nConfig.locales.map((locale) => ({ lang: locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/nri-lic-policy-guide`;
  const dict = (
    await import(`@/dictionaries/${lang}/nri-lic-policy-guide.json`).catch(
      () => import("@/dictionaries/en/nri-lic-policy-guide.json")
    )
  ).default;
  const ogImageUrl = `${siteUrl}/images/lic-surrender-value-calculator.png`;



  return {
    title: dict.meta_title,
    description: dict.meta_description,
    robots: buildLocaleRobots(lang, '/nri-lic-policy-guide'),
    alternates: buildAlternates(lang, "/nri-lic-policy-guide"),
    openGraph: buildOpenGraph(lang, "/nri-lic-policy-guide", dict.og_title, dict.og_description, ogImageUrl),
    twitter: buildTwitterCard(dict.og_title, dict.og_description, ogImageUrl),
      };
}

export default async function NriLicPolicyGuidePage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const dict = (
    await import(`@/dictionaries/${lang}/nri-lic-policy-guide.json`).catch(
      () => import("@/dictionaries/en/nri-lic-policy-guide.json")
    )
  ).default;
  const siteUrl = process.env.SITE_URL || "https://bharatsaver.com";
  const pageUrl = `${siteUrl}/${lang}/nri-lic-policy-guide`;

  

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    headline: dict.meta_title,
    description: dict.meta_description,
    inLanguage: lang,
    author: { "@type": "Person", name: "Mahesh Chaube", url: `${siteUrl}/${lang}/author/mahesh-chaube` },
    publisher: { "@type": "Organization", name: "BharatSaver", logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` } },
    datePublished: "2026-11-29",
    dateModified: "2026-12-24",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />

    <CalculatorPageLayout
      lang={lang}
      dictionary={dictionary}
      pageDict={dict}
      h1={dict.h1}
      description={dict.hero_subtitle}
      lastUpdated="December 2026"
      calculator={
        <Card className="shadow-lg border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Globe className="h-5 w-5 text-primary" />
              {dict.comparison.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {dict.comparison.headers.map((h: string) => (
                      <TableHead key={h} className="font-semibold">
                        {h}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dict.comparison.rows.map((row: string[], idx: number) => (
                    <TableRow key={idx}>
                      {row.map((cell: string, cIdx: number) => (
                        <TableCell key={cIdx} className={cIdx === 0 ? "font-medium" : ""}>
                          {cell}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      }
      faqs={dict.faqs}
      faqTitle={(dict as any).faq_title || "NRI LIC Policyholder FAQs"}
      pageUrl={pageUrl}
    >
      <div className="mt-8 space-y-6 print-hide">
        <ArticleSectionsRenderer sections={(dict as any).sections} sources={(dict as any).sources} lang={lang} />
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>US &amp; UK Tax Residents: Check Local Reporting Rules</AlertTitle>
          <AlertDescription>
            Even when an LIC maturity payout is 100% tax-free in India under Section 10(10D), US tax residents (IRS) and
            UK residents may need to report foreign endowment cash-value growth. Always check your local filing rules
            before continuing a low-IRR policy.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <CheckCircle className="h-5 w-5 text-primary" />
              NRI Surrender &amp; Maturity Document Checklist
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-muted-foreground">
            <ul className="list-disc pl-5 space-y-2">
              <li>Original LIC Policy Bond + signed <strong>Form 5074</strong> (Surrender) or <strong>Form 3825</strong> (Maturity Discharge)</li>
              <li>Self-attested Passport copy (with visa / OCI / PIO stamp) &amp; overseas address proof</li>
              <li>Cancelled <strong>NRO or NRE cheque</strong> with your name printed for NEFT credit</li>
              <li>PAN card copy + <strong>Tax Residency Certificate (TRC) &amp; Form 10F</strong> if claiming DTAA relief on taxable payouts</li>
            </ul>
            <div className="pt-3 flex flex-wrap gap-3">
              <Link href={`/${lang}/lic-surrender-value-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
                Calculate Surrender Value →
              </Link>
              <Link href={`/${lang}/lic-irr-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
                Check Policy IRR % →
              </Link>
              <Link href={`/${lang}/lic-maturity-calculator`} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
                Calculate Maturity Amount →
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </CalculatorPageLayout>
      </>
  );
}
