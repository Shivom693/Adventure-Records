import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useOffer } from '../context/OfferContext';
import { useCookieConsent } from '../context/CookieConsentContext';
import { useAuth } from '../context/AuthContext';

const POPUP_DISMISSED_KEY = 'ar_ny2027_popup_dismissed';
const POPUP_DELAY_MS = 1500;
const ALLOWED_PATHS = new Set(['/', '/pricing']);

function readPopupDismissed() {
  try {
    return typeof window !== 'undefined' && window.sessionStorage.getItem(POPUP_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

function writePopupDismissed() {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(POPUP_DISMISSED_KEY, '1');
    }
  } catch {
    // Ignore storage errors (private mode / blocked storage)
  }
}

/**
 * Deferred client-side New Year 2027 offer modal.
 * - Renders ONLY on `/` and `/pricing` (never login/signup/dashboard/admin/legal).
 * - Never included in prerendered HTML / initial LCP.
 * - Shown once per session after cookie banner closes (+ 1.5s delay).
 * - Suppressed when offer is inactive/ended or user already claimed their free release.
 * - Implements focus trap, Escape close, overlay close, body scroll lock, focus return.
 */
const NewYearOfferModal = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { offer } = useOffer();
  const { showBanner, showSettings } = useCookieConsent();
  const { user } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef(null);
  const primaryBtnRef = useRef(null);
  const prevFocusRef = useRef(null);

  const isAllowedRoute = ALLOWED_PATHS.has(pathname);
  const alreadyClaimed = Boolean(
    offer?.userStatus?.authenticated && offer?.userStatus?.reason === 'ALREADY_USED'
  );
  const canShowPopup =
    typeof window !== 'undefined' &&
    isAllowedRoute &&
    Boolean(offer?.isActive) &&
    !alreadyClaimed &&
    !showBanner &&
    !showSettings &&
    !readPopupDismissed();

  // Wait ~1.5s after cookie banner closes before opening (once per session)
  useEffect(() => {
    if (!canShowPopup || isOpen) return;
    const timer = window.setTimeout(() => {
      if (!readPopupDismissed()) {
        prevFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setIsOpen(true);
      }
    }, POPUP_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [canShowPopup, isOpen]);

  // Close immediately if user navigates to a disallowed route or offer becomes inactive
  useEffect(() => {
    if (isOpen && (!isAllowedRoute || !offer?.isActive || alreadyClaimed)) {
      setIsOpen(false);
    }
  }, [isOpen, isAllowedRoute, offer?.isActive, alreadyClaimed]);

  // Lock page scroll, trap focus, handle Escape, and restore focus on close
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus primary CTA cleanly inside dialog
    const focusTimer = window.setTimeout(() => {
      primaryBtnRef.current?.focus();
    }, 10);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        writePopupDismissed();
        setIsOpen(false);
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === 'function') {
        prevFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const endDate = offer.endDateLabel || '7 January 2027';

  const handleClose = () => {
    writePopupDismissed();
    setIsOpen(false);
  };

  const handleClaim = () => {
    writePopupDismissed();
    setIsOpen(false);
    navigate(user ? '/upload' : '/signup');
  };

  return (
    <div
      className="fixed inset-0 z-[10001] flex items-center justify-center p-4 bg-black/50"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ny-offer-modal-title"
    >
      <div
        ref={dialogRef}
        className="w-full max-w-md rounded-none border border-black dark:border-white bg-white dark:bg-[#0d0d0d] text-[#0a0a0a] dark:text-white p-6 sm:p-8 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-black/15 dark:border-white/15 pb-4">
          <div className="space-y-1.5">
            <p className="editorial-eyebrow">NEW YEAR OFFER</p>
            <h2
              id="ny-offer-modal-title"
              className="font-heading font-black text-2xl sm:text-3xl tracking-tight leading-tight"
            >
              First release free
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close New Year offer popup"
            className="editorial-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
          Until {endDate}. One free release per account.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            ref={primaryBtnRef}
            type="button"
            onClick={handleClaim}
            className="btn-primary flex-1 text-xs uppercase tracking-wider"
          >
            Release for free
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="btn-secondary flex-1 text-xs uppercase tracking-wider"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewYearOfferModal;
