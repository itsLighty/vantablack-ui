import { motion } from 'framer-motion';
import { fullFmt } from '../../../../lib/chart-primitives';
import { TRAFFIC_CHANNELS, TRAFFIC_RANGES } from '../../../docs/detail/demos/chart-demo-data';
import { TRAFFIC_COLORS } from '../../../ui/TrafficCard';
import type { ComponentPreviewProps } from '../types';

/* A compact rendering of the traffic card for the catalog grid. The full card
   is too tall for the card slot, so this keeps the same layout language —
   headline, Day/Week switch, capsule columns, axis — at preview scale. */

const RANGE = TRAFFIC_RANGES[0];
const POINTS = RANGE.points;
const W = 264;
const H = 48;
const PAD_TOP = 4;
const GAP = 2;
const px2 = (v: number) => Math.round(v / 2) * 2;

const valueOf = (index: number, channel: string) => POINTS[index].values[channel] ?? 0;
const totals = POINTS.map((_, i) =>
  TRAFFIC_CHANNELS.reduce((sum, channel) => sum + valueOf(i, channel.id), 0),
);
const total = totals.reduce((sum, value) => sum + value, 0);
const maxTotal = Math.max(1, ...totals);
const scale = (H - PAD_TOP - GAP * (TRAFFIC_CHANNELS.length - 1)) / maxTotal;
const step = W / POINTS.length;
const barW = Math.max(4, Math.min(10, px2(step * 0.5)));

const columns = POINTS.map((_, i) => {
  let cursor = H;
  return {
    x: px2(step * i + step / 2 - barW / 2),
    segments: TRAFFIC_CHANNELS.flatMap((channel, ci) => {
      const value = valueOf(i, channel.id);
      if (value <= 0) return [];
      const h = Math.max(2, px2(value * scale));
      const rect = {
        y: cursor - h,
        h,
        color: TRAFFIC_COLORS[ci % TRAFFIC_COLORS.length],
      };
      cursor -= h + GAP;
      return [rect];
    }),
  };
});

export default function TrafficCardPreview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full items-center justify-center overflow-hidden p-3 pointer-events-none select-none">
      <motion.div
        animate={{ y: isHovered ? -2 : 0 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        className="mc-popup w-full max-w-[300px] p-1 text-mc-300"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-base text-mc-50">Traffic</p>
            <p className="truncate text-base text-mc-300">{RANGE.caption}</p>
          </div>
          <div className="flex shrink-0 items-center">
            {['Day', 'Week'].map((label, index) => {
              const on = label === 'Day';
              return (
                <span
                  key={label}
                  className={`mc-button mc-selectable flex items-center px-[10px] text-base whitespace-nowrap ${index > 0 ? '-ml-[2px]' : ''} ${on ? 'mc-button-current z-[1]' : 'mc-button-general'}`}
                >
                  {label}
                </span>
              );
            })}
          </div>
        </div>

        <p className="mt-1 flex items-baseline gap-2">
          <span className="text-2xl text-mc-50">
            {fullFmt.format(total)}
          </span>
          <span className="text-base text-mc-300">visits</span>
        </p>

        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} shapeRendering="crispEdges" className="mt-1 max-w-full" aria-hidden>
          {columns.map((column, i) => (
            <g key={i}>
              {column.segments.map((segment, si) => (
                <rect
                  key={si}
                  x={column.x}
                  y={segment.y}
                  width={barW}
                  height={segment.h}
                  fill={segment.color}
                />
              ))}
            </g>
          ))}
        </svg>

        <div className="mt-1 flex items-center justify-between gap-2 text-base text-mc-300">
          <span>{POINTS[0].label}</span>
          <span>{POINTS[POINTS.length - 1].label}</span>
        </div>
      </motion.div>
    </div>
  );
}
