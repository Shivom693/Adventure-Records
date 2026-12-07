import React, { useState } from 'react';
import { Star, ChevronDown } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import PricingCardsGrid from '../components/PricingCardsGrid';

const faqs = [
  {
    question: "Do I keep 100% of my music royalties?",
    answer: "Yes, absolutely! Adventure Records takes 0% commission on your digital sales and streams. All royalties collected from Spotify, Apple, and other platforms are passed directly to your account balance."
  },
  {
    question: "Are these one-time payments per release?",
    answer: "Yes! There are no annual recurring fees or hidden account charges. Pay once per release (₹100 for Single, ₹500 for EP, ₹1,000 for Album) and your music stays online."
  },
  {
    question: "Are ISRC and UPC codes included?",
    answer: "Yes, Adventure Records automatically generates GS1-compliant UPC barcodes and ISRC codes for all your releases completely free."
  },
  {
    question: "How long does distribution delivery take?",
    answer: "Our priority express ingestion engine delivers tracks to major digital service providers in 24 to 48 hours."
  }
];

const Pricing = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const breadcrumbs = [
    { name: 'Home', url: 'https://adventurerecords.web.app/' },
    { name: 'Pricing', url: 'https://adventurerecords.web.app/pricing' }
  ];

  return (
    <div className="relative pt-12 pb-24 overflow-x-hidden min-h-screen bg-white dark:bg-[#0a0a0c] text-[#050315] dark:text-white font-outfit">
      
      <SeoHead
        title="Music Distribution Pricing | Single ₹100, EP ₹500, Album ₹1,000 | Adventure Records"
        description="Transparent one-time release pricing for independent music distribution. Single ₹100, EP ₹500, Album ₹1,000 with 0% royalty commission and zero annual fees."
        canonicalUrl="https://adventurerecords.web.app/pricing"
        breadcrumbs={breadcrumbs}
      />

      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 text-center space-y-4">
        <div className="minimal-badge mx-auto">One-Time Payment Per Release</div>
        <h1 className="font-heading font-black text-4xl sm:text-6xl text-[#050315] dark:text-white tracking-tight">
          Distribution Pricing
        </h1>
        <p className="text-[#050315] dark:text-zinc-200 text-lg sm:text-xl font-medium max-w-xl mx-auto">
          Release your music. Reach the world.
        </p>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm max-w-2xl mx-auto leading-relaxed">
          Simple, transparent pricing with one-time payment per release. No hidden renewal fees.
        </p>
      </section>

      {/* Highlighted Pricing Cards Grid */}
      <section className="py-10 mb-16 border-y border-[#585589]/20 dark:border-white/10 bg-gradient-to-b from-slate-50/80 via-[#585589]/[0.04] to-white dark:from-[#0f0e1c] dark:via-[#121024] dark:to-[#0a0a0c]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PricingCardsGrid ctaTarget="/upload" />
        </div>
      </section>

      {/* ⭐ Simple Pricing. No Confusion Banner */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="minimal-card p-8 sm:p-10 bg-white dark:bg-[#141418] border-2 border-[#585589]/35 dark:border-indigo-400/35 shadow-[0_16px_45px_-14px_rgba(88,85,137,0.28)] text-center space-y-6">
          <div className="inline-flex items-center gap-2 text-[#050315] dark:text-white font-extrabold text-lg sm:text-xl">
            <Star className="w-5 h-5 fill-current text-amber-500" />
            <span>Simple Pricing. No Confusion.</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
              <p className="font-heading font-black text-3xl text-emerald-700 dark:text-emerald-400">₹100</p>
              <p className="text-xs text-zinc-700 dark:text-zinc-300 font-bold">Single Release</p>
            </div>
            <div className="p-4 rounded-xl bg-[#585589]/12 dark:bg-indigo-500/15 border border-[#585589]/40 space-y-1">
              <p className="font-heading font-black text-3xl text-[#050315] dark:text-white">₹500</p>
              <p className="text-xs text-[#4338ca] dark:text-indigo-300 font-bold">EP Release • Popular</p>
            </div>
            <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30 space-y-1">
              <p className="font-heading font-black text-3xl text-purple-700 dark:text-purple-300">₹1,000</p>
              <p className="text-xs text-zinc-700 dark:text-zinc-300 font-bold">Album Release</p>
            </div>
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium pt-2">
            One-time distribution fee per release. Keep 100% of your earnings.
          </p>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="border-t border-black/10 dark:border-white/10 py-20 bg-slate-50 dark:bg-[#09090d]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="font-heading font-bold text-3xl text-[#050315] dark:text-white">
              Pricing FAQs
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="minimal-card overflow-hidden bg-white dark:bg-[#141418]">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-6 text-left font-semibold text-[#050315] dark:text-white text-sm sm:text-base flex justify-between items-center gap-4 hover:text-black/70 dark:hover:text-zinc-300 transition-colors"
                >
                  <span>{faq.question}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform duration-300 ${openFaq === idx ? 'rotate-180 text-black dark:text-white' : 'text-zinc-500'}`} />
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
