import React from 'react';
import { ShieldCheck, Cpu, TrendingUp, Compass } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const pillars = [
  {
    icon: <ShieldCheck className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    title: "Artist Autonomy First",
    description: "We believe creators should keep their rights and master tapes. We claim 0% of publishing or copyrights."
  },
  {
    icon: <Cpu className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    title: "Direct Delivery Infrastructure",
    description: "We maintain direct store pipelines, bypassing outdated middleware queues for faster catalog updates."
  },
  {
    icon: <TrendingUp className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    title: "Transparent Catalog Reporting",
    description: "Access clear figures on where tracks are streamed and credited across regions and platforms."
  }
];

const roadmapMilestones = [
  {
    year: "Q1 2025",
    title: "Startup Ingestion Pipeline Beta",
    desc: "Beta version launched for independent Indian artists with automated UPC and ISRC assignment."
  },
  {
    year: "Q3 2025",
    title: "Global Store Extensions",
    desc: "Expanded delivery across 150+ stores, Content ID claims support, and contributor payout splits."
  },
  {
    year: "Q1 2026",
    title: "High-Reliability Storage Architecture",
    desc: "Re-engineered catalog persistence and payment verification to guarantee dependable release availability."
  },
  {
    year: "Q4 2026 (Planned)",
    title: "Audio Verification & Release Links",
    desc: "Expanding automated mastering validation, lossless format checks, and release landing links."
  }
];

const About = () => {
  const breadcrumbs = [
    { name: 'Home', url: 'https://adventurerecords.web.app/' },
    { name: 'About Us', url: 'https://adventurerecords.web.app/about' }
  ];

  return (
    <div className="relative pt-20 overflow-x-hidden min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-white font-outfit">

      <SeoHead
        title="About Adventure Records | Music Distribution & Release Management"
        description="Learn about Adventure Records: our mission to support independent music creators with fast store delivery, 100% royalty payouts, and transparent pricing."
        canonicalUrl="https://adventurerecords.web.app/about"
        breadcrumbs={breadcrumbs}
      />

      {/* Hero Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 border-b border-black/15 dark:border-white/15">
        <div className="max-w-3xl space-y-4 text-left">
          <p className="editorial-eyebrow">
            01 / About Our Platform
          </p>
          <h1 className="font-heading font-extrabold text-4xl sm:text-6xl text-[#0a0a0a] dark:text-white tracking-tight">
            Built for Independent Music Creators &amp; Labels
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed">
            Founded in India, Adventure Records provides a straightforward music distribution bridge between independent artists and global streaming services.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="minimal-card rounded-none p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="editorial-eyebrow">02 / Mission</p>
            <h2 className="font-heading font-bold text-2xl text-[#0a0a0a] dark:text-white">Our Mission</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              Legacy distribution platforms take weeks to process releases, obscure earnings statements, and take recurring percentages of your income.
            </p>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              Adventure Records takes a direct approach: clear one-time release pricing, fast uploads, clear analytics, and 100% of your earnings paid back to you.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <div className="w-48 h-48 rounded-none bg-zinc-50 dark:bg-[#141414] border border-black/20 dark:border-white/20 flex items-center justify-center p-4 text-center">
              <div>
                <Compass className="w-9 h-9 text-[#0a0a0a] dark:text-white mx-auto mb-3" />
                <span className="font-heading font-bold text-sm text-[#0a0a0a] dark:text-white tracking-wider block">ADVENTURE RECORDS</span>
                <span className="editorial-tag mt-2">ESTD. 2025</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10 text-left space-y-2">
          <p className="editorial-eyebrow">03 / Principles</p>
          <h2 className="font-heading font-bold text-2xl text-[#0a0a0a] dark:text-white">Core Principles</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pillars.map((p, idx) => (
            <div key={idx} className="minimal-card rounded-none p-8 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <span>{p.icon}</span>
                <span className="editorial-step-num text-xl">0{idx + 1}</span>
              </div>
              <h3 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">{p.title}</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">{p.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Roadmap Timeline */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 mb-16">
        <div className="mb-12 text-left space-y-2">
          <p className="editorial-eyebrow">04 / Roadmap</p>
          <h2 className="font-heading font-bold text-2xl text-[#0a0a0a] dark:text-white">Platform Timeline</h2>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm mt-1">Milestones across our distribution infrastructure</p>
        </div>

        <div className="relative border-l border-black/20 dark:border-white/20 ml-2 space-y-10">
          {roadmapMilestones.map((m, idx) => (
            <div key={idx} className="relative pl-8">
              {/* Square Editorial Marker */}
              <div className="absolute left-[-5px] top-1.5 w-2.5 h-2.5 rounded-none bg-[#0a0a0a] dark:bg-white" />

              <div className="space-y-1.5">
                <span className="editorial-tag font-mono">
                  {m.year}
                </span>
                <h3 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">
                  {m.title}
                </h3>
                <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
                  {m.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};

export default About;
