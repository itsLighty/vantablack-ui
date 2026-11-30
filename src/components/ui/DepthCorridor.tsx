'use client';

import React, { useState, useRef } from 'react';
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
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(activeIndex + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(activeIndex - 1);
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
        // Ore UI: the scene sits on a sunken list area with a 1-unit #1e1e1f
        // outline; focus = 1-unit white ring.
        'mc-list relative w-full h-[360px] sm:h-96 shadow-[0_0_0_2px_#1e1e1f] overflow-hidden flex flex-col items-center justify-center select-none outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffffff]',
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
              onClick={() => setActiveIndex(idx)}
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
                // every layer is an Ore popup (#585959 header strip, #373a39 body)
                'absolute w-[272px] sm:w-80 cursor-pointer mc-popup-frame',
                isCurrent ? 'z-30' : 'hover:outline-2 hover:outline-[#ffffff]'
              )}
            >
              {/* receding layers show only their surfaces: scaled text would blur */}
              <div className={cn('transition-opacity duration-200', !isCurrent && 'opacity-0')}>
                {layer.title && (
                  <div className="mc-popup-header flex min-h-[47px] items-center justify-between gap-3 px-[14px] py-[6px]">
                    <h4 className="min-w-0 truncate text-base">{layer.title}</h4>
                    <span className="shrink-0 text-base text-[#e3e3e5] tabular-nums">0{idx + 1}</span>
                  </div>
                )}
                <div className="space-y-[8px] px-[20px] py-[16px]">
                  {layer.subtitle && <p className="text-base text-[#b1b2b5]">{layer.subtitle}</p>}
                  <div className="text-base text-[#ffffff]">{layer.content}</div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Navigation Controls */}
      <div className="absolute bottom-[20px] z-40 flex items-center gap-[8px]">
        {/* Ore pagination arrows: subtly disabled at the ends (colour context kept) */}
        <button
          type="button"
          onClick={() => setActiveIndex(activeIndex - 1)}
          data-subtly-disabled={activeIndex === 0 || undefined}
          aria-label="Previous layer"
          className="mc-button grid size-[44px] place-items-center"
        >
          <ChevronLeft className="size-6" />
        </button>

        <div className="mc-slot flex h-[44px] items-center gap-[8px] px-[12px]">
          {layers.map((_, i) => (
            <span
              key={i}
              onClick={() => setActiveIndex(i)}
              className={cn(
                'h-[8px] cursor-pointer transition-[width]',
                i === activeIndex ? 'w-6 bg-[#ffffff]' : 'w-[8px] bg-[#6d6d6e] hover:bg-[#b1b2b5]'
              )}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setActiveIndex(activeIndex + 1)}
          data-subtly-disabled={activeIndex === layers.length - 1 || undefined}
          aria-label="Next layer"
          className="mc-button grid size-[44px] place-items-center"
        >
          <ChevronRight className="size-6" />
        </button>
      </div>
    </div>
  );
};
