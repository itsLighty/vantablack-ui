import { motion } from 'framer-motion';
import { Rocket, Zap } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false, motionPaused = false }: ComponentPreviewProps) {
  const hovered = isHovered && !motionPaused;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <div className="mc-popup w-full max-w-[340px] p-1 pointer-events-none">
        <div className="mc-list p-1 space-y-1">
          <motion.div
            animate={{ y: hovered ? -2 : 0 }}
            className={cn('flex items-center gap-3 px-2 py-2', hovered && 'mc-selected')}
          >
            <span className="mc-slot size-10 shrink-0 flex items-center justify-center">
              <Rocket className="size-6 text-mc-50" />
            </span>
            <span className="text-base text-mc-50 truncate">Edge Lambda deployed</span>
            <span className={cn('size-2 shrink-0 bg-mc-green', hovered && 'animate-pulse')} />
            <span className="ml-auto text-base text-mc-300 whitespace-nowrap">Now</span>
          </motion.div>
          <motion.div animate={{ y: hovered ? 2 : 0 }} className="flex items-center gap-3 px-2 py-2">
            <span className="mc-slot size-10 shrink-0 flex items-center justify-center">
              <Zap className="size-6 text-mc-aqua" />
            </span>
            <span className="text-base text-mc-50 truncate">POST /v1/auth 200</span>
            <span className="size-2 shrink-0 bg-mc-aqua" />
            <span className="ml-auto text-base text-mc-300 whitespace-nowrap">18ms</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
