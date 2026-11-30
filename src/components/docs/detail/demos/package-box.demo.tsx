import React, { useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { PackageBox } = DEMO_COMPONENTS;

export const PackageBoxDemoShowcase: React.FC = () => {
  const [themeMode, setThemeMode] = useState<'cardboard' | 'stone' | 'dark'>('cardboard');

  const themeColors = {
    cardboard: undefined,
    stone: { box: '#d0d1d5', tape: '#8c8d90', paper: '#ffffff', ink: '#1e1e20', accent: '#ce2727' },
    dark: { box: '#58585a', tape: '#8c8d90', paper: '#373a39', ink: '#ffffff', accent: '#ff8a8a' },
  }[themeMode];

  return (
    <div className="flex flex-col items-center justify-center gap-[16px] p-2 sm:p-4 w-full max-w-xl mx-auto">
      {/* Box colour: Ore selectable button group (one joined row, current = green) */}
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

      <p className="max-w-[440px] text-base leading-[20px] text-[#b1b2b5] text-center px-2">
        Click or tap the box or button to unfold 3D flaps and reveal packing slip. Fully responsive on mobile.
      </p>
    </div>
  );
};

export default PackageBoxDemoShowcase;
