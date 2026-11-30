import React, { useState } from 'react';
import { cn } from '../../../../lib/utils';
import { DEMO_COMPONENTS } from '../demo-registry';
const { SpeedWarp } = DEMO_COMPONENTS;

export const SpeedWarpShowcase: React.FC = () => {
  const [speed, setSpeed] = useState(28);
  const [starCount, setStarCount] = useState(650);

  const speeds = [12, 28, 48, 70];
  const counts = [300, 650, 1000];

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-4">
      <div className="relative h-[380px] sm:h-[440px] w-full overflow-hidden border-2 border-mc-950 bg-mc-950">
        <SpeedWarp
          speed={speed}
          starCount={starCount}
          className="absolute inset-0 h-full w-full"
        />
        <div className="relative z-10 flex h-full flex-col items-center justify-center gap-2 text-center px-4 pointer-events-none">
          <h3 className="text-2xl leading-9 text-mc-50">Engage Warp Drive</h3>
          <p className="text-base leading-5 text-mc-300 bg-mc-950 px-2 py-0.5">
            3D Perspective Hyperspace Simulation - {starCount} Stars
          </p>
        </div>
      </div>

      {/* Ore segmented groups (current = sunk green), labels above */}
      <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-base leading-5 text-mc-300">Warp speed</span>
          <div role="radiogroup" aria-label="Warp speed" className="flex">
            {speeds.map((s, i) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={speed === s}
                onClick={() => setSpeed(s)}
                className={cn(
                  'mc-button mc-selectable min-w-0 flex-1 whitespace-nowrap px-1 text-base leading-5 sm:px-[10px]',
                  i > 0 && '-ml-[2px]',
                  speed === s ? 'mc-button-current' : 'mc-button-general'
                )}
              >
                Warp {i + 1}
              </button>
            ))}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-base leading-5 text-mc-300">Star density</span>
          <div role="radiogroup" aria-label="Star density" className="flex">
            {counts.map((c, i) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={starCount === c}
                onClick={() => setStarCount(c)}
                className={cn(
                  'mc-button mc-selectable min-w-0 flex-1 whitespace-nowrap px-1 text-base leading-5 sm:px-[10px]',
                  i > 0 && '-ml-[2px]',
                  starCount === c ? 'mc-button-current' : 'mc-button-general'
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpeedWarpShowcase;
