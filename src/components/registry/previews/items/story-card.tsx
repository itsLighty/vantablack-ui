import React from 'react';
import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

const StoryCardsPreview: React.FC<{ isHovered?: boolean }> = ({ isHovered = false }) => {
  return (
    <div className="h-52 w-full flex items-center justify-center p-3 relative overflow-hidden select-none">
      <div className="relative w-full max-w-[260px] h-[140px] flex items-center gap-2">
        {/* Main active story card */}
        <motion.div
          animate={{
            y: isHovered ? -2 : 0,
          }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className="relative flex-1 h-full overflow-hidden border-2 border-mc-900 bg-mc-950"
        >
          <img
            src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=400&q=75"
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 border-t-2 border-mc-900 bg-mc-900/85 px-2 py-2 flex flex-col">
            <span className="text-base text-mc-green truncate">Story</span>
            <span className="text-base text-mc-50 truncate">Annual Letter</span>
            <span className="text-base text-mc-300 truncate">Latest insights</span>
          </div>
        </motion.div>

        {/* Compact preview side cards */}
        <div className="w-[60px] h-full flex flex-col gap-2 shrink-0">
          <motion.div
            animate={{
              x: isHovered ? 2 : 0,
              opacity: isHovered ? 0.9 : 0.75,
            }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className="flex-1 overflow-hidden border-2 border-mc-950 bg-mc-950 relative"
          >
            <img
              src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=200&q=70"
              alt=""
              className="w-full h-full object-cover opacity-60"
            />
          </motion.div>
          <motion.div
            animate={{
              x: isHovered ? 4 : 0,
              opacity: isHovered ? 0.7 : 0.5,
            }}
            transition={{ type: 'spring', stiffness: 350, damping: 25, delay: 0.05 }}
            className="flex-1 overflow-hidden border-2 border-mc-950 bg-mc-950 relative"
          >
            <img
              src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=200&q=70"
              alt=""
              className="w-full h-full object-cover opacity-60"
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
};



export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return <StoryCardsPreview isHovered={hovered} />;
}
