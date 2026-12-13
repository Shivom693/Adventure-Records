import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, CheckCircle2, ChevronDown, ArrowRight, FileText } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const faqs = [
  {
    question: "Do I retain 100% of my music copyright with Adventure Records?",
    answer: "Yes, absolutely! Adventure Records acts purely as your non-exclusive digital distribution service. You retain 100% legal ownership, copyright, master recording rights, and publishing rights."
  },
  {
    question: "What rights do I need before uploading a song?",
    answer: "You must own or hold explicit written permission/licenses for: 1) Sound master recording, 2) Musical composition/lyrics, 3) Beats/instrumental samples, and 4) Cover artwork graphics."
  },
  {
    question: "What happens if a copyright issue or takedown request occurs?",
    answer: "If unauthorized content, unlicensed samples, or copyright infringement is flagged by streaming stores, Adventure Records will notify you immediately. Takedowns can be executed upon rights holder request."
  }
];

const CopyrightGuide = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const breadcrumbs = [
    { name: 'Home', url: 'https://adventurerecords.web.app/' },
    { name: 'Copyright Guide', url: 'https://adventurerecords.web.app/copyright' }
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
    'headline': 'Music Copyright and Ownership Guide for Independent Artists | Adventure Records',
    'description': 'Understand sound recording copyrights, master rights, beat licenses, publishing royalties, and how Adventure Records protects artist rights.',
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
    'mainEntityOfPage': 'https://adventurerecords.web.app/copyright'
  };

  return (
    <div className="relative pt-12 pb-24 min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-zinc-100 font-outfit">

      <SeoHead
        title="Music Copyright & Master Ownership Guide | Adventure Records"
        description="Learn how music copyright works for independent artists. Retain 100% of your master rights, compositions, beat licensing & royalty payouts with Adventure Records."
        canonicalUrl="https://adventurerecords.web.app/copyright"
        structuredData={[articleSchema, faqSchema]}
        breadcrumbs={breadcrumbs}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* Header */}
        <div className="space-y-4 border-b border-black/15 dark:border-white/15 pb-8 text-left">
          <p className="editorial-eyebrow">
            01 / Legal &amp; Rights Protection
          </p>
          <h1 className="font-heading font-black text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white tracking-tight">
            Music Copyright for Independent Artists
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed max-w-3xl">
            A plain-language guide to master rights, composition copyrights, sample clearance, and retaining 100% ownership of your catalogue with Adventure Records.
          </p>
        </div>

        {/* Two Copyright Types */}
        <div className="minimal-card rounded-none p-8 space-y-6">
          <div className="space-y-2 border-b border-black/10 dark:border-white/10 pb-3">
            <p className="editorial-eyebrow">02 / Ownership Rights</p>
            <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">
              The Two Essential Music Copyrights
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 space-y-3">
              <div className="flex items-center justify-between gap-2 text-[#0a0a0a] dark:text-white font-bold text-base">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4" /> <span>Sound Recording Copyright (P)</span>
                </div>
                <span className="editorial-step-num text-xl">01</span>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
                Also known as the <strong>Master Right</strong>. This protects the specific audio recording performance (the actual WAV/MP3 file audio). Independent artists retain 100% of master rights when distributing through Adventure Records.
              </p>
            </div>
            <div className="p-6 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 space-y-3">
              <div className="flex items-center justify-between gap-2 text-[#0a0a0a] dark:text-white font-bold text-base">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4" /> <span>Composition Copyright (C)</span>
                </div>
                <span className="editorial-step-num text-xl">02</span>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
                Also known as <strong>Publishing Right</strong>. This protects the underlying melody, chord progression, and lyrics composed by songwriters and lyricists.
              </p>
            </div>
          </div>
        </div>

        {/* 3. Cover Artwork & Image Copyright Guidelines */}
        <div className="minimal-card rounded-none p-8 space-y-6">
          <div className="space-y-2 border-b border-black/10 dark:border-white/10 pb-3">
            <p className="editorial-eyebrow">03 / Artwork Guidelines</p>
            <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">
              Cover Artwork &amp; Image Copyright Rules
            </h2>
          </div>
          <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
            All cover artwork submitted with your single, EP, or album must strictly comply with international image copyright laws and digital streaming store guidelines:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="p-5 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 space-y-2">
              <h4 className="font-bold text-[#0a0a0a] dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> Allowed Artwork Images
              </h4>
              <ul className="list-disc pl-5 text-zinc-600 dark:text-zinc-400 space-y-1 text-xs">
                <li>Original photographs taken and owned by you or your team</li>
                <li>Custom graphic designs created specifically for your release</li>
                <li>Royalty-free stock images with commercial distribution license</li>
                <li>Commissioned artwork where you hold full commercial usage rights</li>
              </ul>
            </div>
            <div className="p-5 rounded-none bg-red-500/10 border border-red-500/25 space-y-2">
              <h4 className="font-bold text-red-700 dark:text-red-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" /> Prohibited Image Content
              </h4>
              <ul className="list-disc pl-5 text-red-700 dark:text-red-200/80 space-y-1 text-xs">
                <li>Images downloaded from Google Images, Pinterest, or internet searches</li>
                <li>Photos of celebrities, famous artists, or public figures without written consent</li>
                <li>Brand logos, trademarks, store icons (Spotify/Apple logos), or social media handles</li>
                <li>Blurry, low-resolution, or non-square imagery (Minimum 3000x3000px required)</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Rights Retention Guarantee */}
        <div className="minimal-card rounded-none p-8 border border-black dark:border-white bg-zinc-50 dark:bg-[#141414] space-y-3">
          <div className="flex items-center gap-3 font-bold text-lg text-[#0a0a0a] dark:text-white">
            <ShieldCheck className="w-5 h-5" />
            <span>Adventure Records Non-Exclusive Guarantee</span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            When you distribute with Adventure Records, you sign a non-exclusive digital distribution agreement. We never own your masters, we never force multi-year contracts, and you are free to request track takedowns or migration whenever you wish.
          </p>
        </div>

        {/* Links */}
        <div className="minimal-card rounded-none p-8 space-y-4">
          <div className="space-y-2">
            <p className="editorial-eyebrow">04 / Additional Guides</p>
            <h2 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">Explore Additional Guides</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium">
            <Link to="/isrc" className="p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <div>
                <p className="font-bold">ISRC Guide</p>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">Track tracking code</p>
              </div>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/upc" className="p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <div>
                <p className="font-bold">UPC Guide</p>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">Release barcodes</p>
              </div>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/free-music-distribution" className="p-4 rounded-none bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 hover:border-black dark:hover:border-white text-[#0a0a0a] dark:text-white flex items-center justify-between">
              <div>
                <p className="font-bold">Distribution Guide</p>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">Transparent pricing guide</p>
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

export default CopyrightGuide;
