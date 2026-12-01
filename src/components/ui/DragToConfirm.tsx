'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, useMotionValue, useTransform, animate, useReducedMotion } from 'framer-motion';
import { ChevronRight, Trash2, Lock, Unlock, Archive, ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export type DragConfirmActionType =
  | 'delete'
  | 'archive'
  | 'confirm'
  | 'submit'
  | 'unlock'
  | 'continue';

export type DragConfirmVariant =
  | 'default'
  | 'danger'
  | 'warning'
  | 'info'
  | 'success';

export type DragConfirmSize = 'sm' | 'md' | 'lg';

export interface DragToConfirmProps {
  /** Label shown along track */
  label?: string;
  /** Label shown upon completion */
  confirmedLabel?: string;
  /** Action archetype */
  actionType?: DragConfirmActionType;
  /** Visual variant tone override */
  variant?: DragConfirmVariant;
  /** Size variant */
  size?: DragConfirmSize;
  /** Custom idle icon */
  icon?: React.ReactNode;
  /** Custom confirmed icon */
  confirmedIcon?: React.ReactNode;
  /** Controlled confirmed state */
  isConfirmed?: boolean;
  /** Callback fired on confirmation reach */
  onConfirm?: () => void;
  /** Callback fired when reset back to start */
  onReset?: () => void;
  /** Reset to start automatically after completion delay (ms). Pass 0 to disable. */
  autoResetDelay?: number;
  /** Disabled state */
  disabled?: boolean;
  /** Enable haptic vibration feedback on confirmation */
  haptic?: boolean;
  /** Custom track class name */
  className?: string;
}

// Ore UI: the track is a sunken Ore well (#1a1216, 2-unit #171014 top shadow,
// 1-unit outline, 52px tall) and the thumb is a General (stone) Ore button
// block carrying a 2px-grid pixel icon. Sizes change only the handle width
// (all ≥ the 44px Ore minimum).
const SIZE_CONFIG = {
  sm: {
    thumbSize: 44,
    thumbClass: 'w-[44px]',
  },
  md: {
    thumbSize: 52,
    thumbClass: 'w-[52px]',
  },
  lg: {
    thumbSize: 64,
    thumbClass: 'w-[64px]',
  },
};

/** Ore checkbox tick (7×7 units) — the confirmed glyph. */
function PixelCheck({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 7 7" width={14} height={14} fill="currentColor" aria-hidden shapeRendering="crispEdges" className={className}>
      <path d="M6 1h1v1H6zM5 2h1v1H5zM4 3h1v1H4zM3 4h1v1H3zM2 5h1v1H2zM1 4h1v1H1zM0 3h1v1H0z" />
    </svg>
  );
}

export const DragToConfirm: React.FC<DragToConfirmProps> = ({
  label = 'Slide to confirm',
  confirmedLabel = 'Confirmed',
  actionType = 'confirm',
  variant,
  size = 'md',
  icon,
  confirmedIcon,
  isConfirmed: controlledConfirmed,
  onConfirm,
  onReset,
  autoResetDelay = 2500,
  disabled = false,
  haptic = true,
  className,
}) => {
  const [internalConfirmed, setInternalConfirmed] = useState(false);
  const isConfirmed = controlledConfirmed !== undefined ? controlledConfirmed : internalConfirmed;

  const trackRef = useRef<HTMLDivElement>(null);
  const [dragMax, setDragMax] = useState(200);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const shouldReduceMotion = useReducedMotion();
  const x = useMotionValue(0);

  const currentSize = SIZE_CONFIG[size] || SIZE_CONFIG.md;

  // Resolve active theme tone archetype
  const resolvedTone = variant || (
    actionType === 'delete' ? 'danger' :
    actionType === 'unlock' ? 'warning' :
    actionType === 'submit' ? 'info' :
    'default'
  );

  const calculateMaxDrag = useCallback(() => {
    if (trackRef.current) {
      // The handle travels inside the well's padding box (inside the 2px
      // frame), so measure clientWidth, not offsetWidth: at the end of the
      // drag the handle then sits flush with the right frame instead of
      // being clipped by it. Snapped to the 2px GUI grid.
      const trackWidth = trackRef.current.clientWidth;
      setDragMax(Math.max(40, Math.floor((trackWidth - currentSize.thumbSize) / 2) * 2));
    }
  }, [currentSize.thumbSize]);

  useEffect(() => {
    calculateMaxDrag();
    window.addEventListener('resize', calculateMaxDrag);
    return () => window.removeEventListener('resize', calculateMaxDrag);
  }, [calculateMaxDrag]);

  // Sync position with controlled isConfirmed changes
  useEffect(() => {
    if (controlledConfirmed !== undefined) {
      if (controlledConfirmed) {
        animate(x, dragMax, shouldReduceMotion ? { duration: 0 } : motionTransitions.springSnappy);
      } else {
        animate(x, 0, shouldReduceMotion ? { duration: 0 } : motionTransitions.springResponsive);
      }
    }
  }, [controlledConfirmed, dragMax, shouldReduceMotion, x]);

  // Cleanup autoReset timer on unmount
  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  // Leading edge of the fill = 2px under the handle's left outline, on the 2px
  // grid: the coloured fill is the handle's trail and meets it with no seam.
  // The handle itself always fills the track height (it does not sink while
  // held). At rest (x = 0) there is no fill.
  // The handle is drawn at whole GUI pixels (2px steps) while the drag itself
  // stays smooth (drag writes to `x`, the handle renders `handleX`).
  const handleX = useTransform(x, (val) => Math.round(Math.max(0, Math.min(dragMax, val)) / 2) * 2);
  const fillEdge = useTransform(handleX, (hx) => (hx <= 0 ? 0 : hx + 2));
  const progressFillWidth = useTransform(fillEdge, (edge) => `${edge}px`);

  // Label: it lives in the free part of the well, right of the handle (its
  // left inset follows the handle), stays centred and truncates with an
  // ellipsis there, and fades out over the first fifth of the drag. So the
  // label never shows on the gold or under the handle, and is never cut off
  // from the left into a fragment.
  const labelInset = useTransform(handleX, (hx) => hx + currentSize.thumbSize);
  const textOpacity = useTransform(x, [0, Math.max(24, dragMax * 0.2)], [1, 0]);

  const triggerHaptic = useCallback(() => {
    if (haptic && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(22);
      } catch {
        // Ignored if device policy denies vibration
      }
    }
  }, [haptic]);

  const confirmAction = useCallback(() => {
    triggerHaptic();
    animate(x, dragMax, shouldReduceMotion ? { duration: 0 } : motionTransitions.springSnappy);
    if (controlledConfirmed === undefined) {
      setInternalConfirmed(true);
    }
    onConfirm?.();

    if (autoResetDelay > 0) {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => {
        if (controlledConfirmed === undefined) {
          setInternalConfirmed(false);
        }
        animate(x, 0, shouldReduceMotion ? { duration: 0 } : motionTransitions.springResponsive);
        onReset?.();
      }, autoResetDelay);
    }
  }, [
    autoResetDelay,
    controlledConfirmed,
    dragMax,
    onConfirm,
    onReset,
    shouldReduceMotion,
    triggerHaptic,
    x,
  ]);

  const handleDragEnd = () => {
    const currentX = x.get();
    if (currentX >= dragMax * 0.85 && !isConfirmed) {
      confirmAction();
    } else {
      // Revert handle back to start with elastic return
      animate(x, 0, shouldReduceMotion ? { duration: 0 } : motionTransitions.springResponsive);
    }
  };

  const handleKeyboardConfirm = () => {
    if (disabled || isConfirmed) return;
    confirmAction();
  };

  // Meaning is carried by the Ore fill colours: the fill behind the handle is
  // the tone's vibrant face (with the Ore 1-unit light top edge); the handle is
  // the raised plum General block with a light glyph.
  const getToneClasses = () => {
    switch (resolvedTone) {
      case 'danger':
        return { fill: 'bg-[#c93636]', confirmedText: 'text-[#fbf9de]', iconColor: 'text-[#ff8a8a]', doneIcon: 'text-[#fbf9de]' };
      case 'warning':
        return { fill: 'bg-[#d9a441]', confirmedText: 'text-[#1e1418]', iconColor: 'text-[#fbf9de]', doneIcon: 'text-[#fbf9de]' };
      case 'info':
        return { fill: 'bg-[#2e6be5]', confirmedText: 'text-[#fbf9de]', iconColor: 'text-[#fbf9de]', doneIcon: 'text-[#fbf9de]' };
      case 'success':
        return { fill: 'bg-[#9ddf77]', confirmedText: 'text-[#1e1418]', iconColor: 'text-[#fbf9de]', doneIcon: 'text-[#fbf9de]' };
      default:
        return { fill: 'bg-[#e1be7b]', confirmedText: 'text-[#1e1418]', iconColor: 'text-[#fbf9de]', doneIcon: 'text-[#fbf9de]' };
    }
  };

  const tone = getToneClasses();
  const iconSize = 'size-6';

  const getActionIcon = () => {
    switch (actionType) {
      case 'delete':
        return <Trash2 className={cn(iconSize, tone.iconColor)} />;
      case 'unlock':
        return isConfirmed ? (
          <Unlock className={cn(iconSize)} />
        ) : (
          <Lock className={cn(iconSize, tone.iconColor)} />
        );
      case 'archive':
        return <Archive className={cn(iconSize, tone.iconColor)} />;
      case 'submit':
        return <ArrowRight className={cn(iconSize, tone.iconColor)} />;
      default:
        return <ChevronRight className={cn(iconSize, tone.iconColor)} />;
    }
  };

  return (
    <div className={cn('w-full max-w-sm select-none', className)}>
      <div
        ref={trackRef}
        className={cn(
          'relative flex h-[52px] items-center overflow-hidden border-2 border-[#120c10] bg-[#1a1216] shadow-[inset_0_4px_0_#171014]',
          'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-[#fbf9de]',
          disabled && 'cursor-not-allowed opacity-50'
        )}
      >
        {/* Progressive fill behind the handle */}
        <motion.div
          style={{
            width: isConfirmed ? '100%' : progressFillWidth,
          }}
          className={cn('pointer-events-none absolute top-0 bottom-0 left-0 z-0 shadow-[inset_0_2px_0_rgb(255_255_255/0.2)]', tone.fill)}
        />

        {/* Track label (centred in the space right of the handle, like a slider caption) */}
        <motion.div
          style={{ opacity: isConfirmed ? 0 : textOpacity, paddingLeft: labelInset }}
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center pr-[12px] text-base text-[#fbf9de] select-none"
        >
          <span className="min-w-0 whitespace-normal text-center leading-[20px] [overflow-wrap:anywhere]">{label}</span>
        </motion.div>

        {/* Confirmed State Label */}
        {isConfirmed && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={motionTransitions.springSnappy}
            style={{ paddingRight: currentSize.thumbSize }}
            className={cn(
              'pointer-events-none absolute inset-0 z-10 flex items-center justify-center pl-[12px] text-base select-none',
              tone.confirmedText
            )}
          >
            <span className="truncate">{confirmedLabel}</span>
          </motion.div>
        )}

        {/* Draggable handle: General (raised plum) Ore block, full height at all times; darker face while held */}
        <motion.div
          drag={disabled || isConfirmed ? false : 'x'}
          dragConstraints={{ left: 0, right: dragMax }}
          dragElastic={0.06}
          dragMomentum={false}
          _dragX={x}
          // The handle never sinks into the well: it always fills the track's
          // full height and leads the coloured trail. Held/pressed is shown by
          // the darker pressed face only (inline vars beat :active's press offset).
          style={{ x: handleX, '--_p': '0px', '--_s': 'calc(2 * var(--op))' } as unknown as React.ComponentProps<typeof motion.div>['style']}
          onDragEnd={handleDragEnd}
          transition={motionTransitions.springSnappy}
          className={cn(
            currentSize.thumbClass,
            'mc-button mc-button-general absolute top-0 bottom-0 left-0 z-20 flex !min-h-0 !cursor-grab items-center justify-center select-none touch-none active:!cursor-grabbing',
            // the well draws the focus ring around the whole slider; the
            // handle's own ring would only leave a clipped ivory sliver
            'focus-visible:outline-none! focus-visible:[clip-path:none]!',
            disabled && 'cursor-not-allowed'
          )}
          tabIndex={disabled ? -1 : 0}
          role="slider"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={isConfirmed ? 100 : Math.round((x.get() / (dragMax || 1)) * 100)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
              e.preventDefault();
              handleKeyboardConfirm();
            }
          }}
        >
          {isConfirmed ? (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={motionTransitions.springSnappy}
            >
              {confirmedIcon ?? <PixelCheck className={tone.doneIcon} />}
            </motion.div>
          ) : (
            icon ?? getActionIcon()
          )}
        </motion.div>
      </div>

      {/* Screen Reader and Accessibility Fallback Button */}
      <div className="sr-only">
        <button
          type="button"
          onClick={handleKeyboardConfirm}
          disabled={disabled || isConfirmed}
        >
          {label}
        </button>
      </div>
    </div>
  );
};
