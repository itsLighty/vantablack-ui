import React from 'react';

interface EasyUISnailProps {
  className?: string;
  /** Rendered width in px. Use a multiple of 20 (one art pixel = size / 20). */
  size?: number;
}

/**
 * EasyUI's snail mark, redrawn as 20×16 pixel art so it sits on the Minecraft
 * GUI pixel grid (draw it at 40px wide for GUI scale 2). The pupils are
 * separate rects so they can keep their tiny independent motion.
 */
const SNAIL_ROWS = [
  '...........##...##..',
  '..........#..#.#..#.',
  '..........#..#.#..#.',
  '...........##...##..',
  '.....#####..#...#...',
  '...##.....###...#...',
  '..#..####...#...#...',
  '.#..#....#..#...#...',
  '.#.#..##..#.#...#...',
  '#..#.#..#.#.#...#...',
  '#..#..#.#.#.#...#...',
  '#...#...#.#.#...#...',
  '.#...###..#..#..#...',
  '..#......#...#..#...',
  '...######.....##....',
  '####################',
];

// One path of horizontal runs: crisp, integer coordinates only.
const BODY_PATH = SNAIL_ROWS.map((row, y) => {
  let d = '';
  let x = 0;
  while (x < row.length) {
    if (row[x] === '#') {
      let end = x;
      while (end < row.length && row[end] === '#') end += 1;
      d += `M${x} ${y}h${end - x}v1h-${end - x}z`;
      x = end;
    } else {
      x += 1;
    }
  }
  return d;
}).join('');

export const EasyUISnail: React.FC<EasyUISnailProps> = ({ className = '', size = 40 }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 16"
      width={size}
      height={(size * 16) / 20}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
      className={`easyui-snail-mark ${className}`}
    >
      <path className="easyui-snail-body" d={BODY_PATH} />
      <g className="easyui-snail-pupils">
        <rect className="easyui-snail-pupil easyui-snail-pupil-left" x="12" y="2" width="1" height="1" />
        <rect className="easyui-snail-pupil easyui-snail-pupil-right" x="17" y="2" width="1" height="1" />
      </g>
    </svg>
  );
};

export default EasyUISnail;
