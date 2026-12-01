'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface MorphingDialogProps {
  id?: string;
  trigger: (open: () => void) => React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  /** Optional footer buttons, docked in an Ore action strip. Receives `close`. */
  actions?: (close: () => void) => React.ReactNode;
  className?: string;
}

export const MorphingDialog: React.FC<MorphingDialogProps> = ({
  id = 'morph-dialog',
  trigger,
  title,
  subtitle,
  children,
  actions,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const titleId = `${id}-title`;
  const close = () => setIsOpen(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <div className="inline-block">
        {trigger(() => setIsOpen(true))}
      </div>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={motionTransitions.easeSoft}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-mc-950/65"
            />

            {/* Expanded Morphing Surface: Ore popup frame (1-unit outline,
                #2a1d24 body) + header strip + body + action strip. */}
            <motion.div
              layoutId={id}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              transition={motionTransitions.springMorph}
              className={cn(
                'mc-popup-frame relative z-10 flex w-full max-w-lg flex-col overflow-hidden',
                className
              )}
            >
              {/* Header strip (OrePopupHeader): title centred in the space left
                  of the trailing close */}
              <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px]">
                <motion.h3
                  id={titleId}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.05 }}
                  className="min-w-0 flex-[1_0_0] text-center text-base font-normal leading-[20px] text-mc-50 break-words"
                >
                  {title}
                </motion.h3>
                <span className="inline-flex shrink-0 items-center gap-[8px]">
                  <button type="button" onClick={close} className="mc-cross-button" aria-label="Close dialog" />
                </span>
              </div>

              {/* Body */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mc-popup-body flex flex-col gap-[8px] text-base leading-[22px] text-mc-50"
              >
                {subtitle && <p className="break-words mc-popup-secondary">{subtitle}</p>}
                {children}
              </motion.div>

              {/* Action strip */}
              {actions && (
                <div className="mc-popup-actions flex flex-col gap-[8px] px-[8px] py-[12px] sm:flex-row [&>*]:flex-1">
                  {actions(close)}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
