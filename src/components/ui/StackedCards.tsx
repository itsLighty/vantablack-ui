'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface StackedCard {
  id: string | number;
  title: string;
  description: string;
  image: string;
  imageAlt?: string;
  href?: string;
  ctaLabel?: string;
}

export interface StackedCardsProps extends React.HTMLAttributes<HTMLDivElement> {
  cards?: StackedCard[];
  title?: string;
  subtitle?: string;
  className?: string;
}

const defaultCards: StackedCard[] = [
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
      "One person's inspiring journey from 'this should be easy' to 47 browser tabs.",
    image:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Person exploring a landscape',
    ctaLabel: 'Join the adventure',
  },
  {
    id: 4,
    title: 'The internet economy',
    description:
      "Servers go brrrr. Investors go hmm. Developers go 'works on my machine'.",
    image:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Technology infrastructure',
    ctaLabel: 'Make it make sense',
  },
];

// Local fallback for the image well: a stepped 16×12 Ore pixel landscape
// (8px art pixels, crisp edges) shown until the remote image has loaded, and
// kept if it fails. Greys plus the one brand gold.
const PLACEHOLDER_ROWS = [
  '................',
  '...........ss...',
  '..........ssss..',
  '..........ssss..',
  '...m.......ss...',
  '..mmm...........',
  '.mmmmm.....m....',
  'mmmmmmm...mmm...',
  'mmmmmmmm.mmmmm..',
  'gggggggggggggggg',
  'gggggggggggggggg',
  'gggggggggggggggg',
];
const PLACEHOLDER_FILL: Record<string, string> = { s: '#dcd1bc', m: '#6e5c66', g: '#e1be7b' };

const ImagePlaceholder: React.FC = () => (
  <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center bg-[#1a1216]">
    <svg
      viewBox="0 0 16 12"
      width={128}
      height={96}
      shapeRendering="crispEdges"
      className="box-content border-2 border-[#120c10] bg-[#392a32]"
    >
      {PLACEHOLDER_ROWS.flatMap((row, y) =>
        Array.from(row).map((c, x) =>
          PLACEHOLDER_FILL[c] ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={PLACEHOLDER_FILL[c]} /> : null
        )
      )}
    </svg>
  </div>
);

/** Remote image over the pixel placeholder; it only shows once it has decoded. */
const CardImage: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading');

  useEffect(() => {
    setStatus('loading');
    const img = imgRef.current;
    // a cached image can finish before React attaches onLoad
    if (img?.complete) setStatus(img.naturalWidth > 0 ? 'loaded' : 'failed');
  }, [src]);

  return (
    <>
      {status !== 'loaded' && <ImagePlaceholder />}
      {status !== 'failed' && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('failed')}
          className={cn('absolute inset-0 h-full w-full object-cover', status !== 'loaded' && 'opacity-0')}
        />
      )}
      {status === 'failed' && <span className="sr-only">{alt}</span>}
    </>
  );
};

interface CardItemProps {
  card: StackedCard;
  index: number;
  total: number;
  progress: any;
}

const CardItem: React.FC<CardItemProps> = ({ card, index, total, progress }) => {
  const isEven = index % 2 === 0;

  // Calculate scaling range: card begins scaling down when the next card scrolls in
  const step = 1 / total;
  const range: [number, number] = [Math.max(0, index * step), 1];

  // Stacking depth: deeper cards in the stack shrink slightly more. Sprites are
  // never scaled by a fraction, so the card narrows by whole GUI px (2px steps)
  // from each side instead of scaling.
  const targetInset = total > 1 ? (total - index - 1) * 24 : 0;

  // Narrow as cards stack, and widen back when unstacking
  const insetRaw = useTransform(progress, range, [0, targetInset]);
  const inset = useTransform(insetRaw, (v: number) => Math.round(v / 2) * 2);

  // Progressive sticky top offset creating the stacked header tabs
  const stickyTop = `calc(72px + ${index * 16}px)`;

  return (
    <div
      style={{
        position: 'sticky',
        top: stickyTop,
        zIndex: index + 1,
      }}
      className="w-full will-change-transform"
    >
      <motion.article
        style={{
          marginLeft: inset,
          marginRight: inset,
        }}
        // Ore popup: #4d3b45 header strip over a #2a1d24 body, 1-unit outline.
        // The header strips peek out above each other as the cards stack.
        className="mc-popup-frame relative block overflow-hidden"
      >
        <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px]">
          <span className="truncate text-base leading-5 text-mc-50">
            Story {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        </div>
        <div className="grid h-full grid-cols-1 md:grid-cols-2 min-h-[400px] sm:min-h-[440px]">
          {/* Content Column */}
          <div
            className={cn(
              'flex flex-col justify-between gap-6 p-5 sm:p-8 lg:p-10 order-2',
              isEven ? 'md:order-1' : 'md:order-2'
            )}
          >
            <div className="flex flex-col gap-4">
              <h3 className="text-2xl leading-9 text-mc-50">{card.title}</h3>
              <p className="text-base leading-5 max-w-xl text-mc-300">{card.description}</p>
            </div>

            {card.ctaLabel && card.href && (
              <div>
                <a
                  href={card.href}
                  className="mc-button mc-button-colored inline-flex h-[52px] w-[300px] max-w-full items-center justify-center gap-2 px-[10px] text-base leading-5 whitespace-nowrap"
                >
                  <span className="truncate">{card.ctaLabel}</span>
                  <ArrowRight className="size-6 shrink-0" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          {/* Image Column */}
          {/* Image sits in a sunken Ore slot frame */}
          <div
            className={cn(
              'relative w-full h-[220px] sm:h-[280px] md:h-auto min-h-[220px] order-1 p-3 md:p-5',
              isEven ? 'md:order-2' : 'md:order-1'
            )}
          >
            <div className="mc-slot relative h-full w-full overflow-hidden">
              <CardImage src={card.image} alt={card.imageAlt || card.title} />
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
};

export const StackedCards: React.FC<StackedCardsProps> = ({
  cards = defaultCards,
  title,
  subtitle,
  className,
  ...props
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Track overall scroll progress through the stacked cards section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  if (!cards || cards.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Stacked Stories"
      className={cn('relative w-full py-8 sm:py-16', className)}
      {...props}
    >
      <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8">
        {(title || subtitle) && (
          <div className="mb-8 sm:mb-12 text-center sm:text-left">
            {title && (
              <h2 className="text-2xl leading-9 text-mc-50">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-2 text-base leading-5 text-mc-300">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {/* Naturally flowing column that progressively stacks and scales as user scrolls */}
        <div
          ref={containerRef}
          className="relative flex flex-col gap-10 sm:gap-16 pb-24 sm:pb-36"
        >
          {cards.map((card, index) => (
            <CardItem
              key={card.id}
              card={card}
              index={index}
              total={cards.length}
              progress={scrollYProgress}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default StackedCards;
