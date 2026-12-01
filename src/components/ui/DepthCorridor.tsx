'use client';

import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface DepthLayer {
  id: string;
  title?: string;
  subtitle?: string;
  content: React.ReactNode;
  blurAmount?: number;
}

export interface DepthCorridorProps {
  /** Array of layers arranged from foreground to deep background. */
  layers: DepthLayer[];
  /** Controlled active index of focused layer. */
  activeLayerIndex?: number;
  /** Layer selection callback. */
  onLayerChange?: (index: number) => void;
  /** Perspective depth in pixels. Default is 1000. */
  perspectiveDepth?: number;
  /** Enable subtle mouse movement 3D parallax. Default is true. */
  enableParallax?: boolean;
  /** Custom CSS class names. */
  className?: string;
}

export const DepthCorridor: React.FC<DepthCorridorProps> = ({
  layers,
  activeLayerIndex: controlledIndex,
  onLayerChange,
  perspectiveDepth = 1000,
  enableParallax = true,
  className,
}) => {
  const [internalIndex, setInternalIndex] = useState(0);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const activeIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;

  const setActiveIndex = (newIndex: number) => {
    const clamped = Math.max(0, Math.min(layers.length - 1, newIndex));
    if (onLayerChange) onLayerChange(clamped);
    else setInternalIndex(clamped);
  };

  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pendingFocus = useRef<'prev' | 'next' | number | null>(null);
  // Polite announcement of every committed layer change ("Layer N of M:
  // title"), whatever moved it: Prev / Next, arrows, Home / End, a marker,
  // a click on a card or a controlled parent.
  const [announcement, setAnnouncement] = useState('');
  const announcedIndex = useRef(activeIndex);
  const announceFrame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(announceFrame.current), []);
  const atStart = activeIndex <= 0;
  const atEnd = activeIndex >= layers.length - 1;

  // Every keyboard and button route goes through here. An arrow that becomes
  // disabled under the keyboard would drop focus to <body>; hand it to the
  // opposite arrow instead. Arrow keys on a layer marker move focus with the
  // active marker.
  const goTo = (target: number) => {
    const next = Math.max(0, Math.min(layers.length - 1, target));
    if (next === activeIndex) return;
    setActiveIndex(next);
    const focused = typeof document !== 'undefined' ? document.activeElement : null;
    if (!focused) return;
    if (focused === nextRef.current && next >= layers.length - 1) pendingFocus.current = 'prev';
    else if (focused === prevRef.current && next <= 0) pendingFocus.current = 'next';
    else if (markerRefs.current.includes(focused as HTMLButtonElement)) pendingFocus.current = next;
  };

  // Runs once the arrows' `disabled` has committed (before the browser's
  // focus fixup would drop focus to <body>), so the target is enabled.
  useLayoutEffect(() => {
    if (announcedIndex.current !== activeIndex) {
      announcedIndex.current = activeIndex;
      const layer = layers[activeIndex];
      // Clear, then set on the next frame: the text changes every time, so
      // returning to a layer announces again even when it matches the last.
      setAnnouncement('');
      cancelAnimationFrame(announceFrame.current);
      if (layer) {
        const text = `Layer ${activeIndex + 1} of ${layers.length}${layer.title ? `: ${layer.title}` : ''}`;
        announceFrame.current = requestAnimationFrame(() => setAnnouncement(text));
      }
    }
    const want = pendingFocus.current;
    if (want === null) return;
    pendingFocus.current = null;
    const target =
      want === 'prev' ? prevRef.current : want === 'next' ? nextRef.current : markerRefs.current[want];
    if (target && !target.disabled) target.focus();
    else containerRef.current?.focus();
  }, [activeIndex]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableParallax || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseOffset({ x: x * 15, y: y * 15 });
  };

  const handleMouseLeave = () => {
    setMouseOffset({ x: 0, y: 0 });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Only the region itself and its navigation controls take the shortcuts:
    // keys typed in a field or control inside a card stay with that control.
    const t = e.target;
    const own =
      t === e.currentTarget ||
      t === prevRef.current ||
      t === nextRef.current ||
      markerRefs.current.includes(t as HTMLButtonElement);
    if (!own || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      goTo(activeIndex + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      goTo(activeIndex - 1);
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      goTo(e.key === 'Home' ? 0 : layers.length - 1);
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label="3D Depth Corridor Carousel"
      className={cn(
        // Ore UI: the scene sits on a sunken list area with a 1-unit #120c10
        // outline; focus = 1-unit white ring.
        'mc-list relative w-full h-[360px] sm:h-96 shadow-[0_0_0_2px_#120c10] overflow-hidden flex flex-col items-center justify-center select-none outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#fbf9de]',
        className
      )}
      style={{ perspective: `${perspectiveDepth}px` }}
    >
      {/* 3D Scene */}
      <div className="relative w-full max-w-lg h-56 -mt-10 flex items-center justify-center" style={{ transformStyle: 'preserve-3d' }}>
        {layers.map((layer, idx) => {
          const offset = idx - activeIndex;
          const isCurrent = offset === 0;
          const isVisible = Math.abs(offset) <= 3;

          if (!isVisible) return null;

          // Compute 3D translations & perspective hierarchy
          const zDistance = -Math.abs(offset) * 120;
          const yDistance = offset * 20;
          const xDistance = offset * 45;
          const scale = Math.max(0.65, 1 - Math.abs(offset) * 0.12);
          const opacity = isCurrent ? 1 : Math.max(0.3, 0.8 - Math.abs(offset) * 0.2);

          return (
            <motion.div
              key={layer.id}
              onClick={() => goTo(idx)}
              animate={{
                // whole-pixel parallax; no rotation so the pixel art stays square
                x: Math.round(xDistance + (enableParallax ? mouseOffset.x * (1 - Math.abs(offset) * 0.2) : 0)),
                y: Math.round(yDistance + (enableParallax ? mouseOffset.y * (1 - Math.abs(offset) * 0.2) : 0)),
                z: zDistance,
                scale,
                opacity,
              }}
              transition={motionTransitions.springSmooth}
              className={cn(
                // every layer is an Ore popup (#4d3b45 header strip, #2a1d24 body)
                // never wider than the scene: on a phone the card shrinks to fit
                'absolute w-[272px] max-w-[calc(100%-16px)] sm:w-80 cursor-pointer mc-popup-frame',
                isCurrent ? 'z-30' : 'hover:outline-2 hover:outline-[#fbf9de]'
              )}
            >
              {/* receding layers show only their surfaces: scaled text would blur.
                  Their hidden contents are inert, so no link in them takes focus. */}
              <div
                className={cn('transition-opacity duration-200', !isCurrent && 'opacity-0')}
                inert={!isCurrent || undefined}
              >
                {layer.title && (
                  <div className="mc-popup-header flex min-h-[47px] items-center justify-between gap-3 px-[14px] py-[6px]">
                    {/* the title wraps (never truncates): the card grows to hold it */}
                    <h4 className="min-w-0 text-base [overflow-wrap:anywhere]">{layer.title}</h4>
                    <span className="shrink-0 text-base text-[#f3eed5] tabular-nums">0{idx + 1}</span>
                  </div>
                )}
                <div className="space-y-[8px] px-[20px] py-[16px]">
                  {layer.subtitle && <p className="text-base text-[#dcd1bc]">{layer.subtitle}</p>}
                  <div className="text-base text-[#fbf9de]">{layer.content}</div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Persistent, visually hidden status: "Layer N of M: title" */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>

      {/* Navigation Controls */}
      <div className="absolute bottom-[20px] z-40 flex items-center gap-[8px]">
        {/* Ore pagination arrows: subtly disabled at the ends (colour context kept).
            Native `disabled` there too, so an end arrow cannot fire. */}
        <button
          ref={prevRef}
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          disabled={atStart}
          data-subtly-disabled={atStart || undefined}
          aria-label="Previous layer"
          className="mc-button grid size-[44px] place-items-center"
        >
          <ChevronLeft className="size-6" />
        </button>

        {/* Layer markers: real buttons. Each is the 8px bar inside a 44px-tall
            hit strip; 4px side padding and no gap keep the bars 8px apart as
            before (the 44px arrows are the full-size route to the same layers). */}
        <div className="mc-slot flex h-[44px] items-center px-[8px]">
          {layers.map((layer, i) => (
            <button
              key={layer.id}
              ref={(el) => {
                markerRefs.current[i] = el;
              }}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Layer ${i + 1}${layer.title ? `: ${layer.title}` : ''}`}
              aria-current={i === activeIndex ? 'true' : undefined}
              className="group/marker grid h-[44px] cursor-pointer place-items-center px-[4px] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-[#fbf9de]"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'block h-[8px] transition-[width]',
                  i === activeIndex ? 'w-6 bg-[#e1be7b]' : 'w-[8px] bg-[#978a90] group-hover/marker:bg-[#dcd1bc]'
                )}
              />
            </button>
          ))}
        </div>

        <button
          ref={nextRef}
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          disabled={atEnd}
          data-subtly-disabled={atEnd || undefined}
          aria-label="Next layer"
          className="mc-button grid size-[44px] place-items-center"
        >
          <ChevronRight className="size-6" />
        </button>
      </div>
    </div>
  );
};
