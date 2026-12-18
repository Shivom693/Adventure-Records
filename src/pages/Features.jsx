import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, Shield, Activity, Share2, Check } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const features = [
  {
    icon: <Globe className="w-6 h-6 text-[#0a0a0a] dark:text-white" />,
    // [TODO: verify] "150+ stores" and "24 to 48 hours" delivery claims
    title: "150+ Digital Stores",
    description: "Upload once to reach Spotify, Apple Music, Tidal, Amazon, and JioSaavn.",
    highlights: ["Delivery in 24 to 48 hours", "JioSaavn distribution included", "TikTok & Instagram audio"]
  },
  {
    icon: <Activity className="w-6 h-6 text-[#0a0a0a] dark:text-white" />,
    title: "Stream Analytics",
    description: "Check daily stream counts, listener countries, and platform breakdowns inside your dashboard.",
    highlights: ["Daily stream logs", "Country breakdown", "Playlist placement tracking"]
  },
  {
    icon: null,
    // [TODO: verify] Audio format consistency across pages ("24-bit WAV & FLAC" vs 16-bit/MP3 on /upload)
    title: "Audio & Format Checks",
    description: "Verify sample rate, bit depth, and LUFS loudness so files match Spotify and Apple Music specs.",
    highlights: ["LUFS loudness checks", "Format checks", "24-bit WAV & FLAC"]
  },
  {
    icon: <Share2 className="w-6 h-6 text-[#0a0a0a] dark:text-white" />,
    title: "Royalty Splits",
    description: "Set exact payout shares for producers, songwriters, and featured artists on a release.",
    highlights: ["Automatic payout splits", "Writer credits registry", "Clear contributor accounting"]
  },
  {
    icon: <Shield className="w-6 h-6 text-[#0a0a0a] dark:text-white" />,
    // [TODO: verify] YouTube Content ID claim
    title: "Content ID Protection",
    description: "Collect ad earnings when people use your music in videos on YouTube, TikTok, or Meta.",
    highlights: ["YouTube Content ID claims", "TikTok audio tracking", "Rights claim protection"]
  }
];

const pipeline = [
  { name: 'Spotify Catalog Ingestion',  status: 'Distributed',    progress: 100 },
  { name: 'Apple Music Audio Sync',     status: 'Distributed',    progress: 100 },
  { name: 'YouTube Content ID Matching',status: 'Processing',     progress: 65 },
  { name: 'JioSaavn Audio Feed',        status: 'Pending Review', progress: 20 },
];

const Features = () => {
  return (
    <div className="relative pt-20 overflow-x-hidden min-h-screen bg-transparent text-[#0a0a0a] dark:text-white font-outfit">

      <SeoHead
        title="Distribution Features | Adventure Records Music Distribution"
        description="Deliver songs to 150+ stores, track daily stream counts, split royalties, get free ISRC and UPC codes, and claim YouTube Content ID."
        canonicalUrl="https://adventurerecords.web.app/distribution"
      />

      {/* ── Hero Header (Left Aligned) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 border-b border-black/15 dark:border-white/15">
        <div className="max-w-3xl space-y-4 text-left">
          <p className="editorial-eyebrow">
            01 / Features
          </p>
          <h1 className="font-heading font-extrabold text-4xl sm:text-6xl tracking-tight text-[#0a0a0a] dark:text-white">
            How we deliver your music
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed">
            Built for solo artists and independent labels. Upload your audio, track streams, and collect 100% of your royalties.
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
                <div className="flex items-center justify-between mb-6">
                  {feat.icon ? (
                    feat.icon
                  ) : (
                    <span className="editorial-tag">Audio Engine</span>
                  )}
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
            <p className="editorial-eyebrow !text-zinc-400">
              02 / Store Delivery
            </p>
            {/* [TODO: verify] "Direct to digital stores" claim */}
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white">
              Direct to digital stores
            </h2>

            <p className="text-sm leading-relaxed text-zinc-300">
              When you upload a track, we check the audio files and credits, assign free UPC and ISRC codes, and send it out to stores.
            </p>

            <div className="flex flex-col gap-3">
              {[
                'Free UPC and ISRC codes',
                '24-bit WAV and FLAC audio checks',
                'Store pitch notes support',
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 text-sm text-zinc-200"
                >
                  <Check className="w-4 h-4 text-white shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                to="/upload"
                className="btn-primary text-xs uppercase tracking-wider"
              >
                Upload a release
              </Link>
            </div>
          </div>

          {/* Right — Live Pipeline Card */}
          <div className="rounded-none p-8 bg-[#141414] border border-white/20 space-y-6">
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <h4 className="font-heading text-xs font-bold uppercase tracking-widest text-zinc-400">
                Delivery Queue Status
              </h4>
              <span className="editorial-tag editorial-tag-success">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Operational
              </span>
            </div>

            <div className="space-y-5">
              {pipeline.map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-xs font-medium text-zinc-200">
                      {item.name}
                    </span>
                    <span className="editorial-tag">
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
