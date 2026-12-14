import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Globe, ShieldCheck, BarChart3, Layers, ArrowRight, ChevronDown,
  Check, ArrowUpRight
} from 'lucide-react';
import InteractiveVinyl from '../components/vinyl/InteractiveVinyl';
import SeoHead from '../components/SeoHead';
import PricingCardsGrid from '../components/PricingCardsGrid';
import shivomImg from '../assets/shivom-tripathi.jpg';
import misfitImg from '../assets/misfit-arya.jpg';

const trustPlatforms = [
  'Spotify',
  'Apple Music',
  'YouTube Music',
  'Amazon Music',
  'Instagram',
  'TikTok',
  '150+ Digital Stores'
];

const coreValues = [
  {
    icon: <Globe className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    code: "01",
    title: "150+ Stores",
    description: "Send your music directly to Spotify, Apple Music, YouTube Music, and 150+ stores."
  },
  {
    icon: <ShieldCheck className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    code: "02",
    title: "Keep Your Rights",
    description: "You keep 100% ownership of your master recordings and song copyrights."
  },
  {
    icon: <BarChart3 className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    code: "03",
    title: "Clear Royalty Payouts",
    description: "Check stream numbers by platform and withdraw earnings straight to your bank."
  },
  {
    icon: <Layers className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    code: "04",
    title: "Simple Release Tools",
    description: "Manage artwork, credits, ISRCs, UPCs, and release dates in one place."
  }
];

const processSteps = [
  {
    step: "01",
    title: "Upload your track",
    desc: "Add your WAV or FLAC audio file, cover art, and track info."
  },
  {
    step: "02",
    title: "Check your codes",
    desc: "Confirm artist credits, ownership rights, and free ISRC or UPC barcodes."
  },
  {
    step: "03",
    title: "Deliver to stores",
    desc: "We verify formatting and send your release out to digital stores worldwide."
  },
  {
    step: "04",
    title: "Keep what you earn",
    desc: "Track streams in your dashboard and keep 100% of every royalty."
  }
];

const testimonials = [
  {
    quote: "Adventure Records made releasing my debut album straightforward, transparent, and completely stress-free.",
    author: "Shivom Tripathi",
    role: "Singer & Vocalist",
    image: shivomImg
  },
  {
    quote: "Keeping 100% of my royalties while accessing daily streaming analytics changed how I manage my independent catalog.",
    author: "Misfit Arya",
    role: "Afro & Electronic Producer",
    image: misfitImg
  }
];

const resourcesList = [
  { title: "How Music Distribution Works", desc: "How songs move from your hard drive into streaming stores.", link: "/resources" },
  { title: "ISRC vs UPC: What Is the Difference?", desc: "How track ISRCs differ from release UPC barcodes.", link: "/upc-isrc-rules" },
  { title: "How to Prepare Your Release", desc: "Audio file formats, cover art specs, and metadata checks.", link: "/resources" },
  { title: "Understanding Music Royalties", desc: "How streaming payouts, mechanicals, and Content ID work.", link: "/resources" },
  { title: "Music Distribution Checklist", desc: "A quick checklist before submitting your track.", link: "/resources" }
];

const faqs = [
  { q: "What is music distribution?", a: "Music distribution delivers your recorded tracks to Spotify, Apple Music, YouTube Music, and Amazon Music so fans worldwide can listen." },
  { q: "How long does delivery take?", a: "Standard review and store delivery takes 24 to 48 hours after payment and metadata checks, though scheduling 3 to 5 days ahead helps." },
  { q: "Do I keep ownership of my music?", a: "Yes. You retain 100% ownership of your masters and publishing rights. We act strictly as your non-exclusive distributor." },
  { q: "What is an ISRC?", a: "An ISRC is a 12-character code assigned to each individual audio track to track plays and royalties across stores." },
  { q: "What is a UPC?", a: "A UPC is a single product barcode assigned to your entire Single, EP, or Album package." },
  { q: "Can I move my catalog from another distributor?", a: "Yes. Submit the same audio files, existing ISRC codes, UPC, and metadata to keep stream counts and playlist links." },
  { q: "How do royalties work?", a: "Earnings collected from streaming stores go directly into your dashboard balance. Request withdrawals to your bank or UPI with 0% commission cut." },
  { q: "Can labels use Adventure Records?", a: "Yes. Independent labels can manage multi-artist catalogs, contributor splits, and scheduled releases from one account." },
  { q: "What happens if my release is rejected?", a: "Our review team tells you exactly what failed store rules, such as low-res cover art or uncredited samples, so you can fix and resubmit." },
  { q: "Can I remove a release later?", a: "Yes. You can submit a takedown request for any release directly from your dashboard." }
];

