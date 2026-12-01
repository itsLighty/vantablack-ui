import React, { useState } from 'react';
import type { DemoProps } from '../../demo-types';
import { Pause, Play } from 'lucide-react';
import { Meteors } from '../../../../ui/Meteors';
import { useMotionPaused } from '../../../../../lib/motion-pause';

export const meta = { id: 'meteors', aliases: ['meteor-shower', 'meteor-card'] } as const;

export async function preload(): Promise<void> {
  // Meteors is imported directly (it is tiny), so there is nothing to preload.
}

const PRESETS = [
  { label: 'Monochrome', head: '#f3eed5', trail: '#6e5c66' },
  { label: 'Blue', head: '#89afff', trail: '#2e6be5' },
  { label: 'Aqua', head: '#89ffe1', trail: '#2ccea6' },
  { label: 'Gold', head: '#ebcd92', trail: '#d9a441' },
];

// Ore slider: label + value ABOVE a raised track (gold fill, stone handle).
function CountSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const min = 10;
  const max = 40;
  const fill = `${((value - min) / (max - min)) * 100}%`;
  return (
    <label className="flex w-[300px] max-w-full flex-col gap-2 text-base leading-5 text-mc-50 cursor-pointer">
      <span className="flex items-center justify-between">
        <span>Count</span>
        <span className="text-mc-300 tabular-nums">{value}</span>
      </span>
      <span className="group relative flex h-11 items-center">
        <span className="mc-ore-slider w-full" style={{ '--fill': fill } as React.CSSProperties}>
          <span aria-hidden="true" className="mc-ore-slider-handle group-has-[input:focus-visible]:outline-2 group-has-[input:focus-visible]:outline-solid group-has-[input:focus-visible]:outline-mc-50" />
        </span>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Meteor count"
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </span>
    </label>
  );
}

// Palette swatches: head colour over trail colour; the current one gets a
// 1-unit white ring.
function PalettePicker({ index, onChange }: { index: number; onChange: (i: number) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-base leading-5 text-mc-50">
        Palette <span className="text-mc-300">{PRESETS[index].label}</span>
      </span>
      <div role="radiogroup" aria-label="Meteor palette" className="flex h-11 items-center gap-2">
        {PRESETS.map((p, i) => (
          <button
            key={p.label}
            type="button"
            role="radio"
            aria-checked={i === index}
            aria-label={p.label}
            onClick={() => onChange(i)}
            // sunken slot holding the head/trail chips; the current slot turns gold
            className={`mc-slot mc-slot-hover flex size-11 flex-col p-[4px] cursor-pointer focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50 ${
              i === index ? '!bg-[#e1be7b] !shadow-[inset_0_2px_0_#8a6a36]' : ''
            }`}
          >
            <span className="flex flex-1 flex-col border-2 border-mc-900">
              <span className="flex-1" style={{ backgroundColor: p.head }} />
              <span className="h-3" style={{ backgroundColor: p.trail }} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  const [count, setCount] = useState(25);
  const [presetIndex, setPresetIndex] = useState(0);
  // WCAG 2.2.2: the showers and the pulsing dot run indefinitely, so one
  // action button stops (and restarts) all three
  const [localPaused, setPaused] = useState(false);
  // The site-wide Pause animations setting (or reduced motion) also holds them.
  const motionPaused = useMotionPaused();
  const paused = localPaused || motionPaused;
  const preset = PRESETS[presetIndex];

  return (
    <div key={demoKey} className="w-full flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-center gap-x-8 gap-y-4">
        <PalettePicker index={presetIndex} onChange={setPresetIndex} />
        <CountSlider value={count} onChange={setCount} />
        {/* an action button: its label names the next action, no aria-pressed */}
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="mc-button mc-button-general flex h-[52px] min-w-[112px] items-center justify-center gap-2 whitespace-nowrap px-[10px] text-base leading-5"
        >
          {paused ? <Play className="size-6" /> : <Pause className="size-6" />}
          {paused ? 'Resume' : 'Pause'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="mc-popup relative overflow-hidden p-2 min-h-[240px] flex flex-col justify-between select-none">
          <Meteors number={count} color={preset.head} trailColor={preset.trail} angle={215} tailLength={64} paused={paused} />
          <div className="relative z-10 flex items-center justify-between">
            <span className="text-base text-mc-300">Meteors Stream</span>
            <span className={`size-[6px] bg-mc-green ${paused ? '' : 'motion-safe:animate-pulse'}`} aria-hidden="true" />
          </div>
          <div className="relative z-10 mt-6">
            <h3 className="text-2xl font-normal text-mc-50">Meteor Stream Engine</h3>
            <p className="text-base text-mc-300 mt-2">
              Pixel streaks streaming seamlessly across cards and hero containers.
            </p>
          </div>
        </div>

        <div className="mc-popup relative overflow-hidden p-2 min-h-[240px] flex flex-col justify-between select-none">
          <Meteors number={Math.round(count * 0.7)} color={preset.head} trailColor={preset.trail} angle={215} tailLength={44} paused={paused} />
          <div className="relative z-10">
            <span className="text-base text-mc-300">Card Micro-Motion</span>
            <h4 className="text-base font-normal text-mc-50 mt-1">Zero Layout Cost</h4>
            <p className="text-base text-mc-300 mt-2">
              One canvas per container, randomized distribution and prefers-reduced-motion support.
            </p>
          </div>
          <div className="relative z-10 pt-4">
            <button
              type="button"
              className="mc-button mc-button-colored h-[52px] px-[10px] text-base leading-5 text-mc-on-brand whitespace-nowrap"
            >
              Explore Component
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
