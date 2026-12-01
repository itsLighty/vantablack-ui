import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

// Catalog thumbnail: a spotlighted search field (white selection outline)
// and the tour card on the dark popup panel with stone buttons.
export default function ProductTourPreview({ isHovered = false }: ComponentPreviewProps) {
  const [step, setStep] = useState(0);

  const steps = [
    { title: 'Global Search', desc: 'Find any file.' },
    { title: 'Keyboard First', desc: 'Arrows and Esc.' },
    { title: 'Docked Card', desc: 'Fits any screen.' },
  ];

  const current = steps[step];

  return (
    <div className="h-52 w-full flex flex-col items-center justify-center p-2 select-none relative overflow-hidden text-base leading-[20px]">
      {/* Target element inside the spotlight outline */}
      <div className={`p-[2px] ${isHovered ? 'shadow-[inset_0_0_0_2px_#e1be7b]' : ''}`}>
        <div className="mc-field flex h-[46px] w-[264px] max-w-full items-center px-[12px] pt-[4px] text-[#dcd1bc]">
          <span className="truncate">Search commands…</span>
        </div>
      </div>

      {/* Tour card */}
      <motion.div
        animate={{ y: isHovered ? -2 : 0 }}
        transition={{ type: 'spring', stiffness: 350, damping: 28 }}
        className="mc-popup-frame mt-[8px] w-[264px] max-w-full"
      >
        <div className="min-h-[40px] px-[12px] pt-[8px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              transition={{ duration: 0.15 }}
            >
              <p className="truncate text-mc-50">{current.title}</p>
              <p className="truncate text-[#dcd1bc]">{current.desc}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mc-popup-actions mt-[8px] flex items-center justify-between gap-[8px] p-[8px]">
          <div className="flex items-center gap-1">
            {steps.map((_, i) => (
              <span key={i} className={`h-2 ${i === step ? 'w-4 bg-[#e1be7b]' : 'w-2 bg-[#aba092]'}`} />
            ))}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStep((s) => (s + 1) % steps.length);
            }}
            className="mc-button mc-button-colored h-[44px] w-[88px] whitespace-nowrap"
          >
            {step === steps.length - 1 ? 'Finish' : 'Next'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
