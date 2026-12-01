import type { CSSProperties } from 'react';
import type { ComponentPreviewProps } from '../types';

// Static pixel-art poster with the Ore controls: no <video> is loaded here.
// 56×28 art grid at 4px per art pixel (224×112).
const SKY = ['#120c10', '#1a1216', '#2a1d24', '#392a32'];
const STARS: Array<[number, number]> = [[5, 2], [13, 5], [22, 1], [31, 4], [47, 3], [52, 7], [9, 9], [38, 8]];
// skyline of grass blocks: column heights (art px from the bottom)
const HILLS = [10, 10, 10, 11, 11, 12, 12, 12, 13, 13, 13, 13, 12, 12, 11, 11, 10, 10, 10, 9, 9, 9, 10, 10, 11, 12, 13, 14, 14, 14, 15, 15, 15, 14, 14, 13, 12, 12, 11, 11, 11, 12, 12, 13, 13, 13, 12, 12, 11, 11, 10, 10, 10, 11, 11, 11];

const PLAY = 'M4 1h1v10H4zM5 2h1v8H5zM6 3h1v6H6zM7 4h1v4H7zM8 5h1v2H8z';

export default function VideoPlayerPreview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="pointer-events-none flex h-52 w-full items-center justify-center p-3" aria-hidden="true">
      <div className="relative w-[228px] border-2 border-[#120c10] bg-[#0a0709]">
        <svg width={224} height={112} viewBox="0 0 56 28" shapeRendering="crispEdges" className="block">
          {SKY.map((c, i) => (
            <rect key={c} x={0} y={i * 4} width={56} height={i === SKY.length - 1 ? 28 : 4} fill={c} />
          ))}
          {STARS.map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#fbf9de" />
          ))}
          <rect x={42} y={2} width={5} height={5} fill="#ebcd92" />
          <rect x={43} y={3} width={1} height={1} fill="#e1be7b" />
          {HILLS.map((h, x) => (
            <g key={x}>
              <rect x={x} y={28 - h} width={1} height={h} fill={(x + h) % 3 ? '#835432' : '#6b4428'} />
              <rect x={x} y={28 - h} width={1} height={2} fill={x % 2 ? '#5e7c16' : '#6f8f1d'} />
            </g>
          ))}
        </svg>
        {/* big pixel play button */}
        <div className="absolute inset-x-0 top-0 flex h-[112px] items-center justify-center">
          <div className={`mc-button mc-button-colored flex h-[44px] w-[56px] items-center justify-center ${isHovered ? 'mc-button-highlighted' : ''}`}>
            <svg width={24} height={24} viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges" className="block">
              <path d={PLAY} />
            </svg>
          </div>
        </div>
        {/* control strip */}
        <div className="flex items-center gap-2 border-t-2 border-[#120c10] bg-[#2a1d24] px-2 py-2">
          <div className="mc-button mc-button-colored flex h-8 min-h-8 w-8 min-w-8 items-center justify-center">
            <svg width={16} height={16} viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges" className="block">
              <path d={PLAY} />
            </svg>
          </div>
          <div className="relative min-w-0 flex-1 px-[2px]">
            <div className="mc-ore-slider" style={{ '--fill': isHovered ? '62%' : '34%' } as CSSProperties}>
              <div className="absolute top-0" style={{ left: isHovered ? '62%' : '34%', width: '20%', bottom: 2, background: '#6e5c66' }} />
            </div>
          </div>
          <span className="whitespace-nowrap text-base leading-5 text-[#fbf9de]">{isHovered ? '0:03' : '0:01'}</span>
        </div>
      </div>
    </div>
  );
}
