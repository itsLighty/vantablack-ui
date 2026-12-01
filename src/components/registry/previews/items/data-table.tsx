import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';
import { motionTransitions } from '../../../../lib/motion-tokens';

/* Compact catalog-card rendering of <DataTable /> in Ore UI: a #2a1d24 popup
   body with a #4d3b45 header strip, a selected (Ore navbar #392a32) row,
   grey stepped trend lines with one accent, and a footer action strip. */

const ROWS = [
  { name: 'Desk Lamp', revenue: '$12,480', change: 14.2, trend: [4, 6, 5, 8, 7, 10, 9, 12], selected: true },
  { name: 'Linen Throw', revenue: '$9,215', change: 6.8, trend: [8, 7, 9, 8, 10, 9, 11, 12], selected: false },
  { name: 'Oak Table', revenue: '$7,940', change: -3.1, trend: [12, 11, 11, 9, 10, 8, 8, 7], selected: false },
];

const COLS = 'minmax(0,1fr) 36px 76px';

function MiniTrend({ data, up }: { data: number[]; up: boolean }) {
  const min = Math.min(...data);
  const span = Math.max(...data) - min || 1;
  const snap = (v: number) => Math.round(v / 2) * 2;
  const pts = data.map((v, i) => [snap((i / (data.length - 1)) * 32), snap((1 - (v - min) / span) * 12)]);
  let d = `M${pts[0][0] + 1} ${pts[0][1] + 1}`;
  for (let i = 1; i < pts.length; i++) {
    const mid = snap((pts[i - 1][0] + pts[i][0]) / 2);
    d += `H${mid + 1}V${pts[i][1] + 1}H${pts[i][0] + 1}`;
  }
  const end = pts[pts.length - 1];
  return (
    <svg viewBox="0 0 36 16" width={36} height={16} fill="none" shapeRendering="crispEdges" aria-hidden>
      <path d={d} stroke="#dcd1bc" strokeWidth="2" strokeLinecap="square" />
      <rect x={end[0] - 1} y={end[1] - 1} width={4} height={4} fill={up ? '#9ddf77' : '#ff8a8a'} />
    </svg>
  );
}

export default function DataTablePreview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="pointer-events-none flex h-52 w-full select-none items-center justify-center overflow-hidden px-3 py-2">
      <motion.div
        animate={{ y: isHovered ? -2 : 0 }}
        transition={motionTransitions.springSnappy}
        className="w-full max-w-[310px] mc-popup-frame text-base"
      >
        {/* header strip */}
        <div className="mc-popup-header grid h-[30px] min-h-0 items-center gap-x-2 px-2 text-[#f3eed5]" style={{ gridTemplateColumns: COLS }}>
          <span className="truncate">Product</span>
          <span />
          <span className="text-right text-[#fbf9de]">Change</span>
        </div>

        {/* rows */}
        <div>
          {ROWS.map((row) => (
            <div
              key={row.name}
              className={
                'grid h-9 items-center gap-x-2 px-2 ' +
                (row.selected ? 'mc-selected' : 'shadow-[inset_0_-2px_0_rgb(0_0_0/0.22)]')
              }
              style={{ gridTemplateColumns: COLS }}
            >
              <span className="truncate">{row.name}</span>
              <MiniTrend data={row.trend} up={row.change >= 0} />
              <span className={'text-right tabular-nums ' + (row.change >= 0 ? 'text-mc-green' : 'text-mc-red')}>
                {row.change >= 0 ? '+' : '-'}
                {Math.abs(row.change).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>

        {/* footer action strip */}
        <div className="mc-popup-actions flex items-center justify-between gap-2 px-2 py-[4px]">
          <span className="truncate text-[#f3eed5]">3 of 24</span>
          <span className="mc-button mc-button-general inline-flex h-[44px] shrink-0 items-center px-[10px] whitespace-nowrap">
            Show more
          </span>
        </div>
      </motion.div>
    </div>
  );
}
