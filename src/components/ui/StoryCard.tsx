'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface StoryCard {
  id: string | number;
  title: string;
  description?: string;
  image: string;
  imageAlt?: string;
  href?: string;
  ctaLabel?: string;
}

export interface StoryCardsProps
  extends React.HTMLAttributes<HTMLDivElement> {
  cards?: StoryCard[];
  initialIndex?: number;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  showNavigation?: boolean;
  loop?: boolean;
  enableWheelScroll?: boolean;
  title?: string;
  subtitle?: string;
  className?: string;
}

const defaultCards: StoryCard[] = [
  {
    id: 1,
    title: 'Annual letter 2025',
    description:
      'We survived another year of meetings, deadlines, bugs, and pretending everything was part of the plan.',
    image:
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1600&q=85',
    imageAlt: 'Modern office interior',
    ctaLabel: 'Read the damage',
  },
  {
    id: 2,
    title: 'Building for the future',
    description:
      'A deep dive into how we build things nobody asked for, then spend three weeks fixing them.',
    image:
      'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Team collaborating in an office',
    ctaLabel: 'See the chaos',
  },
  {
    id: 3,
    title: 'Inside the journey',
    description:
      "One person's inspiring journey from 'this should be easy' to 47 browser tabs and a Stack Overflow account.",
    image:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Person exploring a landscape',
    ctaLabel: 'Join the adventure',
  },
  {
    id: 4,
    title: 'The internet economy',
    description:
      'An extremely serious investigation into why everything costs money, including things that used to be free.',
    image:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Technology infrastructure',
    ctaLabel: 'Understand capitalism',
  },
];

/**
 * Normalizes an integer index to a circular array index in [0, length - 1].
 */
const getWrappedIndex = (index: number, length: number) => {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
};

