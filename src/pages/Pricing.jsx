import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import PricingCardsGrid from '../components/PricingCardsGrid';
import { useOffer } from '../context/OfferContext';

const faqs = [
  {
    question: "Do I keep 100% of my music royalties?",
    answer: "Yes. Adventure Records takes 0% commission on streams and sales. Every rupee from Spotify, Apple Music, and other stores goes into your account balance."
  },
  {
    question: "Are these one-time payments per release?",
    answer: "Yes. Pay once per release (₹100 Single, ₹500 EP, ₹1,000 Album) with zero monthly or yearly renewal fees."
  },
  {
    question: "Are ISRC and UPC codes included?",
    answer: "Yes. We assign official UPC barcodes and ISRC track codes for every release at no extra cost."
  },
  {
    question: "How long does delivery take?",
    answer: "Once payment and release details are checked, tracks go to major streaming platforms within 24 to 48 hours."
  }
];

const Pricing = () => {
  const [openFaq, setOpenFaq] = useState(null);
  const { offer, openOfferTerms } = useOffer();
  const isOfferActive = Boolean(offer?.isActive);

  const breadcrumbs = [
    { name: 'Home', url: 'https://adventurerecords.web.app/' },
    { name: 'Pricing', url: 'https://adventurerecords.web.app/pricing' }
  ];

  return (
    <div className="relative pt-12 pb-24 overflow-x-hidden min-h-screen bg-transparent text-[#0a0a0a] dark:text-white font-outfit">

      <SeoHead
        title="Music Distribution Pricing | Single ₹100, EP ₹500, Album ₹1,000 | Adventure Records"
        description="One-time music distribution pricing: Single ₹100, EP ₹500, Album ₹1,000. Free ISRC and UPC codes, zero annual fees, and 100% royalties."
        canonicalUrl="https://adventurerecords.web.app/pricing"
        breadcrumbs={breadcrumbs}
      />

      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 text-left sm:text-center space-y-3">
        <p className="editorial-eyebrow">
          01 / One-Time Payment Per Release
        </p>
        <h1 className="font-heading font-black text-4xl sm:text-6xl text-[#0a0a0a] dark:text-white tracking-tight">
          Distribution Pricing
        </h1>
        <p className="text-zinc-700 dark:text-zinc-200 text-lg sm:text-xl font-medium max-w-xl sm:mx-auto">
          Pay once per release. Keep 100% of royalties.
        </p>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm max-w-2xl sm:mx-auto leading-relaxed">
          No annual subscription fees or percentage cuts.
        </p>
      </section>

      {/* Highlighted Pricing Cards Grid */}
      <section className="py-10 mb-16 border-y border-black/15 dark:border-white/15 bg-black/[0.025] dark:bg-white/[0.025]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PricingCardsGrid ctaTarget="/upload" />
        </div>
      </section>

      {/* Simple Pricing Breakdown Table */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="minimal-card p-8 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-black/15 dark:border-white/15 pb-4">
            <div className="space-y-1">
              <p className="editorial-eyebrow">02 / Pricing Summary</p>
              <h2 className="text-[#0a0a0a] dark:text-white font-extrabold text-lg sm:text-xl">
                Pay once per release
              </h2>
            </div>
            <span className="editorial-tag">
              0% Commission
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-black/15 dark:bg-white/15 border border-black/15 dark:border-white/15">
            <div className="p-5 bg-white dark:bg-[#141414] space-y-1">
              <p className="font-heading font-black text-3xl text-[#0a0a0a] dark:text-white flex items-baseline gap-2">
                {isOfferActive ? (
                  <>
                    <span>Free</span>
                    <span className="text-base text-zinc-500 line-through">₹100</span>
                  </>
                ) : '₹100'}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 font-bold">Single Release</p>
            </div>
            <div className="p-5 bg-zinc-100 dark:bg-[#1c1c1c] space-y-2">
              <span className="editorial-tag">Popular</span>
              <p className="font-heading font-black text-3xl text-[#0a0a0a] dark:text-white flex items-baseline gap-2">
                {isOfferActive ? (
                  <>
                    <span>Free</span>
                    <span className="text-base text-zinc-500 line-through">₹500</span>
                  </>
                ) : '₹500'}
              </p>
              <p className="text-xs text-[#0a0a0a] dark:text-white font-bold">EP Release</p>
            </div>
            <div className="p-5 bg-white dark:bg-[#141414] space-y-1">
              <p className="font-heading font-black text-3xl text-[#0a0a0a] dark:text-white flex items-baseline gap-2">
                {isOfferActive ? (
                  <>
                    <span>Free</span>
                    <span className="text-base text-zinc-500 line-through">₹1,000</span>
                  </>
                ) : '₹1,000'}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 font-bold">Album Release</p>
            </div>
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">
            {isOfferActive ? (
              <>
                Free until 7 Jan 2027 (one release per account). After that, regular pricing applies.{' '}
                <button
                  type="button"
                  onClick={openOfferTerms}
                  className="underline font-semibold text-[#0a0a0a] dark:text-white cursor-pointer"
                >
                  Offer terms
                </button>
              </>
            ) : (
              'One-time distribution fee per release. Keep 100% of your earnings.'
            )}
          </p>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="border-t border-black/15 dark:border-white/15 py-20 bg-black/[0.025] dark:bg-white/[0.025]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-left space-y-2">
            <p className="editorial-eyebrow">03 / Questions</p>
            <h2 className="font-heading font-bold text-3xl text-[#0a0a0a] dark:text-white">
              Pricing FAQs
            </h2>
          </div>

          <div className="divide-y divide-black/15 dark:divide-white/15 border-y border-black/15 dark:border-white/15 bg-white dark:bg-[#141414]">
            {faqs.map((faq, idx) => (
              <div key={idx}>
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-6 text-left font-semibold text-[#0a0a0a] dark:text-white text-sm sm:text-base flex justify-between items-center gap-4 hover:opacity-75 transition-opacity"
                >
                  <span>{faq.question}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform duration-200 ${openFaq === idx ? 'rotate-180 text-black dark:text-white' : 'text-zinc-500'}`} />
                </button>
                {openFaq === idx && (
                  <div className="px-6 pb-6 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed border-t border-black/10 dark:border-white/10 pt-4">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

export default Pricing;
