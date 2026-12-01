import { useState } from 'react';
import { RotateCw } from 'lucide-react';
import type { DemoProps } from '../../demo-types';
import {
  GlitchText,
  type GlitchIntensity,
  type GlitchTrigger,
  type GlitchVariant,
} from '../../../../ui/GlitchText';

export const meta = { id: 'glitch-text', aliases: ['glitchtext', 'glitch-typography'] } as const;

export async function preload(): Promise<void> {}

const VARIANTS: GlitchVariant[] = ['rgb-split', 'slice', 'vhs', 'scramble', 'pulse'];
const TRIGGERS: GlitchTrigger[] = ['continuous', 'hover', 'click'];
const INTENSITIES: GlitchIntensity[] = ['low', 'medium', 'high'];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Ore selectable-button group: joined dark buttons (outlines fused by a
 *  1-unit overlap); the current choice is the sunken gold face with the
 *  white indicator bar. */
function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  format = (v) => v,
}: {
  label: string;
  options: T[];
  value: T;
  onChange: (v: T) => void;
  format?: (v: T) => string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="text-base leading-5 text-mc-300">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap pl-[2px] pt-[2px] sm:flex-nowrap">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={o === value}
            onClick={() => onChange(o)}
            className={`mc-button mc-selectable flex-auto whitespace-nowrap px-2 text-base sm:px-3 leading-5 -ml-[2px] -mt-[2px] sm:min-w-0 sm:flex-1 ${o === value ? 'mc-button-current' : 'mc-button-general'}`}
          >
            {format(o)}
          </button>
        ))}
      </div>
    </div>
  );
}

function GlitchTextShowcase() {
  const [variant, setVariant] = useState<GlitchVariant>('rgb-split');
  const [trigger, setTrigger] = useState<GlitchTrigger>('continuous');
  const [intensity, setIntensity] = useState<GlitchIntensity>('medium');
  const [text, setText] = useState('VANTABLACK KINETIC MOTION');
  const [key, setKey] = useState(0);

  return (
    <div className="flex w-full flex-col gap-5 px-4 sm:px-0">
      <Segmented label="Variant" options={VARIANTS} value={variant} onChange={setVariant} />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Segmented label="Trigger" options={TRIGGERS} value={trigger} onChange={setTrigger} format={cap} />
        <Segmented label="Intensity" options={INTENSITIES} value={intensity} onChange={setIntensity} format={cap} />
      </div>

      {/* Editable text: Ore textbox + Retrigger button */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type text to animate..."
          aria-label="Glitch text"
          className="mc-field h-[52px] min-w-0 flex-1 px-[12px] text-base leading-5 text-[#fbf9de] placeholder:text-mc-300"
        />
        <button
          type="button"
          onClick={() => setKey((k) => k + 1)}
          aria-label="Retrigger"
          className="mc-button flex h-[52px] shrink-0 items-center gap-2 px-[10px] text-base leading-5 sm:px-4"
        >
          <RotateCw className="size-6" />
          <span className="hidden sm:inline">Retrigger</span>
        </button>
      </div>

      {/* Stage: Ore popup with a header strip naming the current settings */}
      <div className="mc-popup-frame flex flex-col">
        <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] text-center text-base leading-5 text-mc-50">
          {variant} · {trigger} · {intensity}
        </div>
        <div className="flex min-h-[260px] w-full select-none flex-col items-center justify-center gap-4 overflow-hidden bg-[#1a1216] p-5 text-center shadow-[inset_0_4px_0_#171014] sm:p-8">
          <GlitchText
            key={`${key}-${variant}-${trigger}-${intensity}`}
            as="h2"
            text={text || 'VANTABLACK KINETIC MOTION'}
            variant={variant}
            trigger={trigger}
            intensity={intensity}
            color1="#89ffe1"
            color2="#ad99e7"
            className="max-w-full break-words text-2xl font-normal text-mc-50 sm:text-5xl"
          />
          <p className="text-base leading-5 text-mc-300">
            {trigger === 'hover' && 'Hover over the text to trigger the glitch'}
            {trigger === 'click' && 'Click the text to trigger a burst'}
            {trigger === 'continuous' && 'Glitching continuously'}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  return <GlitchTextShowcase key={demoKey} />;
}
