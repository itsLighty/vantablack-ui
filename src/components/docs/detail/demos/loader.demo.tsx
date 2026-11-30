import React, { useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { Loader } = DEMO_COMPONENTS;

const VARIANTS = ['arc', 'dots', 'line', 'rings'] as const;
const VARIANT_NAMES: Record<(typeof VARIANTS)[number], string> = {
  arc: 'Spin',
  dots: 'Dots',
  line: 'Bar',
  rings: 'Rings',
};
// Ore spinner presets: 28px (md), 42px, 56px (lg).
const SIZES = [28, 42, 56];

/** Ore selectable button group: joined buttons, current one green and sunk. */
function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  format,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  format: (v: T) => string;
}) {
  return (
    <div className="w-full flex flex-col gap-2">
      <span className="text-base text-mc-300">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex w-full">
        {options.map((o, i) => (
          <button
            key={String(o)}
            type="button"
            role="radio"
            aria-checked={o === value}
            onClick={() => onChange(o)}
            className={`mc-button ${o === value ? 'mc-button-current' : 'mc-button-general'} ${i > 0 ? '-ml-[2px]' : ''} mc-selectable min-w-0 flex-1 px-[6px] sm:px-[10px] text-base leading-5 whitespace-nowrap`}
          >
            {format(o)}
          </button>
        ))}
      </div>
    </div>
  );
}

export const LoaderShowcase: React.FC = () => {
  const [variant, setVariant] = useState<'arc' | 'dots' | 'line' | 'rings'>('arc');
  const [size, setSize] = useState(28);

  return (
    <div className="py-8 sm:py-12 px-4 w-full flex flex-col items-center justify-center gap-6 max-w-full overflow-hidden">
      <div className="mc-popup w-[436px] max-w-full p-2 flex flex-col items-center gap-6">
        <div className="h-28 w-full flex items-center justify-center">
          <Loader variant={variant} size={size} />
        </div>

        <Segmented label="Variant" options={VARIANTS} value={variant} onChange={setVariant} format={(v) => VARIANT_NAMES[v]} />
        <Segmented label="Size" options={SIZES} value={size} onChange={setSize} format={(s) => `${s}px`} />
      </div>
      <p className="text-base text-mc-300 text-center">Calm, continuous motion indicators with zero visual stress</p>
    </div>
  );
};

export default LoaderShowcase;
