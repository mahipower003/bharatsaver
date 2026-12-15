'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CreditCard, X } from 'lucide-react';
import {
  YES_BANK_POP_CLUB_CONFIG,
  canShowStickyMobile,
  dismissStickyMobile,
  getPageContext,
  getYesPopClubVariant,
  isUserInteractingWithFormOrCalculator,
  markStickyMobileCtaClicked,
  trackYesPopClubEvent,
  type YesPopClubVariant,
} from '@/lib/campaigns/yes-bank-pop-club';

export function YesBankPopClubStickyMobile() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [variant, setVariant] = useState<YesPopClubVariant>('A');

  useEffect(() => {
    if (!YES_BANK_POP_CLUB_CONFIG.enabled || !YES_BANK_POP_CLUB_CONFIG.placements.stickyMobile) {
      return;
    }
    if (typeof window === 'undefined' || window.innerWidth >= 768) {
      return;
    }

    setVariant(getYesPopClubVariant());

    const handleScroll = () => {
      if (!canShowStickyMobile()) {
        setVisible(false);
        return;
      }
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const scrollPercent = (window.scrollY / docHeight) * 100;
      if (scrollPercent >= YES_BANK_POP_CLUB_CONFIG.frequency.stickyScrollPercent) {
        setVisible(true);
        const ctx = getPageContext(pathname);
        trackYesPopClubEvent('yes_popclub_sticky_impression', {
          placement: 'sticky',
          page_path: ctx.page_path,
          page_category: ctx.page_category,
          article_slug: ctx.article_slug,
          creative_variant: getYesPopClubVariant(),
          dedupeKey: 'sticky_mobile',
        });
      }
    };

    const handleFocusChange = () => {
      setIsTyping(isUserInteractingWithFormOrCalculator());
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('focusin', handleFocusChange);
    document.addEventListener('focusout', handleFocusChange);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('focusin', handleFocusChange);
      document.removeEventListener('focusout', handleFocusChange);
    };
  }, [pathname]);

  if (!visible || isTyping) return null;

  const handleDismiss = () => {
    dismissStickyMobile();
    setVisible(false);
  };

  const handleClick = () => {
    markStickyMobileCtaClicked();
    const ctx = getPageContext(pathname);
    trackYesPopClubEvent('yes_popclub_sticky_click', {
      placement: 'sticky',
      page_path: ctx.page_path,
      page_category: ctx.page_category,
      article_slug: ctx.article_slug,
      creative_variant: variant,
    });
    setVisible(false);
  };

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 md:hidden border-t border-slate-200 bg-white/95 backdrop-blur-sm px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(15,23,42,0.08)]"
      role="region"
      aria-label="YES BANK POP-CLUB Credit Card Promotion"
    >
      <div className="mx-auto flex max-w-md items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <CreditCard className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-900">
              {YES_BANK_POP_CLUB_CONFIG.cardName}
            </p>
            <p className="truncate text-[10px] text-slate-600">
              10% POPcoins · ₹0 Joining Fee · RuPay UPI
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <a
            href={YES_BANK_POP_CLUB_CONFIG.referralUrl}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            onClick={handleClick}
            className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {YES_BANK_POP_CLUB_CONFIG.sticky.ctaLabel}
          </a>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss YES BANK POP-CLUB banner"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
