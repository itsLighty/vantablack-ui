import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { CarSmokePageTransition } = DEMO_COMPONENTS;

/** Ore selectable buttons: one joined group (outlines fused), current choice sunk + green. */
function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const id = `cs-${label.toLowerCase()}`;
  return (
    <div className="flex flex-col items-center gap-2">
      <span id={id} className="text-base text-[#b1b2b5]">
        {label}
      </span>
      <div role="radiogroup" aria-labelledby={id} className="flex">
        {options.map((o, i) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={`mc-button mc-selectable min-w-[76px] px-3 text-base whitespace-nowrap ${value === o.value ? 'mc-button-current' : 'mc-button-general'} ${i > 0 ? '-ml-[2px]' : ''}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export const CarSmokePageTransitionShowcase: React.FC = () => {
  const [direction, setDirection] = useState<'left-to-right' | 'right-to-left'>('left-to-right');
  const [smokeDensity, setSmokeDensity] = useState<'low' | 'medium' | 'high'>('medium');
  const [carSize, setCarSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [status, setStatus] = useState<string | null>(null);

  const handleComplete = () => {
    setStatus('Transition completed');
    setTimeout(() => setStatus(null), 2500);
  };

  return (
    <div className="py-12 sm:py-16 flex flex-col items-center justify-center gap-8 w-full select-none px-4">
      {/* Central Interactive Trigger: the one green CTA */}
      <div className="flex flex-col items-center gap-3">
        <CarSmokePageTransition
          direction={direction}
          smokeDensity={smokeDensity}
          carSize={carSize}
          onTransitionComplete={handleComplete}
        >
          <button
            type="button"
            tabIndex={-1}
            className="mc-button mc-button-colored h-[52px] w-[260px] px-[10px] text-base whitespace-nowrap flex items-center justify-center gap-2"
          >
            <span>Launch Transition</span>
            <ArrowRight className="size-4 shrink-0" />
          </button>
        </CarSmokePageTransition>

        <span className="text-base text-center text-[#b1b2b5]" aria-live="polite">
          {status ? (
            <span className="text-[#9ddf77]">{status}</span>
          ) : (
            'Click to trigger the drift & smoke transition'
          )}
        </span>
      </div>

      {/* Options */}
      <div className="flex flex-wrap items-start justify-center gap-x-8 gap-y-5">
        <Segmented
          label="Direction"
          value={direction}
          onChange={setDirection}
          options={[
            { value: 'left-to-right', label: 'LTR' },
            { value: 'right-to-left', label: 'RTL' },
          ]}
        />
        <Segmented
          label="Smoke"
          value={smokeDensity}
          onChange={setSmokeDensity}
          options={[
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
          ]}
        />
        <Segmented
          label="Size"
          value={carSize}
          onChange={setCarSize}
          options={[
            { value: 'sm', label: 'SM' },
            { value: 'md', label: 'MD' },
            { value: 'lg', label: 'LG' },
          ]}
        />
      </div>
    </div>
  );
};

export default CarSmokePageTransitionShowcase;
