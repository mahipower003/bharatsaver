export type YesPopClubPlacement = 'popup' | 'inline' | 'sticky';
export type YesPopClubVariant = 'A' | 'B';

export type YesPopClubEventName =
  | 'yes_popclub_popup_impression'
  | 'yes_popclub_popup_close'
  | 'yes_popclub_popup_click'
  | 'yes_popclub_banner_impression'
  | 'yes_popclub_banner_click'
  | 'yes_popclub_sticky_impression'
  | 'yes_popclub_sticky_click';

export const YES_BANK_POP_CLUB_CONFIG = {
  campaignId: 'yes_popclub_dec_2026',
  cardName: 'YES BANK POP-CLUB Credit Card',
  offerBadge: 'Limited-time Lifetime Free offer',
  subtitle: 'Co-branded RuPay credit card with POPcoins rewards.',
  highlights: [
    { value: '10%', label: 'POPcoins on eligible online spends', sub: '10 POPcoins per ₹100' },
    { value: '2%', label: 'POPcoins on other eligible spends', sub: '2 POPcoins per ₹100' },
    { value: '₹0', label: 'Joining fee', sub: 'Limited-time offer' },
    { value: 'UPI', label: 'RuPay credit card support', sub: 'Scan & pay' },
  ],
  popcoinsNote:
    'The 10% and 2% figures represent POPcoins earned per rupee spent, not guaranteed cash cashback.',
  referralUrl: 'https://linkzip.in/8s1od1',
  enabled: true,
  placements: {
    popup: true,
    inlineBanner: true,
    stickyMobile: true,
  },
  frequency: {
    popupSuppressDays: 7,
    stickySuppressDays: 7,
    popupEngagementMs: 15000,
    popupScrollPercent: 40,
    stickyScrollPercent: 35,
  },
  variants: {
    A: {
      headline: 'Discover Rewards with YES BANK POP-CLUB',
      cta: 'Explore Card Benefits',
    },
    B: {
      headline: 'Your Next Credit Card Could Reward Your Everyday Spends',
      cta: 'Check Card Details',
    },
  },
  popup: {
    headline: 'Looking for a Credit Card with Great Rewards?',
    supportingCopy:
      'Explore the YES BANK POP-CLUB Credit Card and discover rewards on eligible online and everyday spends.',
    benefits: [
      'Rewards on eligible online transactions.',
      'RuPay credit card with UPI functionality.',
      "Explore the card's joining and annual fee conditions.",
      'Subject to bank eligibility and approval.',
    ],
    ctaLabel: 'Explore YES BANK POP-CLUB',
  },
  sticky: {
    text: 'Explore YES BANK POP-CLUB',
    ctaLabel: 'View Card',
  },
  disclosure:
    "Credit card approval is subject to YES BANK's eligibility and underwriting criteria. Affiliate link: BharatSaver may earn a commission if you apply and meet the campaign conditions.",
  vkycNote:
    "Complete your vKYC through the referral journey to remain eligible under the publisher campaign conditions. Final card approval and activation are subject to YES BANK's terms.",
} as const;

const STORAGE_KEYS = {
  popupDismissedAt: 'bs_yes_popclub_popup_dismissed_at',
  popupClicked: 'bs_yes_popclub_popup_clicked',
  popupSessionShown: 'bs_yes_popclub_popup_session_shown',
  stickyDismissedAt: 'bs_yes_popclub_sticky_dismissed_at',
  stickyClicked: 'bs_yes_popclub_sticky_clicked',
  abVariant: 'bs_yes_popclub_ab_variant',
} as const;

const memoryStorage = new Map<string, string>();
const trackedImpressions = new Set<string>();

function safeGetLocal(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Fallback to in-memory storage when browser storage is restricted
  }
  return memoryStorage.get(key) ?? null;
}

function safeSetLocal(key: string, value: string): void {
  memoryStorage.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage errors
  }
}

function safeGetSession(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage.getItem(key);
    }
  } catch {
    // Fallback to in-memory storage
  }
  return memoryStorage.get(`session:${key}`) ?? null;
}

function safeSetSession(key: string, value: string): void {
  memoryStorage.set(`session:${key}`, value);
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage errors
  }
}

function isWithinSuppressionWindow(timestampStr: string | null, days: number): boolean {
  if (!timestampStr) return false;
  const ts = Number.parseInt(timestampStr, 10);
  if (Number.isNaN(ts)) return false;
  const elapsedDays = (Date.now() - ts) / (1000 * 60 * 60 * 24);
  return elapsedDays < days;
}

export function canShowPopup(): boolean {
  if (!YES_BANK_POP_CLUB_CONFIG.enabled || !YES_BANK_POP_CLUB_CONFIG.placements.popup) {
    return false;
  }
  if (safeGetLocal(STORAGE_KEYS.popupClicked) === 'true') return false;
  if (safeGetSession(STORAGE_KEYS.popupSessionShown) === 'true') return false;
  if (
    isWithinSuppressionWindow(
      safeGetLocal(STORAGE_KEYS.popupDismissedAt),
      YES_BANK_POP_CLUB_CONFIG.frequency.popupSuppressDays
    )
  ) {
    return false;
  }
  return true;
}

