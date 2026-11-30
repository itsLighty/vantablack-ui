import { motion } from 'framer-motion';
import { cn } from '../../../../lib/utils';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-3">
            <div className="mc-popup w-full max-w-[280px] p-2 pointer-events-none">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-base text-mc-300 truncate">p99 Latency</span>
                <span className="text-base text-mc-green shrink-0">{hovered ? '-24.8%' : '-18.4%'}</span>
              </div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-2xl text-mc-50">{hovered ? '11.8' : '14.2'}</span>
                <span className="text-base text-mc-300">ms</span>
              </div>
              <div className="h-8 w-full flex items-end gap-[2px]">
                {[35, 45, 55, 40, 65, 75, 50, 85, 90, 60, 40, 30].map((h, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: `${Math.round(((hovered ? Math.min(100, h + 15) : h) / 100) * 16) * 2}px` }}
                    transition={{ duration: 0.3, delay: i * 0.02 }}
                    className={cn('flex-1', hovered ? 'bg-mc-blue' : 'bg-mc-600')}
                  />
                ))}
              </div>
            </div>
          </div>
        );
}
