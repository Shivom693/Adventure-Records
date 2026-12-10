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
    title: "Global Distribution",
    description: "Reach major streaming and digital music platforms worldwide with direct API pipeline ingestion."
  },
  {
    icon: <ShieldCheck className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    code: "02",
    title: "Keep Your Rights",
    description: "Maintain 100% ownership and control of your master recordings, compositions, and catalog."
  },
  {
    icon: <BarChart3 className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    code: "03",
    title: "Royalty Management",
    description: "Track your stream performance and manage transparent music revenue payouts directly to your bank account."
  },
  {
    icon: <Layers className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    code: "04",
    title: "Release Management",
    description: "Manage metadata, artwork, ISRCs, UPCs and release scheduling in one centralized creator dashboard."
  }
];

const processSteps = [
  {
    step: "01",
    title: "Create Your Release",
    desc: "Upload your high-fidelity audio WAV files, artwork, and release metadata."
  },
  {
    step: "02",
    title: "Review Your Music",
    desc: "Verify your release information, rights ownership, and automated ISRC/UPC barcodes."
  },
  {
    step: "03",
    title: "We Distribute",
    desc: "Your release is delivered rapidly to supported digital platforms worldwide."
  },
  {
    step: "04",
    title: "Track & Earn",
    desc: "Monitor streaming analytics and collect 100% of your earned royalties."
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
  { title: "How Music Distribution Works", desc: "A complete guide to digital ingestion, store delivery, and streaming stores.", link: "/resources" },
  { title: "ISRC vs UPC: What's the Difference?", desc: "Learn how track ISRCs and product UPCs identify your music globally.", link: "/upc-isrc-rules" },
  { title: "How to Prepare Your Release", desc: "Audio format specifications, artwork guidelines, and submission checklists.", link: "/resources" },
  { title: "Understanding Music Royalties", desc: "How streaming revenue, mechanical royalties, and sync earnings are collected.", link: "/resources" },
  { title: "Music Distribution Checklist", desc: "Step-by-step checklist to ensure your release is approved without delays.", link: "/resources" }
];

const faqs = [
  { q: "What is music distribution?", a: "Music distribution is the process of getting your recorded music onto digital platforms like Spotify, Apple Music, YouTube Music, and Amazon Music so fans worldwide can stream and buy your tracks." },
  { q: "How long does distribution take?", a: "Standard ingestion takes 3 to 5 business days. Our priority express engine delivers releases to major digital service providers in 24 to 48 hours." },
  { q: "Do I keep ownership of my music?", a: "Yes, 100%! Adventure Records never takes ownership of your master recordings or publishing rights. You retain 100% control of your catalog." },
  { q: "What is an ISRC?", a: "An ISRC (International Standard Recording Code) is a unique 12-character identifier assigned to individual audio tracks to track sound recording plays and royalties worldwide." },
  { q: "What is a UPC?", a: "A UPC (Universal Product Code) is a unique barcode number assigned to an entire album, EP, or single release product." },
  { q: "Can I move my catalog from another distributor?", a: "Yes. Upload your tracks using the exact same ISRC and UPC barcodes and metadata to preserve stream counts and playlist placements." },
  { q: "How do royalties work?", a: "Earnings collected from digital streaming stores are credited directly to your account. You can request payouts directly to your bank account with zero commission cuts." },
  { q: "Can labels use Adventure Records?", a: "Yes! Our Label Plan supports multi-artist rosters, custom record label branding, automated revenue splits, and team access permissions." },
  { q: "What happens if my release is rejected?", a: "Our curation team reviews metadata to ensure store compliance. If any issue arises (such as low artwork resolution or missing rights), you will receive exact guidance to fix and resubmit." },
  { q: "Can I remove my release?", a: "Yes, you can request a release takedown at any time from your Artist Dashboard." }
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
    <div className="relative pt-8 overflow-x-hidden min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-white font-outfit">

      <SeoHead
        title="Adventure Records – Official Music Distribution Platform"
        description="Music distribution and release management for independent artists. Distribute your singles, EPs, and albums to Spotify, Apple Music, JioSaavn, Wynk & 150+ stores."
        canonicalUrl="https://adventurerecords.web.app/"
        structuredData={[orgSchema, websiteSchema, faqSchema]}
      />

      {/* 1. HERO SECTION */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 md:pt-16 md:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* Left Content */}
          <div className="lg:col-span-7 space-y-7 text-left z-10">
            <p className="text-xs uppercase tracking-[0.2em] font-bold text-zinc-600 dark:text-zinc-400">
              Adventure Records / Music Distribution
            </p>

            <h1 className="font-heading font-black text-5xl sm:text-7xl lg:text-8xl tracking-tight leading-[1.02] text-[#0a0a0a] dark:text-white">
              Adventure Records
            </h1>

            <p className="text-zinc-600 dark:text-zinc-300 text-base sm:text-xl max-w-xl leading-relaxed font-normal">
              Music distribution and release management for independent artists and labels. Deliver to 150+ platforms and keep 100% of your royalties.
            </p>

            <div className="flex flex-wrap items-center justify-start gap-4 pt-2">
              <Link
                to="/signup"
                className="btn-primary px-8 py-4 rounded-none text-sm sm:text-base font-semibold flex items-center gap-2"
              >
                Start Distributing <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/distribution"
                className="btn-secondary px-8 py-4 rounded-none text-sm sm:text-base font-semibold"
              >
                Explore Distribution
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
      <section className="border-y border-black/15 dark:border-white/15 bg-zinc-50 dark:bg-[#111111] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-zinc-600 dark:text-zinc-400 flex items-center gap-2.5 shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            Built for independent artists &amp; labels
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {trustPlatforms.map((plat, idx) => (
              <span
                key={idx}
                className="px-3.5 py-2 rounded-none bg-white dark:bg-[#171717] border border-black/15 dark:border-white/15 text-xs text-[#0a0a0a] dark:text-white font-semibold"
              >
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
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
              01 / Platform Architecture
            </p>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
              Everything you need to release music.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              Direct store delivery, verified catalog identifiers, and full earnings transparency under one roof.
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
      <section id="how-it-works" className="border-t border-black/15 dark:border-white/15 bg-zinc-50 dark:bg-[#111111] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-black/15 dark:border-white/15 pb-8">
            <div className="space-y-2 text-left">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                02 / Workflow
              </p>
              <h2 className="font-heading font-bold text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white">
                From upload to worldwide release.
              </h2>
            </div>
            <Link to="/upload" className="btn-secondary px-6 py-3 rounded-none text-xs font-semibold w-fit">
              Submit a Release
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {processSteps.map((st, idx) => (
              <div key={idx} className="space-y-3 border-l-2 border-black/20 dark:border-white/20 pl-5">
                <span className="font-mono font-bold text-xs text-zinc-500 dark:text-zinc-400 block">
                  STEP {st.step}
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
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-xs font-bold text-[#0a0a0a] dark:text-white uppercase tracking-wider">Audio Processing Pipeline</span>
                </div>
                <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">24-BIT WAV</span>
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
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
              03 / Infrastructure
            </p>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
              Built around your music.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              Adventure Records gives independent artists the tools to distribute music professionally without unnecessary complexity.
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 border-t border-black/15 dark:border-white/15 text-xs text-[#0a0a0a] dark:text-zinc-200 font-medium">
              {[
                "Worldwide digital distribution",
                "ISRC & UPC support",
                "Release management",
                "Royalty reporting",
                "Artist and label tools",
                "Catalog management"
              ].map((feat, fIdx) => (
                <li key={fIdx} className="flex items-center gap-2.5 py-3.5 pr-4 border-b border-black/10 dark:border-white/10">
                  <Check className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
                  <span className="font-semibold text-[#0a0a0a] dark:text-white">{feat}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <Link to="/distribution" className="btn-secondary px-8 py-3.5 rounded-none text-sm font-semibold inline-flex items-center gap-2">
                Learn More <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* 6. ARTIST-FIRST SECTION */}
      <section className="border-t border-black/15 dark:border-white/15 bg-zinc-50 dark:bg-[#111111] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-3xl text-left space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
              04 / Artist Ownership
            </p>
            <h2 className="font-heading font-bold text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white">
              Your catalog. Your identity. Your career.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              Adventure Records is built to give independent artists and labels full control over how their music is released, managed and monetized.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-t-2 border-black dark:border-white pt-6 space-y-2.5">
              <h3 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">Control</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Manage your releases, custom release dates, and master catalog with full independence.
              </p>
            </div>
            <div className="border-t-2 border-black dark:border-white pt-6 space-y-2.5">
              <h3 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">Transparency</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Understand your distribution status, geographic listener data, and clear royalty statements.
              </p>
            </div>
            <div className="border-t-2 border-black dark:border-white pt-6 space-y-2.5">
              <h3 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">Growth</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Build a sustainable music career with professional distribution tools and YouTube Content ID protection.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PRICING SECTION */}
      <section
        id="pricing"
        className="relative py-24 border-t border-b border-black/15 dark:border-white/15 bg-white dark:bg-[#0a0a0a]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
              Simple Pricing · 100% Royalties
            </p>
            <h2 className="font-heading font-black text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white tracking-tight">
              Simple distribution. Clear pricing.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-300 text-sm sm:text-base max-w-xl mx-auto">
              Pay once per release with zero annual fees. Keep 100% of every stream and download.
            </p>
          </div>

          <PricingCardsGrid ctaTarget="/signup" />
        </div>
      </section>

      {/* 9. DISTRIBUTION NETWORK — Asymmetric Two-Column */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center border border-black/15 dark:border-white/15 bg-zinc-50 dark:bg-[#111111] p-8 sm:p-12">
          <div className="lg:col-span-6 space-y-3 text-left">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
              Global Network
            </p>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
              One release. A world of listeners.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Our delivery system routes your metadata and masters directly to global streaming stores, social apps, and monetization outlets.
            </p>
          </div>

          <div className="lg:col-span-6 flex flex-wrap gap-2.5">
            {['Streaming', 'Social Platforms', 'Download Stores', 'Content ID Fingerprinting', 'Digital Outlets', 'India DSPs'].map((cat, idx) => (
              <span key={idx} className="px-4 py-2.5 rounded-none bg-white dark:bg-[#171717] border border-black/15 dark:border-white/15 text-xs font-semibold text-[#0a0a0a] dark:text-zinc-200">
                {cat}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 10. ISRC / UPC SECTION — Editorial Spec Rows */}
      <section className="border-t border-black/15 dark:border-white/15 bg-zinc-50 dark:bg-[#111111] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 text-left">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                Metadata Infrastructure
              </p>
              <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
                Professional metadata, handled properly.
              </h2>
            </div>
            <Link to="/upc-isrc-rules" className="btn-secondary px-6 py-3 rounded-none text-xs font-semibold inline-flex items-center gap-2 w-fit">
              Learn About ISRC &amp; UPC <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-black/15 dark:divide-white/15 border-y border-black/15 dark:border-white/15">
            <div className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <h3 className="md:col-span-4 font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">ISRC Identification</h3>
              <p className="md:col-span-8 text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
                Identify individual sound recordings with standard ISRC codes to track plays and collect royalties worldwide.
              </p>
            </div>
            <div className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <h3 className="md:col-span-4 font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">UPC / EAN Barcodes</h3>
              <p className="md:col-span-8 text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
                Identify complete release products (singles, EPs, albums) for global commercial store indexing.
              </p>
            </div>
            <div className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <h3 className="md:col-span-4 font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">Clean Metadata Hierarchy</h3>
              <p className="md:col-span-8 text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
                Keep artist names, track roles, contributors, copyright lines, and release information organized across stores.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 11. ARTIST TESTIMONIALS — 2-Column Editorial Quotes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-black/15 dark:border-white/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 space-y-3 text-left">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
              Creator Feedback
            </p>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
              Made for independent music.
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
      <section className="border-t border-black/15 dark:border-white/15 bg-zinc-50 dark:bg-[#111111] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="text-left">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                Knowledge Hub
              </p>
              <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white mt-2">
                Resources for independent artists.
              </h2>
            </div>
            <Link to="/resources" className="btn-secondary px-6 py-3 rounded-none text-xs font-semibold w-fit">
              View All Resources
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
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">FAQ</p>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
            Frequently Asked Questions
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
        <div className="minimal-card p-10 sm:p-14 border-2 border-black dark:border-white bg-zinc-50 dark:bg-[#141414] flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-left">
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0a0a0a] dark:text-white">
              Ready to release your next record?
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              Get your music onto global streaming services with 100% ownership.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/signup" className="btn-primary px-8 py-4 rounded-none text-sm font-semibold">
              Start Distributing
            </Link>
            <Link to="/contact" className="btn-secondary px-8 py-4 rounded-none text-sm font-semibold">
              Talk to Us
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
