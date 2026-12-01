'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Check, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export type VelocityToastVariant = 'default' | 'success' | 'warning' | 'error' | 'info';
export type VelocityToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface VelocityToastProps {
  open: boolean;
  onDismiss?: () => void;
  title: string;
  description?: string;
  duration?: number;
  variant?: VelocityToastVariant;
  position?: VelocityToastPosition;
  showProgress?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

const positionClasses: Record<VelocityToastPosition, string> = {
  'top-left': 'top-4 left-4 items-start',
  'top-center': 'top-4 inset-x-4 items-center',
  'top-right': 'top-4 right-4 items-end',
  'bottom-left': 'bottom-4 left-4 items-start',
  'bottom-center': 'bottom-4 inset-x-4 items-center',
  'bottom-right': 'bottom-4 right-4 items-end',
};

const variantIcon = (variant: VelocityToastVariant, custom?: React.ReactNode) => {
  if (custom) return custom;
  switch (variant) {
    case 'success':
      return <Check className="size-4 text-mc-green" />;
    case 'warning':
      return <AlertTriangle className="size-4 text-mc-yellow" />;
    case 'error':
      return <AlertCircle className="size-4 text-mc-red" />;
    case 'info':
      return <Info className="size-4 text-mc-blue" />;
    default:
      return <Info className="size-4 text-mc-50" />;
  }
};

/**
 * VelocityToast — Enters with velocity and settles; the progress bar
 * responds naturally (animates from 100 -> 0 with a slight ease-in so the
 * last 10% feels like the toast is "deciding" to close).
 *
 * On hover the progress pauses; on leave it resumes with no jump. The
 * container slides in with a slightly higher initial velocity (initial y
 * offset 18px) that settles through a snappy spring, giving the toast a
 * feeling of motion.
 */
export const VelocityToast: React.FC<VelocityToastProps> = ({
  open,
  onDismiss,
  title,
  description,
  duration = 4000,
  variant = 'default',
  position = 'bottom-center',
  showProgress = true,
  icon,
  className,
}) => {
  const [isVisible, setIsVisible] = useState(open);
  const [isPaused, setIsPaused] = useState(false);

  // Progress driven by a framer-motion motion value so we can drive it from
  // a single tween that is responsive to hover (paused) and dismissal.
  const progressMV = useMotionValue(100);
  const progressWidth = useTransform(progressMV, (v) => `${v}%`);

  const remainingRef = useRef<number>(duration);
  const startRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setIsVisible(false);
      return;
    }
    setIsVisible(true);
    progressMV.set(100);
    remainingRef.current = duration;
    startRef.current = performance.now();
  }, [open, duration, progressMV]);

  // Animate progress from 100 -> 0 over `remaining` ms. When isPaused we
  // simply skip the tween (progressMV holds its current value).
  useEffect(() => {
    if (!isVisible || !showProgress) return;
    if (isPaused) {
      // freeze the time origin so resume picks up where we left off
      startRef.current = performance.now() - (duration - remainingRef.current);
      return;
    }

    startRef.current = performance.now() - (duration - remainingRef.current);

    const tick = () => {
      const elapsed = performance.now() - startRef.current;
      const remaining = Math.max(0, duration - elapsed);
      remainingRef.current = remaining;
      // Map remaining (duration -> 0) to (100 -> 0) with a slight ease-in
      // (pow 1.05) so the last 10% feels like the toast is "deciding" to close.
      const linear = remaining / duration;
      const eased = Math.pow(linear, 1.05);
      progressMV.set(eased * 100);

      if (remaining <= 0) {
        setIsVisible(false);
        onDismiss?.();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isVisible, isPaused, duration, progressMV, showProgress, onDismiss]);

  const handleDismiss = useCallback(() => {
    setIsVisible(false);
    onDismiss?.();
  }, [onDismiss]);

  // Whether the toast enters from above or below depends on the position
  const isTop = position.startsWith('top');

  return (
    <div
      className={cn(
        'fixed z-50 pointer-events-none flex flex-col',
        positionClasses[position]
      )}
    >
      <AnimatePresence>
        {isVisible && (
          <motion.div
            // Entry: starts further out for a higher perceived velocity, then settles
            initial={{ opacity: 0, y: isTop ? -22 : 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: isTop ? -12 : 12 }}
            transition={motionTransitions.springSnappy}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            // Ore toast: #120c10 surface, 2u/4u padding, hard 2-unit shadow,
            // 16px leading icon, white title, secondary description.
            className={cn(
              'mc-toast pointer-events-auto relative w-[360px] max-w-[calc(100vw-32px)] select-none',
              className
            )}
            role="status"
            aria-live="polite"
          >
            {/* Ore toast layout: [16px icon slot · title/body] · close.
                Icon-to-text gap 4u (8px), leading group to close 6u (12px). */}
            <div className="relative z-10 flex min-h-[52px] items-center gap-[12px] py-[6px] pl-[2px]">
              {/* icon slot sits on the title line (20px), not the block centre */}
              <div className="flex min-w-0 flex-1 items-start gap-[8px]">
                <span className="flex h-5 w-4 shrink-0 items-center justify-center" aria-hidden="true">
                  {variantIcon(variant, icon)}
                </span>

                <div className="min-w-0 flex-1">
                  {/* Toast type: 16px pixel face on a 20px line for both the
                      title (mc-toast-title) and the secondary body copy; both
                      wrap rather than end in "…" */}
                  <p className="mc-toast-title break-words">{title}</p>
                  {description && (
                    <p className="mt-[4px] break-words text-base leading-5 text-mc-300">{description}</p>
                  )}
                </div>
              </div>

              {/* Ore seamless close */}
              <button
                type="button"
                onClick={handleDismiss}
                className="mc-cross-button"
                aria-label="Close notification"
              />
            </div>

            {/* Countdown: 2-unit Ore loading strip flush along the bottom edge
                (#392a32 track, gold fill). */}
            {showProgress && (
              <div className="absolute -bottom-[4px] -left-[8px] -right-[8px] h-[4px] overflow-hidden bg-mc-700">
                <motion.div
                  className="h-full bg-[#e1be7b]"
                  style={{ width: progressWidth }}
                />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
