import type { VantablackComponentMeta } from '../../types/component';

const meta: VantablackComponentMeta = {
  title: 'Neon Edge Button',
  description: 'A plain Ore UI button (dark face, 1-unit outline, bevel and extrusion) with a 16px icon slot; the white ring outside the outline is kept for keyboard focus.',
  category: 'Buttons',
  featured: true,
  tagline: 'Plain Ore construction button',
  badges: ['Button', 'Ore UI', 'Accessible'],
  createdAt: '2026-08-28',
  features: [
    'Ore default button: #120c10 outline, light bevel, stroke and 2-unit extrusion',
    'Face sinks into the extrusion on press; hover darkens the face',
    'No edge light or glow: the outer white ring only appears for keyboard focus',
  ],
  props: [
    { name: 'children', type: 'ReactNode', default: "'Deploy preview'", description: 'Button content' },
    { name: 'speed', type: 'number', default: '1', description: 'Kept for API compatibility (no effect in the Ore edition)' },
    { name: 'glow', type: 'boolean', default: 'true', description: 'Kept for API compatibility (no effect in the Ore edition)' },
  ],
  accessibility: [
    'Uses a semantic button and focus-visible ring',
    'No continuous motion, so nothing to reduce',
  ],
  usageCode: `import { NeonEdgeButton } from "@/components/ui/neon-edge-button";

export function Demo() {
  return <NeonEdgeButton>Deploy preview</NeonEdgeButton>;
}`,
};

export default meta;
