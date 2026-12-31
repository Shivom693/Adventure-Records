import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useOffer } from '../context/OfferContext';

/**
 * Monochrome square modal listing the exact New Year 2027 offer terms.
 */
const OfferTermsModal = () => {
  const { offer, showOfferTerms, closeOfferTerms } = useOffer();

  useEffect(() => {
    if (!showOfferTerms) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeOfferTerms();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showOfferTerms, closeOfferTerms]);

  if (!showOfferTerms) return null;

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60"
      onClick={closeOfferTerms}
      role="dialog"
      aria-modal="true"
      aria-labelledby="offer-terms-title"
    >
      <div
        className="w-full max-w-lg rounded-none border border-black/25 dark:border-white/25 bg-white dark:bg-[#0d0d0d] text-[#0a0a0a] dark:text-white p-6 sm:p-8 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-black/15 dark:border-white/15 pb-4">
          <div>
            <p className="editorial-eyebrow">New Year 2027</p>
            <h2
              id="offer-terms-title"
              className="font-heading font-black text-xl tracking-tight mt-1"
            >
              Offer terms
            </h2>
          </div>
          <button
            type="button"
            onClick={closeOfferTerms}
            aria-label="Close offer terms"
            className="editorial-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ul className="space-y-3 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed list-disc pl-5">
          <li>
            <strong>Offer window:</strong> 31 December 2026 to {offer.endTimeLabel || '7 January 2027, 23:59:59 IST'} (India Standard Time, +05:30).
          </li>
          <li>
            <strong>Limit:</strong> {offer.freeReleasesPerAccount || 1} free release per account (Single, EP, or Album). Both new and existing accounts with a verified email address are eligible.
          </li>
          <li>
            <strong>Submission timing:</strong> Only releases submitted during the offer window qualify. Drafts started during the window but submitted after it ends are charged at regular pricing.
          </li>
          <li>
            <strong>Review required:</strong> Free releases go through the same content policy and copyright checks as paid releases. Submitting a free release does not skip review or guarantee approval.
          </li>
          <li>
            <strong>Changes &amp; end:</strong> This offer may be modified or stopped at any time. After the offer ends, regular one-time pricing applies (Single ₹100, EP ₹500, Album ₹1,000). This is a one-time promotional window, not a subscription or auto-debit.
          </li>
        </ul>

        <div className="pt-2 flex justify-end border-t border-black/10 dark:border-white/10">
          <button
            type="button"
            onClick={closeOfferTerms}
            className="btn-secondary text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default OfferTermsModal;
