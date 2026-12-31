import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useOffer } from '../context/OfferContext';

const BANNER_DISMISSED_KEY = 'ar_ny2027_banner_dismissed';

function readBannerDismissed() {
  try {
    return typeof window !== 'undefined' && window.sessionStorage.getItem(BANNER_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

function writeBannerDismissed() {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(BANNER_DISMISSED_KEY, '1');
    }
  } catch {
    // Ignore storage errors (private mode / blocked storage)
  }
}

/**
 * Full-width inverted monochrome top announcement bar (non-sticky; scrolls with page).
 * Styled via `.offer-announcement-bar` in index.css so Light Mode is strictly black bg / white text
 * and Dark Mode is strictly white bg / black text.
 */
const OfferBanner = () => {
  const { offer, openOfferTerms } = useOffer();
  const [dismissed, setDismissed] = useState(readBannerDismissed);

  useEffect(() => {
    setDismissed(readBannerDismissed());
  }, []);

  if (!offer?.isActive || dismissed) {
    return null;
  }

  const endDateUpper = String(offer.endDateLabel || '7 January 2027').toUpperCase();

  const handleDismiss = () => {
    writeBannerDismissed();
    setDismissed(true);
  };

  return (
    <div
      role="region"
      aria-label="New Year offer announcement"
      className="offer-announcement-bar relative z-[60] w-full rounded-none"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        <div className="flex-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
          <span className="text-[12px] font-semibold uppercase tracking-[0.1em] leading-snug">
            FIRST RELEASE FREE UNTIL {endDateUpper}
          </span>
          <button
            type="button"
            onClick={openOfferTerms}
            className="text-[12px] font-medium underline underline-offset-2 whitespace-nowrap hover:opacity-75 transition-opacity cursor-pointer"
          >
            See details
          </button>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss announcement bar"
          title="Dismiss"
          className="offer-bar-close w-7 h-7 rounded-none shrink-0 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default OfferBanner;
