import React from 'react';

interface VantablackMarkProps {
  className?: string;
  /** Rendered size in px. Use a multiple of 16 (one art pixel = size / 16). */
  size?: number;
  /** Draw the mark on a plum (#2a1d24) tile, as in the favicon and app icons. */
  tile?: boolean;
}

/**
 * The Vantablack mark: a faceted gold "V" shard drawn as 16×16 pixel art on
 * the Ore UI grid (draw it at 32px for GUI scale 2). The left facet is light
 * gold, the right facet gold, and a one-pixel #120c10 outline holds it
 * together on any surface. public/favicon.svg is drawn from the same rows.
 *
 * Legend: h = light gold, g = gold, o = outline, . = empty.
 */
export const VANTABLACK_MARK_ROWS = [
  '................',
  '.ooooo....ooooo.',
  '.ohhho....ogggo.',
  '.ohhhoo..oogggo.',
  '.oohhho..ogggoo.',
  '..ohhhoooogggo..',
  '..oohhhoogggoo..',
  '...ohhhoogggo...',
  '...oohhhgggoo...',
  '....ohhhgggo....',
  '....oohhggoo....',
  '.....ohhggo.....',
  '.....oohgoo.....',
  '......ohgo......',
  '......oooo......',
  '................',
] as const;

const MARK_COLORS = {
  h: '#ebcd92',
  g: '#e1be7b',
  o: '#120c10',
} as const;

const TILE_COLOR = '#2a1d24';

// One path of horizontal runs per colour: crisp, integer coordinates only.
function runsPath(key: keyof typeof MARK_COLORS): string {
  return VANTABLACK_MARK_ROWS.map((row, y) => {
    let d = '';
    let x = 0;
    while (x < row.length) {
      if (row[x] === key) {
        let end = x;
        while (end < row.length && row[end] === key) end += 1;
        d += `M${x} ${y}h${end - x}v1h-${end - x}z`;
        x = end;
      } else {
        x += 1;
      }
    }
    return d;
  }).join('');
}

const PATHS = (Object.keys(MARK_COLORS) as Array<keyof typeof MARK_COLORS>).map((key) => ({
  key,
  fill: MARK_COLORS[key],
  d: runsPath(key),
}));

export const VantablackMark: React.FC<VantablackMarkProps> = ({ className = '', size = 32, tile = false }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
      className={`vantablack-mark ${className}`}
    >
      {tile && <rect width="16" height="16" fill={TILE_COLOR} />}
      {PATHS.map((p) => (
        <path key={p.key} fill={p.fill} d={p.d} />
      ))}
    </svg>
  );
};

export default VantablackMark;
