import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

const pixelSteps = (n: number) => (t: number) => Math.min(1, Math.floor(t * n + 0.0001) / n);

/* Ore UI: the Ore checkbox; on hover the checked face (green + pixel tick) is
   drawn in one unit column at a time. */
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="pointer-events-none flex h-52 items-center justify-center p-3">
      <div className="w-full max-w-[240px] space-y-1">
        <div className="flex items-center gap-2">
          <div className="mc-checkbox relative shrink-0">
            {hovered && (
              <motion.span
                className="mc-checkbox-checked absolute -inset-[2px] border-2 border-[#1e1e1f]"
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ duration: 0.28, ease: pixelSteps(14) }}
              />
            )}
          </div>
          <span className="text-base text-[#ffffff]">Product updates</span>
        </div>
        <div className="pl-[36px] text-base text-[#b1b2b5]">Tick draws itself</div>
      </div>
    </div>
  );
}
