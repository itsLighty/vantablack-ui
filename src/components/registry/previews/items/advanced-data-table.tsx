import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import type { ComponentPreviewProps } from '../types';
import { motionTransitions } from '../../../../lib/motion-tokens';

export default function AdvancedDataTablePreview({ isHovered = false }: ComponentPreviewProps) {
  const rows = [
    { name: 'Button', status: 'Stable', usage: '2.4k', dot: 'bg-mc-green' },
    { name: 'Dialog', status: 'Stable', usage: '1.8k', dot: 'bg-mc-green' },
    { name: 'AIResponse', status: 'New', usage: '420', dot: 'bg-mc-yellow' },
  ];

  return (
    <div className="h-full flex items-center justify-center p-4 select-none w-full">
      <motion.div
        animate={{ y: isHovered ? -2 : 0 }}
        transition={motionTransitions.springSnappy}
        className="mc-popup w-full max-w-[340px] text-base"
      >
        {/* Mini Toolbar */}
        <div className="flex items-center justify-between gap-2 p-1">
          <div className="mc-field h-8 flex-1 min-w-0 flex items-center gap-1 px-1 text-[#aba092]">
            <Search className="size-6 shrink-0 text-mc-500" />
            <span className="truncate">Search...</span>
          </div>
          <span className="text-mc-300 whitespace-nowrap">3 rows</span>
        </div>

        <div className="mc-separator-top" />
        {/* Mini Table */}
        <table className="mc-list w-full text-left text-base border-separate border-spacing-0">
          <thead>
            <tr className="text-mc-300">
              <th className="px-2 py-1 font-normal border-b-2 border-mc-950">Name</th>
              <th className="px-2 py-1 font-normal border-b-2 border-mc-950">Status</th>
              <th className="px-2 py-1 font-normal text-right border-b-2 border-mc-950">Use</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={i}
                className={cn(
                  'text-mc-50',
                  // Ore navbar selected: #392a32 face, #1d1419 top + #4d3b45 bottom rules (no white)
                  isHovered && i === 0 && 'bg-[#392a32] [&>td]:shadow-[inset_0_2px_0_#1d1419,inset_0_-2px_0_#4d3b45]'
                )}
              >
                <td className="px-2 py-1 truncate">{r.name}</td>
                <td className="px-2 py-1">
                  <span className="inline-flex items-center gap-2 text-mc-300">
                    <span className={cn('size-2', r.dot)} />
                    {r.status}
                  </span>
                </td>
                <td className="px-2 py-1 text-right tabular-nums text-mc-300">{r.usage}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mc-separator-bottom" />

        {/* Mini Footer */}
        <div className="flex items-center justify-between px-1 pt-1 text-mc-300">
          <span>1-3 of 3</span>
          <span className="text-mc-50">1/1</span>
        </div>
      </motion.div>
    </div>
  );
}
