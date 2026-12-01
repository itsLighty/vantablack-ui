import React, { useState } from 'react';
import { Home } from 'lucide-react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { Breadcrumb } = DEMO_COMPONENTS;

export const BreadcrumbDemo: React.FC = () => {
  const [sep, setSep] = useState<'chevron' | 'slash'>('chevron');
  const items = [
    { label: 'Home', href: '#', icon: <Home className="size-4" /> },
    { label: 'Components', href: '#' },
    { label: 'Navigation', href: '#' },
    { label: 'Vantablack UI', href: '#' },
    { label: 'Breadcrumb' },
  ];

  return (
    <div className="flex flex-col items-center justify-center gap-6 p-4 w-full max-w-xl">
      {/* Ore selectable buttons: one joined group, the current choice sunk + gold. */}
      <div className="flex flex-col items-center gap-2">
        <span id="bc-sep-label" className="text-base text-[#dcd1bc]">Separator</span>
        <div role="radiogroup" aria-labelledby="bc-sep-label" className="flex">
          {(['chevron', 'slash'] as const).map((v, i) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={sep === v}
              onClick={() => setSep(v)}
              className={`mc-button mc-selectable w-[140px] px-[10px] text-base ${sep === v ? 'mc-button-current' : 'mc-button-general'} ${i > 0 ? '-ml-[2px]' : ''}`}
            >
              {v === 'chevron' ? 'Chevron' : 'Slash'}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full flex justify-center mc-popup-frame px-3 py-2 overflow-x-auto">
        <Breadcrumb items={items} separator={sep} maxItems={4} />
      </div>
    </div>
  );
};

export default BreadcrumbDemo;
