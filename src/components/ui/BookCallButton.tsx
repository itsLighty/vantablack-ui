'use client';

import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * A premium "Book a call" pill with a gold expanding capsule.
 *
 * Interaction model:
 *   idle  → 36% gold capsule on the left with a dotted arrow + label
 *   hover → capsule expands to full width, label slides out, a phone
 *           icon with ringing lines fades in centered
 *
 * Motion is a small, geometry-aware state choreography — three
 * independently-timed layers (capsule, label/arrow, phone) using
 * framer-motion springs with explicit constants near the top of
 * the file (Rule 41). prefers-reduced-motion collapses all
 * spring transitions to instant (Rule 34).
 */
export interface BookCallButtonProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'children' | 'onClick' | 'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart'
  > {
  /** Button label rendered on the right of the dotted arrow. */
  children?: string;
  /** Click handler — ignored when `href` is also provided. */
  onClick?: () => void;
  /** When provided, renders an <a> with this href instead of a <button>. */
  href?: string;
  /** Class name merged into the pill root. */
  className?: string;
}

/**
 * Ore geometry. The root is a standard 52px Ore button (dark face, 2px outline,
 * 4px extrusion). The capsule is an Ore "colored" face that lives inside the
 * outline: at rest a square gold block docked on the left, on hover it grows
 * across the whole face. While pressed it sinks with the button face.
 */
const OUTLINE = 2;
const LEDGE = 4; // Ore 2-unit extrusion under the face
const CAPSULE_REST = 48; // square gold block at rest, px

/** Ore colored (gold CTA) set. */
const FACE = '#e1be7b';
const STROKE = '#f0d9a6';
const LEDGE_COLOR = '#8a6a36';
const LIGHT = 'rgb(255 255 255 / 0.2)';
const FOREGROUND = '#fbf9de';
/** Ink for glyphs drawn on the gold face. */
const ON_GOLD = '#1e1418';

/** Renders a pixel-art bitmap ('X' = filled) as crisp squares on a GUI-pixel grid. */
const PixelArt: React.FC<{ rows: string[]; px: number }> = ({ rows, px }) => {
  const w = rows[0].length;
  const h = rows.length;
  return (
    <svg
      width={w * px}
      height={h * px}
      viewBox={`0 0 ${w} ${h}`}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        Array.from(row).map((c, x) =>
          c === 'X' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null
        )
      )}
    </svg>
  );
};

/**
 * Spring constants — kept local to this component rather than
 * going through the shared `motionTransitions` because each
 * layer here has a deliberately different feel.
 */
const EXPAND_SPRING = {
  type: 'spring' as const,
  stiffness: 190,
  damping: 24,
  mass: 0.85,
};

const CONTENT_SPRING = {
  type: 'spring' as const,
  stiffness: 280,
  damping: 24,
  mass: 0.7,
};


/**
 * A dotted arrow glyph that hints at motion to the right. The
 * exact dot positions came from the original reference and are
 * what makes the icon read as an "arrow at rest" rather than a
 * generic shape.
 */
const DottedArrow: React.FC = () => (
  // 8×7 pixel arrow with a dotted tail (16px), dark ink on the gold block.
  <PixelArt
    px={2}
    rows={[
      '....X...',
      '.....X..',
      '......X.',
      'X.X.XXXX',
      '......X.',
      '.....X..',
      '....X...',
    ]}
  />
);

/**
 * A phone handset with two "ringing" arcs to the upper-right.
 * The handset path follows the original reference; the arcs
 * are kept short so they sit comfortably within the 52×52
 * viewBox without crowding the capsule.
 */
const PhoneIcon: React.FC = () => (
  // Pixel-art handset with two ringing arcs, 4px (2 GUI px) per art pixel.
  <PixelArt
    px={2}
    rows={[
      '.............',
      '.XXX....XX...',
      '.XXXX.....X..',
      '.XXXX...X..X.',
      '.XXX.....X.X.',
      '.XX......X.X.',
      '.XXX.........',
      '..XXX........',
      '..XXXX..XXX..',
      '...XXXXXXXXX.',
      '....XXXXXXXX.',
      '......XXXXX..',
      '.............',
    ]}
  />
);

/**
 * The expanding gold capsule + content layers. Lives inside
 * the pill so it can take the full pill rect as its reference
 * for animation.
 */
