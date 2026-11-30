import { useState, type ComponentType } from 'react';
import type { DemoProps } from '../../demo-types';
import { lazyWithPreload } from '../../../../../lib/lazy-preload';
import type { SparklesCoreProps } from '../../../../ui/SparklesCore';

const SparklesCore = lazyWithPreload<ComponentType<SparklesCoreProps>>(
  () => import('../../../../ui/SparklesCore'),
  'SparklesCore'
);

export const meta = { id: 'sparkles-core', aliases: ['sparklescore', 'sparkles'] } as const;

export async function preload(): Promise<void> {
  await Promise.all([SparklesCore.preload()]);
}

type Shape = NonNullable<SparklesCoreProps['particleShape']>;
type CursorMode = NonNullable<SparklesCoreProps['cursorMode']>;

const SHAPES: Shape[] = ['circle', 'star', 'cross', 'mixed'];
const CURSOR_MODES: CursorMode[] = ['repulse', 'attract', 'sparkle', 'none'];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Ore controls: labelled segmented groups (current = sunk green) and a raised
// Ore slider with its label above the track.
function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="text-base leading-5 text-mc-300">{label}</span>
      {/* 2×2 on phones, one joined row from sm up; outlines overlap by one unit */}
      <div role="radiogroup" aria-label={label} className="grid grid-cols-2 sm:flex">
        {options.map((o, i) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            onClick={() => onChange(o)}
            className={`mc-button mc-selectable min-w-0 whitespace-nowrap px-[10px] text-base leading-5 ${i % 2 === 1 ? '-ml-[2px]' : ''} ${i >= 2 ? '-mt-[2px] sm:mt-0' : ''} ${i > 0 ? 'sm:-ml-[2px]' : ''} ${value === o ? 'mc-button-current' : 'mc-button-general'}`}
          >
            {cap(o)}
          </button>
        ))}
      </div>
    </div>
  );
}

function DensitySlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const min = 50;
  const max = 180;
  const fill = `${((value - min) / (max - min)) * 100}%`;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-base leading-5">
        <span className="text-mc-300">Density</span>
        <span className="text-mc-50">{value}</span>
      </div>
      <div className="flex h-[52px] items-center px-[14px]">
        <div className="mc-ore-slider w-full" style={{ ['--fill' as string]: fill }}>
          <input
            type="range"
            min={min}
            max={max}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            aria-label="Density"
            className="peer absolute -inset-y-4 -inset-x-[14px] z-10 h-[calc(100%+32px)] w-[calc(100%+28px)] cursor-pointer opacity-0"
          />
          <span
            aria-hidden
            className="mc-ore-slider-handle pointer-events-none peer-focus-visible:outline-2 peer-focus-visible:outline-white"
          />
        </div>
      </div>
    </div>
  );
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  const [shape, setShape] = useState<Shape>('mixed');
  const [cursorMode, setCursorMode] = useState<CursorMode>('repulse');
  const [density, setDensity] = useState(110);

  return (
    <div key={demoKey} className="w-full flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-x-6 gap-y-4 lg:grid-cols-[auto_auto_minmax(0,1fr)]">
        <Segmented label="Shape" options={SHAPES} value={shape} onChange={setShape} />
        <Segmented label="Cursor" options={CURSOR_MODES} value={cursorMode} onChange={setCursorMode} />
        <DensitySlider value={density} onChange={setDensity} />
      </div>

      <div className="mc-list relative w-full h-[340px] sm:h-[380px] overflow-hidden border-2 border-mc-950 select-none">
        <SparklesCore
          background="transparent"
          minSize={0.6}
          maxSize={2.4}
          particleDensity={density}
          particleShape={shape}
          cursorMode={cursorMode}
          twinkleSpeed={1}
          particleColors={['#FFFFFF', '#e3e3e5', '#d0d1d5', '#b1b2b5', '#8c8d90']}
          className="w-full h-full"
        >
          <div className="relative z-10 flex flex-col items-center justify-center gap-2 h-full px-4 text-center pointer-events-none max-w-lg mx-auto">
            <span className="text-base leading-5 text-mc-yellow">Particle sparkles engine</span>
            <h2 className="text-2xl leading-9 text-mc-50">Sparkles Core</h2>
            <p className="text-base leading-5 text-mc-300 max-w-sm">
              Multi-shape geometry, continuous twinkling phase modulation, and cursor repulsion dynamics.
            </p>
          </div>
        </SparklesCore>
      </div>
    </div>
  );
}
