import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

export const PRICING_PLANS = [
  {
    name: 'SINGLE',
    badge: 'Single Track',
    price: '₹100',
    period: 'Per Release',
    subtitle: 'For 1 song',
    features: [
      // [TODO: verify] "150+ stores" claim
      'Delivery to 150+ stores',
      'Free ISRC & UPC codes',
      'Track metadata management',
      '100% royalty payout',
      'Release analytics'
    ],
    cta: 'Release a Single',
    popular: false
  },
  {
    name: 'EP',
    badge: 'Popular',
    price: '₹500',
    period: 'Per Release',
    subtitle: 'For 2 to 6 songs',
    features: [
      'Delivery to 150+ stores',
      // [TODO: verify] "24-48 hour express delivery" appears on EP & Album but missing on Single
      '24-48 hour express delivery',
      'Free ISRC & UPC codes',
      'Track metadata management',
      '100% royalty payout',
      'Multi-track EP sequencing'
    ],
    cta: 'Release an EP',
    popular: true
  },
  {
    name: 'ALBUM',
    badge: 'Full Catalog',
    price: '₹1,000',
    period: 'Per Release',
    subtitle: 'For 7 or more songs',
    features: [
      'Delivery to 150+ stores',
      // [TODO: verify] "24-48 hour express delivery" appears on EP & Album but missing on Single
      '24-48 hour express delivery',
      'Free ISRC & UPC codes',
      'Track metadata management',
      '100% royalty payout',
      'Full tracklist & royalty splits'
    ],
    cta: 'Release an Album',
    popular: false
  }
];

/**
 * Shared pricing cards grid used on Home and Pricing pages.
 */
const PricingCardsGrid = ({ ctaTarget = '/upload' }) => {
  return (
    <div className="space-y-8">
      {/* Editorial Platform Guarantees Strip */}
      <div className="platform-strip justify-start md:justify-center max-w-4xl mx-auto">
        <span className="platform-strip-item">100% Artist Royalties</span>
        <span className="platform-strip-item">No Annual Fees</span>
        <span className="platform-strip-item">UPI &amp; Card Payment via Razorpay</span>
      </div>

      {/* 3-Column Square Card Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch max-w-6xl mx-auto">
        {PRICING_PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`minimal-card p-7 sm:p-8 flex flex-col justify-between relative ${
              plan.popular
                ? 'border-black dark:border-white'
                : ''
            }`}
          >
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="editorial-tag shrink-0">
                  {plan.popular ? 'Popular' : plan.badge}
                </span>
                <span className="editorial-eyebrow whitespace-nowrap shrink-0">
                  One-Time
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="font-heading font-black text-2xl text-[#0a0a0a] dark:text-white tracking-tight">
                  {plan.name}
                </h3>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs font-medium">{plan.subtitle}</p>
              </div>

              {/* Price Box */}
              <div className="rounded-none p-4 sm:p-5 flex items-baseline justify-between gap-2 border border-black/15 dark:border-white/15">
                <div>
                  <span className="font-heading font-black text-4xl sm:text-5xl tracking-tight text-[#0a0a0a] dark:text-white">
                    {plan.price}
                  </span>
                  <span className="text-zinc-600 dark:text-zinc-400 text-xs font-semibold ml-1.5">
                    / {plan.period}
                  </span>
                </div>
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
                className={`w-full text-xs tracking-wide ${
                  plan.popular ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PricingCardsGrid;
