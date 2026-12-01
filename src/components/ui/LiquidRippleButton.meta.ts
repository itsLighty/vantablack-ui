import type { VantablackComponentMeta } from '../../types/component';

const meta: VantablackComponentMeta = {
  title: 'Liquid Ripple Button',
  description: 'A tactile button whose pointer-origin ripple and subtle wave layer make press feedback feel fluid.',
  category: 'Buttons',
  tagline: 'Pointer-origin liquid press feedback',
  badges: ['Button', 'Pointer Feedback', 'Reduced Motion'],
  createdAt: '2026-08-28',
  features: [
    'Ripple originates from the actual press point',
    'Stepped pixel water (2px steps) in an inset strip along the bottom of the Ore face, clear of the frame',
    'Secondary = grey water on the dark Ore face; primary = Ore green water (the one accent)',
  ],
  props: [
    { name: 'children', type: 'ReactNode', default: "'Run interaction'", description: 'Button content' },
    { name: 'variant', type: "'primary' | 'secondary'", default: "'primary'", description: 'Visual style variant' },
  ],
  accessibility: [
    'Uses a semantic button and preserves native keyboard activation',
    'Reduced motion removes ripple and wave animation while retaining press state',
  ],
  usageCode: `import { LiquidRippleButton } from "@/components/ui/liquid-ripple-button";

export function Demo() {
  return <LiquidRippleButton variant="secondary">Generate preview</LiquidRippleButton>;
}`,
};

export default meta;
