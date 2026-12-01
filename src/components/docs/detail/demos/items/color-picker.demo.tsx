import type { DemoProps } from '../../demo-types';
import { INLINE_DEMO_COMPONENTS } from '../../inline-demo-registry';

const { ColorPickerShowcase } = INLINE_DEMO_COMPONENTS;

export const meta = { id: 'color-picker', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([INLINE_DEMO_COMPONENTS.ColorPickerShowcase.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  return <ColorPickerShowcase key={demoKey} />;
}
