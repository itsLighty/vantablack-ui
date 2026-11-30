import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <div className="flex flex-col gap-[2px] border-2 border-mc-900 bg-mc-800 p-[2px] pointer-events-none">
        <div className="flex items-center gap-[2px]">
          <span className="flex h-11 items-center gap-2 px-3 text-base text-mc-300">
            <span className="text-mc-400">01</span>Intro
          </span>
          <span className="mc-selected flex h-11 items-center gap-2 px-3 text-base text-mc-50">
            <span className="text-mc-300">02</span>Features
          </span>
          <span className="hidden h-11 items-center gap-2 px-3 text-base text-mc-300 sm:flex">
            <span className="text-mc-400">03</span>Docs
          </span>
        </div>
        <div className="mc-progress">
          <motion.div
            className="mc-progress-fill"
            initial={false}
            animate={{ width: hovered ? '72%' : '38%' }}
          />
        </div>
      </div>
    </div>
  );
}
