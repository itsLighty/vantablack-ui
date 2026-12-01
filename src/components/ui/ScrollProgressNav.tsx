'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface NavSectionItem {
  id: string;
  label: string;
  index?: string;
}

export interface ScrollProgressNavProps {
  /** Section navigation items */
  sections?: NavSectionItem[];
  /** Threshold in px to morph into floating pill */
  scrollThreshold?: number;
  /** Active section manual override or default */
  activeId?: string;
  /** Position mode: 'fixed' attaches to screen viewport, 'inline'/'sticky' stays within parent container */
  mode?: 'fixed' | 'inline' | 'sticky';
  /** Optional scroll container reference */
  containerRef?: React.RefObject<HTMLElement | null>;
  /** Callback fired when a section is clicked */
  onSectionClick?: (id: string) => void;
  /** Position alignment when mode is 'fixed': 'top-center' | 'bottom-center' | 'top-right' */
  position?: 'top-center' | 'bottom-center' | 'top-right';
  /** Custom class name */
  className?: string;
}

const defaultSections: NavSectionItem[] = [
  { id: 'overview', index: '01', label: 'Overview' },
  { id: 'features', index: '02', label: 'Features' },
  { id: 'components', index: '03', label: 'Components' },
  { id: 'documentation', index: '04', label: 'Documentation' },
  { id: 'pricing', index: '05', label: 'Pricing' },
];

