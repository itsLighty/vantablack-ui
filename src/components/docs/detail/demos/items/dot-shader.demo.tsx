import { useState, type CSSProperties } from 'react';
import type { DemoProps } from '../../demo-types';
import { DotShader } from '../../../../ui/DotShader';

export const meta = { id: 'dot-shader', aliases: ['dotshader', 'dot-matrix-shader'] } as const;

export async function preload(): Promise<void> {}

const COLOR_PRESETS = [
  { label: 'White', value: '#ffffff' },
  { label: 'Grey', value: '#b1b2b5' },
  { label: 'Turquoise', value: '#89ffe1' },
  { label: 'Green', value: '#9ddf77' },
  { label: 'Yellow', value: '#ffec72' },
];

/** Ore slider: label + value above a raised track (green fill, stone handle). */
function OreSlider({
  label,
  min,
  max,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
}) {
  const pct = `${((value - min) / (max - min)) * 100}%`;
  return (
    <label className="group flex min-w-0 flex-col gap-[4px]">
      <span className="flex items-center justify-between gap-2 text-base">
        <span className="text-[#ffffff]">{label}</span>
        <span className="text-[#b1b2b5] tabular-nums">{value}</span>
      </span>
      <span className="relative flex h-[36px] items-center px-[16px]">
        <span className="mc-ore-slider block w-full" style={{ '--fill': pct } as CSSProperties}>
          <span
            aria-hidden
            className="mc-ore-slider-handle group-has-[:focus-visible]:outline-2 group-has-[:focus-visible]:outline-[#ffffff]"
          />
        </span>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={label}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </span>
    </label>
  );
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  const [accentColor, setAccentColor] = useState('#ffffff');
  const [spacing, setSpacing] = useState(20);
  const [cursorRadius, setCursorRadius] = useState(160);

  return (
    <div key={demoKey} className="flex w-full flex-col gap-[20px]">
      {/* Controls: colour swatch tiles (current = green slot; white = focus only) + two Ore sliders */}
      <div className="flex flex-col gap-[12px] sm:flex-row sm:items-end sm:gap-[24px]">
        <div className="flex shrink-0 flex-col gap-[4px]">
          <span className="text-base text-[#ffffff]">Accent</span>
          <div className="flex items-center gap-[8px] py-[2px]" role="radiogroup" aria-label="Accent colour">
            {COLOR_PRESETS.map((preset) => {
              const on = accentColor === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={preset.label}
                  title={preset.label}
                  onClick={() => setAccentColor(preset.value)}
                  className={`mc-slot mc-slot-hover grid size-[44px] cursor-pointer place-items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffffff] ${
                    on ? '!bg-[#387e24] !shadow-[inset_0_2px_0_#1d4d13]' : ''
                  }`}
                >
                  <span className="size-[24px] shadow-[0_0_0_2px_#1e1e1f]" style={{ background: preset.value }} />
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-x-[24px] gap-y-[8px] sm:grid-cols-2">
          <OreSlider label="Spacing" min={14} max={30} value={spacing} onChange={setSpacing} />
          <OreSlider label="Radius" min={100} max={240} value={cursorRadius} onChange={setCursorRadius} />
        </div>
      </div>

      {/* Live canvas in a sunken Ore well */}
      <div className="mc-slot relative h-[380px] w-full overflow-hidden">
        <DotShader
          dotColor="#373a39"
          accentColor={accentColor}
          spacing={spacing}
          dotSize={1.5}
          cursorRadius={cursorRadius}
          distortionStrength={0.4}
          maxScale={2.4}
          overlay={false}
          className="flex h-full w-full items-center justify-center"
        >
          <div className="pointer-events-none relative z-10 mx-auto flex max-w-lg flex-col items-center justify-center gap-[8px] p-6 text-center select-none">
            <span className="mc-tag mc-tag-dark text-base">Point Primitive Dot Matrix</span>
            <h3 className="text-2xl text-[#ffffff]">Interactive Dot Shader</h3>
            <p className="max-w-md bg-[#1e1e1f] px-[8px] py-[2px] text-base text-[#b1b2b5]">
              Move your pointer across the canvas for magnetic repulsion and proximity light.
            </p>
          </div>
        </DotShader>
      </div>
    </div>
  );
}
