import Link from 'next/link';
import {
  ArrowRight,
  Coins,
  FileSpreadsheet,
  GraduationCap,
  HeartHandshake,
  Landmark,
  Layers,
  LineChart,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  Umbrella,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { calculators } from '@/data/calculators';
import type { Locale } from '@/lib/i18n-config';
import {
  PRODUCT_GROUPS,
  getTaxonomyForSlug,
  type ProductGroupDefinition,
} from '@/lib/product-groups';

const GROUP_ICONS: Record<ProductGroupDefinition['iconName'], typeof ShieldCheck> = {
  ShieldCheck,
  Coins,
  HeartHandshake,
  Umbrella,
  TrendingUp,
  LineChart,
  GraduationCap,
  Stethoscope,
  FileSpreadsheet,
  Landmark,
  Layers,
};

const SECTION_COPY: Record<
  Locale,
  {
    licHeading: string;
    licSubheading: string;
    otherHeading: string;
    viewsLabel: string;
    plansLabel: string;
  }
> = {
  en: {
    licHeading: 'Browse LIC Plans & Calculators by Product Type',
    licSubheading:
      'Explore every active and legacy LIC policy organized by official product category — Endowment, Money Back, Whole Life, Term, Pension/Annuity, ULIP, Child, Micro & Health, and Servicing tools.',
    otherHeading: 'Government Schemes, Post Office, Mutual Funds & Tax Hubs',
    viewsLabel: 'View All',
    plansLabel: 'tools',
  },
  hi: {
    licHeading: 'प्रोडक्ट प्रकार के अनुसार LIC प्लान्स और कैलकुलेटर चुनें',
    licSubheading:
      'सभी सक्रिय और पुराने LIC प्लान्स को उनकी आधिकारिक श्रेणी के अनुसार देखें — एंडोमेंट, मनी बैक, होल लाइफ, टर्म, पेंशन, ULIP, चाइल्ड, माइक्रो/हेल्थ और सर्विसिंग टूल्स।',
    otherHeading: 'पोस्ट ऑफिस, सरकारी योजनाएँ, म्यूचुअल फंड और टैक्स हब',
    viewsLabel: 'सभी देखें',
    plansLabel: 'टूल्स',
  },
  mr: {
    licHeading: 'उत्पादन प्रकारानुसार LIC योजना आणि कॅल्क्युलेटर निवडा',
    licSubheading:
      'सर्व सक्रिय व जुन्या LIC पॉलिसी अधिकृत प्रकारानुसार पहा — एंडोमेंट, मनी बॅक, होल लाइफ, टर्म, पेन्शन, ULIP, चाइल्ड, मायक्रो/आरोग्य आणि सर्व्हिसिंग साधने.',
    otherHeading: 'पोस्ट ऑफिस, सरकारी योजना, म्युच्युअल फंड आणि टॅक्स विभाग',
    viewsLabel: 'सर्व पहा',
    plansLabel: 'साधने',
  },
  ta: {
    licHeading: 'திட்ட வகையின் அடிப்படையில் LIC கால்குலேட்டர்களைத் தேர்ந்தெடுக்கவும்',
    licSubheading:
      'அனைத்து LIC பாலிசிகளும் அதிகாரப்பூர்வ வகை வாரியாக — எண்டோவ்மென்ட், மணி பேக், முழு ஆயுள், டெர்ம், பென்ஷன், ULIP, குழந்தைகள், மைக்ரோ/மருத்துவம் & சேவை வழிகாட்டிகள்.',
    otherHeading: 'தபால் நிலையம், அரசுத் திட்டங்கள், மியூச்சுவல் ஃபண்ட் & வரி பிரிவுகள்',
    viewsLabel: 'அனைத்தும் காண்க',
    plansLabel: 'கருவிகள்',
  },
  te: {
    licHeading: 'ప్రొడక్ట్ రకం ఆధారంగా LIC ప్లాన్లు & కాలిక్యులేటర్లను చూడండి',
    licSubheading:
      'అన్ని యాక్టివ్ మరియు పాత LIC పాలసీలు అధికారిక విభాగాల వారీగా — ఎండోమెంట్, మనీ బ్యాక్, హోల్ లైఫ్, టర్మ్, పెన్షన్, ULIP, చైల్డ్, మైక్రో/హెల్త్ & సర్వీసింగ్ టూల్స్.',
    otherHeading: 'పోస్ట్ ఆఫీస్, ప్రభుత్వ పథకాలు, మ్యూచువల్ ఫండ్స్ & ట్యాక్స్ హబ్‌లు',
    viewsLabel: 'అన్నీ చూడండి',
    plansLabel: 'టూల్స్',
  },
};

export function ProductCategoryHubs({ lang }: { lang: Locale }) {
  const copy = SECTION_COPY[lang] || SECTION_COPY.en;

  const licGroups = PRODUCT_GROUPS.filter(
    (g) => g.isLicProductType || g.id === 'lic-servicing-bonus-tax-guides'
  );
  const nonLicGroups = PRODUCT_GROUPS.filter(
    (g) => !g.isLicProductType && g.id !== 'lic-servicing-bonus-tax-guides'
  );

  const renderGroupCard = (grp: ProductGroupDefinition, previewCount: number) => {
    const grpCopy = grp.copy[lang] || grp.copy.en;
    const Icon = GROUP_ICONS[grp.iconName] || ShieldCheck;
    const members = calculators
      .filter((c) => getTaxonomyForSlug(c.slug)?.groups.includes(grp.id))
      .sort((a, b) => {
        const aPri = getTaxonomyForSlug(a.slug)?.primaryGroup === grp.id ? 0 : 1;
        const bPri = getTaxonomyForSlug(b.slug)?.primaryGroup === grp.id ? 0 : 1;
        return aPri - bPri;
      });

    return (
      <Card
        key={grp.id}
        className="flex flex-col border-muted/80 hover:border-primary/40 transition-all hover:shadow-md rounded-xl bg-card"
      >
        <CardContent className="p-5 flex flex-col flex-grow">
          <div className="flex items-start justify-between gap-3 mb-2.5">
            <Link
              href={`/${lang}/category/${grp.id}`}
              className="flex items-center gap-2.5 group"
            >
              <div className="rounded-lg bg-primary/10 p-2 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                {grpCopy.shortName}
              </h3>
            </Link>
            <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
              {members.length} {copy.plansLabel}
            </span>
          </div>

          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-3.5">
            {grpCopy.intro}
          </p>

          <ul className="space-y-1.5 mb-4 flex-grow">
            {members.slice(0, previewCount).map((m) => (
              <li key={m.slug} className="text-xs truncate">
                <Link
                  href={`/${lang}/${m.slug}`}
                  className="text-foreground/90 hover:text-primary hover:underline transition-colors"
                >
                  • {m.title}
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href={`/${lang}/category/${grp.id}`}
            className="inline-flex items-center justify-between pt-3 border-t border-muted/60 text-xs font-bold text-primary hover:underline"
          >
            <span>
              {copy.viewsLabel} ({members.length})
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardContent>
      </Card>
    );
  };

  return (
    <section className="w-full py-12 bg-secondary/15 border-b border-border/50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="max-w-3xl mx-auto text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight font-headline text-foreground">
            {copy.licHeading}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-muted-foreground leading-relaxed">
            {copy.licSubheading}
          </p>
        </div>

        {/* 9 LIC Product-Type & Servicing Hubs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          {licGroups.map((grp) => renderGroupCard(grp, 4))}
        </div>

        {/* 2 Non-LIC Hubs (Post Office / Govt Schemes + Mutual Funds / Tax / Loans) */}
        <div className="mt-6">
          <h3 className="text-lg sm:text-xl font-bold text-foreground mb-4 text-center sm:text-left">
            {copy.otherHeading}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {nonLicGroups.map((grp) => renderGroupCard(grp, 5))}
          </div>
        </div>
      </div>
    </section>
  );
}
