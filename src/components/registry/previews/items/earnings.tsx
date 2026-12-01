import { motion } from 'framer-motion';
import { pixelArea, pixelTrend, resample } from '../../../ui/Earnings';
import type { ComponentPreviewProps } from '../types';

/* A compact rendering of the earnings card for the catalog grid, in Ore UI:
   popup frame with header strip, 32px total, pastel-green delta, gold pixel trend
   line with a dithered area, framed split bar (gold + neutrals) and source rows. */

const TREND = [210, 260, 240, 320, 300, 380, 360, 430, 410, 470, 450, 520, 500, 560];
const W = 280;
const H = 36;

const trendValues = resample(TREND, 32);
const trendMin = Math.min(...trendValues);
const trendSpan = Math.max(...trendValues) - trendMin || 1;
const trendPoints = trendValues.map(
  (v, i) => [(i / 31) * (W - 2), 2 + (1 - (v - trendMin) / trendSpan) * (H - 6)] as [number, number],
);
const trend = pixelTrend(trendPoints);
const trendArea = pixelArea(trend.tops, H);

const SOURCES = [
  { id: 'sponsors', label: 'Sponsors', amount: '$4,200', share: '58%', color: '#e1be7b', ink: '#1e1418', initial: 'S' },
  { id: 'pro', label: 'Pro licenses', amount: '$3,100', share: '42%', color: '#ebe3cb', ink: '#1e1418', initial: 'P' },
];

export default function EarningsPreview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="pointer-events-none flex h-52 w-full items-center justify-center overflow-hidden select-none">
      <motion.div
        animate={{ y: isHovered ? -2 : 0 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        className="mc-popup-frame w-full max-w-[310px] text-base"
      >
        <div className="mc-popup-header min-h-0 px-[10px] py-[2px] text-[#fbf9de]">Earnings</div>
        <div className="px-[12px] py-[8px]">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-2xl tabular-nums">$7,300</span>
          <span className="truncate text-[#9ddf77]">+14.1%</span>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-1 max-w-full" shapeRendering="crispEdges" aria-hidden>
          <defs>
            <pattern id="earnings-preview-dither" width="4" height="4" patternUnits="userSpaceOnUse">
              <rect x="0" y="0" width="2" height="2" fill="#e1be7b" />
              <rect x="2" y="2" width="2" height="2" fill="#e1be7b" />
            </pattern>
          </defs>
          <path d={trendArea} fill="url(#earnings-preview-dither)" opacity={0.35} />
          <path d={trend.line} fill="#e1be7b" />
        </svg>

        <div className="mt-1 flex h-[12px] w-full gap-[2px] border-2 border-[#120c10] bg-[#120c10]">
          {SOURCES.map((s) => (
            <span key={s.id} className="h-full shadow-[inset_2px_2px_0_rgb(255_255_255/0.2)]" style={{ background: s.color, flexGrow: parseInt(s.share, 10) }} />
          ))}
        </div>

        <div className="mt-1">
          {SOURCES.map((s) => (
            <div key={s.id} className="flex items-center gap-2">
              <span
                className="grid size-[20px] shrink-0 place-items-center border-2 border-[#120c10] leading-none"
                style={{ background: s.color, color: s.ink }}
              >
                {s.initial}
              </span>
              <span className="min-w-0 flex-1 truncate">{s.label}</span>
              <span className="shrink-0 tabular-nums">{s.amount}</span>
              <span className="w-10 shrink-0 text-right tabular-nums text-[#dcd1bc]">{s.share}</span>
            </div>
          ))}
        </div>
        </div>
      </motion.div>
    </div>
  );
}
