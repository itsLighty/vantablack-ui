import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Code2, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

// Ore selectable icon tile: #120c10 frame, #45343d face + bevel, #4d3b45 ledge.
function Tile({ children, current = false }: { children: ReactNode; current?: boolean }) {
  return (
    <span className={`relative flex flex-col size-[52px] p-[2px] bg-[#120c10] ${current ? 'pt-[6px]' : ''}`}>
      <span
        className={
          current
            ? 'flex flex-1 items-center justify-center text-[#1e1418] bg-[#c9a463] border-2 border-[#e1be7b]'
            : 'flex flex-1 items-center justify-center text-mc-50 bg-[#45343d] border-r-2 border-b-2 border-[#58464f] shadow-[inset_2px_2px_0_rgb(255_255_255/0.2)]'
        }
      >
        {children}
      </span>
      {!current && <span className="block h-1 shrink-0 bg-[#4d3b45]" />}
    </span>
  );
}

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <motion.div
        animate={{ y: hovered ? -4 : 0 }}
        className="flex items-center gap-2 p-2 bg-[#2a1d24] shadow-[0_0_0_2px_#120c10,4px_4px_0_2px_rgb(0_0_0/0.5)] pointer-events-none"
      >
        <Tile current>
          <Sparkles className="size-6" />
        </Tile>
        <Tile>
          <Terminal className="size-6" />
        </Tile>
        <Tile>
          <Code2 className="size-6" />
        </Tile>
        <span className="relative">
          <Tile>
            <ShieldCheck className="size-6" />
          </Tile>
          <span className="mc-tag absolute -top-[16px] -right-[14px] min-w-[30px] text-base">
            3
          </span>
        </span>
      </motion.div>
    </div>
  );
}
