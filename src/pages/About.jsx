import React from 'react';
import { ShieldCheck, Cpu, TrendingUp, Compass } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const pillars = [
  {
    icon: <ShieldCheck className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    title: "Rights stay with the artist",
    description: "You keep your masters and compositions. We claim 0% of publishing or copyrights."
  },
  {
    icon: <Cpu className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    // [TODO: verify] "Direct store delivery", "150+ platforms", and "24 to 48 hours" claims
    title: "Direct store delivery",
    description: "Releases go straight from review to 150+ platforms in 24 to 48 hours."
  },
  {
    icon: <TrendingUp className="w-5 h-5 text-[#0a0a0a] dark:text-white" />,
    title: "Clear royalty tracking",
    description: "See where tracks play across regions and withdraw 100% of earnings."
  }
];

const roadmapMilestones = [
  {
    year: "Q1 2025",
    title: "Initial platform beta",
    desc: "Launched release uploads for independent artists in India with free ISRC and UPC codes."
  },
  {
    year: "Q3 2025",
    title: "150+ stores & splits",
    desc: "Added delivery across 150+ stores, Content ID claims, and collaborator royalty splits."
  },
  {
    year: "Q1 2026",
    title: "Razorpay & storage updates",
    desc: "Upgraded release storage and automated Razorpay UPI and card verification."
  },
  {
    year: "Q4 2026 (Planned)",
    title: "Audio checks & release links",
    desc: "Adding automated lossless file checks and shareable release pages."
  }
];

const About = () => {
  const breadcrumbs = [
    { name: 'Home', url: 'https://adventurerecords.web.app/' },
    { name: 'About Us', url: 'https://adventurerecords.web.app/about' }
  ];

  return (
    <div className="relative pt-20 overflow-x-hidden min-h-screen bg-transparent text-[#0a0a0a] dark:text-white font-outfit">

      <SeoHead
        title="About Adventure Records | Music Distribution"
        description="Started in India, Adventure Records helps independent artists release songs to 150+ platforms for a one-time fee while keeping 100% royalties."
        canonicalUrl="https://adventurerecords.web.app/about"
        breadcrumbs={breadcrumbs}
      />

      {/* Hero Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 border-b border-black/15 dark:border-white/15">
        <div className="max-w-3xl space-y-4 text-left">
          <p className="editorial-eyebrow">
            01 / About Adventure Records
          </p>
          <h1 className="font-heading font-extrabold text-4xl sm:text-6xl text-[#0a0a0a] dark:text-white tracking-tight">
            Direct music distribution from India
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed">
            Started in 2025, we help independent artists send tracks to 150+ streaming stores without giving up rights or royalties.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="minimal-card rounded-none p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="editorial-eyebrow">02 / Why we built this</p>
            <h2 className="font-heading font-bold text-2xl text-[#0a0a0a] dark:text-white">Why it works differently</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              Many distributors take weeks to review songs, hide payout statements, and charge recurring yearly fees or percentage cuts.
            </p>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              We charge once per release in INR (Single ₹100, EP ₹500, Album ₹1,000) and pass 100% of your royalties back to you.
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
