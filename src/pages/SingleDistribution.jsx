import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronDown, ArrowRight } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const SingleDistribution = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const breadcrumbs = [
    { name: 'Home', url: 'https://adventurerecords.web.app/' },
    { name: 'Single Distribution', url: 'https://adventurerecords.web.app/single-distribution' }
  ];

  const faqs = [
    {
      question: "How much does it cost to distribute a Single track?",
      answer: "Distributing a Single (1 audio track) with Adventure Records costs a one-time fee of ₹100. There are no recurring monthly or annual costs, and you keep 100% of generated royalties."
    },
    {
      question: "Is an ISRC code provided for my Single?",
      answer: "Yes! Adventure Records provides an official ISRC code for your single track at no extra charge."
    },
    {
      question: "How long does a Single release take to go live?",
      answer: "Once metadata is reviewed and verified by our desk, single releases are delivered to digital store partners within 24 to 48 hours."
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
    'name': 'Single Music Distribution',
    'description': 'Distribute 1 single audio track to Spotify, Apple Music, JioSaavn and 150+ digital stores.',
    'brand': {
      '@type': 'Brand',
      'name': 'Adventure Records'
    },
    'offers': {
      '@type': 'Offer',
      'priceCurrency': 'INR',
      'price': '100',
      'availability': 'https://schema.org/InStock',
      'url': 'https://adventurerecords.web.app/single-distribution'
    }
  };

  return (
    <div className="relative pt-12 pb-24 min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-zinc-100 font-outfit">

      <SeoHead
        title="Single Music Distribution | ₹100 One-Time Fee | Adventure Records"
        description="Release your single track to Spotify, Apple Music, JioSaavn, Wynk & 150+ stores for a one-time ₹100 fee. Keep 100% of royalties and master rights."
        canonicalUrl="https://adventurerecords.web.app/single-distribution"
        structuredData={[productSchema, faqSchema]}
        breadcrumbs={breadcrumbs}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* Header */}
        <div className="space-y-4 border-b border-black/15 dark:border-white/15 pb-8 text-left">
          <p className="editorial-eyebrow">
            01 / Single Track Release
          </p>
          <h1 className="font-heading font-black text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white tracking-tight">
            Single Music Distribution
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed max-w-3xl">
            Distribute your standalone single track worldwide for a simple one-time payment of ₹100.
          </p>
        </div>

        {/* Pricing Box */}
        <div className="minimal-card rounded-none p-8 border border-black dark:border-white bg-zinc-50 dark:bg-[#141414] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 text-left">
            <span className="editorial-tag">Single • 1 Track</span>
            <h2 className="font-heading font-bold text-2xl text-[#0a0a0a] dark:text-white">Single Distribution Plan</h2>
            <div className="font-heading font-black text-5xl text-[#0a0a0a] dark:text-white">
              ₹100 <span className="text-sm font-normal text-zinc-600 dark:text-zinc-400">/ one-time</span>
            </div>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm max-w-md">
              Includes 1 track, 150+ global stores, official ISRC &amp; UPC barcodes, and 100% royalty payouts to your account.
            </p>
          </div>
          <Link to="/pricing" className="btn-primary text-sm shrink-0">
            Distribute Single Now &rarr;
          </Link>
        </div>

        {/* What's Included */}
        <div className="minimal-card rounded-none p-8 space-y-6">
          <div className="space-y-2 border-b border-black/10 dark:border-white/10 pb-3">
            <p className="editorial-eyebrow">02 / Included Features</p>
            <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">What&apos;s Included in Single Distribution</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-[#0a0a0a] dark:text-zinc-300">
            <div className="flex items-center gap-3 p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15">
              <CheckCircle2 className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
              <span>1 Audio Track (WAV / FLAC format)</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15">
              <CheckCircle2 className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
              <span>150+ Worldwide Streaming Services</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15">
              <CheckCircle2 className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
              <span>Free Official ISRC &amp; UPC Assigned</span>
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
            <Link to="/ep-distribution" className="p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <div>
                <p className="font-bold">EP Distribution</p>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">2–6 tracks • ₹500</p>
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

export default SingleDistribution;
