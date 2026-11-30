import { PillNavigation } from '../../../ui/PillNavigation';
import type { PillNavigationItem } from '../../../ui/PillNavigation';
import type { ComponentPreviewProps } from '../types';

// Bento tiles run ~264-400px wide across breakpoints. The bar must fit on one
// row: wide tiles (container >= 344px) show three tabs, narrow ones two.
const PREVIEW_ITEMS: PillNavigationItem[] = [
  { id: 'overview', label: 'Overview' },
  {
    id: 'motion',
    label: 'Motion',
    children: [
      { id: 'springs', label: 'Springs' },
      { id: 'gestures', label: 'Gestures' },
    ],
  },
  {
    id: 'code',
    label: 'Code',
    children: [
      { id: 'react', label: 'React' },
      { id: 'tailwind', label: 'Tailwind' },
    ],
  },
];
const NARROW_ITEMS = PREVIEW_ITEMS.slice(0, 2);

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const active = isHovered ? 'motion' : 'overview';
  return (
    <div className="@container h-52 flex w-full min-w-0 items-center justify-center px-2 py-4">
      <div className="pointer-events-none hidden min-w-0 max-w-full justify-center @min-[344px]:flex">
        <PillNavigation key={`wide-${active}`} items={PREVIEW_ITEMS} defaultValue={active} />
      </div>
      <div className="pointer-events-none flex min-w-0 max-w-full justify-center @min-[344px]:hidden">
        <PillNavigation key={`narrow-${active}`} items={NARROW_ITEMS} defaultValue={active} />
      </div>
    </div>
  );
}
