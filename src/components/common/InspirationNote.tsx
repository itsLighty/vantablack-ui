import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GITHUB_URL } from '../../lib/constants';
import { mcCrossButton, mcFocusRing, mcInlineLink } from '../layout/mc-chrome';

export const InspirationNote: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 220);
  };

  // Close on Escape or click outside
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Minimal Pure-Text Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={`text-base text-mc-50 hover:underline focus-visible:underline py-1 cursor-pointer ${mcFocusRing}`}
      >
        A note on inspiration
      </button>

      {/* Apple-Style Smooth Dialog Popover (Opens Downward, Mobile Safe) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{
              type: 'spring',
              stiffness: 380,
              damping: 28,
              mass: 0.6,
            }}
            role="dialog"
            aria-label="A note on inspiration"
            className="absolute top-full left-0 sm:left-auto sm:right-0 mt-2 z-50 w-[90vw] sm:w-[480px] max-w-lg origin-top-left sm:origin-top-right"
          >
            <div className="relative bg-mc-750 text-mc-300 shadow-[0_0_0_2px_#120c10]">

              {/* Ore popup header strip: title centred left of the seamless close */}
              <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px]">
                <h3 className="min-w-0 flex-[1_0_0] truncate text-center text-base font-normal text-mc-50">
                  A note on inspiration
                </h3>
                <span className="inline-flex shrink-0 items-center gap-[8px]">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className={mcCrossButton}
                    aria-label="Close dialog"
                  />
                </span>
              </div>

              <div className="space-y-4 p-5">

              {/* Full Inspiration & Attribution Note */}
              <p className="text-base text-mc-300">
                The components on Vantablack UI are built from scratch and are inspired by designs, interactions, and ideas found across the internet. They are created for learning, experimentation, and the UI community, and are not intended to intentionally copy or claim ownership of anyone else’s work.
              </p>

              <p className="text-base text-mc-300">
                If you believe a component, image, design, or other material on Vantablack UI belongs to you and has been used without proper credit, please reach out to us. We’re happy to review the concern and, where appropriate, provide proper attribution or remove the material.
              </p>

              {/* Minimal inline write us redirection */}
              <p className="text-base text-mc-300">
                For credit or removal requests,{' '}
                <a
                  href={`${GITHUB_URL}/issues/new?title=Credit%20or%20removal%20request`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={mcInlineLink}
                >
                  open an issue
                </a>
                .
              </p>

              {/* Respect Footer Note */}
              <p className="text-base text-mc-300">
                We respect the work of designers and developers and want Vantablack UI to be a place for sharing and building, not taking credit for someone else’s work.
              </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
