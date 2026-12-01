import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Check, Timer } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import type { ComponentPreviewProps } from '../types';
import { motionTransitions } from '../../../../lib/motion-tokens';

const FRAMES = ['O o o', 'o O o', 'o o O', 'o O o'];
function Dots() {
  const [f, setF] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setF((n) => (n + 1) % FRAMES.length), 300);
    return () => window.clearInterval(id);
  }, []);
  return <>{FRAMES[f]}</>;
}

export default function AIAgentActivityPreview({ isHovered = false, motionPaused = false }: ComponentPreviewProps) {
  const steps = [
    { title: 'Search docs', status: 'success', duration: '1.2s' },
    { title: 'Query catalog', status: 'success', duration: '48ms' },
    { title: 'Generate', status: 'running', duration: 'Active' },
  ];

  return (
    <div className="h-full flex items-center justify-center p-4 select-none w-full">
      <motion.div
        animate={{ y: isHovered ? -2 : 0 }}
        transition={motionTransitions.springSnappy}
        className="mc-popup-frame w-full max-w-[320px] text-base"
      >
        {/* Header */}
        <div className="mc-popup-header flex min-h-[47px] items-center justify-between px-[14px]">
          <span className="text-mc-50">Activity</span>
          <span className="text-mc-green flex items-center gap-2">
            <span className={cn('size-2 bg-mc-green', !motionPaused && 'animate-pulse')} />
            Running
          </span>
        </div>

        {/* Timeline Steps */}
        <div className="space-y-2 relative px-3 py-3">
          <div className="absolute left-[30px] top-6 bottom-6 w-1 bg-mc-600" />
          {steps.map((s, idx) => (
            <div key={idx} className="flex items-center gap-3 relative z-10">
              <div
                className={cn(
                  'mc-slot size-9 flex items-center justify-center shrink-0'
                )}
              >
                {s.status === 'running' ? (
                  <Timer className="size-6 text-mc-yellow" />
                ) : (
                  <Check className="size-6 text-mc-green" />
                )}
              </div>
              <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                <span
                  className={cn('truncate', s.status === 'running' ? 'text-mc-yellow' : 'text-mc-50')}
                >
                  {s.title}
                </span>
                <span className="text-mc-300 tabular-nums shrink-0 whitespace-pre">
                  {s.status === 'running' && isHovered && !motionPaused ? <Dots /> : s.duration}
                </span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
