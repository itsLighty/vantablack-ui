import React, { useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
import { MINECRAFT_DYE_COLORS, VANTABLACK_PALETTE_COLORS, readableTextOn } from '../../../ui/ColorPicker';

const { ColorPicker } = DEMO_COMPONENTS;

const PRESETS = [...VANTABLACK_PALETTE_COLORS, ...MINECRAFT_DYE_COLORS];

export const ColorPickerShowcase: React.FC = () => {
  const [accent, setAccent] = useState('#e1be7b');
  const ink = readableTextOn(accent);
  const solid = accent.slice(0, 7);

  const accentButton = {
    '--ore-v-bg': solid,
    '--ore-v-bg-h': `color-mix(in srgb, ${solid} 82%, #fbf9de)`,
    '--ore-v-bg-p': `color-mix(in srgb, ${solid} 80%, #120c10)`,
    '--ore-v-st': `color-mix(in srgb, ${solid} 78%, #120c10)`,
    '--ore-v-st-h': `color-mix(in srgb, ${solid} 88%, #120c10)`,
    '--ore-v-sh': `color-mix(in srgb, ${solid} 55%, #120c10)`,
    '--ore-v-tx': ink,
  } as React.CSSProperties;

  return (
    <div className="mx-auto grid w-full max-w-[860px] grid-cols-1 items-start gap-8 px-4 py-8 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <ColorPicker value={accent} onChange={(hex: string) => setAccent(hex)} presets={PRESETS} label="Accent colour" />

      {/* sample Ore card using the accent */}
      <section className="mc-popup-frame min-w-0" aria-label="Accent preview">
        <div
          className="flex min-h-[47px] items-center justify-between gap-2 px-4"
          style={{ background: solid, color: ink, boxShadow: 'inset 0 -2px 0 rgb(18 12 16 / 0.35), inset 2px 2px 0 rgb(255 255 255 / 0.25)' }}
        >
          <h3 className="text-base leading-5" style={{ color: ink }}>
            Realm settings
          </h3>
          <span className="font-mono text-base leading-5">{solid.toUpperCase()}</span>
        </div>
        <div className="mc-popup-body flex flex-col gap-4">
          <p className="text-base leading-5 text-[#dcd1bc]">
            Pick an accent for the header, the primary button and the progress bar. Text on the accent switches between ivory and dark to stay readable.
          </p>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between gap-2 text-base leading-5">
              <span className="text-[#fbf9de]">World upload</span>
              <span className="text-[#dcd1bc]">68%</span>
            </div>
            <div className="mc-progress">
              <div className="mc-progress-fill" style={{ width: '68%', '--pb-fill': solid } as React.CSSProperties} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="mc-button px-4 text-base leading-5" style={accentButton}>
              Play realm
            </button>
            <button type="button" className="mc-button mc-button-general px-4 text-base leading-5">
              Cancel
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ColorPickerShowcase;
