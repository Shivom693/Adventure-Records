import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Layers, ShieldCheck, PieChart } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const labelFeatures = [
  {
    icon: <Users className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    title: 'Multi-Artist Rosters',
    description: 'Manage multiple artist profiles under one record label dashboard.'
  },
  {
    icon: <PieChart className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    title: 'Royalty Splits',
    description: 'Set payout percentages for artists, producers, and writers on each track.'
  },
  {
    icon: <ShieldCheck className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    // [TODO: verify] YouTube Content ID claim
    title: 'YouTube Content ID',
    description: 'Collect earnings when users upload videos containing your label catalog.'
  },
  {
    icon: <Layers className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    title: 'Catalog Transfers',
    description: 'Upload new releases or bring back-catalogs over with existing ISRC codes.'
  }
];

const Labels = () => {
  return (
    <div className="relative pt-12 pb-24 overflow-x-hidden min-h-screen bg-transparent text-[#0a0a0a] dark:text-white font-outfit">

      <SeoHead
        title="For Record Labels | Adventure Records Music Distribution"
        description="Manage multiple artist rosters, track delivery schedules, claim YouTube Content ID, and configure royalty splits from one record label account."
        canonicalUrl="https://adventurerecords.web.app/labels"
        breadcrumbs={[
          { name: 'Home', url: 'https://adventurerecords.web.app/' },
          { name: 'Labels', url: 'https://adventurerecords.web.app/labels' }
        ]}
      />

      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 border-b border-black/15 dark:border-white/15">
        <div className="max-w-3xl space-y-4 text-left">
          <p className="editorial-eyebrow">
            01 / Record Labels
          </p>
          <h1 className="font-heading font-black text-4xl sm:text-6xl text-[#0a0a0a] dark:text-white tracking-tight">
            Built for independent record labels
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-base leading-relaxed">
            Run multiple artists, track schedules, and split royalties from one account.
          </p>
        </div>
      </section>

      {/* Label Feature Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-8 text-left">
          <p className="editorial-eyebrow">02 / Capabilities</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-black/15 dark:bg-white/15 border border-black/15 dark:border-white/15">
          {labelFeatures.map((feat, idx) => (
            <div
              key={idx}
              className="p-8 sm:p-10 rounded-none bg-white dark:bg-[#111111] space-y-4"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#0a0a0a] dark:text-white">{feat.icon}</span>
              </div>
              <h3 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">{feat.title}</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">{feat.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Roster & Enterprise Stats */}
      <section className="border-y border-black/15 dark:border-white/15 bg-black/[0.025] dark:bg-white/[0.025] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="editorial-eyebrow mb-6">03 / Infrastructure Scale</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="space-y-1 border-l-2 border-black dark:border-white pl-5">
              <p className="font-heading font-black text-4xl text-[#0a0a0a] dark:text-white">1,200+</p>
              <p className="text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 font-semibold">Independent Labels Onboarded</p>
            </div>
            <div className="space-y-1 border-l-2 border-black dark:border-white pl-5">
              {/* [TODO: verify] Delivery SLA wording ("24h" vs "24 to 48 hours") */}
              <p className="font-heading font-black text-4xl text-[#0a0a0a] dark:text-white">24h</p>
              <p className="text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 font-semibold">Fast-Track Ingestion Speed</p>
            </div>
            <div className="space-y-1 border-l-2 border-black dark:border-white pl-5">
              <p className="font-heading font-black text-4xl text-[#0a0a0a] dark:text-white">100%</p>
              <p className="text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 font-semibold">Royalty Payout Accuracy</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="minimal-card p-8 sm:p-12 rounded-none bg-zinc-50 dark:bg-[#141414] border border-black dark:border-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 text-left max-w-xl">
            <h2 className="font-heading font-bold text-3xl text-[#0a0a0a] dark:text-white">Start releasing under your label</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              Set up your label account with artist profiles and direct support.
            </p>
          </div>
          <Link
            to="/signup"
            className="btn-primary text-sm shrink-0"
          >
            Start a label account
          </Link>
        </div>
      </section>

    </div>
  );
};

export default Labels;
