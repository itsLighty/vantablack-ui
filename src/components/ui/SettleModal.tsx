'use client';

import React, { useEffect, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface SettleModalProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  /** Footer area (typically action buttons) */
  footer?: React.ReactNode;
  /** Hide the close (X) button in the top-right */
  hideCloseButton?: boolean;
  /** Click on backdrop closes the modal (default true) */
  closeOnBackdrop?: boolean;
  /** Maximum width of the modal (Tailwind class) */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap: Record<NonNullable<SettleModalProps['size']>, string> = {
  // PopupScreen is 250 GUI px wide by default (md).
  sm: 'max-w-[440px]',
  md: 'max-w-[500px]',
  lg: 'max-w-[640px]',
};

/**
 * SettleModal — Content has a tiny scale + settle instead of a generic fade.
 *
 * The panel scales from 0.94 -> 1.02 -> 1.0 (with a slight y travel), then the
 * inner content crossfades in with a tiny 0.96 -> 1.0 scale-up, so the
 * perceived motion is "settle" rather than "fade in".
 */
export const SettleModal: React.FC<SettleModalProps> = ({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  hideCloseButton = false,
  closeOnBackdrop = true,
  size = 'md',
  className,
}) => {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          aria-labelledby={title ? titleId : undefined}
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop fades in softly */}
          <motion.div
            className="absolute inset-0 bg-mc-950/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={motionTransitions.easeSoft}
            onClick={() => closeOnBackdrop && onClose()}
          />

          {/* Panel: scale + slight overshoot for the "settle" feel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{
              opacity: 1,
              scale: [0.94, 1.02, 1],
              y: 0,
            }}
            exit={{ opacity: 0, scale: 0.96, y: 4 }}
            transition={{
              duration: 0.42,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={cn(
              // Ore popup: header strip (centred title + seamless close), body,
              // and an action strip for the footer buttons.
              'mc-popup-frame relative w-full overflow-hidden text-mc-50 focus:outline-none',
              sizeMap[size],
              className
            )}
          >
            {/* Inner content does its own tiny scale/settle — a layer deeper than the panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.99, y: 2 }}
              transition={{
                duration: 0.4,
                ease: [0.16, 1, 0.3, 1],
                delay: 0.05,
              }}
            >
              {(title || !hideCloseButton) && (
                <div
                  className={cn(
                    'mc-popup-header flex min-h-[47px] items-center gap-[8px] py-[6px] pl-[14px] text-center',
                    'pr-[14px]'
                  )}
                >
                  {/* title centred in the space left of the close (OrePopupHeader) */}
                  {title && (
                    <h2 id={titleId} className="min-w-0 flex-[1_0_0] break-words py-[6px] text-center text-base font-normal leading-5 text-mc-50">
                      {title}
                    </h2>
                  )}
                  {!hideCloseButton && (
                    <span className="ml-auto inline-flex shrink-0 items-center gap-[8px]">
                      <button type="button" aria-label="Close" onClick={onClose} className="mc-cross-button" />
                    </span>
                  )}
                </div>
              )}

              {(description || children) && (
                <div className="mc-popup-body space-y-4">
                  {description && <p className="text-base leading-5 text-mc-50">{description}</p>}
                  {children && <div className="text-left">{children}</div>}
                </div>
              )}

              {footer && (
                <div className="mc-popup-actions flex flex-wrap justify-center gap-2 p-2">{footer}</div>
              )}
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