const Home = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': 'https://adventurerecords.web.app/#organization',
    'name': 'Adventure Records',
    'alternateName': 'Adventure Records Music Distribution',
    'url': 'https://adventurerecords.web.app/',
    'logo': 'https://adventurerecords.web.app/logo.png',
    'sameAs': [
      'https://www.instagram.com/adventurerecods693/',
      'https://www.linkedin.com/in/shiv-om-tripathi-4219ba414/',
      'https://www.youtube.com/@AdventureRecord693',
      'https://x.com/51274Shivom'
    ]
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://adventurerecords.web.app/#website',
    'name': 'Adventure Records',
    'alternateName': 'Adventure Records Music Distribution',
    'url': 'https://adventurerecords.web.app/',
    'potentialAction': {
      '@type': 'SearchAction',
      'target': 'https://adventurerecords.web.app/resources?q={search_term_string}',
      'query-input': 'required name=search_term_string'
    }
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': faqs.map(faq => ({
      '@type': 'Question',
      'name': faq.q,
      'acceptedAnswer': {
        '@type': 'Answer',
        'text': faq.a
      }
    }))
  };

  return (
    <div className="relative pt-8 overflow-x-hidden min-h-screen bg-transparent text-[#0a0a0a] dark:text-white font-outfit">

      <SeoHead
        title="Adventure Records | Music Distribution for Independent Artists"
        description="Release your singles, EPs, and albums to Spotify, Apple Music, JioSaavn, Wynk, and 150+ stores. Pay once per release and keep 100% of royalties."
        canonicalUrl="https://adventurerecords.web.app/"
        structuredData={[orgSchema, websiteSchema, faqSchema]}
      />

      {/* 1. HERO SECTION */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 md:pt-16 md:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* Left Content */}
          <div className="lg:col-span-7 space-y-7 text-left z-10">
            <p className="editorial-eyebrow">
              01 / Adventure Records
            </p>

            <h1 className="font-heading font-black text-5xl sm:text-7xl lg:text-8xl tracking-tight leading-[1.02] text-[#0a0a0a] dark:text-white">
              Adventure Records
            </h1>

            <p className="text-zinc-600 dark:text-zinc-300 text-base sm:text-xl max-w-xl leading-relaxed font-normal">
              Your music on Spotify, Apple Music, YouTube Music, and 150+ stores. Pay once per release and keep 100% of your royalties.
            </p>

            <div className="flex flex-wrap items-center justify-start gap-4 pt-2">
              <Link
                to="/signup"
                className="btn-primary text-sm sm:text-base"
              >
                Start distributing <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/distribution"
                className="btn-secondary text-sm sm:text-base"
              >
                See how it works
              </Link>
            </div>
          </div>

          {/* Right Visual: Interactive 3D Vinyl Record */}
          <div className="lg:col-span-5 flex justify-center items-center relative z-10 w-full">
            <InteractiveVinyl />
          </div>

        </div>
      </section>

      {/* 2. TRUST BAR */}
      <section className="border-y border-black/15 dark:border-white/15 bg-black/[0.025] dark:bg-white/[0.025] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <p className="editorial-eyebrow flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              02 / Built for independent artists &amp; labels
            </p>
          </div>
          <div className="platform-strip">
            {trustPlatforms.map((plat, idx) => (
              <span key={idx} className="platform-strip-item">
                {plat}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CORE VALUE SECTION — Left Header + 2x2 Architectural Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 space-y-3 text-left">
            <p className="editorial-eyebrow">
              03 / What You Get
            </p>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
              Release your music on your terms.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              Direct store delivery, free track barcodes, and clear royalty reporting.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-px bg-black/15 dark:bg-white/15 border border-black/15 dark:border-white/15">
            {coreValues.map((val) => (
              <div
                key={val.code}
                className="bg-white dark:bg-[#111111] p-7 sm:p-8 flex flex-col justify-between space-y-5"
              >
                <div className="flex items-center justify-between">
                  {val.icon}
                  <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{val.code}</span>
                </div>
                <div className="space-y-2">
                  <h3 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">
                    {val.title}
                  </h3>
                  <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                    {val.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS — Structured Numbered Columns */}
      <section id="how-it-works" className="border-t border-black/15 dark:border-white/15 bg-black/[0.025] dark:bg-white/[0.025] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-black/15 dark:border-white/15 pb-8">
            <div className="space-y-2 text-left">
              <p className="editorial-eyebrow">
                04 / How It Works
              </p>
              <h2 className="font-heading font-bold text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white">
                Upload once, release everywhere.
              </h2>
            </div>
            <Link to="/upload" className="btn-secondary text-xs w-fit">
              Upload a release
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {processSteps.map((st, idx) => (
              <div key={idx} className="space-y-3 border-l border-black/20 dark:border-white/20 pl-5">
                <span className="editorial-step-num">
                  {st.step}
                </span>
                <h3 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">
                  {st.title}
                </h3>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                  {st.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FEATURE SECTION (SPLIT LAYOUT) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-black/15 dark:border-white/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* Left Technical Panel */}
          <div className="lg:col-span-6 rounded-none bg-zinc-50 dark:bg-[#141414] border border-black/15 dark:border-white/15 p-8 sm:p-10 flex flex-col justify-center min-h-[340px]">
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-xs font-bold text-[#0a0a0a] dark:text-white uppercase tracking-wider">Audio Processing Pipeline</span>
                </div>
                <span className="editorial-tag font-mono">24-BIT WAV</span>
              </div>
              <div className="h-24 flex items-center justify-between gap-1.5 border-y border-black/15 dark:border-white/15 py-4">
                {[40, 70, 30, 85, 50, 95, 60, 45, 80, 100, 75, 55, 90, 65, 35, 80].map((h, i) => (
                  <div
                    key={i}
                    className="w-2 bg-[#0a0a0a] dark:bg-white rounded-none"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium font-mono">
                Standard ISRC &amp; UPC Code Assignment / 44.1kHz Stereo Ingestion
              </p>
            </div>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <p className="editorial-eyebrow">
              05 / Audio Delivery
            </p>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
              Built for independent releases.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              Send studio-grade audio to digital platforms without annual contracts or percentage cuts.
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 border-t border-black/15 dark:border-white/15 text-xs text-[#0a0a0a] dark:text-zinc-200 font-medium">
              {[
                "150+ digital stores",
                "Free ISRC & UPC codes",
                "Release date scheduling",
                "Clear royalty reports",
                "Artist & label tools",
                "Direct bank payouts"
              ].map((feat, fIdx) => (
                <li key={fIdx} className="flex items-center gap-2.5 py-3.5 pr-4 border-b border-black/10 dark:border-white/10">
                  <Check className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
                  <span className="font-semibold text-[#0a0a0a] dark:text-white">{feat}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <Link to="/distribution" className="btn-secondary text-sm">
                See all features <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* 6. ARTIST-FIRST SECTION */}
      <section className="border-t border-black/15 dark:border-white/15 bg-black/[0.025] dark:bg-white/[0.025] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-3xl text-left space-y-3">
            <p className="editorial-eyebrow">
              06 / Ownership
            </p>
            <h2 className="font-heading font-bold text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white">
              Your catalog stays yours.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              You pick the release dates, keep full rights, and take down tracks whenever you choose.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-t-2 border-black dark:border-white pt-6 space-y-2.5">
              <h3 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">Full Control</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Set your own release dates and manage your tracks without lock-in contracts.
              </p>
            </div>
            <div className="border-t-2 border-black dark:border-white pt-6 space-y-2.5">
              <h3 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">Clear Stats</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Check stream counts by country and platform with honest payout logs.
              </p>
            </div>
            <div className="border-t-2 border-black dark:border-white pt-6 space-y-2.5">
              <h3 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">Store Protection</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Collect monetization through YouTube Content ID when others use your tracks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PRICING SECTION */}
      <section
        id="pricing"
        className="relative py-24 border-t border-b border-black/15 dark:border-white/15 bg-transparent"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
            <p className="editorial-eyebrow">
              07 / Pricing &amp; Royalties
            </p>
            <h2 className="font-heading font-black text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white tracking-tight">
              Pay once per release.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-300 text-sm sm:text-base max-w-xl mx-auto">
              Zero annual fees. You keep 100% of every stream and download.
            </p>
          </div>

          <PricingCardsGrid ctaTarget="/signup" />
        </div>
      </section>

      {/* 9. DISTRIBUTION NETWORK — Asymmetric Two-Column */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center border border-black/15 dark:border-white/15 bg-zinc-50 dark:bg-[#111111] p-8 sm:p-12">
          <div className="lg:col-span-6 space-y-3 text-left">
            <p className="editorial-eyebrow">
              08 / Global Stores
            </p>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
              One upload reaches stores worldwide.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Your audio and credits go straight to streaming apps, social feeds, and Indian platforms.
            </p>
          </div>

          <div className="lg:col-span-6 flex flex-wrap gap-2.5">
            {['Streaming', 'Social Platforms', 'Download Stores', 'Content ID Fingerprinting', 'Digital Outlets', 'India DSPs'].map((cat, idx) => (
              <span key={idx} className="editorial-tag">
                {cat}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 10. ISRC / UPC SECTION — Editorial Spec Rows */}
      <section className="border-t border-black/15 dark:border-white/15 bg-black/[0.025] dark:bg-white/[0.025] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 text-left">
              <p className="editorial-eyebrow">
                09 / Track Codes
              </p>
              <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
                ISRC &amp; UPC codes included.
              </h2>
            </div>
            <Link to="/upc-isrc-rules" className="btn-secondary text-xs w-fit">
              Read code rules <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-black/15 dark:divide-white/15 border-y border-black/15 dark:border-white/15">
            <div className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <h3 className="md:col-span-4 font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">ISRC Codes</h3>
              <p className="md:col-span-8 text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
                Each song gets a standard ISRC code so streams and payouts count properly.
              </p>
            </div>
            <div className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <h3 className="md:col-span-4 font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">UPC Barcodes</h3>
              <p className="md:col-span-8 text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
                Every Single, EP, or Album gets a release barcode for store indexing.
              </p>
            </div>
            <div className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <h3 className="md:col-span-4 font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">Clean Track Credits</h3>
              <p className="md:col-span-8 text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
                List artists, producers, featured vocalists, and copyright lines cleanly across platforms.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 11. ARTIST TESTIMONIALS — 2-Column Editorial Quotes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-black/15 dark:border-white/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 space-y-3 text-left">
            <p className="editorial-eyebrow">
              10 / Artists
            </p>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
              Artists using Adventure Records.
            </h2>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {testimonials.map((t, idx) => (
              <div key={idx} className="minimal-card p-8 flex flex-col justify-between space-y-6">
                <p className="text-zinc-700 dark:text-zinc-300 text-sm leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center gap-3 pt-4 border-t border-black/10 dark:border-white/10">
                  {t.image && (
                    <img
                      src={t.image}
                      alt={t.author}
                      className="w-10 h-10 rounded-full object-cover object-top border border-black/20 dark:border-white/20 shrink-0"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/shivom-tripathi.jpg';
                      }}
                    />
                  )}
                  <div>
                    <p className="font-heading font-bold text-sm text-[#0a0a0a] dark:text-white">{t.author}</p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. RESOURCES SECTION */}
      <section className="border-t border-black/15 dark:border-white/15 bg-black/[0.025] dark:bg-white/[0.025] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="text-left">
              <p className="editorial-eyebrow">
                11 / Guides
              </p>
              <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white mt-2">
                Guides for your next release.
              </h2>
            </div>
            <Link to="/resources" className="btn-secondary text-xs w-fit">
              All guides
            </Link>
          </div>

          <div className="divide-y divide-black/15 dark:divide-white/15 border-y border-black/15 dark:border-white/15">
            {resourcesList.slice(0, 3).map((res, idx) => (
              <Link
                key={idx}
                to={res.link}
                className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:bg-black/[0.02] dark:hover:bg-white/[0.02] px-2 transition-colors"
              >
                <div className="space-y-1">
                  <h3 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white group-hover:underline">
                    {res.title}
                  </h3>
                  <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">{res.desc}</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-black dark:group-hover:text-white shrink-0 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 13. FAQ SECTION */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="mb-12 space-y-2 text-left">
          <p className="editorial-eyebrow">12 / FAQ</p>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
            Common questions
          </h2>
        </div>

        <div className="divide-y divide-black/15 dark:divide-white/15 border-y border-black/15 dark:border-white/15">
          {faqs.map((faq, idx) => (
            <div key={idx}>
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full py-5 text-left font-semibold text-[#0a0a0a] dark:text-white text-sm sm:text-base flex justify-between items-center gap-4 hover:opacity-75 transition-opacity"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition-transform duration-200 ${openFaq === idx ? 'rotate-180 text-black dark:text-white' : 'text-zinc-500'}`} />
              </button>
              {openFaq === idx && (
                <div className="pb-5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 14. FINAL CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-28">
        <div className="minimal-card p-10 sm:p-14 border border-black dark:border-white bg-zinc-50 dark:bg-[#141414] flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-left">
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
              Ready to release your track?
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              Deliver your music to 150+ platforms and keep 100% ownership.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/signup" className="btn-primary text-sm">
              Start distributing
            </Link>
            <Link to="/contact" className="btn-secondary text-sm">
              Talk to us
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
