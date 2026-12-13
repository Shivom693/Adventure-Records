import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronDown, ArrowRight } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const faqs = [
  {
    question: "What is an ISRC code in music distribution?",
    answer: "ISRC stands for International Standard Recording Code. It is a unique 12-character alphanumeric identifier assigned to a specific audio recording or music video to track sales, streams, and royalty payouts across global digital stores."
  },
  {
    question: "Does Adventure Records charge extra for ISRC codes?",
    answer: "No. Adventure Records generates official, globally valid ISRC codes for all your tracks at no additional cost."
  },
  {
    question: "Can I bring my own existing ISRC codes?",
    answer: "Yes! If you already have official ISRC codes assigned to your tracks, you can enter them during the release submission process to preserve stream counts."
  }
];

const IsrcGuide = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const breadcrumbs = [
    { name: 'Home', url: 'https://adventurerecords.web.app/' },
    { name: 'ISRC Guide', url: 'https://adventurerecords.web.app/isrc' }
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
    'headline': 'Understanding ISRC Codes for Independent Artists | Adventure Records Guide',
    'description': 'Learn what an ISRC code is, how it works, how ISRC vs UPC differs, and how Adventure Records assigns free ISRC codes for your music releases.',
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
    'mainEntityOfPage': 'https://adventurerecords.web.app/isrc'
  };

  return (
    <div className="relative pt-12 pb-24 min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-zinc-100 font-outfit">

      <SeoHead
        title="What is an ISRC Code? Music Distribution Guide | Adventure Records"
        description="Complete guide to International Standard Recording Codes (ISRC). Learn how ISRCs track streaming royalties, play counts, and how to get free ISRCs."
        canonicalUrl="https://adventurerecords.web.app/isrc"
        structuredData={[articleSchema, faqSchema]}
        breadcrumbs={breadcrumbs}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* Header */}
        <div className="space-y-4 border-b border-black/15 dark:border-white/15 pb-8 text-left">
          <p className="editorial-eyebrow">
            01 / Technical Guide
          </p>
          <h1 className="font-heading font-black text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white tracking-tight">
            What is an ISRC Code?
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed max-w-3xl">
            Everything independent musicians need to know about International Standard Recording Codes (ISRC): track identification, stream tracking, and royalty reporting.
          </p>
        </div>

        {/* Breakdown Card */}
        <div className="minimal-card rounded-none p-8 space-y-6">
          <div className="space-y-2 border-b border-black/10 dark:border-white/10 pb-3">
            <p className="editorial-eyebrow">02 / Structure Breakdown</p>
            <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">
              Understanding ISRC Structure (12 Characters)
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            An ISRC code uniquely identifies a specific audio recording (e.g., <code className="bg-zinc-100 dark:bg-white/10 border border-black/15 dark:border-white/15 px-2 py-1 rounded-none text-[#0a0a0a] dark:text-white font-mono text-xs">US-S1Z-24-00001</code>). It acts as a serial number for your recording.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-px bg-black/15 dark:bg-white/15 border border-black/15 dark:border-white/15 text-left text-xs">
            <div className="p-4 bg-white dark:bg-[#141414]">
              <span className="font-mono text-[#0a0a0a] dark:text-white font-bold text-base block">US</span>
              <span className="text-zinc-600 dark:text-zinc-400">Country Code (2 Letters)</span>
            </div>
            <div className="p-4 bg-white dark:bg-[#141414]">
              <span className="font-mono text-[#0a0a0a] dark:text-white font-bold text-base block">S1Z</span>
              <span className="text-zinc-600 dark:text-zinc-400">Registrant Code (3 Chars)</span>
            </div>
            <div className="p-4 bg-white dark:bg-[#141414]">
              <span className="font-mono text-[#0a0a0a] dark:text-white font-bold text-base block">24</span>
              <span className="text-zinc-600 dark:text-zinc-400">Year Reference (2 Digits)</span>
            </div>
            <div className="p-4 bg-white dark:bg-[#141414]">
              <span className="font-mono text-[#0a0a0a] dark:text-white font-bold text-base block">00001</span>
              <span className="text-zinc-600 dark:text-zinc-400">Designation (5 Digits)</span>
            </div>
          </div>
        </div>

        {/* Why ISRCs Matter */}
        <div className="minimal-card rounded-none p-8 space-y-6">
          <div className="space-y-2 border-b border-black/10 dark:border-white/10 pb-3">
            <p className="editorial-eyebrow">03 / Why ISRC Matters</p>
            <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">
              Why ISRC Codes Are Essential for Artists
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
            <div className="space-y-2">
              <h3 className="font-bold text-[#0a0a0a] dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Accurate Royalty Reporting
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Platforms like Spotify, Apple Music, and YouTube use ISRCs to log streams and allocate performance royalties back to the rights holder.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-[#0a0a0a] dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Preserving Stream Counts
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                If you ever transfer your catalog from another distributor to Adventure Records, using the same ISRC ensures your play counts and playlist placements stay intact.
              </p>
            </div>
          </div>
        </div>

        {/* Links */}
        <div className="minimal-card rounded-none p-8 space-y-4">
          <div className="space-y-2">
            <p className="editorial-eyebrow">04 / Related Technical Guides</p>
            <h2 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">Related Technical Guides</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium">
            <Link to="/upc" className="p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <div>
                <p className="font-bold">UPC Barcode Guide</p>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">Product code tracking</p>
              </div>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/copyright" className="p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <div>
                <p className="font-bold">Copyright Guide</p>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">Protect original master rights</p>
              </div>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/free-music-distribution" className="p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <div>
                <p className="font-bold">Distribution Overview</p>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">How metadata works</p>
              </div>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* FAQs */}
        <div className="space-y-4 pt-4 border-t border-black/15 dark:border-white/15">
          <div className="space-y-2">
            <p className="editorial-eyebrow">05 / FAQ</p>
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

export default IsrcGuide;
