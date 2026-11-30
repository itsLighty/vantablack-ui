import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { DEMO_COMPONENTS } from '../demo-registry';
const { GlyphMatrix } = DEMO_COMPONENTS;

export const GlyphMatrixShowcase: React.FC = () => {
  const [color, setColor] = useState('#9ddf77');
  const [speed, setSpeed] = useState(1.2);
  const [isPaused, setIsPaused] = useState(false);

  // Ore pastels (text-on-dark colours).
  const colors = [
    { name: 'Green', value: '#9ddf77' },
    { name: 'Turquoise', value: '#89ffe1' },
    { name: 'Blue', value: '#89afff' },
    { name: 'Yellow', value: '#ffec72' },
  ];
  const speeds = [0.8, 1.2, 2.0];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 sm:px-0">
      {/* Stage: Ore popup frame around the #1e1e1f canvas */}
      <div className="mc-popup !border-[4px]">
        <div className="relative h-[380px] w-full overflow-hidden bg-[#1e1e1f] sm:h-[440px]">
          <GlyphMatrix
            color={color}
            headColor="#FFFFFF"
            speed={speed}
            paused={isPaused}
            interactive={true}
            className="absolute inset-0 h-full w-full"
          >
            <div className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-center gap-4 px-4 text-center">
              <h3 className="bg-[#1e1e1f] px-3 text-2xl font-normal text-mc-50 sm:text-5xl">Wake up, Neo...</h3>
              <p className="bg-[#1e1e1f] px-3 py-1 text-base leading-5 text-mc-300">
                Move the cursor to stir the glyphs
              </p>
            </div>
          </GlyphMatrix>
        </div>
      </div>

      {/* Controls: colour swatch tiles (current = green slot), pause, speed group */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-base leading-5 text-mc-300">Color</span>
          <div className="flex gap-2 p-[2px]" role="radiogroup" aria-label="Rain colour">
            {colors.map((c) => (
              <button
                key={c.value}
                type="button"
                role="radio"
                aria-checked={color === c.value}
                onClick={() => setColor(c.value)}
                className={cn(
                  'mc-slot mc-slot-hover relative flex size-11 cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-white',
                  color === c.value && '!bg-[#387e24] !shadow-[inset_0_2px_0_#1d4d13]'
                )}
                title={c.name}
                aria-label={c.name}
              >
                <span className="size-6 shadow-[inset_2px_2px_0_rgb(255_255_255/0.25)]" style={{ backgroundColor: c.value }} />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <button
            type="button"
            onClick={() => setIsPaused(!isPaused)}
            aria-pressed={isPaused}
            className="mc-button flex h-[52px] min-w-[112px] items-center justify-center gap-2 whitespace-nowrap px-[10px] text-base leading-5"
          >
            {isPaused ? <Play className="size-6" /> : <Pause className="size-6" />}
            {isPaused ? 'Resume' : 'Pause'}
          </button>
          <div className="flex flex-col gap-2">
            <span className="text-base leading-5 text-mc-300">Speed</span>
            <div className="flex p-[2px]" role="radiogroup" aria-label="Rain speed">
              {speeds.map((sp, i) => (
                <button
                  key={sp}
                  type="button"
                  role="radio"
                  aria-checked={speed === sp}
                  onClick={() => setSpeed(sp)}
                  className={cn(
                    'mc-button mc-selectable min-w-[56px] px-3 text-base leading-5',
                    i > 0 && '-ml-[2px]',
                    speed === sp ? 'mc-button-current' : 'mc-button-general'
                  )}
                >
                  {sp}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlyphMatrixShowcase;