export const ScrollProgressNav: React.FC<ScrollProgressNavProps> = ({
  sections = defaultSections,
  scrollThreshold = 150,
  activeId: controlledActiveId,
  mode = 'fixed',
  containerRef,
  onSectionClick,
  position = 'top-center',
  className,
}) => {
  const uniqueId = React.useId();
  const [isFloating, setIsFloating] = useState(mode !== 'inline');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<string>(
    controlledActiveId || sections[0]?.id || ''
  );
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (controlledActiveId) {
      setActiveSection(controlledActiveId);
    }
  }, [controlledActiveId]);

  const handleScroll = useCallback(() => {
    let totalHeight = 0;
    let currentScroll = 0;

    if (containerRef && containerRef.current) {
      const el = containerRef.current;
      totalHeight = el.scrollHeight - el.clientHeight;
      currentScroll = el.scrollTop;
    } else if (mode === 'fixed') {
      totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      currentScroll = window.scrollY;
    }

    if (totalHeight > 0) {
      const progress = Math.min(100, Math.max(0, (currentScroll / totalHeight) * 100));
      setScrollProgress(progress);
    }

    if (mode === 'fixed') {
      setIsFloating(currentScroll > scrollThreshold);
    }

    if (!controlledActiveId) {
      if (containerRef && containerRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect();
        for (let i = sections.length - 1; i >= 0; i--) {
          const el = containerRef.current.querySelector(`#${sections[i].id}`) as HTMLElement | null;
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top - containerRect.top <= 120) {
              setActiveSection(sections[i].id);
              break;
            }
          }
        }
      } else if (mode === 'fixed') {
        for (let i = sections.length - 1; i >= 0; i--) {
          const el = document.getElementById(sections[i].id);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= window.innerHeight * 0.4) {
              setActiveSection(sections[i].id);
              break;
            }
          }
        }
      }
    }
  }, [scrollThreshold, controlledActiveId, sections, containerRef, mode]);

  useEffect(() => {
    const target = containerRef?.current || (mode === 'fixed' ? window : null);
    if (!target) return;
    target.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => target.removeEventListener('scroll', handleScroll);
  }, [handleScroll, containerRef, mode]);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    onSectionClick?.(id);
    if (containerRef && containerRef.current) {
      const target = containerRef.current.querySelector(`#${id}`) as HTMLElement | null;
      if (target) {
        const containerTop = containerRef.current.getBoundingClientRect().top;
        const targetTop = target.getBoundingClientRect().top;
        containerRef.current.scrollBy({
          top: targetTop - containerTop - 20,
          behavior: 'smooth',
        });
      }
    } else {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    setIsExpanded(false);
  };

  const scrollToTop = () => {
    if (containerRef && containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const currentActiveItem = sections.find((s) => s.id === activeSection) || sections[0];

  const positionClasses = {
    'top-center': 'top-6 left-1/2 -translate-x-1/2',
    'bottom-center': 'bottom-6 left-1/2 -translate-x-1/2',
    'top-right': 'top-6 right-6',
  };

  const wrapperClass =
    mode === 'fixed'
      ? cn('fixed z-40 max-w-[95vw]', positionClasses[position])
      : mode === 'sticky'
      ? 'sticky top-3 z-20 w-fit mx-auto'
      : 'relative w-fit mx-auto';

  return (
    <div
      className={cn(
        'select-none max-w-full',
        wrapperClass,
        className
      )}
    >
      <motion.nav
        layout
        transition={motionTransitions.springMorph}
        className={cn(
          // Ore navbar rail (#1a1216 inside a #120c10 outline); the active section
          // is the Ore navbar selection (#392a32, #1d1419 top / #4d3b45 bottom
          // rule; white = keyboard focus only), progress is an
          // Ore progress bar along the bottom of the rail.
          'relative flex max-w-full flex-col gap-[2px] border-2 border-mc-900 bg-mc-800 p-[2px] text-mc-50',
          isFloating ? 'z-10' : ''
        )}
        role="navigation"
        aria-label="Table of contents"
      >
        <div className="flex min-w-0 items-center gap-[2px]">
          {/* Compact indicator (narrow screens) */}
          <div className="flex h-11 min-w-0 flex-1 items-center gap-2 pl-3 md:hidden">
            <span className="text-base text-mc-400">{currentActiveItem?.index}</span>
            <span className="truncate text-base text-mc-50">{currentActiveItem?.label}</span>
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="ml-auto flex size-11 shrink-0 cursor-pointer items-center justify-center text-mc-300 hover:bg-white/[0.06] hover:text-mc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-mc-50"
              aria-label="Toggle section menu"
              aria-expanded={isExpanded}
            >
              {isExpanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
            </button>
          </div>

          {/* Full navigation (desktop) / expanded menu (narrow) */}
          <div
            className={cn(
              'hidden items-center gap-[2px] md:flex',
              isExpanded &&
                '!flex flex-col items-stretch max-md:absolute max-md:left-[-2px] max-md:top-full max-md:z-20 max-md:mt-2 max-md:min-w-[calc(100%+4px)] max-md:border-2 max-md:border-mc-900 max-md:bg-mc-800 max-md:p-[2px] md:flex-row md:items-center'
            )}
          >
            {sections.map((section, idx) => {
              const isActive = activeSection === section.id;
              const indexStr = section.index || `0${idx + 1}`;

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => scrollToSection(section.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'relative inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap px-3 text-base',
                    "outline-none focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:content-[''] focus-visible:after:shadow-[inset_0_0_0_2px_#fbf9de] focus-visible:after:z-20",
                    isActive ? 'text-mc-gold' : 'text-mc-300 hover:bg-white/[0.06] hover:text-mc-50'
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId={`active-scroll-pill-${uniqueId}`}
                      transition={motionTransitions.springMorph}
                      className="mc-selected-nav absolute inset-0 z-0"
                    />
                  )}
                  <span className={cn('relative z-10', isActive ? 'text-mc-300' : 'text-mc-400')}>
                    {indexStr}
                  </span>
                  <span className="relative z-10">{section.label}</span>
                </button>
              );
            })}
          </div>

          {/* Scroll To Top Action */}
          {isFloating && (
            <button
              type="button"
              onClick={scrollToTop}
              className="mc-button flex size-11 shrink-0 items-center justify-center"
              title="Scroll to top"
              aria-label="Scroll back to top"
            >
              <ArrowUp className="size-4" />
            </button>
          )}
        </div>

        {/* Ore progress bar */}
        <div
          className="mc-progress pointer-events-none"
          role="progressbar"
          aria-label="Reading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(scrollProgress)}
        >
          <div
            className="mc-progress-fill transition-[width] duration-150"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </motion.nav>
    </div>
  );
};
