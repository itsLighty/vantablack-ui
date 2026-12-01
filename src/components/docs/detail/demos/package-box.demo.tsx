import React, { useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { PackageBox } = DEMO_COMPONENTS;

export const PackageBoxDemoShowcase: React.FC = () => {
  const [themeMode, setThemeMode] = useState<'cardboard' | 'stone' | 'dark'>('cardboard');

  const themeColors = {
    cardboard: undefined,
    stone: { box: '#ebe3cb', tape: '#aba092', paper: '#fbf9de', ink: '#1e1418', accent: '#c93636' },
    dark: { box: '#4d3b45', tape: '#aba092', paper: '#2a1d24', ink: '#fbf9de', accent: '#ff8a8a' },
  }[themeMode];

  return (
    <div className="flex flex-col items-center justify-center gap-[16px] p-2 sm:p-4 w-full max-w-xl mx-auto">
      {/* Box colour: Ore selectable button group (one joined row, current = gold) */}
      <div role="radiogroup" aria-label="Box colour" className="flex w-full max-w-[420px]">
        {(['cardboard', 'stone', 'dark'] as const).map((mode, i) => (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={themeMode === mode}
            onClick={() => setThemeMode(mode)}
            className={`mc-button ${i > 0 ? '-ml-[2px]' : ''} mc-selectable min-w-0 flex-1 truncate px-[10px] text-base leading-[20px] ${
              themeMode === mode ? 'mc-button-current z-[1]' : 'mc-button-general'
            }`}
          >
            {mode.charAt(0).toUpperCase() + mode.slice(1)}
          </button>
        ))}
      </div>

      <div className="w-full flex items-center justify-center overflow-hidden">
        <PackageBox
          key={themeMode}
          colors={themeColors}
          maxWidth={440}
        />
      </div>

      <p className="max-w-[440px] text-base leading-[20px] text-[#dcd1bc] text-center px-2">
        Click or tap the box or button to unfold 3D flaps and reveal packing slip. Fully responsive on mobile.
      </p>
    </div>
  );
};

export default PackageBoxDemoShowcase;
