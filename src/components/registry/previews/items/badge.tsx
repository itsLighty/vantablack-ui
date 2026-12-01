import { AnimatePresence, motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

const spring = { type: 'spring', stiffness: 500, damping: 35 } as const;

export default function Preview({ isHovered = false, motionPaused = false }: ComponentPreviewProps) {
  const count = isHovered ? 12 : 5;

  return (
    <div className="h-52 flex flex-col items-center justify-center gap-3 p-4 pointer-events-none select-none">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {/* Live status badge with pulsing dot */}
        <span className="mc-tag mc-tag-green text-base">
          <span className="relative flex size-2">
            {!motionPaused && <span className="absolute inset-0 animate-ping bg-current opacity-60" />}
            <span className="relative size-2 bg-current" />
          </span>
          Live
        </span>

        {/* Rolling count badge */}
        <span className="mc-tag mc-tag-red text-base">
          <span>Updates</span>
          <span className="relative inline-flex overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={count}
                initial={{ y: '70%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '-70%', opacity: 0 }}
                transition={spring}
                className="inline-block tabular-nums"
              >
                +{count}
              </motion.span>
            </AnimatePresence>
          </span>
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {/* Warning badge: Ore yellow tag */}
        <span className="mc-tag [--tag-bg:#d9a441] text-base">Beta</span>

        {/* Chip badge */}
        <span className="mc-tag py-0 pr-0 text-base">
          <span>Component</span>
          <span className="-ml-[4px] grid size-[28px] place-items-center">
            <svg viewBox="0 0 5 5" width={10} height={10} fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
              <path d="M0 0h1v1H0zM1 1h1v1H1zM2 2h1v1H2zM3 1h1v1H3zM4 0h1v1H4zM1 3h1v1H1zM0 4h1v1H0zM3 3h1v1H3zM4 4h1v1H4z" />
            </svg>
          </span>
        </span>
      </div>
    </div>
  );
}
