import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ArrowRight } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const resourcesList = [
  {
    title: 'Free Music Distribution Guide',
    description: 'How zero-commission vs fee-per-release pricing works, plus audio and artwork specs.',
    link: '/free-music-distribution',
    badge: 'Guide'
  },
  {
    title: 'Worldwide Music Distribution',
    description: 'How songs go out to Spotify, Apple Music, JioSaavn, Wynk, and 150+ platforms.',
    link: '/music-distribution',
    badge: 'Overview'
  },
  {
    title: 'Independent Artist Guide',
    description: 'What solo musicians and bands need before scheduling a release without a label.',
    link: '/music-distribution-for-artists',
    badge: 'Artist'
  },
  {
    title: 'Music Distribution in India',
    description: 'Release songs to JioSaavn, Wynk, and Gaana with local INR pricing and UPI payment.',
    link: '/music-distribution-india',
    badge: 'India Focus'
  },
  {
    title: 'ISRC Code Guide',
    description: 'How 12-character ISRC track codes count plays and keep stream stats on transfers.',
    link: '/isrc',
    badge: 'Technical'
  },
  {
    title: 'UPC Barcode Guide',
    description: 'How UPC and EAN barcodes identify your Single, EP, or Album package.',
    link: '/upc',
    badge: 'Technical'
  },
  {
    title: 'Music Copyright & Ownership',
    description: 'The difference between master rights and composition rights, plus artwork rules.',
    link: '/copyright',
    badge: 'Legal'
  },
  {
    title: 'Single, EP & Album Pricing',
    description: 'Compare one-time release fees: Single (₹100), EP (₹500), and Album (₹1,000).',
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
    <div className="relative pt-12 pb-24 overflow-x-hidden min-h-screen bg-transparent text-[#0a0a0a] dark:text-white font-outfit">

      <SeoHead
        title="Music Distribution Resources & Guides | Adventure Records"
        description="Practical guides on music distribution, ISRC codes, UPC barcodes, copyright, and release preparation for independent artists."
        canonicalUrl="https://adventurerecords.web.app/resources"
        breadcrumbs={breadcrumbs}
      />

      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 border-b border-black/15 dark:border-white/15">
        <div className="max-w-3xl space-y-4 text-left">
          <p className="editorial-eyebrow">
            01 / Guides &amp; Answers
          </p>
          <h1 className="font-heading font-black text-4xl sm:text-6xl text-[#0a0a0a] dark:text-white tracking-tight">
            Release guides
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-base leading-relaxed">
            Clear answers on audio specs, copyright rules, ISRC barcodes, and royalties.
          </p>
        </div>
      </section>

      {/* Resources Cards Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-8 text-left">
          <p className="editorial-eyebrow">02 / Resource Library</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-black/15 dark:bg-white/15 border border-black/15 dark:border-white/15">
          {resourcesList.map((res, idx) => (
            <div
              key={idx}
              className="p-6 flex flex-col justify-between space-y-4 bg-white dark:bg-[#111111]"
            >
              <div className="space-y-3">
                <span className="editorial-tag w-fit">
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
        <div className="minimal-card rounded-none p-8 sm:p-10 border border-black dark:border-white bg-zinc-50 dark:bg-[#141414] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 text-left max-w-xl">
            <HelpCircle className="w-7 h-7 text-[#0a0a0a] dark:text-white shrink-0 mt-1" />
            <div className="space-y-1">
              <h2 className="font-heading font-bold text-2xl text-[#0a0a0a] dark:text-white">Still have a question?</h2>
              <p className="text-zinc-600 dark:text-zinc-400 text-sm">
                Message our team directly for help with a release or payment.
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="btn-primary text-sm shrink-0"
          >
            Contact support
          </Link>
        </div>
      </section>

    </div>
  );
};

export default Resources;
