import { hsvToRgb, toHex } from '../../../ui/ColorPicker';
import type { ComponentPreviewProps } from '../types';

// A small stepped colour well (8px cells), an Ore hue strip and swatch slots.
// Hover moves the pixel handle and selects another swatch.
const COLS = 18;
const ROWS = 9;
const CELL = 8;
const HUE = 38;
const CELLS = Array.from({ length: ROWS * COLS }, (_, i) => {
  const x = i % COLS;
  const y = Math.floor(i / COLS);
  return toHex(hsvToRgb({ h: HUE, s: x / (COLS - 1), v: 1 - y / (ROWS - 1) }));
});
const HUES = Array.from({ length: COLS * 2 }, (_, i) => toHex(hsvToRgb({ h: (i / (COLS * 2 - 1)) * 360, s: 1, v: 1 })));
const SWATCHES = ['#e1be7b', '#b02e26', '#f9801d', '#5e7c16', '#3ab3da', '#8932b8'];

export default function ColorPickerPreview({ isHovered = false }: ComponentPreviewProps) {
  const handle = isHovered ? { x: 15, y: 1 } : { x: 8, y: 2 };
  const picked = isHovered ? 1 : 0;

  return (
    <div className="pointer-events-none flex h-52 w-full items-center justify-center p-3" aria-hidden="true">
      <div className="flex flex-col gap-2 border-2 border-[#120c10] bg-[#2a1d24] p-2">
        <div className="relative border-2 border-[#7a6872]" style={{ width: COLS * CELL + 4 }}>
          <div className="grid" style={{ gridTemplateColumns: `repeat(${COLS}, ${CELL}px)` }}>
            {CELLS.map((c, i) => (
              <span key={i} className="block" style={{ width: CELL, height: CELL, background: c }} />
            ))}
          </div>
          <span
            className="absolute size-4 border-2 border-[#120c10]"
            style={{
              left: handle.x * CELL - 4,
              top: handle.y * CELL - 4,
              background: CELLS[handle.y * COLS + handle.x],
              boxShadow: 'inset 0 0 0 2px #fbf9de, inset 0 0 0 4px #120c10',
            }}
          />
        </div>
        <div className="relative border-2 border-[#7a6872]" style={{ width: COLS * CELL + 4 }}>
          <div className="flex">
            {HUES.map((c, i) => (
              <span key={i} className="block h-3" style={{ width: CELL / 2, background: c }} />
            ))}
          </div>
          <span className="mc-ore-slider-handle !h-5 !w-5" style={{ left: 16, top: -6, translate: '-10px 0' }} />
        </div>
        <div className="flex gap-1">
          {SWATCHES.map((c, i) => (
            <span
              key={c}
              className={`mc-slot flex size-[26px] items-center justify-center ${i === picked ? '!bg-[#e1be7b] !shadow-[inset_0_2px_0_#8a6a36]' : ''}`}
            >
              <span className="block size-[14px] border-2 border-[#120c10]" style={{ background: c }} />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
