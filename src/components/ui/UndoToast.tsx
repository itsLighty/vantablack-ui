'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  AlertTriangle,
  AlertCircle,
  Info,
  Trash2,
  Undo2
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export type UndoToastVariant = 'default' | 'success' | 'warning' | 'error' | 'info';
export type UndoToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface UndoToastProps {
  /** Visibility state */
  open?: boolean;
  /** Toast message title (e.g. "File deleted") */
  title?: string;
  /** Secondary description or metadata */
  description?: string;
  /** Undo action button label */
  undoLabel?: string;
  /** Restored state message when Undo is triggered */
  restoredMessage?: string;
  /** Duration in milliseconds before automatic dismissal */
  duration?: number;
  /** Toast variant visual tone */
  variant?: UndoToastVariant;
  /** Toast screen placement */
  position?: UndoToastPosition;
  /** Callback fired when user clicks Undo */
  onUndo?: () => void;
  /** Callback fired when toast finishes timer or is closed */
  onDismiss?: () => void;
  /** Whether to show the countdown bar */
  showProgress?: boolean;
  /** Custom icon */
  icon?: React.ReactNode;
  /** Custom class name */
  className?: string;
}

export const UndoToast: React.FC<UndoToastProps> = ({
  open = true,
  title = 'Project archived',
  description = 'Changes will be permanent in a few seconds',
  undoLabel = 'Undo',
  restoredMessage = 'Restored successfully',
  duration = 5000,
  variant = 'default',
  position = 'bottom-center',
  onUndo,
  onDismiss,
  showProgress = true,
  icon,
  className,
}) => {
  const [isVisible, setIsVisible] = useState(open);
  const [isRestored, setIsRestored] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(100);

  const dismissTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const remainingTimeRef = useRef<number>(duration);
  const requestRef = useRef<number | null>(null);

  useEffect(() => {
    setIsVisible(open);
    if (open) {
      setIsRestored(false);
      setProgress(100);
      startTimeRef.current = Date.now();
      remainingTimeRef.current = duration;

      // clear the timeout when a new toast is opened,
      // clear any lingering dismiss timeouts from previous undo actions
      if (dismissTimeoutRef.current) {
        clearTimeout(dismissTimeoutRef.current);
      }
    }
  }, [open, duration]);

  // cleans up pending timer on unmounts
  useEffect(() => {
    return () => {
      if (dismissTimeoutRef.current) {
        clearTimeout(dismissTimeoutRef.current);
      }
    };
  }, []);

  const handleDismiss = useCallback(() => {
    setIsVisible(false);
    onDismiss?.();
  }, [onDismiss]);

  const handleUndoClick = () => {
    if (isRestored) return;
    setIsRestored(true);
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    onUndo?.();

    // Store the timeout so we can cancel it if needed
    dismissTimeoutRef.current = setTimeout(() => {
        handleDismiss();
    }, 1400);
  };

  useEffect(() => {
    if (!isVisible || isRestored || duration <= 0) return;

    const animate = () => {
      if (isPaused) return;

      // How much time has passed since we last started/unpaused?
      const elapsedSinceStart = Date.now() - startTimeRef.current;

      // Calculate exact remaining milliseconds
      const currentRemaining = remainingTimeRef.current - elapsedSinceStart;

      if (currentRemaining <= 0) {
        setProgress(0);
        handleDismiss();
      } else {
        // Calculate percentage based on the ORIGINAL total duration
        setProgress((currentRemaining / duration) * 100);
        requestRef.current = requestAnimationFrame(animate);
      }
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isVisible, isPaused, isRestored, duration, handleDismiss]);

  const positionClasses: Record<UndoToastPosition, string> = {
    'top-left': 'top-4 left-4 items-start',
    'top-center': 'top-4 inset-x-4 items-center',
    'top-right': 'top-4 right-4 items-end',
    'bottom-left': 'bottom-4 left-4 items-start',
    'bottom-center': 'bottom-4 inset-x-4 items-center',
    'bottom-right': 'bottom-4 right-4 items-end',
  };

  const getVariantIcon = () => {
    if (icon) return icon;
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
        return <Trash2 className="size-4 text-mc-50" />;
    }
  };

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
            layout
            initial={{ opacity: 0, y: position.startsWith('top') ? -16 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: position.startsWith('top') ? -10 : 10 }}
            transition={motionTransitions.springSnappy}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => {
              setIsPaused(false);
              startTimeRef.current = Date.now();
              remainingTimeRef.current = (progress / 100) * duration;
            }}
            // Ore toast: #120c10 surface, 2u/4u padding, hard 2-unit shadow,
            // 16px leading icon, white title, secondary description.
            className={cn(
              'mc-toast pointer-events-auto relative w-[440px] max-w-[calc(100vw-32px)] select-none',
              className
            )}
            role="status"
            aria-live="polite"
          >
            {/* Ore toast layout: [16px icon slot · title/body] · actions.
                Icon-to-text gap 4u (8px), leading group to actions 6u (12px). */}
            <div className="relative z-10 flex min-h-[52px] items-center gap-[12px] py-[6px] pl-[2px]">
              {/* icon slot sits on the title line (20px), not the block centre */}
              <div className="flex min-w-0 flex-1 items-start gap-[8px]">
                <span className="flex h-5 w-4 shrink-0 items-center justify-center" aria-hidden="true">
                  {isRestored ? (
                    <motion.span
                      className="flex"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={motionTransitions.springSnappy}
                    >
                      <Check className="size-4 text-mc-green" />
                    </motion.span>
                  ) : (
                    getVariantIcon()
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  {/* Toast type: 16px pixel face on a 20px line for both the
                      title (mc-toast-title) and the secondary body copy; both
                      wrap rather than clamp */}
                  <p className="mc-toast-title break-words" style={isRestored ? { color: '#9ddf77' } : undefined}>
                    {isRestored ? restoredMessage : title}
                  </p>
                  {description && !isRestored && (
                    <p className="mt-[4px] break-words text-base leading-5 text-mc-300">
                      {description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-[4px]">
                {!isRestored && (
                  <button
                    type="button"
                    onClick={handleUndoClick}
                    className="mc-button inline-flex h-11 items-center gap-[8px] whitespace-nowrap px-[10px] font-sans text-base text-mc-50"
                  >
                    {/* glyph dropped on phones to leave the text room */}
                    <Undo2 className="hidden size-4 sm:block" />
                    <span>{undoLabel}</span>
                  </button>
                )}

                {/* Ore seamless close */}
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="mc-cross-button"
                  aria-label="Close notification"
                />
              </div>
            </div>

            {/* Countdown: 2-unit Ore loading strip flush along the bottom edge
                (#392a32 track, gold fill). */}
            {showProgress && !isRestored && (
              <div className="absolute -bottom-[4px] -left-[8px] -right-[8px] h-[4px] bg-mc-700">
                <motion.div
                  className="h-full origin-left bg-[#e1be7b]"
                  style={{ scaleX: progress / 100 }}
                />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
