'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { CheckCircle2, CreditCard, ExternalLink, X } from 'lucide-react';
import {
  YES_BANK_POP_CLUB_CONFIG,
  canShowPopup,
  dismissPopup,
  getPageContext,
  getYesPopClubVariant,
  isUserInteractingWithFormOrCalculator,
  markPopupCtaClicked,
  markPopupShownSession,
  trackYesPopClubEvent,
  type YesPopClubVariant,
} from '@/lib/campaigns/yes-bank-pop-club';

export function YesBankPopClubExitPopup() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [variant, setVariant] = useState<YesPopClubVariant>('A');
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const engagedRef = useRef(false);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    dismissPopup();
    const ctx = getPageContext(pathname);
    trackYesPopClubEvent('yes_popclub_popup_close', {
      placement: 'popup',
      page_path: ctx.page_path,
      page_category: ctx.page_category,
      article_slug: ctx.article_slug,
      creative_variant: variant,
    });
    if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
      previousFocusRef.current.focus();
    }
  }, [pathname, variant]);

  const handleCtaClick = useCallback(() => {
    markPopupCtaClicked();
    const ctx = getPageContext(pathname);
    trackYesPopClubEvent('yes_popclub_popup_click', {
      placement: 'popup',
      page_path: ctx.page_path,
      page_category: ctx.page_category,
      article_slug: ctx.article_slug,
      creative_variant: variant,
    });
    setIsOpen(false);
  }, [pathname, variant]);

  useEffect(() => {
    if (!YES_BANK_POP_CLUB_CONFIG.enabled || !YES_BANK_POP_CLUB_CONFIG.placements.popup) {
      return;
    }
    if (typeof window === 'undefined' || window.innerWidth < 1024) {
      return;
    }

    setVariant(getYesPopClubVariant());
    engagedRef.current = false;

    const timer = window.setTimeout(() => {
      engagedRef.current = true;
    }, YES_BANK_POP_CLUB_CONFIG.frequency.popupEngagementMs);

    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const scrollPercent = (window.scrollY / docHeight) * 100;
      if (scrollPercent >= YES_BANK_POP_CLUB_CONFIG.frequency.popupScrollPercent) {
        engagedRef.current = true;
      }
    };

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY > 12) return;
      if (window.innerWidth < 1024) return;
      if (!engagedRef.current) return;
      if (isUserInteractingWithFormOrCalculator()) return;
      if (!canShowPopup()) return;

      previousFocusRef.current = document.activeElement as HTMLElement | null;
      markPopupShownSession();
      setIsOpen(true);

      const ctx = getPageContext(pathname);
      trackYesPopClubEvent('yes_popclub_popup_impression', {
        placement: 'popup',
        page_path: ctx.page_path,
        page_category: ctx.page_category,
        article_slug: ctx.article_slug,
        creative_variant: getYesPopClubVariant(),
        dedupeKey: 'exit_popup',
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 hidden lg:flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4 motion-reduce:transition-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="yes-popclub-popup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl text-slate-900 motion-reduce:animate-none"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={handleClose}
          aria-label="Close YES BANK POP-CLUB popup"
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-start gap-4 pr-6">
          <div className="hidden sm:flex shrink-0 items-center justify-center rounded-xl bg-slate-50 p-2 border border-slate-200/80">
            <img
              src="/images/yes-bank-pop-club-card.png"
              alt="YES BANK POP-CLUB RuPay Credit Card"
              width={88}
              height={88}
              loading="lazy"
              decoding="async"
              className="h-22 w-22 object-contain drop-shadow-sm"
            />
          </div>
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <CreditCard className="h-3.5 w-3.5" />
              <span>Featured Credit Card</span>
            </div>

            <h2 id="yes-popclub-popup-title" className="text-xl font-bold tracking-tight text-slate-900">
              {YES_BANK_POP_CLUB_CONFIG.popup.headline}
            </h2>

            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {YES_BANK_POP_CLUB_CONFIG.popup.supportingCopy}
            </p>
          </div>
        </div>

        <ul className="mt-4 grid grid-cols-2 gap-2.5">
          {YES_BANK_POP_CLUB_CONFIG.highlights.map((item) => (
            <li
              key={item.label}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5"
            >
              <p className="text-base font-extrabold text-blue-700">{item.value}</p>
              <p className="text-xs font-semibold text-slate-800 leading-snug">{item.label}</p>
              <p className="text-[11px] text-slate-500">{item.sub}</p>
            </li>
          ))}
        </ul>

        <div className="mt-6">
          <a
            href={YES_BANK_POP_CLUB_CONFIG.referralUrl}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            onClick={handleCtaClick}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            <span>{YES_BANK_POP_CLUB_CONFIG.popup.ctaLabel}</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-500">
          <p>{YES_BANK_POP_CLUB_CONFIG.disclosure}</p>
          <p>{YES_BANK_POP_CLUB_CONFIG.vkycNote}</p>
        </div>
      </div>
    </div>
  );
}
