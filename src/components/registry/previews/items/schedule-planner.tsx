import { motion } from 'framer-motion';
import { CloudCheck, GripVertical, Plus } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';
import { motionTransitions } from '../../../../lib/motion-tokens';

const DAYS = [
  { label: 'SUN', num: 22, active: true },
  { label: 'MON', num: 23, active: false },
];

/** Ore event chip: dark face, #120c10 outline, 1-unit status marker. */
const chip = (hex: string, done = false) => ({
  boxShadow: `inset 2px 0 0 ${hex}`,
  ...(done ? { backgroundColor: '#1a1216' } : null),
});

export default function SchedulePlannerPreview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="flex h-[248px] sm:h-[264px] w-full select-none items-center justify-center overflow-hidden px-3 py-3 pointer-events-none">
      <motion.div
        initial={false}
        animate={{ y: isHovered ? -2 : 0 }}
        transition={motionTransitions.springSnappy}
        className="mc-popup-frame w-full max-w-[380px] overflow-hidden text-mc-50"
      >
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-2 px-2 py-2">
          <div className="min-w-0">
            <p className="truncate text-base leading-5 text-mc-50">November, 2026</p>
            <span className="inline-flex items-center gap-1 text-base leading-5 text-mc-green">
              <CloudCheck className="size-4 shrink-0" />
              Synced
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <div className="flex">
              <span className="mc-button mc-button-general mc-selectable flex items-center px-2 text-base">Day</span>
              <span className="mc-button mc-button-current mc-selectable -ml-[2px] flex items-center px-2 text-base">Week</span>
            </div>
            <span className="mc-button mc-button-colored flex size-11 items-center justify-center">
              <Plus className="size-4" />
            </span>
          </div>
        </div>
        <div className="mc-separator-top" />

        {/* Split Calendar Grid + Agenda */}
        <div className="grid grid-cols-[3fr_2fr]">
          {/* Left: 2-day time grid */}
          <div className="mc-list border-r-2 border-mc-900">
            <div className="grid grid-cols-2 border-b-2 border-mc-900 bg-mc-750">
              {DAYS.map((d) => (
                <div
                  key={d.num}
                  className={`truncate border-l-2 border-mc-900 px-1 text-base leading-5 first:border-l-0 ${
                    d.active ? 'text-mc-yellow' : 'text-mc-300'
                  }`}
                >
                  {d.label} {d.num}
                </div>
              ))}
            </div>

            <div className="relative grid h-[120px] grid-cols-2">
              <div className="relative space-y-1 border-r-2 border-mc-900 p-1">
                <div className="border-2 border-mc-900 bg-mc-700 py-[2px] pl-[6px] pr-[2px]" style={chip('#89afff', true)}>
                  <span className="block truncate text-base leading-5 text-mc-400 line-through">Revise</span>
                  <p className="text-base leading-5 text-mc-300">12:30</p>
                </div>
                <div className="border-2 border-mc-900 bg-mc-700 py-[2px] pl-[6px] pr-[2px]" style={chip('#9ddf77')}>
                  <span className="block truncate text-base leading-5 text-mc-50">Trees</span>
                  <p className="text-base leading-5 text-mc-300">15:00</p>
                </div>
              </div>

              <div className="relative p-1">
                <motion.div
                  initial={false}
                  animate={{ y: isHovered ? 16 : 6 }}
                  transition={motionTransitions.springSnappy}
                  className="border-2 border-mc-900 bg-mc-700 py-[2px] pl-[6px] pr-[2px]"
                  style={chip('#d9a441')}
                >
                  <span className="block truncate text-base leading-5 text-mc-50">Project</span>
                  <p className="text-base leading-5 text-mc-300">18:00</p>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Right: Agenda */}
          <div className="mc-list flex flex-col gap-1 p-1">
            <span className="truncate px-1 text-base leading-5 text-mc-50">
              Today <span className="text-mc-300">Nov 22</span>
            </span>
            <div className="flex items-center gap-1 border-2 border-mc-900 bg-mc-800 px-1 py-1">
              <GripVertical className="size-4 shrink-0 text-mc-400" />
              <span className="mc-checkbox mc-checkbox-checked size-6 shrink-0" />
              <span className="min-w-0 flex-1 truncate text-base text-mc-400 line-through">Revise</span>
            </div>
            <motion.div
              initial={false}
              animate={{ x: isHovered ? 2 : 0 }}
              transition={motionTransitions.springSnappy}
              className="flex items-center gap-1 border-2 border-mc-900 bg-mc-800 px-1 py-1"
            >
              <GripVertical className="size-4 shrink-0 text-mc-400" />
              <span className="mc-checkbox size-6 shrink-0" />
              <span className="min-w-0 flex-1 truncate text-base text-mc-50">Project</span>
            </motion.div>

            {/* Weekly overview bar: Ore progress construction */}
            <div className="mc-progress mt-auto flex gap-[2px]">
              <span className="h-full flex-[2] bg-[#ff8a8a]" />
              <span className="h-full flex-[6] bg-[#e1be7b]" />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
