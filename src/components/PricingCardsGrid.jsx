import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Music, Disc, Disc2, Sparkles, ShieldCheck, Zap } from 'lucide-react';

export const PRICING_PLANS = [
  {
    name: 'SINGLE',
    badge: 'Best for Debuts',
    emoji: '🎵',
    icon: Music,
    price: '₹100',
    period: 'Per Release',
    subtitle: 'For 1-track releases',
    accentBorder: 'border-emerald-500/40 dark:border-emerald-400/35 hover:border-emerald-500/80',
    accentGlow: 'hover:shadow-[0_18px_45px_-12px_rgba(16,185,129,0.28)]',
    priceBoxClass: 'bg-emerald-500/10 border border-emerald-500/30',
    priceTextClass: 'text-emerald-700 dark:text-emerald-400',
    pillClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30',
    checkClass: 'text-emerald-600 dark:text-emerald-400',
    features: [
      'Worldwide digital distribution',
      'Release delivery to 150+ platforms',
      'Free ISRC & UPC/EAN codes',
      'Release metadata management',
      '100% royalty retention',
      'Basic release analytics'
    ],
    cta: 'Release a Single',
    popular: false
  },
  {
    name: 'EP',
    badge: 'Most Popular',
    emoji: '💿',
    icon: Disc,
    price: '₹500',
    period: 'Per Release',
    subtitle: 'For 2–6 track releases',
    accentBorder: 'border-2 border-[#585589] dark:border-indigo-400/70 ring-2 ring-[#585589]/20 dark:ring-indigo-400/20',
    accentGlow: 'shadow-[0_22px_60px_-14px_rgba(88,85,137,0.42)] hover:shadow-[0_28px_70px_-12px_rgba(88,85,137,0.55)]',
    priceBoxClass: 'bg-[#585589]/12 dark:bg-indigo-500/15 border border-[#585589]/35 dark:border-indigo-400/40',
    priceTextClass: 'text-[#050315] dark:text-white',
    pillClass: 'bg-[#585589]/15 text-[#4338ca] dark:text-indigo-300 border border-[#585589]/35',
    checkClass: 'text-[#585589] dark:text-indigo-400',
    features: [
      'Worldwide digital distribution',
      'Priority express DSP delivery',
      'Free ISRC & UPC/EAN codes',
      'Complete metadata management',
      '100% royalty retention',
      'Release analytics & catalog tools',
      'Multi-track EP sequencing'
    ],
    cta: 'Distribute Your EP',
    popular: true
  },
  {
    name: 'ALBUM',
    badge: 'Full Catalog',
    emoji: '💽',
    icon: Disc2,
    price: '₹1,000',
    period: 'Per Release',
    subtitle: 'For 7+ track releases',
    accentBorder: 'border-purple-500/40 dark:border-purple-400/35 hover:border-purple-500/80',
    accentGlow: 'hover:shadow-[0_18px_45px_-12px_rgba(168,85,247,0.28)]',
    priceBoxClass: 'bg-purple-500/10 border border-purple-500/30',
    priceTextClass: 'text-purple-700 dark:text-purple-300',
    pillClass: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30',
    checkClass: 'text-purple-600 dark:text-purple-400',
    features: [
      'Worldwide digital distribution',
      'Priority express DSP delivery',
      'Free ISRC & UPC/EAN codes',
      'Complete metadata management',
      '100% royalty retention',
      'Release analytics & catalog tools',
      'Full album tracklist & splits'
    ],
    cta: 'Distribute Your Album',
    popular: false
  }
];

/**
 * Shared highlighted pricing cards showcase used on Home and Pricing pages.
 */
const PricingCardsGrid = ({ ctaTarget = '/upload' }) => {
  return (
    <div className="relative">
      {/* Ambient Radial Highlight Behind Pricing Cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -top-8 bottom-4 rounded-3xl bg-gradient-to-r from-emerald-500/10 via-[#585589]/15 to-purple-500/10 blur-3xl opacity-80"
      />

      {/* Quick Value Highlights Strip */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 mb-10">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="w-3.5 h-3.5" /> 100% Artist Royalties
        </span>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border border-[#585589]/35 bg-[#585589]/10 text-[#4338ca] dark:text-indigo-300">
          <Sparkles className="w-3.5 h-3.5" /> Zero Annual Renewal Fees
        </span>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300">
          <Zap className="w-3.5 h-3.5" /> Instant Razorpay UPI / Card Unlock
        </span>
      </div>

      {/* 3-Column Highlighted Cards */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8 items-stretch max-w-6xl mx-auto">
        {PRICING_PLANS.map((plan) => {
          const IconComponent = plan.icon;
          return (
            <div
              key={plan.name}
              className={`minimal-card p-7 sm:p-8 flex flex-col justify-between relative transition-all duration-300 hover:-translate-y-1.5 ${
                plan.popular ? 'md:-translate-y-2' : ''
              } ${plan.accentBorder} ${plan.accentGlow}`}
            >
              {plan.popular && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-black text-white dark:bg-[#585589] dark:text-white font-extrabold text-[10px] uppercase tracking-widest border border-black dark:border-indigo-300/50 shadow-lg whitespace-nowrap">
                  ★ Most Popular
                </span>
              )}

              <div className="space-y-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl" aria-hidden="true">{plan.emoji}</span>
                      <h3 className="font-heading font-black text-2xl text-[#050315] dark:text-white tracking-wide">
                        {plan.name}
                      </h3>
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400 text-xs font-medium">{plan.subtitle}</p>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 inline-flex items-center gap-1 ${plan.pillClass}`}>
                    <IconComponent className="w-3 h-3" />
                    {plan.popular ? 'Best Value' : plan.badge}
                  </span>
                </div>

                {/* Highlighted Price Box */}
                <div className={`rounded-2xl p-4 sm:p-5 flex items-baseline justify-between gap-2 ${plan.priceBoxClass}`}>
                  <div>
                    <span className={`font-heading font-black text-4xl sm:text-5xl tracking-tight ${plan.priceTextClass}`}>
                      {plan.price}
                    </span>
                    <span className="text-zinc-600 dark:text-zinc-300 text-xs font-semibold ml-1.5">
                      / {plan.period}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                    One-Time
                  </span>
                </div>

                <ul className="space-y-3 text-xs text-[#050315] dark:text-zinc-200">
                  {plan.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2.5">
                      <Check className={`w-4 h-4 shrink-0 ${plan.checkClass}`} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8">
                <Link
                  to={ctaTarget}
                  className={`block w-full py-4 rounded-xl font-bold text-center text-xs tracking-wide transition-all ${
                    plan.popular ? 'btn-primary shadow-lg' : 'btn-secondary'
                  }`}
                >
                  {plan.cta} →
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PricingCardsGrid;
