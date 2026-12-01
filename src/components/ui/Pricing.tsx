'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

// Ore edition: each tier is an Ore popup — #4d3b45 header strip with the tier
// name, #2a1d24 body, #4d3b45 action strip with the CTA. The featured tier is
// told apart by a gold Ore tag and the one gold CTA; the other tier's CTA is
// the stone (general) button. No tinted fills, glows or shimmer.

export interface PricingFeature {
  /** Feature label, e.g. "All core components" */
  label: string;
  /** Optional supporting line shown beneath the label */
  description?: string;
}

export interface PricingTier {
  /** Display name, e.g. "Free" or "Pro" */
  name: string;
  /** Short descriptor, e.g. "Everything you need to start." */
  tagline?: string;
  /** Price string, e.g. "$0" or "$29" */
  price: string;
  /** Cadence, e.g. "Forever" or "One-time" */
  cadence: string;
  /** Feature list rendered under the price */
  features: (string | PricingFeature)[];
  /** Action button label */
  ctaLabel: string;
  /** Action button click handler */
  onCtaClick?: () => void;
}

export interface PricingProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  /** Free (or left) tier */
  freeTier?: PricingTier;
  /** Pro (or right) tier */
  proTier?: PricingTier;
  /** Reverse layout: Pro on the left, Free on the right */
  reverse?: boolean;
  /** Force grid column layout: 1, 2, or 'auto' (default: 1 on mobile, 2 on md+) */
  columns?: 1 | 2 | 'auto';
  /** Optional caption rendered above the cards */
  eyebrow?: string;
  /** Optional headline rendered above the cards */
  heading?: string;
  /** Optional supporting copy */
  subheading?: string;
  className?: string;
}

// Default tier data — matches the Vantablack UI pricing story so the component
// renders meaningful content out of the box.
const DEFAULT_FREE_TIER: PricingTier = {
  name: 'Free',
  tagline: 'For personal & open-source projects',
  price: '$0',
  cadence: 'Forever',
  features: [
    'All components',
    'Copy & paste',
    'React + Tailwind',
    'MIT licensed',
  ],
  ctaLabel: 'Get started',
};

const DEFAULT_PRO_TIER: PricingTier = {
  name: 'Pro',
  tagline: 'For production teams',
  price: '$129',
  cadence: 'One-time payment',
  features: [
    'Everything in Free',
    'Premium components',
    'Advanced animations',
    'Future updates',
  ],
  ctaLabel: 'Get Pro',
};

const TIER_BASE = 'group relative flex flex-col w-full min-w-0 mc-popup-frame text-base leading-[20px]';

const PRICE_NUM = 'text-5xl leading-[54px] font-normal';
const PRICE_CADENCE = 'text-base leading-[20px] text-[#dcd1bc]';

function normalizeFeature(feature: string | PricingFeature): PricingFeature {
  return typeof feature === 'string' ? { label: feature } : feature;
}

function PricingCard({
  tier,
  featured,
  reduceMotion,
  className,
}: {
  tier: PricingTier;
  featured: boolean;
  reduceMotion: boolean;
  className?: string;
}) {
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...motionTransitions.springSmooth, delay: featured ? 0.05 : 0 }}
      className={cn(TIER_BASE, className)}
    >
      {/* Header strip: tier name (+ gold tag on the featured tier) */}
      <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px]">
        <h3 className="min-w-0 flex-[1_0_0] truncate text-center text-base leading-[20px] font-normal text-mc-50">{tier.name}</h3>
        {featured && (
          <span className="inline-flex shrink-0 items-center gap-[8px]">
            <span className="mc-tag mc-tag-gold shrink-0">Popular</span>
          </span>
        )}
      </div>

      <div className="mc-popup-body flex flex-1 flex-col">
        {tier.tagline && <p className="text-[#dcd1bc]">{tier.tagline}</p>}

        {/* Price */}
        <div className="mt-[16px] flex items-baseline gap-x-[8px] flex-wrap">
          <span className={cn(PRICE_NUM, 'text-mc-50')}>{tier.price}</span>
          <span className={PRICE_CADENCE}>{tier.cadence}</span>
        </div>

        <div aria-hidden="true" className="mc-separator-bottom mt-[16px] w-full" />

        {/* Features */}
        <ul className="mt-[16px] flex flex-col gap-[8px] flex-1">
          {tier.features.map((feature, i) => {
            const f = normalizeFeature(feature);
            return (
              <li key={`${tier.name}-${i}`} className="flex items-start gap-[8px] text-mc-50">
                <Check aria-hidden="true" className="size-6 shrink-0 -my-[2px] text-mc-green" />
                <span className="min-w-0">
                  {f.label}
                  {f.description && <span className="block text-[#dcd1bc]">{f.description}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Action strip: gold CTA on the featured tier, stone on the other */}
      <div className="mc-popup-actions p-[12px]">
        <button
          type="button"
          onClick={tier.onCtaClick}
          className={cn(
            'mc-button inline-flex h-[52px] w-full items-center justify-center px-[10px] text-base leading-[20px] font-normal whitespace-nowrap select-none',
            featured ? 'mc-button-colored' : 'mc-button-general'
          )}
        >
          <span className="truncate">{tier.ctaLabel}</span>
        </button>
      </div>
    </motion.div>
  );
}

export const Pricing: React.FC<PricingProps> = ({
  freeTier = DEFAULT_FREE_TIER,
  proTier = DEFAULT_PRO_TIER,
  reverse = false,
  columns = 'auto',
  eyebrow,
  heading,
  subheading,
  className,
  ...props
}) => {
  const reduceMotion = useReducedMotion();

  const leftTier = reverse ? proTier : freeTier;
  const rightTier = reverse ? freeTier : proTier;
  const leftFeatured = reverse;
  const rightFeatured = !reverse;

  return (
    <section
      aria-label="Pricing"
      className={cn('w-full', className)}
      {...props}
    >
      {(eyebrow || heading || subheading) && (
        <div className="mx-auto mb-8 max-w-2xl text-center text-base leading-[20px]">
          {eyebrow && <p className="mb-[8px] text-[#dcd1bc]">{eyebrow}</p>}
          {heading && <h2 className="text-2xl leading-[36px] font-normal text-mc-50">{heading}</h2>}
          {subheading && <p className="mt-[8px] text-[#dcd1bc]">{subheading}</p>}
        </div>
      )}

      <div
        className={cn(
          'mx-auto grid w-full max-w-4xl min-w-0 gap-[16px] items-stretch',
          columns === 2
            ? 'grid-cols-2'
            : columns === 1
            ? 'grid-cols-1'
            : 'grid-cols-1 md:grid-cols-2'
        )}
      >
        <PricingCard
          tier={leftTier}
          featured={leftFeatured}
          reduceMotion={!!reduceMotion}
        />
        <PricingCard
          tier={rightTier}
          featured={rightFeatured}
          reduceMotion={!!reduceMotion}
        />
      </div>
    </section>
  );
};

export default Pricing;
