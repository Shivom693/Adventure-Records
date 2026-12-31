import React from 'react';
import { useOffer } from '../context/OfferContext';

/**
 * Monochrome top announcement banner for the active New Year 2027 offer.
 * Hidden automatically when offer is disabled or past OFFER_END (server clock).
 */
const OfferBanner = () => {
  const { offer, openOfferTerms } = useOffer();

  if (!offer?.isActive) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="New Year offer announcement"
      className="relative z-[60] w-full rounded-none border-b border-black/20 dark:border-white/20 bg-zinc-100 dark:bg-[#111111] text-[#0a0a0a] dark:text-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs leading-snug">
        <span className="font-medium">
          {offer.bannerText ||
            'New Year offer: your first release is free until 7 January 2027. After that, regular pricing applies.'}
        </span>
        <button
          type="button"
          onClick={openOfferTerms}
          className="underline font-semibold whitespace-nowrap hover:opacity-75 transition-opacity cursor-pointer"
        >
          Offer terms
        </button>
      </div>
    </div>
  );
};

export default OfferBanner;
