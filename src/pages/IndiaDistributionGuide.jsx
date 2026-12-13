import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ArrowRight, MapPin, Radio, CreditCard } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const faqs = [
  {
    question: "Which Indian streaming platforms does Adventure Records cover?",
    answer: "Adventure Records delivers your music to major Indian platforms including JioSaavn, Wynk Music, Gaana, Spotify India, Amazon Music India, YouTube Music, as well as global platforms like Apple Music."
  },
  {
    question: "Can I pay for distribution using Indian UPI?",
    answer: "Yes! Adventure Records supports UPI (GPay, PhonePe, Paytm, BHIM), Cards, NetBanking, and Wallets securely through Razorpay Checkout. Rates are in INR (Single ₹100, EP ₹500, Album ₹1,000)."
  },
  {
    question: "Does Adventure Records support regional language songs in India?",
    answer: "Yes, we support releases in Hindi, Punjabi, Tamil, Telugu, Malayalam, Bengali, Kannada, Marathi, Gujarati, Bhojpuri, and all other Indian regional languages."
  }
];

const IndiaDistributionGuide = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const breadcrumbs = [
    { name: 'Home', url: 'https://adventurerecords.web.app/' },
    { name: 'Music Distribution India', url: 'https://adventurerecords.web.app/music-distribution-india' }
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

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    'headline': 'Music Distribution in India for Independent Artists | Adventure Records',
    'description': 'Distribute Hindi, Punjabi, Tamil, Telugu and regional Indian music to JioSaavn, Wynk, Gaana, Spotify and Apple Music with easy UPI payment.',
    'author': {
      '@type': 'Organization',
      'name': 'Adventure Records'
    },
    'publisher': {
      '@type': 'Organization',
      'name': 'Adventure Records',
      'logo': {
        '@type': 'ImageObject',
        'url': 'https://adventurerecords.web.app/logo.png'
      }
    },
    'mainEntityOfPage': 'https://adventurerecords.web.app/music-distribution-india'
  };

  return (
    <div className="relative pt-12 pb-24 min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-zinc-100 font-outfit">

      <SeoHead
        title="Music Distribution India | Release Music to JioSaavn, Wynk & Spotify | Adventure Records"
        description="Built for Indian independent artists with direct release to JioSaavn, Wynk, Gaana, Spotify & Apple Music. Clear INR pricing & fast UPI payments."
        canonicalUrl="https://adventurerecords.web.app/music-distribution-india"
        structuredData={[articleSchema, faqSchema]}
        breadcrumbs={breadcrumbs}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* Header */}
        <div className="space-y-4 border-b border-black/15 dark:border-white/15 pb-8 text-left">
          <p className="editorial-eyebrow">
            01 / Adventure Records India
          </p>
          <h1 className="font-heading font-black text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white tracking-tight">
            Music Distribution in India
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed max-w-3xl">
            Tailored digital music distribution for Indian musicians, singers, rappers, beatmakers, and indie record labels. Transparent INR pricing and instant UPI payments.
          </p>
        </div>

        {/* Highlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="minimal-card rounded-none p-6 space-y-3">
            <Radio className="w-6 h-6 text-[#0a0a0a] dark:text-white" />
            <h2 className="font-bold text-[#0a0a0a] dark:text-white text-lg">Top Indian DSPs</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
              Full coverage across JioSaavn, Wynk Music, Gaana, Spotify India, Amazon Music India, and YouTube Music.
            </p>
          </div>
          <div className="minimal-card rounded-none p-6 space-y-3">
            <CreditCard className="w-6 h-6 text-[#0a0a0a] dark:text-white" />
            <h2 className="font-bold text-[#0a0a0a] dark:text-white text-lg">UPI Payment Support</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
              Pay conveniently in INR via GPay, PhonePe, Paytm, or BHIM UPI directly through Razorpay checkout.
            </p>
          </div>
          <div className="minimal-card rounded-none p-6 space-y-3">
            <MapPin className="w-6 h-6 text-[#0a0a0a] dark:text-white" />
            <h2 className="font-bold text-[#0a0a0a] dark:text-white text-lg">Regional Language Focus</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
              Dedicated support for Hindi, Punjabi, Haryanvi, Tamil, Telugu, Malayalam, Marathi, Bengali, and all Indian regional tracks.
            </p>
          </div>
        </div>

        {/* INR Pricing Detail */}
        <div className="minimal-card rounded-none p-8 space-y-6">
          <div className="space-y-2 border-b border-black/10 dark:border-white/10 pb-3">
            <p className="editorial-eyebrow">02 / INR Pricing</p>
            <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">
              Simple INR Pricing for Indian Artists
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-black/15 dark:bg-white/15 border border-black/15 dark:border-white/15">
            <div className="p-6 bg-white dark:bg-[#141414] space-y-2">
              <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">Single Track</p>
              <p className="font-heading font-black text-3xl text-[#0a0a0a] dark:text-white">₹100</p>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs">One-time release fee • Keep 100% royalties</p>
            </div>
            <div className="p-6 bg-zinc-100 dark:bg-[#1c1c1c] space-y-2">
              <p className="text-xs font-semibold text-[#0a0a0a] dark:text-white uppercase tracking-wider">EP (2–6 Tracks)</p>
              <p className="font-heading font-black text-3xl text-[#0a0a0a] dark:text-white">₹500</p>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs">One-time release fee • Free ISRC &amp; UPC</p>
            </div>
            <div className="p-6 bg-white dark:bg-[#141414] space-y-2">
              <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">Full Album (7+ Tracks)</p>
              <p className="font-heading font-black text-3xl text-[#0a0a0a] dark:text-white">₹1,000</p>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs">One-time release fee • Priority verification</p>
            </div>
          </div>
        </div>

        {/* Internal Link Section */}
        <div className="minimal-card rounded-none p-8 space-y-4">
          <div className="space-y-2">
            <p className="editorial-eyebrow">03 / Related Resources</p>
            <h2 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">Related Resources</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs font-medium">
            <Link to="/pricing" className="p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <span>UPI Payment Pricing</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/free-music-distribution" className="p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <span>Free Distribution Guide</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/isrc" className="p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <span>ISRC Codes</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/copyright" className="p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <span>Copyright in India</span> <ArrowRight className="w-3.5 h-3.5" />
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

export default IndiaDistributionGuide;
