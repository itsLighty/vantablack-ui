import React, { useState, useEffect, useId } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { AnimatedNumber } = DEMO_COMPONENTS;

// Ore standard button: 52px tall, 10px side padding.
const btn = 'mc-button h-[52px] px-[10px] text-base whitespace-nowrap text-center';

export const AnimatedNumberShowcase: React.FC = () => {
  const [revenue, setRevenue] = useState(12450);
  const [growth, setGrowth] = useState(24.5);
  const [isLiveTicker, setIsLiveTicker] = useState(false);
  const tickerLabelId = useId();

  useEffect(() => {
    if (!isLiveTicker) return;
    const interval = setInterval(() => {
      setRevenue((prev) => prev + Math.floor(Math.random() * 350) + 50);
      setGrowth((prev) => parseFloat((prev + (Math.random() * 0.4 - 0.15)).toFixed(1)));
    }, 1800);
    return () => clearInterval(interval);
  }, [isLiveTicker]);

  return (
    <div className="py-6 w-full max-w-lg mx-auto space-y-5 select-none px-4">
      {/* Hero metric: Ore popup body, 32/48px Minecraft Ten figure */}
      <div className="mc-popup p-2 sm:p-4 text-center space-y-2">
        <span className="block text-base text-mc-300">Live Production ARR</span>
        <div className="text-2xl sm:text-5xl font-normal text-mc-50 flex items-center justify-center">
          <AnimatedNumber value={revenue} prefix="$" useGrouping />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-2 text-base text-mc-green">
          <span className="inline-flex items-baseline">
            <span>+</span>
            <AnimatedNumber value={growth} suffix="%" decimals={1} className="text-mc-green" />
          </span>
          <span className="text-mc-300">annualized expansion</span>
        </div>
      </div>

      {/* Controls: Ore popup with header strip */}
      <div className="mc-popup-frame">
        <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] text-base">Live Playground</div>
        <div className="mc-popup-body space-y-4">
          <div className="flex min-h-11 items-center justify-between gap-3 text-base">
            <span id={tickerLabelId} className="text-mc-50">Live ticker</span>
            <button
              type="button"
              role="switch"
              aria-checked={isLiveTicker}
              aria-labelledby={tickerLabelId}
              onClick={() => setIsLiveTicker(!isLiveTicker)}
              className="mc-switch"
            >
              <span className="mc-switch-handle" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 [&>button]:sm:grow">
            <button type="button" onClick={() => setRevenue((prev) => prev + 1000)} className={btn}>
              +$1,000
            </button>
            <button type="button" onClick={() => setRevenue((prev) => Math.max(100, prev - 500))} className={btn}>
              -$500
            </button>
            <button type="button" onClick={() => setRevenue(Math.floor(Math.random() * 88000) + 12000)} className={btn}>
              Randomize
            </button>
            <button
              type="button"
              onClick={() => {
                setRevenue(12450);
                setGrowth(24.5);
              }}
              className={`${btn} mc-button-general`}
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimatedNumberShowcase;
