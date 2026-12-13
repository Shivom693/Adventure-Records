import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Music, ShieldCheck, ChevronDown,
  ArrowRight, AlertCircle, FileText
} from 'lucide-react';
import SeoHead from '../components/SeoHead';

const faqs = [
  {
    question: "Is Adventure Records 100% free for music distribution?",
    answer: "No. Adventure Records provides transparent, affordable one-time pricing per release (Single ₹100, EP ₹500, Album ₹1,000). Creating an account and exploring the platform is completely free, but submitting a release for store delivery requires a one-time distribution fee. Artists keep 100% of their streaming earnings."
  },
  {
    question: "What does 'free music distribution' actually mean in the industry?",
    answer: "In the music industry, 'free music distribution' usually refers to distributors that take no upfront fee but charge 15% to 30% commission on your lifetime earnings, or platforms offering limited free trial releases. Adventure Records charges a small, transparent one-time fee per release so you keep 100% of your earnings forever."
  },
  {
    question: "What should artists check before choosing a music distributor?",
    answer: "Artists should verify: 1) Royalty commission rates (whether 0% or percentage split), 2) Recurring annual subscription fees, 3) ISRC and UPC code charges, 4) Takedowns policy and ownership retention, 5) Store distribution coverage."
  },
  {
    question: "Are ISRC and UPC barcodes provided for releases?",
    answer: "Yes, Adventure Records assigns official GS1-compliant UPC barcodes and ISRC codes for all your releases without additional hidden fees."
  },
  {
    question: "How long does distribution delivery take?",
    answer: "Once your payment is verified and metadata is approved by our curation desk, releases are delivered to major digital service providers within 24 to 48 hours."
  }
];

