import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronDown, ArrowRight, UserCheck, Award, Globe } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const faqs = [
  {
    question: "Why should independent artists choose Adventure Records?",
    answer: "Adventure Records gives independent artists full control of their masters, 100% royalty payouts, affordable one-time pricing without annual subscription lock-ins, and direct access to top digital streaming platforms."
  },
  {
    question: "Can an independent artist distribute music without a record label?",
    answer: "Yes! Digital music distribution services like Adventure Records allow independent musicians, bedroom producers, and DIY bands to release music globally on Spotify, Apple Music, and JioSaavn without signing to a traditional record label."
  },
  {
    question: "What rights do independent artists retain?",
    answer: "You retain 100% of your copyright, master rights, publishing ownership, and freedom to take down or transfer your releases at any time."
  }
];

const ArtistDistributionGuide = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const breadcrumbs = [
    { name: 'Home', url: 'https://adventurerecords.web.app/' },
    { name: 'Music Distribution for Artists', url: 'https://adventurerecords.web.app/music-distribution-for-artists' }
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
    'headline': 'Independent Music Distribution Guide for Artists',
    'description': 'How independent artists can distribute music online to Spotify, Apple Music, and JioSaavn while retaining 100% rights.',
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
    'mainEntityOfPage': 'https://adventurerecords.web.app/music-distribution-for-artists'
  };

  return (
    <div className="relative pt-12 pb-24 min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-zinc-100 font-outfit">

      <SeoHead
        title="Music Distribution for Independent Artists Guide | Adventure Records"
        description="Comprehensive guide for independent musicians on how to release singles, EPs, and albums to digital streaming platforms with 0% royalty split."
        canonicalUrl="https://adventurerecords.web.app/music-distribution-for-artists"
        structuredData={[articleSchema, faqSchema]}
        breadcrumbs={breadcrumbs}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* Header */}
        <div className="space-y-4 border-b border-black/15 dark:border-white/15 pb-8 text-left">
          <p className="editorial-eyebrow">
            01 / Artist Guide
          </p>
          <h1 className="font-heading font-black text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white tracking-tight">
            Music Distribution for Independent Artists
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed max-w-3xl">
            Learn how DIY musicians, solo acts, bands, and producers can publish and monetize their songs worldwide without needing a traditional record deal.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="minimal-card rounded-none p-6 space-y-3">
            <UserCheck className="w-6 h-6 text-[#0a0a0a] dark:text-white" />
            <h2 className="font-bold text-[#0a0a0a] dark:text-white text-lg">Total Creative Freedom</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
              You choose when to release, how your artwork looks, and retain complete authority over your creative catalogue.
            </p>
          </div>
          <div className="minimal-card rounded-none p-6 space-y-3">
            <Globe className="w-6 h-6 text-[#0a0a0a] dark:text-white" />
            <h2 className="font-bold text-[#0a0a0a] dark:text-white text-lg">Instant Global Reach</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
              Distribute to 150+ streaming platforms across 200+ countries, putting your music directly in front of global listeners.
            </p>
          </div>
          <div className="minimal-card rounded-none p-6 space-y-3">
            <Award className="w-6 h-6 text-[#0a0a0a] dark:text-white" />
            <h2 className="font-bold text-[#0a0a0a] dark:text-white text-lg">Keep 100% Earnings</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
              No hidden percentage cuts. Every rupee generated from Spotify, Apple Music, and regional platforms belongs to you.
            </p>
          </div>
        </div>

        {/* Content Section */}
        <div className="minimal-card rounded-none p-8 space-y-6">
          <div className="space-y-2 border-b border-black/10 dark:border-white/10 pb-3">
            <p className="editorial-eyebrow">02 / Pre-Release Checklist</p>
            <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">
              Essential Steps for Artists Before Releasing Music
            </h2>
          </div>
          <div className="space-y-4 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            <p>
              Releasing music independently is more than just exporting an MP3. To maximize playlist consideration and listener engagement, independent artists should follow industry best practices:
            </p>
            <ul className="space-y-3 list-none">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0a0a0a] dark:text-white shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#0a0a0a] dark:text-white">Mastering for Streaming:</strong> Ensure your mix is cleanly mastered with a peak loudness suitable for digital DSP normalization (typically -14 LUFS).
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0a0a0a] dark:text-white shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#0a0a0a] dark:text-white">High Quality Artwork:</strong> Prepare a 3000 × 3000 pixel square cover art image without low-quality pixelation or misleading text.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0a0a0a] dark:text-white shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#0a0a0a] dark:text-white">Accurate Metadata &amp; Credits:</strong> Properly credit songwriters, lyricists, producers, and featured artists to ensure accurate royalty distribution.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0a0a0a] dark:text-white shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#0a0a0a] dark:text-white">Planning Lead Time:</strong> Submit your release at least 10 to 14 days prior to your target release date to pitch to official Spotify for Artists &amp; Apple Music editorial playlists.
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Internal Link Section */}
        <div className="minimal-card rounded-none p-8 space-y-4">
          <div className="space-y-2">
            <p className="editorial-eyebrow">03 / Release Options</p>
            <h2 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">Explore Distribution Options</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium">
            <Link to="/single-distribution" className="p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <div>
                <p className="font-bold">Single Release</p>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">₹100 one-time fee</p>
              </div>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/ep-distribution" className="p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <div>
                <p className="font-bold">EP Release</p>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">₹500 one-time fee</p>
              </div>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/album-distribution" className="p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <div>
                <p className="font-bold">Album Release</p>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">₹1,000 one-time fee</p>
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

export default ArtistDistributionGuide;
