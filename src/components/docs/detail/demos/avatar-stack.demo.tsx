import React, { useId, useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { AvatarStack } = DEMO_COMPONENTS;
import { AVATAR_STACK_DEMO_ITEMS } from '../demo-shared';

const SIZES = ['sm', 'md', 'lg', 'xl'] as const;
const OVERLAPS = ['sm', 'md', 'lg'] as const;
const MAXES = [3, 4, 5, 6] as const;

/** Ore selectable-button group: label above, joined buttons, current = green sunk face. */
function OreChoice<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span id={id} className="text-base text-mc-300">
        {label}
      </span>
      <div role="radiogroup" aria-labelledby={id} className="flex min-w-0 p-[2px]">
        {options.map((o, i) => (
          <button
            key={String(o)}
            type="button"
            role="radio"
            aria-checked={o === value}
            onClick={() => onChange(o)}
            className={[
              'mc-button mc-selectable min-w-0 flex-1 px-2 text-base whitespace-nowrap',
              i > 0 ? '-ml-[2px]' : '',
              o === value ? 'mc-button-current' : 'mc-button-general',
            ].join(' ')}
          >
            {typeof o === 'string' ? o.toUpperCase() : o}
          </button>
        ))}
      </div>
    </div>
  );
}

export const AvatarStackShowcase: React.FC = () => {
  const [size, setSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('lg');
  const [overlap, setOverlap] = useState<'sm' | 'md' | 'lg'>('md');
  const [max, setMax] = useState<number>(5);

  return (
    <div className="py-10 px-4 flex flex-col items-center justify-center gap-5 w-full max-w-xl mx-auto">
      {/* stage: Ore popup body, room above for the name tooltip */}
      <div className="mc-popup pt-14 pb-6 px-6 flex items-center justify-center min-h-[140px] w-full">
        <AvatarStack
          avatars={AVATAR_STACK_DEMO_ITEMS}
          size={size}
          overlap={overlap}
          max={max}
          showTooltip={true}
          showCount={true}
        />
      </div>

      <div className="mc-popup p-2 grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        <OreChoice label="Size" options={SIZES} value={size} onChange={setSize} />
        <OreChoice label="Overlap" options={OVERLAPS} value={overlap} onChange={setOverlap} />
        <OreChoice label="Max" options={MAXES} value={max} onChange={setMax} />
      </div>
    </div>
  );
};

export default AvatarStackShowcase;
