import React from 'react';
import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

// Ore popup card: #4d3b45 header strip over a #2a1d24 body, 1-unit outline.
const card = 'absolute bg-[#2a1d24] shadow-[0_0_0_2px_#120c10]';

const StackedCardsPreview: React.FC<{ isHovered?: boolean }> = ({ isHovered = false }) => {
  return (
    <div className="h-52 w-full flex items-center justify-center p-4 relative overflow-hidden select-none">
      <div className="relative w-full max-w-[240px] h-[136px]">
        {/* Card 3 (back): stacked header edge */}
        <motion.div
          animate={{ y: isHovered ? -12 : -8 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className={`${card} inset-x-4 top-0 h-24`}
        >
          <div className="mc-popup-header h-6 min-h-0" />
        </motion.div>
        {/* Card 2 (middle) */}
        <motion.div
          animate={{ y: isHovered ? -4 : -2 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className={`${card} inset-x-2 top-2 h-24`}
        >
          <div className="mc-popup-header h-6 min-h-0" />
        </motion.div>
        {/* Card 1 (front) */}
        <motion.div
          animate={{ y: isHovered ? 8 : 12 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className={`${card} inset-x-0 top-4 h-24 flex flex-col`}
        >
          <div className="mc-popup-header flex h-6 min-h-0 shrink-0 items-center justify-center text-base leading-5 text-mc-50">
            Story 01
          </div>
          <div className="flex flex-1 items-center gap-3 px-3">
            <div className="mc-slot size-11 shrink-0 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=200&q=70"
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1 text-base leading-5">
              <span className="truncate block text-mc-50">Annual letter</span>
              <span className="truncate block text-mc-300">Sticky stack</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return <StackedCardsPreview isHovered={hovered} />;
}
