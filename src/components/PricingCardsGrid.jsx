import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

export const PRICING_PLANS = [
  {
    name: 'SINGLE',
    badge: 'Debut Release',
    price: '₹100',
    period: 'Per Release',
    subtitle: 'For 1-track releases',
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
    price: '₹500',
    period: 'Per Release',
    subtitle: 'For 2–6 track releases',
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
    price: '₹1,000',
    period: 'Per Release',
    subtitle: 'For 7+ track releases',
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
 * Shared pricing cards grid used on Home and Pricing pages.
 */
const PricingCardsGrid = ({ ctaTarget = '/upload' }) => {
  return (
    <div className="space-y-8">
      {/* Flat Monochrome Highlights Strip */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
        <span>100% Artist Royalties</span>
        <span aria-hidden="true">/</span>
        <span>Zero Annual Renewal Fees</span>
        <span aria-hidden="true">/</span>
        <span>Instant Razorpay UPI &amp; Card Unlock</span>
      </div>

      {/* 3-Column Square Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch max-w-6xl mx-auto">
        {PRICING_PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`minimal-card p-7 sm:p-8 flex flex-col justify-between relative ${
              plan.popular
                ? 'border-2 border-black dark:border-white bg-zinc-50 dark:bg-[#171717]'
                : 'border border-black/15 dark:border-white/15'
            }`}
          >
            {plan.popular && (
              <span className="absolute -top-3 left-6 px-3 py-0.5 rounded-none bg-black text-white dark:bg-white dark:text-black font-bold text-[10px] uppercase tracking-widest">
                Most Popular
              </span>
            )}

            <div className="space-y-6">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="font-heading font-black text-2xl text-[#0a0a0a] dark:text-white tracking-tight">
                    {plan.name}
                  </h3>
                  <p className="text-zinc-600 dark:text-zinc-400 text-xs font-medium">{plan.subtitle}</p>
                </div>

                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 pt-1">
                  {plan.popular ? 'Best Value' : plan.badge}
                </span>
              </div>

              {/* Price Box */}
              <div className="rounded-none p-4 sm:p-5 flex items-baseline justify-between gap-2 bg-zinc-100 dark:bg-white/5 border border-black/10 dark:border-white/10">
                <div>
                  <span className="font-heading font-black text-4xl sm:text-5xl tracking-tight text-[#0a0a0a] dark:text-white">
                    {plan.price}
                  </span>
                  <span className="text-zinc-600 dark:text-zinc-400 text-xs font-semibold ml-1.5">
                    / {plan.period}
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                  One-Time
                </span>
              </div>

              <ul className="space-y-3 text-xs text-[#0a0a0a] dark:text-zinc-200">
                {plan.features.map((feat, fIdx) => (
                  <li key={fIdx} className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 shrink-0 text-[#0a0a0a] dark:text-white" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8">
              <Link
                to={ctaTarget}
                className={`block w-full py-3.5 rounded-none font-bold text-center text-xs tracking-wide transition-colors ${
                  plan.popular ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                {plan.cta} &rarr;
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PricingCardsGrid;