const BookCallPillLayers: React.FC<{
  hovered: boolean;
  pressed: boolean;
  reduceMotion: boolean | null;
  label: string;
}> = ({ hovered, pressed, reduceMotion, label }) => {
  // Rule 34: when reduced motion is preferred, jump straight
  // to the final state — no spring travel, no phone entrance.
  const expandTransition = reduceMotion ? { duration: 0 } : EXPAND_SPRING;
  const contentTransition = reduceMotion ? { duration: 0 } : CONTENT_SPRING;

  return (
    <>
      {/* Layer 0 — the pill body is a dark Ore button (mc-button on the root). */}

      {/* Layer 1 — the gold Ore face. It grows to the right from its left
          edge; layered backgrounds draw the Ore bevel (light top/left,
          lighter stroke right/bottom) and the dark-green extrusion. */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={
          hovered
            ? { left: OUTLINE, right: OUTLINE, width: 'auto' }
            : { left: OUTLINE, right: 'auto', width: CAPSULE_REST }
        }
        transition={expandTransition}
        className="absolute z-[1]"
        style={{
          top: pressed ? OUTLINE + LEDGE : OUTLINE,
          bottom: OUTLINE,
          background: [
            // top light stops one unit short so the right stroke runs clean
            `linear-gradient(${LIGHT}, ${LIGHT}) left 0 top 0 / calc(100% - 2px) 2px no-repeat`,
            `linear-gradient(${LIGHT}, ${LIGHT}) left 0 top 2px / 2px calc(100% - ${pressed ? 4 : 4 + LEDGE}px) no-repeat`,
            `linear-gradient(${STROKE}, ${STROKE}) right 0 top 0 / 2px calc(100% - ${pressed ? 0 : LEDGE}px) no-repeat`,
            `linear-gradient(${STROKE}, ${STROKE}) left 0 bottom ${pressed ? 0 : LEDGE}px / 100% 2px no-repeat`,
            `linear-gradient(${LEDGE_COLOR}, ${LEDGE_COLOR}) left 0 bottom 0 / 100% ${pressed ? 0 : LEDGE}px no-repeat`,
            FACE,
          ].join(', '),
          // the seam to the dark face: one Ore outline unit
          boxShadow: hovered ? 'none' : `${OUTLINE}px 0 0 0 #120c10`,
        }}
      />

      {/* Layer 2 — rest state content. A 36% column on the left
          with the dotted arrow, followed by the label. The
          whole layer fades and slides right as the capsule
          takes over. */}
      <motion.div
        initial={false}
        animate={{
          opacity: hovered ? 0 : 1,
          x: hovered ? 18 : 0,
        }}
        transition={contentTransition}
        className="absolute inset-x-0 z-[2] flex items-center"
        style={{ top: pressed ? OUTLINE + LEDGE : OUTLINE, bottom: pressed ? OUTLINE : OUTLINE + LEDGE, color: FOREGROUND }}
      >
        <div
          className="flex h-full items-center justify-center shrink-0"
          style={{ width: CAPSULE_REST, marginLeft: OUTLINE, color: ON_GOLD }}
        >
          <DottedArrow />
        </div>
        {/* label centred in the dark face to the right of the gold block */}
        <span className="min-w-0 flex-1 truncate whitespace-nowrap px-[10px] text-center text-base leading-5">
          {label}
        </span>
      </motion.div>

      {/* Layer 3 — hover state content. The phone icon with
          ringing arcs, centered. pointer-events-none so it
          never intercepts clicks intended for the underlying
          <button>/<a>. */}
      <motion.div
        initial={false}
        animate={{
          opacity: hovered ? 1 : 0,
          y: hovered ? 0 : 6,
        }}
        transition={contentTransition}
        className="absolute inset-x-0 z-[3] flex items-center justify-center"
        style={{ top: pressed ? OUTLINE + LEDGE : OUTLINE, bottom: pressed ? OUTLINE : OUTLINE + LEDGE, color: ON_GOLD, pointerEvents: 'none' }}
      >
        <PhoneIcon />
      </motion.div>
    </>
  );
};

/**
 * The exported button. Resolves to <a> when `href` is given so
 * the component can sit on a marketing page (rendered as a link)
 * or as a true form action (rendered as a button) without a
 * second API (Rule 40: no unnecessary configuration).
 */
export const BookCallButton: React.FC<BookCallButtonProps> = ({
  children = 'Book a call',
  onClick,
  href,
  className,
  ...props
}) => {
  // hovered is a single boolean; it's used to drive three
  // independent motion layers, so React state is the right
  // fit here (Rule 23: React state for semantic UI state, not
  // for continuous pointer values).
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const reduceMotion = useReducedMotion();

  // The dark Ore face shows hover/press itself (mc-button); the gold face
  // tracks the press so both sink together.

  // The shared motion props for both <a> and <button> variants.
  // Class names are Tailwind-only (no `<style jsx>` — Rule 69)
  // and merged with `cn()` (Rule 39).
  const sharedProps = {
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => {
      setHovered(false);
      setPressed(false);
    },
    onFocus: () => setHovered(true),
    onBlur: () => setHovered(false),
    onPointerDown: () => {
      setHovered(true);
      setPressed(true);
    },
    onPointerUp: () => setPressed(false),
    onPointerCancel: () => {
      setHovered(false);
      setPressed(false);
    },
    'aria-label': children,
    className: cn(
      // Dark Ore button; white focus ring outside the outline.
      'mc-button relative block overflow-hidden p-0 text-left',
      // Default geometry (Ore standard 52px) — overridable via className.
      'h-[52px] w-[240px] max-w-full',
      className
    ),
  } as const;

  if (href) {
    return (
      <motion.a
        {...sharedProps}
        href={href}
        rel="noreferrer"
      >
        <BookCallPillLayers hovered={hovered} pressed={pressed} reduceMotion={reduceMotion} label={children} />
      </motion.a>
    );
  }

  return (
    <motion.button
      {...sharedProps}
      type="button"
      onClick={onClick}
      {...props}
    >
      <BookCallPillLayers hovered={hovered} pressed={pressed} reduceMotion={reduceMotion} label={children} />
    </motion.button>
  );
};

export default BookCallButton;
