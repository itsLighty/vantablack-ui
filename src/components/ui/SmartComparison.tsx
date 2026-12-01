'use client';

import React, { useId, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, ChevronDown, ChevronRight, HelpCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

/** 7×7 Ore pixel check (2px per art pixel). */
const PixelCheck = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 7 7" width={14} height={14} fill="currentColor" aria-hidden className={className}>
    <path d="M6 1h1v1H6zM5 2h1v1H5zM4 3h1v1H4zM3 4h1v1H3zM2 5h1v1H2zM1 4h1v1H1zM0 3h1v1H0z" />
  </svg>
);

/** 8×8 Ore pixel magnifier (2px per art pixel). */
const PixelSearch = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 8 8" width={16} height={16} fill="currentColor" aria-hidden className={className}>
    <path d="M1 0h3v1H1zM0 1h1v3H0zM4 1h1v3H4zM1 4h3v1H1zM4 5h1v1H4zM5 6h1v1H5zM6 7h1v1H6z" />
  </svg>
);

export interface ComparisonPlan {
  id: string;
  name: string;
  tagline: string;
  price: string;
  billingPeriod?: string;
  badge?: string;
  featured?: boolean;
  ctaText?: string;
  onCtaClick?: () => void;
}

export interface ComparisonFeature {
  id: string;
  name: string;
  description?: string;
  values: Record<string, string | boolean | React.ReactNode>;
}

export interface ComparisonCategory {
  id: string;
  title: string;
  features: ComparisonFeature[];
}

export interface SmartComparisonProps extends React.HTMLAttributes<HTMLDivElement> {
  plans: ComparisonPlan[];
  categories: ComparisonCategory[];
  defaultPlanId?: string;
  enableSearch?: boolean;
  enableDiffFilter?: boolean;
  className?: string;
}

