'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface DockItem {
  id: string;
  icon: React.ReactNode;
  label: string;
  action: () => void;
  badge?: number;
  disabled?: boolean;
}

export interface SmallFloatingDockProps {
  /** Array of 3-5 action items. */
  items: DockItem[];
  /** Screen float anchor position. Default is 'bottom-right'. */
  position?: 'bottom-right' | 'bottom-center' | 'bottom-left';
  /** Sizing profile. Default is 'md'. */
  size?: 'sm' | 'md' | 'lg';
  /** Automatically hide dock on downward scroll. Default is false. */
  hideOnScroll?: boolean;
  /** Presentation variant: icon only with tooltip or with visible label. Default is 'icon-only'. */
  variant?: 'icon-only' | 'icon-label';
  /** Optional active item identifier. */
  activeId?: string;
  /** Custom CSS class names. */
  className?: string;
}

export const SmallFloatingDock: React.FC<SmallFloatingDockProps> = ({
  items,
  position = 'bottom-right',
  size = 'md',
  hideOnScroll = false,
  variant = 'icon-only',
  activeId,
  className,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!hideOnScroll) return;

    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 60) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hideOnScroll]);

  // Ore selectable icon tiles (OreSelectableIconButton): 1-unit #120c10 frame,
  // #45343d face with light top/left bevel and #58464f right/bottom stroke over a
  // 2-unit #4d3b45 ledge. The current tile sinks 2 units into a gold face.
  const buttonSizeClasses = {
    sm: 'min-w-11 h-11',
    md: 'min-w-[52px] h-[52px]',
    lg: 'min-w-[60px] h-[60px]',
  };

  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-center': 'bottom-6 left-1/2 -translate-x-1/2',
    'bottom-left': 'bottom-6 left-6',
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.nav
          role="navigation"
          aria-label="Quick Actions Dock"
          initial={{ opacity: 0, y: 20 }}
          animate={{
            opacity: 1,
            // lift instead of a fractional scale, so the sprite pixels stay whole
            y: isHovered ? -2 : 0,
          }}
          exit={{ opacity: 0, y: 20 }}
          transition={motionTransitions.springSmooth}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            setIsHovered(false);
            setActiveTooltip(null);
          }}
          className={cn(
            // Ore popup strip holding the tiles (8px padding, 8px gaps)
            'fixed z-50 flex items-center gap-2 p-2 bg-[#2a1d24] shadow-[0_0_0_2px_#120c10,4px_4px_0_2px_rgb(0_0_0/0.5)]',
            positionClasses[position],
            className
          )}
        >
          {items.slice(0, 5).map((item) => {
            const isActive = activeId === item.id;
            return (
              <div key={item.id} className="relative flex items-center">
                <motion.button
                  type="button"
                  onClick={item.action}
                  disabled={item.disabled}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  onFocus={() => setActiveTooltip(item.id)}
                  onBlur={() => setActiveTooltip(null)}
                  onMouseEnter={() => setActiveTooltip(item.id)}
                  onMouseLeave={() => setActiveTooltip(null)}
                  // the tile's lift (whole Ore units, no fractional scale)
                  whileHover={item.disabled || isActive ? undefined : { y: -2 }}
                  transition={motionTransitions.springSnappy}
                  className={cn(
                    'group relative flex flex-col items-stretch p-[2px] bg-[#120c10] outline-none cursor-pointer focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50 focus-visible:outline-offset-0 disabled:cursor-not-allowed',
                    buttonSizeClasses[size],
                    isActive && 'pt-[6px]'
                  )}
                >
                  {/* Face */}
                  <span
                    className={cn(
                      'relative flex flex-1 items-center justify-center',
                      variant === 'icon-label' && 'px-3',
                      isActive
                        ? 'bg-[#c9a463] border-2 border-[#e1be7b]'
                        : 'bg-[#45343d] border-r-2 border-b-2 border-[#58464f] shadow-[inset_2px_2px_0_rgb(255_255_255/0.2)]',
                      !isActive && !item.disabled && 'group-hover:bg-[#4d3b45]',
                      item.disabled ? 'text-mc-400' : isActive ? 'text-[#1e1418]' : 'text-mc-50'
                    )}
                  >
                    <span className="relative size-6 flex items-center justify-center shrink-0">
                      {item.icon}
                    </span>

                    {variant === 'icon-label' && (
                      <span className="relative ml-2 text-base leading-5 whitespace-nowrap">{item.label}</span>
                    )}
                  </span>
                  {/* Ledge */}
                  {!isActive && <span aria-hidden className="block h-1 shrink-0 bg-[#4d3b45]" />}

                  {/* Badge = the item stack count, drawn bottom-right like in the game */}
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      // Ore tag (30px, grey #ebe3cb, dark ink) hung off the
                      // tile's top-right corner so it clears the 24px glyph
                      className="mc-tag pointer-events-none absolute -top-[16px] -right-[14px] z-20 min-w-[30px] text-base"
                    >
                      {item.badge > 99 ? '99+' : item.badge}
                    </motion.span>
                  )}
                </motion.button>

                {/* Floating tooltip */}
                {variant === 'icon-only' && activeTooltip === item.id && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, x: '-50%' }}
                    animate={{ opacity: 1, y: -8, x: '-50%' }}
                    exit={{ opacity: 0, y: -4, x: '-50%' }}
                    transition={{ duration: 0.15 }}
                    className="mc-tooltip !absolute bottom-full left-1/2 text-base text-mc-50 pointer-events-none whitespace-nowrap z-30"
                  >
                    {item.label}
                  </motion.div>
                )}
              </div>
            );
          })}
        </motion.nav>
      )}
    </AnimatePresence>
  );
};