export function markPopupShownSession(): void {
  safeSetSession(STORAGE_KEYS.popupSessionShown, 'true');
}

export function dismissPopup(): void {
  safeSetLocal(STORAGE_KEYS.popupDismissedAt, String(Date.now()));
  safeSetSession(STORAGE_KEYS.popupSessionShown, 'true');
}

export function markPopupCtaClicked(): void {
  safeSetLocal(STORAGE_KEYS.popupClicked, 'true');
  safeSetSession(STORAGE_KEYS.popupSessionShown, 'true');
}

export function canShowStickyMobile(): boolean {
  if (!YES_BANK_POP_CLUB_CONFIG.enabled || !YES_BANK_POP_CLUB_CONFIG.placements.stickyMobile) {
    return false;
  }
  if (safeGetLocal(STORAGE_KEYS.stickyClicked) === 'true') return false;
  if (
    isWithinSuppressionWindow(
      safeGetLocal(STORAGE_KEYS.stickyDismissedAt),
      YES_BANK_POP_CLUB_CONFIG.frequency.stickySuppressDays
    )
  ) {
    return false;
  }
  return true;
}

export function dismissStickyMobile(): void {
  safeSetLocal(STORAGE_KEYS.stickyDismissedAt, String(Date.now()));
}

export function markStickyMobileCtaClicked(): void {
  safeSetLocal(STORAGE_KEYS.stickyClicked, 'true');
}

export function getYesPopClubVariant(): YesPopClubVariant {
  const existing = safeGetSession(STORAGE_KEYS.abVariant);
  if (existing === 'A' || existing === 'B') return existing;
  const assigned: YesPopClubVariant = Math.random() < 0.5 ? 'A' : 'B';
  safeSetSession(STORAGE_KEYS.abVariant, assigned);
  return assigned;
}

export function getDeviceCategory(): 'desktop' | 'tablet' | 'mobile' {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

export function getPageContext(pathname: string): {
  page_path: string;
  page_category: string;
  article_slug?: string;
  isInlineBannerRelevant: boolean;
} {
  const cleanPath = pathname || '/';
  const segments = cleanPath.split('/').filter(Boolean);
  // Strip locale prefix if present (en, hi, mr, ta, te)
  const slug = segments.length > 1 ? segments.slice(1).join('/') : segments[0] || '';

  if (slug.includes('credit-card') || slug.includes('card')) {
    return {
      page_path: cleanPath,
      page_category: 'credit_cards',
      article_slug: slug || undefined,
      isInlineBannerRelevant: true,
    };
  }
  if (
    slug.includes('tax') ||
    slug.includes('sip') ||
    slug.includes('mutual-fund') ||
    slug.includes('swp') ||
    slug.includes('fd') ||
    slug.includes('rd') ||
    slug.includes('ppf') ||
    slug.includes('nps') ||
    slug.includes('epf') ||
    slug.includes('ssy') ||
    slug.includes('loan') ||
    slug.includes('emi') ||
    slug.includes('lic') ||
    slug.includes('calculator')
  ) {
    return {
      page_path: cleanPath,
      page_category: 'personal_finance_and_calculators',
      article_slug: slug || undefined,
      isInlineBannerRelevant: true,
    };
  }
  if (slug.includes('blog') || slug.includes('guides') || slug.includes('guide')) {
    return {
      page_path: cleanPath,
      page_category: 'guides',
      article_slug: slug || undefined,
      isInlineBannerRelevant: true,
    };
  }

  const excludedSlugs = ['privacy', 'terms', 'disclaimer', 'contact', 'about'];
  const isExcluded = excludedSlugs.some((ex) => slug.includes(ex));

  return {
    page_path: cleanPath,
    page_category: 'general',
    article_slug: slug || undefined,
    isInlineBannerRelevant: Boolean(slug) && !isExcluded,
  };
}

export function isUserInteractingWithFormOrCalculator(): boolean {
  if (typeof document === 'undefined') return false;
  const active = document.activeElement;
  if (!active) return false;
  const tag = active.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') {
    return true;
  }
  if (active.getAttribute('contenteditable') === 'true') {
    return true;
  }
  return false;
}

export function trackYesPopClubEvent(
  eventName: YesPopClubEventName,
  params: {
    placement: YesPopClubPlacement;
    page_path: string;
    page_category: string;
    article_slug?: string;
    creative_variant: YesPopClubVariant;
    dedupeKey?: string;
  }
): void {
  if (typeof window === 'undefined') return;

  if (params.dedupeKey) {
    const key = `${eventName}:${params.dedupeKey}:${params.page_path}`;
    if (trackedImpressions.has(key)) return;
    trackedImpressions.add(key);
  }

  const payload = {
    event: eventName,
    placement: params.placement,
    page_path: params.page_path,
    page_category: params.page_category,
    ...(params.article_slug ? { article_slug: params.article_slug } : {}),
    device_category: getDeviceCategory(),
    creative_variant: params.creative_variant,
    campaign_id: YES_BANK_POP_CLUB_CONFIG.campaignId,
  };

  const w = window as unknown as {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  };

  if (Array.isArray(w.dataLayer)) {
    w.dataLayer.push(payload);
  }
  if (typeof w.gtag === 'function') {
    w.gtag('event', eventName, payload);
  }
}
