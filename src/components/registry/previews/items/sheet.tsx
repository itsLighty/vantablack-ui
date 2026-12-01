import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

const SPRING = { type: 'spring', stiffness: 380, damping: 36 } as const;

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="h-52 flex items-center justify-center p-4 pointer-events-none">
      {/* mini page */}
      <div className="relative h-44 w-64 overflow-hidden border-2 border-mc-900 bg-mc-800">
        <div className="space-y-2 p-3">
          <div className="h-2 w-24 bg-mc-700" />
          <div className="h-2 w-36 bg-mc-700" />
          <div className="h-2 w-28 bg-mc-700" />
        </div>

        {/* backdrop */}
        <motion.div
          aria-hidden
          initial={false}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 bg-mc-950/50"
        />

        {/* sheet sliding in from the right */}
        <motion.div
          initial={false}
          animate={{ x: isHovered ? 0 : '100%' }}
          transition={SPRING}
          className="mc-popup-frame absolute inset-y-0 right-0 flex w-40 flex-col overflow-hidden"
        >
          <p className="mc-popup-header truncate px-[14px] py-2 text-base text-mc-50">Edit profile</p>
          <div className="space-y-2 p-2">
            <div className="mc-field h-6 min-h-0 w-full" />
            <div className="mc-field h-6 min-h-0 w-full" />
          </div>
          <div className="mc-popup-actions mt-auto p-1">
            <span className="mc-button mc-button-colored flex h-11 w-full items-center justify-center text-base">Save</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
