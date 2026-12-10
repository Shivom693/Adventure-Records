import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, HelpCircle, ArrowRight } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const resourcesList = [
  {
    title: 'Free Music Distribution Guide',
    description: 'Comprehensive guide explaining how free distribution works, metadata, audio specs, royalties, and transparent pricing.',
    link: '/free-music-distribution',
    badge: 'Guide'
  },
  {
    title: 'Worldwide Music Distribution',
    description: 'Learn how Adventure Records delivers tracks to Spotify, Apple Music, JioSaavn, Wynk and 150+ stores globally.',
    link: '/music-distribution',
    badge: 'Overview'
  },
  {
    title: 'Independent Artist Guide',
    description: 'Everything DIY artists, solo musicians, and bands need to know to release music with 100% royalty retention.',
    link: '/music-distribution-for-artists',
    badge: 'Artist'
  },
  {
    title: 'Music Distribution in India',
    description: 'Tailored distribution guide for Indian artists with JioSaavn, Wynk, Gaana coverage and INR UPI payments.',
    link: '/music-distribution-india',
    badge: 'India Focus'
  },
  {
    title: 'ISRC Code Guide',
    description: 'Learn how International Standard Recording Codes (ISRC) identify audio recordings and track play royalties.',
    link: '/isrc',
    badge: 'Technical'
  },
  {
    title: 'UPC Barcode Guide',
    description: 'Understand Universal Product Codes (UPC/EAN) for single, EP, and album release packages.',
    link: '/upc',
    badge: 'Technical'
  },
  {
    title: 'Music Copyright & Ownership',
    description: 'Protect your sound recordings, master rights, composition copyrights, and understand non-exclusive agreements.',
    link: '/copyright',
    badge: 'Legal'
  },
  {
    title: 'Single, EP & Album Release Options',
    description: 'Explore one-time release options: Single (₹100), EP (₹500), and Album (₹1,000) with zero recurring fees.',
    link: '/pricing',
    badge: 'Pricing'
  }
];

const Resources = () => {
  const breadcrumbs = [
    { name: 'Home', url: 'https://adventurerecords.web.app/' },
    { name: 'Resources', url: 'https://adventurerecords.web.app/resources' }
  ];

  return (
    <div className="relative pt-12 pb-24 overflow-x-hidden min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-white font-outfit">

      <SeoHead
        title="Music Distribution Resources & Guides | Adventure Records"
        description="Comprehensive guides on music distribution, ISRC codes, UPC barcodes, music copyright, and release strategies for independent artists."
        canonicalUrl="https://adventurerecords.web.app/resources"
        breadcrumbs={breadcrumbs}
      />

      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 border-b border-black/15 dark:border-white/15">
        <div className="max-w-3xl space-y-4 text-left">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
            <BookOpen className="w-3.5 h-3.5" /> Knowledge Center &amp; Guides
          </div>
          <h1 className="font-heading font-black text-4xl sm:text-6xl text-[#0a0a0a] dark:text-white tracking-tight">
            Creator Resources &amp; Guides
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-base leading-relaxed">
            Everything you need to know about releasing music, audio formats, copyright guidelines, barcode rules, and transparent distribution.
          </p>
        </div>
      </section>

      {/* Resources Cards Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-black/15 dark:bg-white/15 border border-black/15 dark:border-white/15">
          {resourcesList.map((res, idx) => (
            <div
              key={idx}
              className="p-6 flex flex-col justify-between space-y-4 bg-white dark:bg-[#111111]"
            >
              <div className="space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  {res.badge}
                </span>
                <h3 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">{res.title}</h3>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">{res.description}</p>
              </div>

              <div className="pt-4 border-t border-black/10 dark:border-white/10">
                <Link
                  to={res.link}
                  className="inline-flex items-center gap-2 text-[#0a0a0a] dark:text-white hover:underline font-semibold text-xs tracking-wide"
                >
                  Read Guide <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Help Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="minimal-card rounded-none p-8 sm:p-10 border-2 border-black dark:border-white bg-zinc-50 dark:bg-[#141414] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 text-left max-w-xl">
            <HelpCircle className="w-7 h-7 text-[#0a0a0a] dark:text-white shrink-0 mt-1" />
            <div className="space-y-1">
              <h2 className="font-heading font-bold text-2xl text-[#0a0a0a] dark:text-white">Need Direct Support?</h2>
              <p className="text-zinc-600 dark:text-zinc-400 text-sm">
                Our support desk and help assistant are available to answer your distribution questions.
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="btn-primary inline-flex items-center gap-2 px-8 py-3.5 rounded-none font-semibold text-sm shrink-0"
          >
            Contact Support Team
          </Link>
        </div>
      </section>

    </div>
  );
};

export default Resources;
