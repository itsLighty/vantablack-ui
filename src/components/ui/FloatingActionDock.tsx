'use client';

import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, MotionValue } from 'framer-motion';
import { cn } from '../../lib/utils';

export interface DockItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  badge?: boolean;
}

export interface FloatingActionDockProps {
  items: DockItem[];
  className?: string;
  activeId?: string;
}

// Ore UI edition: the dock is an Ore popup strip holding selectable icon tiles
// (ore-ui-react OreSelectableIconButton): #45343d face, 1-unit light bevel,
// #58464f stroke, 2-unit #4d3b45 ledge. The active tile is sunk two units into
// its ledge with the deep gold #c9a463 face, a 1-unit #e1be7b border and a
// dark #1e1418 glyph.
// Hovering lifts the tiles near the pointer in whole Ore units (no scaling of
// the pixel art).
const OP = 2; // one Ore unit
const TILE = 52;

const tileVars: React.CSSProperties = {
  ['--ore-v-bg' as string]: '#45343d',
  ['--ore-v-bg-h' as string]: '#4d3b45',
  ['--ore-v-bg-p' as string]: '#392a32',
  ['--ore-v-st' as string]: '#58464f',
  ['--ore-v-st-h' as string]: '#58464f',
  ['--ore-v-sh' as string]: '#4d3b45',
};
const activeVars: React.CSSProperties = {
  ['--ore-v-bg' as string]: '#c9a463',
  ['--ore-v-bg-h' as string]: '#c9a463',
  ['--ore-v-bg-p' as string]: '#c9a463',
  ['--ore-v-st' as string]: '#e1be7b',
  ['--ore-v-st-h' as string]: '#e1be7b',
  ['--ore-v-lt' as string]: '#e1be7b',
  ['--ore-v-lt-h' as string]: '#e1be7b',
  ['--ore-v-tx' as string]: '#1e1418', // dark glyph on gold
  ['--ore-v-p' as string]: `${2 * OP}px`,
  ['--ore-v-s' as string]: '0px',
};

function DockIcon({
  item,
  mouseX,
  isActive,
}: {
  item: DockItem;
  mouseX: MotionValue;
  isActive?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const distance = useTransform(mouseX, (val: number) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  // Same proximity curve as the original magnification, expressed as a lift
  // of up to 4 Ore units, snapped to whole units.
  const liftSync = useTransform(distance, [-120, 0, 120], [0, 8, 0]);
  const liftSpring = useSpring(liftSync, { mass: 0.1, stiffness: 180, damping: 14 });
  const lift = useTransform(liftSpring, (v) => -Math.round(Math.max(0, v) / OP) * OP);

  return (
    <motion.div ref={ref} style={{ y: lift }} className="group relative shrink-0">
      {/* Item name: Ore tooltip */}
      <div className="mc-tooltip pointer-events-none absolute bottom-full left-1/2 z-20 mb-3 -translate-x-1/2 whitespace-nowrap text-base opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
        {item.label}
      </div>
      <button
        type="button"
        onClick={item.onClick}
        aria-label={item.label}
        aria-pressed={isActive}
        style={{ width: TILE, height: TILE, ...tileVars, ...(isActive ? activeVars : null) }}
        className="mc-button relative flex cursor-pointer items-center justify-center p-0 text-mc-50"
      >
        <span className="flex size-6 items-center justify-center [&>svg]:size-6">{item.icon}</span>
        {item.badge && (
          <span aria-hidden="true" className="absolute right-[6px] top-[6px] size-[6px] bg-[#fbf9de] shadow-[0_0_0_2px_#120c10]" />
        )}
      </button>
    </motion.div>
  );
}

export const FloatingActionDock: React.FC<FloatingActionDockProps> = ({
  items,
  className,
  activeId,
}) => {
  const mouseX = useMotionValue(Infinity);

  return (
    <motion.div
      onMouseMove={(e) => mouseX.set(e.clientX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={cn('mc-popup inline-flex items-end gap-2 !border-[8px]', className)}
      role="toolbar"
    >
      {items.map((item) => (
        <DockIcon key={item.id} item={item} mouseX={mouseX} isActive={activeId === item.id} />
      ))}
    </motion.div>
  );
};
