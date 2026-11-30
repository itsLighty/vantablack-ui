'use client';

import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * A "wallet" card composed as an Ore popup: a #585959 header strip with the
 * centred title, a body holding a dark Ore card face (balance + switch), and
 * an action strip with the one green CTA.
 *
 * The card face responds to the pointer with a stepped-diamond glint that
 * follows the cursor on the 2px Ore grid:
 *
 *   pointer  →  MotionValue  →  snapped transform  →  glint position
 *
 * No React state is updated per frame; the glint is driven entirely
 * through MotionValues.
 */

/** Stepped (pixel) diamond, 8 steps per side. */
const GLINT_SIZE = 96;
const GLINT_CLIP = (() => {
  const steps = 8;
  const pts: string[] = [];
  const st = 100 / 2 / steps;
  // top → right → bottom → left, as staircase points
  for (let i = 0; i < steps; i++) pts.push(`${50 + i * st}% ${i * st}%`, `${50 + (i + 1) * st}% ${i * st}%`);
  for (let i = 0; i < steps; i++) pts.push(`${100 - i * st}% ${50 + i * st}%`, `${100 - i * st}% ${50 + (i + 1) * st}%`);
  for (let i = 0; i < steps; i++) pts.push(`${50 - i * st}% ${100 - i * st}%`, `${50 - (i + 1) * st}% ${100 - i * st}%`);
  for (let i = 0; i < steps; i++) pts.push(`${i * st}% ${50 - i * st}%`, `${i * st}% ${50 - (i + 1) * st}%`);
  return `polygon(${pts.join(', ')})`;
})();
export interface WalletCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Balance string rendered as the headline figure. */
  balance?: string;
  /** Card brand label (e.g. "Mastercard", "Visa"). */
  cardType?: string;
  /** Last four digits of the underlying card. */
  cardLastFour?: string;
  /** Label for the action button. */
  buttonLabel?: string;
  /** Optional click handler for the action button. */
  onUseWallet?: () => void;
  /** Disable the action button. */
  disabled?: boolean;
  /** Caption rendered as the small label under the balance. */
  balanceLabel?: string;
  className?: string;
}

export const WalletCard: React.FC<WalletCardProps> = ({
  balance = '$4,566.00',
  cardType = 'Mastercard',
  cardLastFour = '3040',
  buttonLabel = 'Use Wallet',
  onUseWallet,
  disabled = false,
  balanceLabel = 'Total Balance',
  className,
  ...props
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  // Initialise the values far off-canvas so the shine is hidden at rest.
  const pointerX = useMotionValue(-1000);
  const pointerY = useMotionValue(-1000);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const element = surfaceRef.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    pointerX.set(event.clientX - rect.left);
    pointerY.set(event.clientY - rect.top);
  };

  const handlePointerLeave = () => {
    pointerX.set(-1000);
    pointerY.set(-1000);
  };

  // Glint position, centred on the pointer and snapped to 4px (2 GUI px) steps.
  const glintX = useTransform(pointerX, (v) => Math.round((v - GLINT_SIZE / 2) / 4) * 4);
  const glintY = useTransform(pointerY, (v) => Math.round((v - GLINT_SIZE / 2) / 4) * 4);

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        'relative isolate flex w-full max-w-[458px] flex-col bg-mc-750 text-mc-50',
        'shadow-[0_0_0_2px_#1e1e1f] select-none',
        className
      )}
      {...props}
    >
      {/* Header strip — centred title */}
      <header className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] py-[6px]">
        <h2 className="m-0 truncate text-center text-base font-normal text-mc-50">Wallet</h2>
      </header>

      {/* Body */}
      <div className="flex flex-col gap-4 p-5">
        <p className="m-0 text-base text-mc-300">
          {cardType} ending with {cardLastFour}
        </p>

        {/* Card face — dark Ore control face with bevel and 2-unit ledge */}
        <div
          ref={surfaceRef}
          className="relative h-[176px] overflow-hidden border-2 border-mc-900 bg-mc-700"
          style={{
            boxShadow:
              'inset 2px 2px 0 rgb(255 255 255 / 0.2), inset -2px -2px 0 #5a5b5c, inset 0 -6px 0 #313233',
          }}
        >
          {/* Pointer-driven glint — above the face colour, below the content. */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 bg-mc-50/10"
            style={{ x: glintX, y: glintY, width: GLINT_SIZE, height: GLINT_SIZE, clipPath: GLINT_CLIP }}
          />

          {/* Card chip + network: 16px pixel glyphs */}
          <div aria-hidden="true" className="absolute left-4 top-4 flex items-center gap-2">
            <svg viewBox="0 0 8 8" width={16} height={16} shapeRendering="crispEdges">
              <rect width="8" height="8" fill="#e1b922" />
              <path fill="#b87919" d="M0 3h8v1H0zM3 0h1v8H3z" />
            </svg>
            <span className="text-base text-mc-300">{cardType}</span>
          </div>

          {/* Active state: Ore switch in its "on" position */}
          <span aria-hidden="true" data-state="checked" className="mc-switch absolute right-4 top-4">
            <span className="mc-switch-handle block" />
          </span>

          {/* Balance */}
          <div className="absolute bottom-5 left-4 right-4 flex flex-col items-start">
            <span className="max-w-full truncate text-2xl text-mc-50">{balance}</span>
            <span className="mt-1 text-base text-mc-300">{balanceLabel}</span>
          </div>
        </div>
      </div>

      {/* Action strip — the one green CTA */}
      <div className="mc-popup-actions flex px-2 py-3">
        <motion.button
          type="button"
          onClick={onUseWallet}
          disabled={disabled}
          aria-label={buttonLabel}
          className="mc-button mc-button-colored h-[52px] w-full whitespace-nowrap px-[10px] text-base"
        >
          {buttonLabel}
        </motion.button>
      </div>
    </article>
  );
};

export default WalletCard;
