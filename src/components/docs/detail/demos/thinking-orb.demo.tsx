import React, { useState, useEffect } from 'react';
import { cn } from '../../../../lib/utils';
import { useTheme } from '../../../../lib/theme/useTheme';
import type { ThinkingOrbState } from '../../../ui/ThinkingOrb';
import { DEMO_COMPONENTS } from '../demo-registry';
import { useMotionPaused } from '../../../../lib/motion-pause';
const { ThinkingOrb } = DEMO_COMPONENTS;

export const ThinkingOrbDemo: React.FC = () => {
  const { theme } = useTheme();
  const [orbState, setOrbState] = useState<ThinkingOrbState>('working');
  const [orbSize, setOrbSize] = useState<number>(80);
  const [orbSpeed, setOrbSpeed] = useState<number>(1);
  const [localPaused, setIsPaused] = useState<boolean>(false);
  // The site-wide Pause animations setting (or reduced motion) also holds it.
  const motionPaused = useMotionPaused();
  const isPaused = localPaused || motionPaused;
  const [isDark, setIsDark] = useState<boolean>(theme === 'dark');

  useEffect(() => {
    setIsDark(theme === 'dark');
  }, [theme]);

  const states: ThinkingOrbState[] = [
    'working',
    'searching',
    'solving',
    'listening',
    'connecting',
    'weaving',
    'composing',
    'breathing',
    'shaping',
  ];

  const sizes = [40, 64, 80, 110];
  const speeds = [0.5, 1, 1.5, 2];
  const cycle = <T,>(list: T[], value: T) => list[(list.indexOf(value) + 1) % list.length];

  // Ore buttons: 52px tall, 8px gaps. The cognitive states are an Ore
  // selectable group: light stone options fused by 2px, the current one
  // sunk gold (mc-button-current).
  const optionButton = 'mc-button h-[52px] w-full px-1 sm:px-[10px] text-base truncate whitespace-nowrap';

  return (
    <div className="w-full flex flex-col items-center justify-center gap-6 py-6 px-1 sm:px-4 select-none">
      {/* Stage: sunken Ore well (dark) or light stone panel (light) */}
      <div
        className={cn(
          'w-full max-w-lg min-h-[260px] flex flex-col items-center justify-center p-8',
          isDark ? 'mc-slot' : 'mc-panel'
        )}
      >
        <ThinkingOrb
          state={orbState}
          size={orbSize}
          speed={orbSpeed}
          dark={isDark}
          paused={isPaused}
        />
        <div className="mt-6 flex items-center gap-2">
          {/* Ore tag */}
          <span
            className={cn(
              'flex min-h-7 items-center whitespace-nowrap px-2 text-base border-2 border-mc-900',
              isDark ? 'bg-mc-700 text-mc-300' : 'bg-mc-300 text-mc-panel-text'
            )}
          >
            <span>
              state: <span className={isDark ? 'text-mc-50' : 'text-mc-panel-text'}>{orbState}</span> · {orbSize}px · {orbSpeed}x
            </span>
          </span>
        </div>
      </div>

      {/* Controls: Ore popup with header strips */}
      <div className="w-full max-w-lg flex flex-col bg-mc-750 shadow-[0_0_0_2px_#120c10]">
        <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] text-base">
          Cognitive State
        </div>
        <div role="radiogroup" aria-label="Cognitive state" className="grid grid-cols-2 sm:grid-cols-3 gap-y-2 pt-3 pl-3 pr-[14px] pb-3 sm:pt-5 sm:pl-5 sm:pr-[22px] sm:pb-5">
          {states.map((s) => {
            const selected = orbState === s;
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setOrbState(s)}
                className={cn(
                  optionButton,
                  'mc-selectable h-[54px]',
                  // fuse outlines both ways (the extra 2px is in the padding)
                  'w-[calc(100%+2px)] capitalize',
                  selected ? 'mc-button-current z-[1]' : 'mc-button-general'
                )}
              >
                {s}
              </button>
            );
          })}
        </div>

        <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] text-base">
          Options
        </div>
        {/* Cycling option buttons, like "FOV: Normal" in the Options screen */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 sm:p-5">
          <button type="button" className={optionButton} onClick={() => setOrbSize(cycle(sizes, orbSize))}>
            Size: {orbSize}px
          </button>
          <button type="button" className={optionButton} onClick={() => setOrbSpeed(cycle(speeds, orbSpeed))}>
            Speed: {orbSpeed}x
          </button>
          <button type="button" className={optionButton} onClick={() => setIsDark(!isDark)}>
            Theme: {isDark ? 'Dark' : 'Light'}
          </button>
          <button
            type="button"
            aria-pressed={isPaused}
            className={optionButton}
            onClick={() => setIsPaused(!localPaused)}
          >
            Playback: {isPaused ? 'Paused' : 'Playing'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ThinkingOrbDemo;
