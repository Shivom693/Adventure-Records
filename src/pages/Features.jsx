import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, Shield, Activity, Share2, Check, ArrowRight } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const features = [
  {
    icon: <Globe className="w-6 h-6 text-[#0a0a0a] dark:text-white" />,
    code: "01",
    title: "Worldwide Ingestion",
    description: "Submit once and reach 150+ music services globally. Your tracks are delivered directly to Spotify, Apple Music, Tidal, Amazon, and domestic outlets such as JioSaavn and Wynk.",
    highlights: ["Delivery in 24-48 Hours", "JioSaavn & Wynk Included", "TikTok & Instagram Feeds"]
  },
  {
    icon: <Activity className="w-6 h-6 text-[#0a0a0a] dark:text-white" />,
    code: "02",
    title: "Live Analytical Console",
    description: "Receive daily stream statistics, demographic breakdowns, listener ages, and country performance. View stats directly in your console without waiting months for spreadsheets.",
    highlights: ["Daily Stream Logs", "Geographic Breakdowns", "Playlist Placement Alerts"]
  },
  {
    icon: null,
    code: "03",
    title: "Loudness & Format Verification",
    description: "Prepare your tracks for streaming stores properly. Built-in audio format validation checks sample rate, bit depth, and LUFS loudness standards for Spotify and Apple Music.",
    highlights: ["LUFS Loudness Checks", "Audio Quality Verification", "Format Support (24-bit WAV/FLAC)"]
  },
  {
    icon: <Share2 className="w-6 h-6 text-[#0a0a0a] dark:text-white" />,
    code: "04",
    title: "Collaborator Split Shares",
    description: "Automatically track royalty splits across producers, featured artists, and writers so contributors receive accurate payout shares.",
    highlights: ["Direct Payout Splits", "Writers Credit Registry", "Clear Contributor Accounting"]
  },
  {
    icon: <Shield className="w-6 h-6 text-[#0a0a0a] dark:text-white" />,
    code: "05",
    title: "Official Content ID Protection",
    description: "Collect monetization royalties from user-uploaded videos containing your tracks across YouTube Content ID, TikTok audio tracking, and Meta Rights Manager.",
    highlights: ["YouTube Content ID Claims", "TikTok Audio Protection", "Copyright Registry Safeguard"]
  }
];

const pipeline = [
  { name: 'Spotify Catalog Ingestion',  status: 'Distributed',    progress: 100 },
  { name: 'Apple Music Audio Sync',     status: 'Distributed',    progress: 100 },
  { name: 'YouTube Content ID Matching',status: 'Processing',     progress: 65 },
  { name: 'JioSaavn / Wynk Audio Feed', status: 'Pending Review', progress: 20 },
];

const Features = () => {
  return (
    <div className="relative pt-20 overflow-x-hidden min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-white font-outfit">

      <SeoHead
        title="Distribution Features & Delivery Network | Adventure Records"
        description="Explore Adventure Records distribution tools: 150+ store ingestion, analytics, royalty splits, ISRC/UPC management, and YouTube Content ID."
        canonicalUrl="https://adventurerecords.web.app/distribution"
      />

      {/* ── Hero Header (Left Aligned) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 border-b border-black/15 dark:border-white/15">
        <div className="max-w-3xl space-y-4 text-left">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
            Platform Capabilities
          </p>
          <h1 className="font-heading font-extrabold text-4xl sm:text-6xl tracking-tight text-[#0a0a0a] dark:text-white">
            Distribution Infrastructure for Independent Creators
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed">
            From solo recording artists to multi-artist labels, Adventure Records provides practical tools to deliver, protect, and monetize your catalog.
          </p>
        </div>
      </section>

      {/* ── Features Matrix ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feat, idx) => (
            <div
              key={idx}
              className={`minimal-card rounded-none p-8 flex flex-col justify-between ${
                idx === features.length - 1 ? 'md:col-span-2' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  {feat.icon ? (
                    <div className="p-2.5 rounded-none border border-black/15 dark:border-white/15 bg-zinc-50 dark:bg-white/5">
                      {feat.icon}
                    </div>
                  ) : (
                    <span className="font-mono text-xs font-bold text-zinc-500 dark:text-zinc-400">AUDIO ENGINE</span>
                  )}
                  <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{feat.code}</span>
                </div>

                <h3 className="font-heading font-bold text-xl mb-3 text-[#0a0a0a] dark:text-white">
                  {feat.title}
                </h3>

                <p className="text-sm leading-relaxed mb-6 text-zinc-600 dark:text-zinc-400">
                  {feat.description}
                </p>
              </div>

              <ul className="space-y-2.5 pt-5 border-t border-black/10 dark:border-white/10">
                {feat.highlights.map((h, hIdx) => (
                  <li key={hIdx} className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 font-medium">
                    <Check className="w-4 h-4 shrink-0 text-[#0a0a0a] dark:text-white" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── Deliver to Global Stores — Solid Monochrome Contrast Band ── */}
      <section className="dark-section-band py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

          {/* Left — Copy */}
          <div className="space-y-6 text-left">
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white">
              Direct Store Delivery
            </h2>

            <p className="text-sm leading-relaxed text-zinc-300">
              When you submit a release on Adventure Records, our system checks audio formatting and metadata compliance immediately, assigns standard UPC and ISRC identifiers, and queues store delivery.
            </p>

            <div className="flex flex-col gap-3">
              {[
                'Compliant UPC and ISRC Codes Included',
                'High-Fidelity WAV/FLAC Audio Ingestion',
                'Store Editorial Pitching Metadata Support',
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 text-sm text-zinc-200"
                >
                  <div className="flex-shrink-0 w-5 h-5 rounded-none flex items-center justify-center bg-white/10 border border-white/25">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-none bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 transition-colors"
              >
                Upload a Release <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right — Live Pipeline Card */}
          <div className="rounded-none p-8 bg-[#141414] border border-white/20 space-y-6">
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <h4 className="font-heading text-xs font-bold uppercase tracking-widest text-zinc-400">
                Delivery Queue Status
              </h4>
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Operational
              </span>
            </div>

            <div className="space-y-5">
              {pipeline.map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-zinc-200">
                      {item.name}
                    </span>
                    <span className="text-[10px] font-mono font-semibold text-zinc-300 border border-white/15 px-2 py-0.5 rounded-none">
                      {item.status}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-none bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-none bg-white"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 text-[11px] font-mono text-zinc-400">
              Queue Telemetry · Standard IST Processing Window
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Features;
