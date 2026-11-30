import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Container } from '../layout/Container';
import { mcButton, mcButtonCta } from '../layout/mc-chrome';
import { cn } from '../../lib/utils';

export interface HeroSectionProps {
  onExplore: () => void;
  onNavigateSkill: () => void;
  onSelectComponent?: (id: string) => void;
}

/**
 * Home hero, laid out like Minecraft's title screen: a big title, the yellow
 * splash line as a flat Ore gold tag under it, and one wide green Ore CTA.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({ onExplore, onNavigateSkill }) => {
  return (
    <section className="relative pt-14 sm:pt-16 lg:pt-20 pb-8 sm:pb-10">
      <Container size="lg">
        <div className="relative flex flex-col items-center text-center max-w-3xl lg:max-w-5xl mx-auto">
          {/* Primary product description */}
          <motion.h1
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="text-2xl sm:text-5xl lg:text-6xl font-normal text-mc-50"
          >
            <span className="block lg:whitespace-nowrap">
              <span className="block lg:inline">Open-Source</span>{' '}
              <span className="block lg:inline">React UI Library</span>
            </span>
            <span className="block lg:whitespace-nowrap">with Animated Components</span>
          </motion.h1>

          {/* The title screen's yellow splash line as an Ore yellow tag
              (OreTag: #ffec72, #1e1e20 text, 32px, 6×9px padding), centred by
              flex under the headline. The link itself is the 44px hit area;
              the 1-unit white focus ring goes on the tag. */}
          <a
            href="/skill"
            onClick={(event) => {
              if (
                !event.ctrlKey &&
                !event.metaKey &&
                !event.shiftKey &&
                event.button === 0
              ) {
                event.preventDefault();
                onNavigateSkill();
              }
            }}
            className="group mt-6 inline-flex min-h-[44px] items-center focus-visible:outline-none"
          >
            <span className="mc-tag mc-tag-yellow whitespace-nowrap group-focus-visible:outline-2 group-focus-visible:outline-solid group-focus-visible:outline-offset-0 group-focus-visible:outline-white">
              <span>Try the Anti-Slop UI skill</span>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </span>
          </a>

          {/* Short product summary */}
          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 text-base text-mc-300 max-w-md"
          >
            Copy and paste React components for Tailwind, with live previews, TypeScript source, and Framer Motion interactions.
          </motion.p>

          {/* Browse components CTA: a full-width (200 GUI px) menu button */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 w-full max-w-[400px]"
          >
            <button
              type="button"
              onClick={onExplore}
              aria-label="Browse components"
              className={cn(mcButton, mcButtonCta, 'w-full')}
            >
              Browse components
            </button>
          </motion.div>
        </div>
      </Container>
    </section>
  );
};
