import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ChevronDown, ArrowRight, Globe, Clock } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const faqs = [
  {
    question: "How does music distribution work at Adventure Records?",
    answer: "You upload your audio files and artwork, provide release metadata (title, artist names, genre), pay the one-time release fee, and our team verifies your submission before dispatching it to over 150+ global streaming services."
  },
  {
    question: "Which platforms does Adventure Records deliver to?",
    answer: "Adventure Records delivers to major international and regional DSPs including Spotify, Apple Music, Amazon Music, YouTube Music, JioSaavn, Wynk Music, Gaana, Shazam, TikTok, and Instagram Audio."
  },
  {
    question: "Do I keep the copyright to my music?",
    answer: "Yes, 100%. You retain full legal ownership, copyright, and master rights of your tracks. Adventure Records only acts as your non-exclusive digital distributor."
  },
  {
    question: "How much does music distribution cost?",
    answer: "Adventure Records charges a simple one-time payment per release: ₹100 for a Single (1 track), ₹500 for an EP (2–6 tracks), and ₹1,000 for an Album (7+ tracks). You retain 100% of generated royalties."
  }
];

const MusicDistribution = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const breadcrumbs = [
    { name: 'Home', url: 'https://adventurerecords.web.app/' },
    { name: 'Music Distribution', url: 'https://adventurerecords.web.app/music-distribution' }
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
    'headline': 'Worldwide Music Distribution for Independent Artists',
    'description': 'Deliver your tracks to Spotify, Apple Music, JioSaavn, Wynk and 150+ global stores with Adventure Records.',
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
    'mainEntityOfPage': 'https://adventurerecords.web.app/music-distribution'
  };

  return (
    <div className="relative pt-12 pb-24 min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-zinc-100 font-outfit">

      <SeoHead
        title="Music Distribution for Independent Artists | Adventure Records"
        description="Distribute your music worldwide to Spotify, Apple Music, JioSaavn, Wynk & 150+ stores with Adventure Records. Keep 100% of your earnings."
        canonicalUrl="https://adventurerecords.web.app/music-distribution"
        structuredData={[articleSchema, faqSchema]}
        breadcrumbs={breadcrumbs}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* Header */}
        <div className="space-y-4 border-b border-black/15 dark:border-white/15 pb-8 text-left">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
            Official Service Guide
          </p>
          <h1 className="font-heading font-black text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white tracking-tight">
            Music Distribution for Independent Artists
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed max-w-3xl">
            Supporting independent musicians, producers, and record labels with worldwide release management, fast ingestion, and transparent pricing.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="minimal-card rounded-none p-6 space-y-3">
            <Globe className="w-6 h-6 text-[#0a0a0a] dark:text-white" />
            <h2 className="font-bold text-[#0a0a0a] dark:text-white text-lg">150+ Digital Stores</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
              Reach listeners globally across Spotify, Apple Music, Amazon Music, YouTube Music, JioSaavn, Wynk, and international platforms.
            </p>
          </div>
          <div className="minimal-card rounded-none p-6 space-y-3">
            <Clock className="w-6 h-6 text-[#0a0a0a] dark:text-white" />
            <h2 className="font-bold text-[#0a0a0a] dark:text-white text-lg">24-48 Hours Delivery</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
              Fast metadata verification and release processing ensures your music goes live quickly on digital service providers.
            </p>
          </div>
          <div className="minimal-card rounded-none p-6 space-y-3">
            <ShieldCheck className="w-6 h-6 text-[#0a0a0a] dark:text-white" />
            <h2 className="font-bold text-[#0a0a0a] dark:text-white text-lg">100% Royalties Kept</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
              Zero commission splits. You keep 100% of stream royalties and keep all rights to your original master recordings.
            </p>
          </div>
        </div>

        {/* Workflow Section */}
        <div className="minimal-card rounded-none p-8 space-y-6">
          <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white border-b border-black/10 dark:border-white/10 pb-3">
            How Music Distribution Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-left">
            <div className="space-y-2 p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15">
              <span className="w-7 h-7 rounded-none bg-black dark:bg-white text-white dark:text-black font-mono font-bold flex items-center justify-center text-xs">1</span>
              <h3 className="font-bold text-[#0a0a0a] dark:text-white text-sm">Prepare Master</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs">High quality WAV file (16/24 bit) and 3000x3000px JPG artwork.</p>
            </div>
            <div className="space-y-2 p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15">
              <span className="w-7 h-7 rounded-none bg-black dark:bg-white text-white dark:text-black font-mono font-bold flex items-center justify-center text-xs">2</span>
              <h3 className="font-bold text-[#0a0a0a] dark:text-white text-sm">Submit Metadata</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs">Fill in track title, main artists, featured artists, genre &amp; release date.</p>
            </div>
            <div className="space-y-2 p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15">
              <span className="w-7 h-7 rounded-none bg-black dark:bg-white text-white dark:text-black font-mono font-bold flex items-center justify-center text-xs">3</span>
              <h3 className="font-bold text-[#0a0a0a] dark:text-white text-sm">Pay One-Time Fee</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs">Pay single, EP, or album fee via UPI or card checkout.</p>
            </div>
            <div className="space-y-2 p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15">
              <span className="w-7 h-7 rounded-none bg-black dark:bg-white text-white dark:text-black font-mono font-bold flex items-center justify-center text-xs">4</span>
              <h3 className="font-bold text-[#0a0a0a] dark:text-white text-sm">Go Live Globally</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs">Get official ISRC &amp; UPC codes as your release goes live across stores.</p>
            </div>
          </div>
        </div>

        {/* Pricing Banner */}
        <div className="minimal-card rounded-none p-8 border-2 border-black dark:border-white bg-zinc-50 dark:bg-[#141414]">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">Transparent Release Pricing</h2>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm">Single ₹100 | EP ₹500 | Album ₹1,000 — Pay once, keep 100% royalties forever.</p>
            </div>
            <Link to="/pricing" className="btn-primary shrink-0 px-6 py-3 rounded-none text-xs font-semibold">
              View Detailed Pricing &rarr;
            </Link>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="minimal-card rounded-none p-8 space-y-4">
          <h2 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">Related Distribution Guides</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs font-medium">
            <Link to="/free-music-distribution" className="p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <span>Free Distribution Guide</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/music-distribution-for-artists" className="p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <span>Artist Distribution Guide</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/music-distribution-india" className="p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <span>India Music Distribution</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/copyright" className="p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <span>Copyright Guide</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* FAQs */}
        <div className="space-y-4 pt-4 border-t border-black/15 dark:border-white/15">
          <h2 className="font-heading font-bold text-2xl text-[#0a0a0a] dark:text-white">Frequently Asked Questions</h2>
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

export default MusicDistribution;
