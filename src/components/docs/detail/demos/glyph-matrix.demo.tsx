import React, { useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { DEMO_COMPONENTS } from '../demo-registry';
import { useMotionPaused } from '../../../../lib/motion-pause';
const { GlyphMatrix } = DEMO_COMPONENTS;

/* Radio-group keyboard model: one tab stop per group (the checked radio),
   arrows move to the next / previous radio and select it, wrapping;
   Home / End jump to the first / last. */
function radioKey(e: React.KeyboardEvent, index: number, count: number, choose: (i: number) => void) {
  let next: number;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % count;
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + count) % count;
  else if (e.key === 'Home') next = 0;
  else if (e.key === 'End') next = count - 1;
  else return;
  e.preventDefault();
  choose(next);
}

export const GlyphMatrixShowcase: React.FC = () => {
  const [color, setColor] = useState('#e1be7b');
  const [speed, setSpeed] = useState(1.2);
  const [localPaused, setIsPaused] = useState(false);
  // The site-wide Pause animations setting (or reduced motion) also holds it.
  const motionPaused = useMotionPaused();
  const isPaused = localPaused || motionPaused;

  // Ore pastels (text-on-dark colours).
  const colors = [
    { name: 'Gold', value: '#e1be7b' },
    { name: 'Green', value: '#9ddf77' },
    { name: 'Turquoise', value: '#89ffe1' },
    { name: 'Blue', value: '#89afff' },
  ];
  const speeds = [0.8, 1.2, 2.0];
  const colorRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const speedRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const chooseColor = (i: number) => {
    setColor(colors[i].value);
    colorRefs.current[i]?.focus();
  };
  const chooseSpeed = (i: number) => {
    setSpeed(speeds[i]);
    speedRefs.current[i]?.focus();
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 sm:px-0">
      {/* Stage: Ore popup frame around the #120c10 canvas */}
      <div className="mc-popup !border-[4px]">
        <div className="relative h-[380px] w-full overflow-hidden bg-[#120c10] sm:h-[440px]">
          <GlyphMatrix
            color={color}
            headColor="#fbf9de"
            speed={speed}
            paused={isPaused}
            interactive={true}
            className="absolute inset-0 h-full w-full"
          >
            <div className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-center gap-4 px-4 text-center">
              <h3 className="bg-[#120c10] px-3 text-2xl font-normal text-mc-50 sm:text-5xl">Wake up, Neo...</h3>
              <p className="bg-[#120c10] px-3 py-1 text-base leading-5 text-mc-300">
                Move the cursor to stir the glyphs
              </p>
            </div>
          </GlyphMatrix>
        </div>
      </div>

      {/* Controls: colour swatch tiles (current = gold slot), pause, speed group */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-base leading-5 text-mc-300">Color</span>
          <div className="flex gap-2 p-[2px]" role="radiogroup" aria-label="Rain colour">
            {colors.map((c, i) => (
              <button
                key={c.value}
                ref={(el) => {
                  colorRefs.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={color === c.value}
                tabIndex={color === c.value ? 0 : -1}
                onClick={() => setColor(c.value)}
                onKeyDown={(e) => radioKey(e, i, colors.length, chooseColor)}
                className={cn(
                  'mc-slot mc-slot-hover relative flex size-11 cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50',
                  color === c.value && '!bg-[#e1be7b] !shadow-[inset_0_2px_0_#8a6a36]'
                )}
                title={c.name}
                aria-label={c.name}
              >
                <span className="size-6 border-2 border-mc-900 shadow-[inset_2px_2px_0_rgb(255_255_255/0.25)]" style={{ backgroundColor: c.value }} />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <button
            type="button"
            onClick={() => setIsPaused(!localPaused)}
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
                  ref={(el) => {
                    speedRefs.current[i] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={speed === sp}
                  tabIndex={speed === sp ? 0 : -1}
                  onClick={() => setSpeed(sp)}
                  onKeyDown={(e) => radioKey(e, i, speeds.length, chooseSpeed)}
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
