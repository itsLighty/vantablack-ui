import { AnimatePresence, motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

const steppedEase = (t: number) => Math.round(t * 16) / 16;

function Bar({ className, paused = false }: { className: string; paused?: boolean }) {
  return (
    <div className={`relative overflow-hidden bg-mc-600 shadow-[inset_0_2px_0_#120c10] ${className}`}>
      {/* Paused: a static placeholder bar, no travelling shimmer. */}
      {!paused && (
        <motion.span
          className="absolute inset-y-0 left-0 w-1/3 bg-mc-50/15"
          initial={{ x: '-100%' }}
          animate={{ x: '300%' }}
          transition={{ duration: 1.5, repeat: Infinity, ease: steppedEase }}
        />
      )}
    </div>
  );
}

export default function Preview({ isHovered = false, motionPaused = false }: ComponentPreviewProps) {
  // on hover, reveal the actual card
  const showContent = isHovered;

  return (
    <div className="h-52 flex flex-col items-center justify-center p-4 pointer-events-none select-none">
      <div className="mc-popup w-full max-w-[260px] p-2">
        <AnimatePresence mode="wait" initial={false}>
          {!showContent ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-3"
            >
              <Bar className="size-10 shrink-0" paused={motionPaused} />
              <div className="flex-1 space-y-2">
                <Bar className="h-4 w-3/4" paused={motionPaused} />
                <Bar className="h-4 w-1/2" paused={motionPaused} />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
              className="flex items-center gap-3"
            >
              <div className="mc-slot grid size-10 shrink-0 place-items-center text-base text-mc-50">EU</div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base text-mc-50">Vantablack Studio</p>
                <p className="truncate text-base text-mc-300">Active designer</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