export const SmartComparison: React.FC<SmartComparisonProps> = ({
  plans = [],
  categories = [],
  defaultPlanId,
  enableSearch = true,
  enableDiffFilter = true,
  className,
  ...props
}) => {
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    defaultPlanId || (plans.find((p) => p.featured)?.id || plans[0]?.id || '')
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [diffOnly, setDiffOnly] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const toggleCategory = (catId: string) => {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  };

  // Filter categories and features
  const filteredCategories = useMemo(() => {
    const isFeatureDifferentiated = (feat: ComparisonFeature) => {
      if (plans.length <= 1) return true;
      const firstVal = JSON.stringify(feat.values[plans[0].id]);
      for (let i = 1; i < plans.length; i++) {
        if (JSON.stringify(feat.values[plans[i].id]) !== firstVal) {
          return true;
        }
      }
      return false;
    };

    return categories
      .map((cat) => {
        const matchingFeatures = cat.features.filter((feat) => {
          const matchSearch =
            !searchQuery.trim() ||
            feat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (feat.description && feat.description.toLowerCase().includes(searchQuery.toLowerCase()));

          const matchDiff = !diffOnly || isFeatureDifferentiated(feat);

          return matchSearch && matchDiff;
        });

        return {
          ...cat,
          features: matchingFeatures,
        };
      })
      .filter((cat) => cat.features.length > 0);
  }, [categories, searchQuery, diffOnly, plans]);

  const diffSwitchId = useId();

  const renderValueCell = (value: string | boolean | React.ReactNode) => {
    if (typeof value === 'boolean') {
      return value ? (
        <span className="inline-flex items-center justify-center size-6 text-mc-green" aria-label="Included">
          <PixelCheck />
        </span>
      ) : (
        <span className="inline-flex items-center justify-center size-6 text-mc-400" aria-label="Not included">
          <Minus className="size-6" />
        </span>
      );
    }

    if (typeof value === 'string') {
      return <span className="text-base leading-5 text-mc-50">{value}</span>;
    }

    return value;
  };

  // Ore divider: dark line with a faint light line under it.
  const divider = 'border-b-2 border-[#120c10] shadow-[0_2px_0_rgb(255_255_255/0.08)]';

  return (
    <div
      role="region"
      aria-label="Feature and plan comparison"
      className={cn('mc-popup w-full p-2 text-base text-mc-50 overflow-hidden', className)}
      {...props}
    >
      {/* Controls Bar: Search + Diff Filter Switch + Mobile Plan Switcher */}
      <div className={cn('flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-5 mb-5', divider)}>
        <div className="flex flex-col min-[480px]:flex-row min-[480px]:items-center gap-x-6 gap-y-3">
          {enableSearch && (
            <div className="mc-field relative flex items-center h-[46px] w-full min-[480px]:flex-1 sm:w-72 sm:flex-none">
              <PixelSearch className="text-mc-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter capabilities..."
                aria-label="Filter capabilities"
                className="w-full h-full pl-10 pr-3 bg-transparent text-base leading-5 text-[#fbf9de] placeholder:text-mc-300 outline-none"
              />
            </div>
          )}

          {enableDiffFilter && (
            <div className="flex items-center gap-3 shrink-0">
              <button
                id={diffSwitchId}
                type="button"
                role="switch"
                aria-checked={diffOnly}
                onClick={() => setDiffOnly((prev) => !prev)}
                className="mc-switch"
              >
                <span className="mc-switch-handle" />
              </button>
              <label htmlFor={diffSwitchId} className="text-base leading-5 text-mc-50 whitespace-nowrap cursor-pointer">
                Differences only
              </label>
            </div>
          )}
        </div>

        {/* Mobile Plan Switcher: Ore selectable segmented group */}
        <div role="radiogroup" aria-label="Plan" className="sm:hidden flex items-center">
          {plans.map((p, i) => {
            const isSelected = selectedPlanId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedPlanId(p.id)}
                className={cn(
                  'mc-button mc-selectable relative flex-1 min-w-0 px-[6px] text-base leading-5 text-center',
                  i > 0 && '-ml-[2px]',
                  isSelected ? 'mc-button-current' : 'mc-button-general'
                )}
              >
                <span className="block truncate">{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Plans Header Row: from sm up each card spans two shared rows
          (header strip, body) through a subgrid, so a plan header that wraps
          grows all three headers together and the bodies stay aligned */}
      <div className={cn('grid grid-cols-1 sm:grid-cols-[minmax(0,0.8fr)_repeat(3,minmax(0,1fr))] sm:grid-rows-[auto_1fr] gap-3 sm:gap-y-0 pb-5', divider)}>
        {/* Left Column Label spacer */}
        <div className="hidden sm:flex sm:row-span-2 flex-col justify-end gap-1 pb-1">
          <span className="text-base leading-5 text-mc-300">Feature matrix</span>
          <span className="text-base leading-5 text-mc-50">
            {categories.reduce((acc, c) => acc + c.features.length, 0)} specifications
          </span>
        </div>

        {/* Plan Cards: small Ore popups (header strip + body); featured = lifted
            with Ore's hard drop shadow (white is reserved for keyboard focus) */}
        {plans.map((plan) => {
          const isMobileActive = selectedPlanId === plan.id;
          return (
            <div
              key={plan.id}
              onClick={() => setSelectedPlanId(plan.id)}
              className={cn(
                'relative min-w-0 m-[2px] cursor-pointer flex-col bg-[#1a1216] sm:row-span-2 sm:grid-rows-subgrid sm:grid-cols-1',
                isMobileActive ? 'flex sm:grid' : 'hidden sm:grid',
                plan.featured
                  ? 'shadow-[0_0_0_2px_#120c10,4px_4px_0_2px_rgb(0_0_0/0.5)]'
                  : 'shadow-[0_0_0_2px_#120c10] hover:shadow-[0_0_0_2px_#aba092]'
              )}
            >
              {/* OrePopupHeader: title centred in the space left of the
                  32px Ore tag (8px sides when badged); the title wraps on
                  narrow columns; every header is the Ore 47px strip (32px tag
                  fits the 33px content box inside 6px padding + 2px stroke)
                  and the shared subgrid row keeps all three equal when one wraps */}
              <div className={cn('mc-popup-header flex min-h-[47px] items-center gap-[8px] py-[6px]', 'px-[14px]')}>
                <h3 className="min-w-0 flex-[1_0_0] break-words text-center text-base leading-5 text-mc-50">{plan.name}</h3>
                {plan.badge && (
                  <span className="inline-flex shrink-0 items-center gap-[8px]">
                    {/* Ore badge tag: gold face, dark text */}
                    <span className="mc-tag mc-tag-gold shrink-0">{plan.badge}</span>
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-3">
                <p className="text-base leading-5 text-mc-300">{plan.tagline}</p>

                <div className="min-w-0">
                  <div className="flex items-baseline flex-wrap gap-x-1 mb-3">
                    <span className="text-2xl leading-9 text-mc-50">{plan.price}</span>
                    {plan.billingPeriod && (
                      <span className="text-base leading-5 text-mc-300">/{plan.billingPeriod}</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      plan.onCtaClick?.();
                    }}
                    title={plan.ctaText || 'Get Started'}
                    className={cn(
                      // one gold CTA (featured plan); the rest are stone secondaries
                      'mc-button block w-full h-[52px] px-2 text-base leading-5 whitespace-nowrap truncate',
                      plan.featured ? 'mc-button-colored' : 'mc-button-general'
                    )}
                  >
                    {plan.ctaText || 'Get Started'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comparison Rows Grouped by Category */}
      <div className="flex flex-col gap-4 pt-5">
        {filteredCategories.length === 0 ? (
          <div className="py-12 text-center text-base text-mc-300">
            No features match your current search or difference filters.
          </div>
        ) : (
          filteredCategories.map((category) => {
            const isCollapsed = collapsedCategories.has(category.id);

            return (
              <div key={category.id} className="m-[2px] shadow-[0_0_0_2px_#120c10]">
                {/* Category Header Accordion: Ore header strip */}
                <button
                  type="button"
                  aria-expanded={!isCollapsed}
                  onClick={() => toggleCategory(category.id)}
                  className="mc-popup-header w-full min-h-[47px] flex items-center justify-between gap-2 px-[14px] py-[6px] text-left cursor-pointer outline-none hover:bg-[#58464f] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50 focus-visible:outline-offset-0"
                >
                  <span className="min-w-0 truncate text-base leading-5 text-mc-50">{category.title}</span>
                  {/* pixel art is never rotated: swap the arrow instead */}
                  <span className="shrink-0 size-6 text-mc-50">
                    {isCollapsed ? <ChevronRight className="size-6" /> : <ChevronDown className="size-6" />}
                  </span>
                </button>

                {/* Features in Category */}
                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={motionTransitions.springGentle}
                      className="overflow-hidden bg-[#1a1216]"
                    >
                      {category.features.map((feat, fi) => (
                        <div
                          key={feat.id}
                          className={cn(
                            'grid grid-cols-1 sm:grid-cols-[minmax(0,0.8fr)_repeat(3,minmax(0,1fr))] gap-x-3 gap-y-2 min-h-12 py-3 px-3 items-center text-base leading-5',
                            fi > 0 && 'border-t-2 border-[#1d1419]'
                          )}
                        >
                          {/* Feature Name & Info */}
                          <div className="min-w-0 flex items-center gap-2 text-mc-50">
                            <span className="min-w-0">{feat.name}</span>
                            {feat.description && (
                              <span className="relative inline-flex shrink-0">
                                <button
                                  type="button"
                                  onMouseEnter={() => setActiveTooltip(feat.id)}
                                  onMouseLeave={() => setActiveTooltip(null)}
                                  onFocus={() => setActiveTooltip(feat.id)}
                                  onBlur={() => setActiveTooltip(null)}
                                  onClick={() =>
                                    setActiveTooltip((prev) => (prev === feat.id ? null : feat.id))
                                  }
                                  className="size-6 flex items-center justify-center text-mc-400 hover:text-mc-50 focus-visible:text-mc-50 outline-none cursor-pointer"
                                  aria-label={`Info about ${feat.name}`}
                                >
                                  <HelpCircle className="size-6" />
                                </button>

                                {activeTooltip === feat.id && (
                                  <span className="mc-tooltip !absolute block -left-3 bottom-full mb-2 z-30 w-72 max-w-[80vw] text-base text-mc-50 pointer-events-none">
                                    {feat.description}
                                  </span>
                                )}
                              </span>
                            )}
                          </div>

                          {/* Plan Values */}
                          {plans.map((plan) => {
                            const isMobileActive = selectedPlanId === plan.id;
                            return (
                              <div
                                key={plan.id}
                                className={cn(
                                  'sm:flex sm:justify-center items-center text-center',
                                  isMobileActive ? 'flex justify-between gap-2' : 'hidden sm:flex'
                                )}
                              >
                                <span className="sm:hidden text-base leading-5 text-mc-300">
                                  {plan.name}
                                </span>
                                <div>{renderValueCell(feat.values[plan.id])}</div>
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
