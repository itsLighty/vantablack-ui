import type { VantablackComponentMeta } from '../../types/component';

const meta: VantablackComponentMeta = {
  title: 'Dot Field',
  description: 'High-performance lightweight static Canvas dot matrix background with dynamic gradient coloring and responsive density scaling.',
  category: 'Motion',
  tagline: 'Lightweight static Canvas particle matrix background',
  badges: ['HTML5 Canvas', 'Static Visual', 'Zero Overhead'],
  createdAt: '2026-08-08',
  features: [
    'Hardware-accelerated HTML5 Canvas rendering',
    'Zero CPU overhead — renders once and updates only on resize',
    'Two colours blended with a 4×4 ordered (Bayer) pixel dither, square dots on the 2px grid',
    'Responsive ResizeObserver layout support',
  ],
  props: [
    { name: 'dotRadius', type: 'number', default: '1.5', description: 'Dot size in px, snapped to the 2px grid (min 2)' },
    { name: 'dotSpacing', type: 'number', default: '14', description: 'Spacing between adjacent dots in the grid (px)' },
    { name: 'gradientFrom', type: 'string', default: "'#4d3b45'", description: 'Start colour (dithered towards gradientTo)' },
    { name: 'gradientTo', type: 'string', default: "'#2a1d24'", description: 'End colour' },
    { name: 'className', type: 'string', default: "''", description: 'Optional container CSS class' },
  ],
  accessibility: [
    'Canvas decorative element',
    'Aria-hidden/pointer-events safe layer',
  ],
  usageCode: `import { DotField } from "@/components/ui/dot-field";

export function Demo() {
  return (
    <div className="relative w-full h-[300px] overflow-hidden rounded-none bg-mc-900">
      <DotField
        dotRadius={1.5}
        dotSpacing={14}
        gradientFrom="rgba(225, 190, 123, 0.35)"
        gradientTo="rgba(190, 154, 110, 0.25)"
      />
    </div>
  );
}`,
};

export default meta;