const FreeMusicDistribution = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const breadcrumbs = [
    { name: 'Home', url: 'https://adventurerecords.web.app/' },
    { name: 'Free Music Distribution Guide', url: 'https://adventurerecords.web.app/free-music-distribution' }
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
    'headline': 'Free Music Distribution Guide for Independent Artists',
    'description': 'Comprehensive guide explaining how free music distribution works, ISRC, UPC, metadata, royalties, and Adventure Records pricing.',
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
    'mainEntityOfPage': 'https://adventurerecords.web.app/free-music-distribution'
  };

  return (
    <div className="relative pt-12 pb-24 min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-zinc-100 font-outfit">

      <SeoHead
        title="Free Music Distribution Guide for Independent Artists | Adventure Records"
        description="Learn how free music distribution works, what artists should know about ISRC, UPC, metadata, royalties and release delivery, with practical guidance from Adventure Records."
        canonicalUrl="https://adventurerecords.web.app/free-music-distribution"
        structuredData={[articleSchema, faqSchema]}
        breadcrumbs={breadcrumbs}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* Header */}
        <div className="space-y-4 border-b border-black/15 dark:border-white/15 pb-8 text-left">
          <p className="editorial-eyebrow">
            01 / Educational Resource &amp; Guide
          </p>
          <h1 className="font-heading font-black text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white tracking-tight">
            Free Music Distribution Guide for Independent Artists
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed max-w-3xl">
            Everything you need to know about releasing music online: how distribution models work, ISRC &amp; UPC codes, audio requirements, royalties, and honest pricing.
          </p>
        </div>

        {/* Honest Business Model Callout */}
        <div className="minimal-card rounded-none p-6 sm:p-8 bg-zinc-50 dark:bg-[#141414] border border-black dark:border-white space-y-3">
          <div className="flex items-center gap-2 font-bold text-base text-[#0a0a0a] dark:text-white">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>Honest Pricing &amp; Transparency at Adventure Records</span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            Creating an account and exploring the Adventure Records platform is <strong>100% free</strong>. For music distribution, Adventure Records charges an affordable, transparent <strong>one-time fee per release</strong> (Single ₹100, EP ₹500, Album ₹1,000). In return, <strong>you keep 100% of your streaming earnings</strong> with zero monthly or annual recurring fees.
          </p>
        </div>

        {/* Section 1: What is Free Music Distribution */}
        <div className="minimal-card rounded-none p-8 space-y-6">
          <div className="space-y-2 border-b border-black/10 dark:border-white/10 pb-3">
            <p className="editorial-eyebrow">02 / Business Models</p>
            <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">
              What Does &ldquo;Free Music Distribution&rdquo; Mean?
            </h2>
          </div>
          <div className="space-y-4 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            <p>
              In today's digital music industry, independent musicians have multiple pathways to deliver their songs to platforms like Spotify, Apple Music, Amazon Music, Wynk, and JioSaavn. When searching for <em>free music distribution</em>, artists usually encounter two main business models:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="p-5 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 space-y-2">
                <h3 className="font-bold text-[#0a0a0a] dark:text-white text-sm">Revenue Share (Commission Model)</h3>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                  Distributors charge no upfront fee to upload, but take a <strong>15% to 30% commission</strong> from all your streaming royalties for as long as your song remains online.
                </p>
              </div>
              <div className="p-5 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 space-y-2">
                <h3 className="font-bold text-[#0a0a0a] dark:text-white text-sm">One-Time Fee (0% Commission Model)</h3>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                  You pay a small upfront fee per release (e.g. ₹100 for a Single at Adventure Records), and <strong>retain 100% of all generated royalties</strong> with zero ongoing commission splits.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Technical Checklist for Releases */}
        <div className="minimal-card rounded-none p-8 space-y-6">
          <div className="space-y-2 border-b border-black/10 dark:border-white/10 pb-3">
            <p className="editorial-eyebrow">03 / Technical Specs</p>
            <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">
              Technical Requirements for Music Release Submission
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm">
            <div className="space-y-2">
              <h3 className="font-bold text-[#0a0a0a] dark:text-white flex items-center gap-2">
                <Music className="w-4 h-4" /> Audio Master Format
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                High-resolution 16-bit or 24-bit WAV or FLAC audio files (44.1kHz sample rate). Uncompressed audio ensures broadcast quality on all streaming services.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-[#0a0a0a] dark:text-white">
                Cover Artwork Specifications
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Square image (3000 × 3000 pixels) in JPG or PNG format, RGB color mode. Artwork must not contain social media handles, pricing text, or blurry elements.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-[#0a0a0a] dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4" /> ISRC &amp; UPC Identifiers
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                International Standard Recording Code (ISRC) tracks individual audio recordings, while Universal Product Code (UPC) tracks the complete release package.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-[#0a0a0a] dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Copyright Ownership
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                You must hold 100% legal ownership or authorized rights for all sound recordings, samples, beat licenses, and musical compositions.
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Adventure Records Pricing Table */}
        <div className="minimal-card rounded-none p-8 space-y-6">
          <div className="space-y-2 border-b border-black/10 dark:border-white/10 pb-3">
            <p className="editorial-eyebrow">04 / Distribution Pricing</p>
            <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">
              Adventure Records Distribution Pricing
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 space-y-3">
              <h3 className="font-bold text-[#0a0a0a] dark:text-white text-base">SINGLE</h3>
              <p className="font-heading font-black text-3xl text-[#0a0a0a] dark:text-white">₹100</p>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs">One-time payment • 1 Track</p>
              <Link to="/single-distribution" className="btn-secondary w-full text-xs">
                Single Details &rarr;
              </Link>
            </div>
            <div className="p-6 rounded-none bg-zinc-100 dark:bg-[#1c1c1c] border border-black dark:border-white space-y-3">
              <h3 className="font-bold text-[#0a0a0a] dark:text-white text-base">EP</h3>
              <p className="font-heading font-black text-3xl text-[#0a0a0a] dark:text-white">₹500</p>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs">One-time payment • 2–6 Tracks</p>
              <Link to="/ep-distribution" className="btn-primary w-full text-xs">
                EP Details &rarr;
              </Link>
            </div>
            <div className="p-6 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 space-y-3">
              <h3 className="font-bold text-[#0a0a0a] dark:text-white text-base">ALBUM</h3>
              <p className="font-heading font-black text-3xl text-[#0a0a0a] dark:text-white">₹1,000</p>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs">One-time payment • 7+ Tracks</p>
              <Link to="/album-distribution" className="btn-secondary w-full text-xs">
                Album Details &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* Section 4: Internal Links */}
        <div className="minimal-card rounded-none p-8 space-y-4">
          <div className="space-y-2">
            <p className="editorial-eyebrow">05 / Related Guides</p>
            <h2 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">Explore Detailed Guides &amp; Resources</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs font-medium">
            <Link to="/music-distribution" className="p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <span>Music Distribution</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/pricing" className="p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <span>Transparent Pricing</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/isrc" className="p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <span>ISRC Guide</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/upc" className="p-3 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <span>UPC Barcode Guide</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-4 pt-4 border-t border-black/15 dark:border-white/15">
          <div className="space-y-2 text-left">
            <p className="editorial-eyebrow">06 / FAQ</p>
            <h2 className="font-heading font-bold text-2xl text-[#0a0a0a] dark:text-white">
              Frequently Asked Questions
            </h2>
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

export default FreeMusicDistribution;
