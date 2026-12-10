import React from 'react';
import { Globe } from 'lucide-react';

const platformNodes = [
  { name: 'Spotify', sub: 'Streams & Editorial Pitching', code: 'DSP-01' },
  { name: 'Apple Music', sub: 'Lossless & Spatial Audio', code: 'DSP-02' },
  { name: 'YouTube Music', sub: 'Content ID & Official Channel', code: 'DSP-03' },
  { name: 'Amazon Music', sub: 'HD Streaming Catalog', code: 'DSP-04' },
  { name: 'Instagram & Facebook', sub: 'Reels Audio & Stories Sync', code: 'SOC-05' },
  { name: 'JioSaavn & Wynk', sub: 'India Regional Distribution', code: 'IND-06' }
];

const EcosystemVisual = () => {
  return (
    <div className="w-full max-w-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#111111] rounded-none select-none font-outfit">
      {/* Header Bar */}
      <div className="px-5 py-4 border-b border-black/15 dark:border-white/15 flex items-center justify-between bg-zinc-50 dark:bg-[#141414]">
        <div>
          <p className="text-[10px] font-bold tracking-widest uppercase text-zinc-500 dark:text-zinc-400">
            Adventure Records
          </p>
          <h3 className="font-heading font-bold text-sm text-[#0a0a0a] dark:text-white">
            Direct Store Delivery Network
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Active
        </span>
      </div>

      {/* Store Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-black/10 dark:bg-white/10">
        {platformNodes.map((platform) => (
          <div
            key={platform.name}
            className="bg-white dark:bg-[#111111] p-4 flex flex-col justify-between gap-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                {platform.code}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </div>
            <div>
              <p className="font-heading font-bold text-sm text-[#0a0a0a] dark:text-white">
                {platform.name}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                {platform.sub}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Strip */}
      <div className="px-5 py-3.5 border-t border-black/15 dark:border-white/15 bg-zinc-50 dark:bg-[#141414] flex items-center justify-between text-xs text-zinc-700 dark:text-zinc-300 font-medium">
        <span className="flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-400" />
          150+ Digital Stores Worldwide
        </span>
        <span className="font-mono text-[11px] font-bold text-[#0a0a0a] dark:text-white">
          100% Royalties
        </span>
      </div>
    </div>
  );
};

export default EcosystemVisual;