export const StoryCards: React.FC<StoryCardsProps> = ({
  cards = defaultCards,
  initialIndex = 0,
  autoPlay = false,
  autoPlayInterval = 5000,
  showNavigation = true,
  loop = true,
  enableWheelScroll = true,
  title = "What's happening",
  subtitle = 'Discover the latest stories.',
  className,
  ...props
}) => {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const lastWheelTime = useRef<number>(0);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const hasCards = cards.length > 0;
  const hasMultipleCards = cards.length > 1;

  // Track viewport width for responsive card staging
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;

  // Virtual continuous index allowing endless forward and backward looping
  const [virtualIndex, setVirtualIndex] = useState<number>(initialIndex);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  // Derive real active card from wrapped virtual index
  const activeIndex = useMemo(() => {
    if (!hasCards) return 0;
    return getWrappedIndex(virtualIndex, cards.length);
  }, [virtualIndex, cards.length, hasCards]);

  /*
   * Navigate to a specific virtual or real index.
   */
  const goTo = useCallback(
    (targetVirtualIndex: number) => {
      if (!hasCards) return;
      if (!loop) {
        if (targetVirtualIndex < 0 || targetVirtualIndex >= cards.length) return;
      }
      setVirtualIndex(targetVirtualIndex);
    },
    [hasCards, loop, cards.length]
  );

  /*
   * Step forward in the infinite loop.
   */
  const next = useCallback(() => {
    if (!hasMultipleCards) return;
    setVirtualIndex((current) => {
      if (!loop && current >= cards.length - 1) return current;
      return current + 1;
    });
  }, [hasMultipleCards, loop, cards.length]);

  /*
   * Step backward in the infinite loop.
   */
  const previous = useCallback(() => {
    if (!hasMultipleCards) return;
    setVirtualIndex((current) => {
      if (!loop && current <= 0) return current;
      return current - 1;
    });
  }, [hasMultipleCards, loop]);

  /*
   * Mouse wheel / trackpad scroll navigation.
   * Enables continuous looping scroll across the cards.
   */
  const handleWheel = useCallback(
    (event: React.WheelEvent) => {
      if (!enableWheelScroll || !hasMultipleCards) return;

      const delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY;

      // Small threshold to ignore micro-jitters
      if (Math.abs(delta) < 18) return;

      const now = Date.now();
      // Throttle wheel ticks to avoid rapid multi-skips on high-frequency trackpads
      if (now - lastWheelTime.current < 320) return;
      lastWheelTime.current = now;

      if (delta > 0) {
        next();
      } else {
        previous();
      }
    },
    [enableWheelScroll, hasMultipleCards, next, previous]
  );

  /*
   * Touch swipe handling for mobile / tablet gestures.
   */
  const handleTouchStart = useCallback((event: React.TouchEvent) => {
    touchStartX.current = event.touches[0].clientX;
    touchStartY.current = event.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (event: React.TouchEvent) => {
      if (touchStartX.current === null || touchStartY.current === null) return;

      const deltaX = touchStartX.current - event.changedTouches[0].clientX;
      const deltaY = touchStartY.current - event.changedTouches[0].clientY;

      // Horizontal gesture priority
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 40) {
        if (deltaX > 0) {
          next();
        } else {
          previous();
        }
      }

      touchStartX.current = null;
      touchStartY.current = null;
    },
    [next, previous]
  );

  /*
   * Keyboard arrow key navigation (ignores inputs / textareas).
   */
  useEffect(() => {
    if (!hasMultipleCards) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        next();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        previous();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasMultipleCards, next, previous]);

  /*
   * Autoplay timer (paused when user hovers over component).
   */
  useEffect(() => {
    if (!autoPlay || shouldReduceMotion || !hasMultipleCards || isHovered) {
      return;
    }

    const interval = Math.max(autoPlayInterval, 1200);
    const timer = window.setInterval(next, interval);
    return () => window.clearInterval(timer);
  }, [
    autoPlay,
    autoPlayInterval,
    hasMultipleCards,
    isHovered,
    next,
    shouldReduceMotion,
  ]);

  if (!hasCards) {
    return null;
  }

  /*
   * Construct the visible sliding window of virtual cards around virtualIndex.
   * Range [-1 to 4]:
   *  -1: Card currently collapsing & exiting to the left
   *   0: Active expanded story card
   *   1: 1st preview card
   *   2: 2nd preview card
   *   3: 3rd preview card
   *   4: Entering card on the far right
   */
  const windowSlots = [-1, 0, 1, 2, 3, 4];
  const visibleCards = windowSlots.map((offset) => {
    const slotVirtualIndex = virtualIndex + offset;
    const realIndex = getWrappedIndex(slotVirtualIndex, cards.length);
    return {
      virtualIndex: slotVirtualIndex,
      relativePos: offset,
      card: cards[realIndex],
      realIndex,
    };
  });

  return (
    <section
      aria-label="Stories"
      className={cn('w-full select-none', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...props}
    >
      {/* Section Header */}
      <div className="mb-4 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-end justify-between sm:gap-6">
        {(title || subtitle) && (
          <div className="flex-1 min-w-0">
            {title && (
              <h2 className="text-2xl font-normal text-mc-50 sm:truncate">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-2 text-base text-mc-300 truncate">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {hasMultipleCards && (
          <div className="flex items-center justify-end gap-3 shrink-0">
            {/* Navigation Buttons */}
            {showNavigation && (
              <div className="flex items-center gap-2">
                {/* Previous Button */}
                <motion.button
                  type="button"
                  onClick={previous}
                  aria-label="Previous story"
                  className="mc-button flex h-11 w-[52px] items-center justify-center text-mc-50"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </motion.button>

                {/* Next Button */}
                <motion.button
                  type="button"
                  onClick={next}
                  aria-label="Next story"
                  className="mc-button flex h-11 w-[52px] items-center justify-center text-mc-50"
                >
                  <ArrowRight className="size-4" aria-hidden="true" />
                </motion.button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Looped Cards Track */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="flex h-[320px] w-full gap-2 sm:gap-3 overflow-hidden sm:h-[400px] lg:h-[460px]"
        role="region"
        aria-live="polite"
        aria-label={`Story ${activeIndex + 1} of ${cards.length}`}
      >
        {visibleCards.map(({ virtualIndex: slotVirtualIndex, relativePos, card }) => {
          const isActive = relativePos === 0;
          const isExiting = relativePos < 0;
          const isEntering = isMobile ? relativePos >= 3 : relativePos >= 4;
          const isHidden = isExiting || isEntering;

          // Responsive width configuration adapting cleanly to mobile, tablet, and desktop
          let widthStyle = '0%';
          if (isExiting) {
            widthStyle = '0%';
          } else if (isMobile) {
            // Mobile viewport (<640px): Active card takes 82%, preview takes 13%, peek takes 5%
            widthStyle =
              relativePos === 0
                ? '82%'
                : relativePos === 1
                  ? '13%'
                  : relativePos === 2
                    ? '5%'
                    : '0%';
          } else if (isTablet) {
            // Tablet viewport (640px - 1024px): 74% active, 15% preview 1, 8% preview 2, 3% peek
            widthStyle =
              relativePos === 0
                ? '74%'
                : relativePos === 1
                  ? '15%'
                  : relativePos === 2
                    ? '8%'
                    : relativePos === 3
                      ? '3%'
                      : '0%';
          } else {
            // Desktop viewport (>=1024px): 68% active, 15% preview 1, 11% preview 2, 6% preview 3
            widthStyle =
              relativePos === 0
                ? '68%'
                : relativePos === 1
                  ? '12%'
                  : relativePos === 2
                    ? '8%'
                    : relativePos === 3
                      ? '6%'
                      : '0%';
          }

          // Collapsing margin prevents leaving an empty flex gap on the left during exit
          const marginCompensation = isExiting
            ? isMobile
              ? '-8px'
              : '-12px'
            : '0rem';

          return (
            <motion.div
              key={slotVirtualIndex}
              onClick={() => {
                if (!isActive) {
                  goTo(slotVirtualIndex);
                }
              }}
              initial={false}
              animate={{
                width: widthStyle,
                marginRight: marginCompensation,
                opacity: isHidden ? 0 : 1,
              }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : {
                    type: 'spring',
                    stiffness: 150,
                    damping: 24,
                    mass: 0.8,
                  }
              }
              tabIndex={isHidden ? -1 : 0}
              role="button"
              aria-label={`Story: ${card.title}`}
              aria-current={isActive ? 'true' : undefined}
              className={cn(
                // 1-unit #120c10 outline on every story; the active one is
                // marked by its width and caption, never by white. Grey on
                // hover, white only for keyboard focus.
                'group relative min-w-0 shrink-0 overflow-hidden bg-mc-900 text-left',
                'border-2 border-mc-900 focus:outline-none focus-visible:border-mc-50',
                !isActive && 'hover:border-mc-400',
                isActive ? 'cursor-default' : 'cursor-pointer',
                isHidden && 'pointer-events-none'
              )}
            >
              {/* Story Image */}
              <img
                src={card.image}
                alt={card.imageAlt ?? card.title}
                loading={isActive ? 'eager' : 'lazy'}
                draggable={false}
                className={cn(
                  'absolute inset-0 h-full w-full object-cover'
                )}
              />

              {/* Inactive cards are dimmed with a flat black wash (no gradients) */}
              {!isActive && (
                <div className="absolute inset-0 bg-mc-900/60 group-hover:opacity-50" />
              )}

              {/* Active Story Expanded Content */}
              <AnimatePresence mode="wait">
                {isActive && (
                  <motion.div
                    key={`active-content-${card.id}-${slotVirtualIndex}`}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 14 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 6 }
                    }
                    transition={{ duration: 0.28, delay: 0.05 }}
                    className="absolute inset-x-0 bottom-0 border-t-2 border-mc-900 bg-mc-900/85 p-4 sm:p-5 pointer-events-auto"
                  >
                    <div className="max-w-2xl">
                      <h3 className="text-base sm:text-2xl sm:font-display font-normal text-mc-50 line-clamp-2">
                        {card.title}
                      </h3>

                      {card.description && (
                        <p className="mt-2 max-w-xl text-base text-mc-300 line-clamp-2 sm:line-clamp-3">
                          {card.description}
                        </p>
                      )}

                      {card.href && (
                        <a
                          href={card.href}
                          onClick={(e) => e.stopPropagation()}
                          className="mc-button mc-button-colored mt-4 inline-flex h-[52px] items-center gap-2 px-[10px] text-base text-[#1e1418] whitespace-nowrap"
                        >
                          {card.ctaLabel ?? 'Read more'}
                          <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </motion.div>
          );
        })}
      </div>

    </section>
  );
};
