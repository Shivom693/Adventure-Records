import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronDown, ArrowRight } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const EpDistribution = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const breadcrumbs = [
    { name: 'Home', url: 'https://adventurerecords.web.app/' },
    { name: 'EP Distribution', url: 'https://adventurerecords.web.app/ep-distribution' }
  ];

  const faqs = [
    {
      question: "How many tracks can I include in an EP distribution?",
      answer: "An EP (Extended Play) release at Adventure Records includes between 2 to 6 tracks for a flat one-time fee of ₹500."
    },
    {
      question: "Are individual ISRCs provided for each track in an EP?",
      answer: "Yes! Every individual audio track in your EP gets its own unique ISRC code, and the entire EP gets a single UPC barcode."
    },
    {
      question: "Are there annual subscription fees for EP releases?",
      answer: "No. You pay ₹500 once and your EP stays live on streaming stores forever while you keep 100% of all royalties."
    }
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': faqs.map(faq => ({
      '@type': 'Question',
      'name': faq.question,
      'acceptedAnswer': {
        '@type': 'Answer',
        'text': faq.answer
      }
    }))
  };

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': 'EP Music Distribution',
    'description': 'Distribute 2 to 6 tracks (EP) to Spotify, Apple Music, JioSaavn and 150+ digital stores.',
    'brand': {
      '@type': 'Brand',
      'name': 'Adventure Records'
    },
    'offers': {
      '@type': 'Offer',
      'priceCurrency': 'INR',
      'price': '500',
      'availability': 'https://schema.org/InStock',
      'url': 'https://adventurerecords.web.app/ep-distribution'
    }
  };

  return (
    <div className="relative pt-12 pb-24 min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-zinc-100 font-outfit">

      <SeoHead
        title="EP Music Distribution | ₹500 One-Time Fee | Adventure Records"
        description="Release your EP (2-6 tracks) to Spotify, Apple Music, JioSaavn, Wynk & 150+ stores for a one-time ₹500 fee. Free ISRC/UPC & 100% royalty payout."
        canonicalUrl="https://adventurerecords.web.app/ep-distribution"
        structuredData={[productSchema, faqSchema]}
        breadcrumbs={breadcrumbs}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* Header */}
        <div className="space-y-4 border-b border-black/15 dark:border-white/15 pb-8 text-left">
          <p className="editorial-eyebrow">
            01 / Extended Play (EP) Release
          </p>
          <h1 className="font-heading font-black text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white tracking-tight">
            EP Music Distribution
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed max-w-3xl">
            Distribute your 2 to 6 track Extended Play project worldwide for a simple one-time payment of ₹500.
          </p>
        </div>

        {/* Pricing Box */}
        <div className="minimal-card rounded-none p-8 border border-black dark:border-white bg-zinc-50 dark:bg-[#141414] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 text-left">
            <span className="editorial-tag">EP • 2–6 Tracks</span>
            <h2 className="font-heading font-bold text-2xl text-[#0a0a0a] dark:text-white">EP Distribution Plan</h2>
            <div className="font-heading font-black text-5xl text-[#0a0a0a] dark:text-white">
              ₹500 <span className="text-sm font-normal text-zinc-600 dark:text-zinc-400">/ one-time</span>
            </div>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm max-w-md">
              Includes 2 to 6 tracks, 150+ global stores, individual ISRC codes per track, 1 release UPC, and 100% royalty payout.
            </p>
          </div>
          <Link to="/pricing" className="btn-primary text-sm shrink-0">
            Distribute EP Now &rarr;
          </Link>
        </div>

        {/* What's Included */}
        <div className="minimal-card rounded-none p-8 space-y-6">
          <div className="space-y-2 border-b border-black/10 dark:border-white/10 pb-3">
            <p className="editorial-eyebrow">02 / Included Features</p>
            <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">What&apos;s Included in EP Distribution</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-[#0a0a0a] dark:text-zinc-300">
            <div className="flex items-center gap-3 p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15">
              <CheckCircle2 className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
              <span>2 to 6 Audio Tracks (WAV / FLAC)</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15">
              <CheckCircle2 className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
              <span>150+ Worldwide Streaming Services</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15">
              <CheckCircle2 className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
              <span>Free ISRCs for every track + UPC Barcode</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15">
              <CheckCircle2 className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
              <span>100% Streaming Royalty Rights</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15">
              <CheckCircle2 className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
              <span>Fast 24-48 Hour Store Delivery</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15">
              <CheckCircle2 className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
              <span>Zero Annual Recurring Fees</span>
            </div>
          </div>
        </div>

        {/* Links */}
        <div className="minimal-card rounded-none p-8 space-y-4">
          <div className="space-y-2">
            <p className="editorial-eyebrow">03 / Compare Plans</p>
            <h2 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">Compare Release Types</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium">
            <Link to="/single-distribution" className="p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <div>
                <p className="font-bold">Single Distribution</p>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">1 track • ₹100</p>
              </div>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/album-distribution" className="p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <div>
                <p className="font-bold">Album Distribution</p>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">7+ tracks • ₹1,000</p>
              </div>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/pricing" className="p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <div>
                <p className="font-bold">Full Pricing Table</p>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">All options compared</p>
              </div>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* FAQs */}
        <div className="space-y-4 pt-4 border-t border-black/15 dark:border-white/15">
          <div className="space-y-2">
            <p className="editorial-eyebrow">04 / FAQ</p>
            <h2 className="font-heading font-bold text-2xl text-[#0a0a0a] dark:text-white">Frequently Asked Questions</h2>
          </div>
          <div className="divide-y divide-black/15 dark:divide-white/15 border-y border-black/15 dark:border-white/15">
            {faqs.map((faq, idx) => (
              <div key={idx}>
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full py-5 text-left font-semibold text-[#0a0a0a] dark:text-white text-xs sm:text-sm flex justify-between items-center gap-4 hover:opacity-75 transition-opacity"
                >
                  <span>{faq.question}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform duration-200 ${openFaq === idx ? 'rotate-180' : 'text-zinc-500'}`} />
                </button>
                {openFaq === idx && (
                  <div className="pb-5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default EpDistribution;
