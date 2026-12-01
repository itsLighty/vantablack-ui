import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { ComponentPreviewProps } from '../types';

const fill = { duration: 0.35, ease: [0.32, 0.72, 0, 1] } as const;
const spring = { type: 'spring', stiffness: 420, damping: 34 } as const;

// Ore selectable tile; the current step's sunk gold face slides between tiles.
function Tile({ current, children, dim = false }: { current: boolean; children: ReactNode; dim?: boolean }) {
  return (
    <span className="relative flex size-11 shrink-0 flex-col bg-[#120c10] p-[2px]">
      <span className="flex-1 border-b-2 border-r-2 border-[#58464f] bg-[#45343d] shadow-[inset_2px_2px_0_rgb(255_255_255/0.2)]" />
      <span className="block h-1 shrink-0 bg-[#4d3b45]" />
      {current && (
        <motion.span
          layoutId="stepper-preview-ring"
          transition={spring}
          className="absolute inset-[2px] bg-[#e1be7b] shadow-[inset_2px_2px_0_rgb(255_255_255/0.35),inset_0_-4px_0_#8a6a36,inset_0_-6px_0_#c9a463,inset_-2px_0_0_#c9a463]"
        />
      )}
      <span
        className={`absolute inset-x-0 grid place-items-center text-base leading-5 ${
          'bottom-[6px] top-[2px]'
        } ${current ? 'text-[#1e1418]' : dim ? 'text-mc-300' : 'text-mc-50'}`}
      >
        {children}
      </span>
    </span>
  );
}

const Track = ({ on }: { on: boolean }) => (
  <div className="mc-progress mx-3 flex-1">
    <motion.span
      initial={false}
      animate={{ scaleX: on ? 1 : 0 }}
      transition={fill}
      className="mc-progress-fill absolute! inset-0 block origin-left"
    />
  </div>
);

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const currentStep = isHovered ? 1 : 0;

  return (
    <div className="h-52 flex flex-col items-center justify-center p-4 pointer-events-none select-none">
      <div className="flex w-full max-w-[260px] items-center">
        <Tile current={currentStep === 0}>
          {currentStep > 0 ? (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid place-items-center text-mc-green">
              <svg viewBox="0 0 7 7" width={14} height={14} fill="currentColor" aria-hidden>
                <path d="M6 1h1v1H6zM5 2h1v1H5zM4 3h1v1H4zM3 4h1v1H3zM2 5h1v1H2zM1 4h1v1H1zM0 3h1v1H0z" />
              </svg>
            </motion.span>
          ) : (
            '1'
          )}
        </Tile>
        <Track on={currentStep > 0} />
        <Tile current={currentStep === 1} dim={currentStep < 1}>
          2
        </Tile>
        <Track on={false} />
        <Tile current={false} dim>
          3
        </Tile>
      </div>

      <div className="mt-4 flex w-full max-w-[260px] justify-between text-base leading-5 text-mc-300">
        <span className="text-mc-50">Details</span>
        <span className={currentStep === 1 ? 'text-mc-50' : ''}>Review</span>
        <span>Finish</span>
      </div>
    </div>
  );
}
