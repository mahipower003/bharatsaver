'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowRight, CheckCircle2, CreditCard, ShieldCheck, Sparkles } from 'lucide-react';
import {
  YES_BANK_POP_CLUB_CONFIG,
  getPageContext,
  getYesPopClubVariant,
  trackYesPopClubEvent,
  type YesPopClubVariant,
} from '@/lib/campaigns/yes-bank-pop-club';

export interface YesBankPopClubBannerProps {
  layout?: 'horizontal' | 'compact' | 'full';
  slotId?: string;
}

function MiniCardVisual() {
  return (
    <div className="hidden sm:flex h-28 w-28 aspect-square shrink-0 items-center justify-center rounded-xl bg-slate-100/80 p-2 border border-slate-200/70">
      <img
        src="/images/yes-bank-pop-club-card.png"
        alt="YES BANK POP-CLUB RuPay Credit Card"
        width={96}
        height={96}
        loading="lazy"
        decoding="async"
        className="h-24 w-24 object-contain drop-shadow-sm"
      />
    </div>
  );
}

export function YesBankPopClubBanner({
  layout = 'horizontal',
  slotId = 'inline_default',
}: YesBankPopClubBannerProps) {
  const pathname = usePathname();
  const containerRef = useRef<HTMLElement>(null);
  const [variant, setVariant] = useState<YesPopClubVariant>('A');

  useEffect(() => {
    setVariant(getYesPopClubVariant());
  }, []);

  useEffect(() => {
    if (
      !YES_BANK_POP_CLUB_CONFIG.enabled ||
      !YES_BANK_POP_CLUB_CONFIG.placements.inlineBanner
    ) {
      return;
    }
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            const ctx = getPageContext(pathname);
            trackYesPopClubEvent('yes_popclub_banner_impression', {
              placement: 'inline',
              page_path: ctx.page_path,
              page_category: ctx.page_category,
              article_slug: ctx.article_slug,
              creative_variant: variant,
              dedupeKey: slotId,
            });
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [pathname, variant, slotId]);

  if (
    !YES_BANK_POP_CLUB_CONFIG.enabled ||
    !YES_BANK_POP_CLUB_CONFIG.placements.inlineBanner ||
    !getPageContext(pathname).isInlineBannerRelevant
  ) {
    return null;
  }

  const copy = YES_BANK_POP_CLUB_CONFIG.variants[variant];

  const handleClick = () => {
    const ctx = getPageContext(pathname);
    trackYesPopClubEvent('yes_popclub_banner_click', {
      placement: 'inline',
      page_path: ctx.page_path,
      page_category: ctx.page_category,
      article_slug: ctx.article_slug,
      creative_variant: variant,
    });
  };

  if (layout === 'compact') {
    return (
      <aside
        ref={containerRef}
        aria-label="YES BANK POP-CLUB Credit Card Promotion"
        className="my-6 min-h-[104px] rounded-2xl border border-blue-200/80 bg-gradient-to-r from-white to-blue-50/50 p-4 shadow-sm transition-shadow hover:shadow-md"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{YES_BANK_POP_CLUB_CONFIG.cardName}</span>
            </div>
            <p className="text-sm font-bold text-slate-900">{copy.headline}</p>
          </div>
          <a
            href={YES_BANK_POP_CLUB_CONFIG.referralUrl}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            onClick={handleClick}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-blue-800 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            <span>{copy.cta}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
        <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
          {YES_BANK_POP_CLUB_CONFIG.disclosure}
        </p>
      </aside>
    );
  }

  return (
    <aside
      ref={containerRef}
      aria-label="YES BANK POP-CLUB Credit Card Promotion"
      className="my-8 min-h-[168px] overflow-hidden rounded-2xl border border-blue-200/90 bg-gradient-to-br from-white via-slate-50/70 to-blue-50/70 p-5 sm:p-6 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <MiniCardVisual />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100/80 px-3 py-1 text-xs font-semibold text-blue-800">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{YES_BANK_POP_CLUB_CONFIG.cardName}</span>
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                {YES_BANK_POP_CLUB_CONFIG.offerBadge}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
              {copy.headline}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl">
              {YES_BANK_POP_CLUB_CONFIG.subtitle}
            </p>
          </div>
        </div>

        <a
          href={YES_BANK_POP_CLUB_CONFIG.referralUrl}
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          onClick={handleClick}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-800 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
        >
          <span>{copy.cta}</span>
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>

      <div className="mt-4 hidden sm:grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {YES_BANK_POP_CLUB_CONFIG.highlights.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200/80 bg-white/90 p-3 shadow-2xs"
          >
            <p className="text-base sm:text-lg font-extrabold text-blue-700">{item.value}</p>
            <p className="mt-0.5 text-xs font-semibold text-slate-800 leading-snug">{item.label}</p>
            <p className="mt-0.5 text-[11px] text-slate-500">{item.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-1 border-t border-slate-200/70 pt-3 text-[11px] leading-relaxed text-slate-500">
        <p>{YES_BANK_POP_CLUB_CONFIG.popcoinsNote}</p>
        <p>{YES_BANK_POP_CLUB_CONFIG.disclosure}</p>
        <p>{YES_BANK_POP_CLUB_CONFIG.vkycNote}</p>
      </div>
    </aside>
  );
}
