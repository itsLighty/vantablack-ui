'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  type HTMLMotionProps,
} from 'framer-motion';
import { cn } from '../../lib/utils';

export interface CursorFollowerProps
  extends Omit<HTMLMotionProps<'div'>, 'children'> {
  /** Custom icon, text badge, or React element displayed inside follower */
  children?: React.ReactNode;
  /** Width and height in pixels */
  size?: number;
  /** Horizontal offset from cursor */
  offsetX?: number;
  /** Vertical offset from cursor */
  offsetY?: number;
  /** Spring stiffness controlling snap velocity */
  stiffness?: number;
  /** Spring damping controlling oscillation smoothness */
  damping?: number;
  /** Spring mass controlling weight and inertia */
  mass?: number;
  /** Hides the follower when pointer leaves window or viewport */
  hideOnLeave?: boolean;
  /** Dynamically scales the follower slightly while in motion */
  scaleOnMove?: boolean;
  /** Additional custom Tailwind styling */
  className?: string;
}

/** Snap to the 2px GUI-pixel grid. */
const even = (v: number) => Math.round(v / 2) * 2;

/**
 * Ore pixel crosshair: a 15×15-unit plus drawn on the 2px grid with an
 * inverting blend (always readable on light or dark). While the pointer moves,
 * a small Ore progress bar (#48494a track, #6d6d6e frame, green fill) fills in
 * underneath it, in hard steps.
 */
const Crosshair: React.FC<{ moving: boolean }> = ({ moving }) => (
  <div className="relative size-8">
    <svg
      aria-hidden="true"
      viewBox="0 0 15 15"
      width={30}
      height={30}
      shapeRendering="crispEdges"
      className="absolute left-px top-px mix-blend-difference"
      fill="#ffffff"
    >
      <rect x={7} y={0} width={1} height={15} />
      <rect x={0} y={7} width={7} height={1} />
      <rect x={8} y={7} width={7} height={1} />
    </svg>
    {moving && (
      <div className="absolute left-0 top-[36px] h-2 w-8 border-2 border-[#6d6d6e] border-r-black/50 border-b-black/50 bg-[#48494a]">
        <motion.div
          className="h-full bg-[#387e24]"
          initial={{ width: 0 }}
          animate={{ width: 28 }}
          transition={{ duration: 0.3, ease: (t: number) => Math.round(t * 14) / 14 }}
        />
      </div>
    )}
  </div>
);

export const CursorFollower: React.FC<CursorFollowerProps> = ({
  children,
  size = 32,
  offsetX = 0,
  offsetY = 0,
  stiffness = 450,
  damping = 32,
  mass = 0.5,
  hideOnLeave = true,
  scaleOnMove = true,
  className,
  style,
  ...props
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const moveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springX = useSpring(mouseX, {
    stiffness,
    damping,
    mass,
  });

  const springY = useSpring(mouseY, {
    stiffness,
    damping,
    mass,
  });

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      mouseX.set(event.clientX + offsetX);
      mouseY.set(event.clientY + offsetY);

      setVisible(true);

      if (scaleOnMove) {
        setIsMoving(true);
        if (moveTimerRef.current) {
          clearTimeout(moveTimerRef.current);
        }
        moveTimerRef.current = setTimeout(() => {
          setIsMoving(false);
        }, 120);
      }
    };

    const handleMouseLeave = () => {
      if (hideOnLeave) {
        setVisible(false);
        setIsMoving(false);
      }
    };

    const handleWindowBlur = () => {
      if (hideOnLeave) {
        setVisible(false);
        setIsMoving(false);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('blur', handleWindowBlur);
      if (moveTimerRef.current) {
        clearTimeout(moveTimerRef.current);
      }
    };
  }, [offsetX, offsetY, hideOnLeave, scaleOnMove, mouseX, mouseY]);

  // Direct positioning for users with reduced motion preferences; always on whole GUI pixels.
  const x = useTransform(shouldReduceMotion ? mouseX : springX, (v) => even(v - size / 2));
  const y = useTransform(shouldReduceMotion ? mouseY : springY, (v) => even(v - size / 2));

  return (
    <motion.div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed left-0 top-0 z-[9999]',
        'flex items-center justify-center',
        'will-change-transform select-none',
        className
      )}
      style={{
        x,
        y,
        width: size,
        height: size,
        ...style,
      }}
      animate={{
        opacity: visible ? 1 : 0,
        // custom content may grow while moving; the default crosshair never scales (it shows the
        // progress indicator instead), so its pixels stay on the grid
        scale: children && scaleOnMove && isMoving ? 1.15 : 1,
      }}
      transition={{
        opacity: { duration: 0.15 },
        scale: { type: 'spring', stiffness: 350, damping: 22 },
      }}
      {...props}
    >
      {children || <Crosshair moving={scaleOnMove && isMoving} />}
    </motion.div>
  );
};
