import type { DemoProps } from '../../demo-types';
import { INLINE_DEMO_COMPONENTS } from '../../inline-demo-registry';

const { ScrollbarShowcase } = INLINE_DEMO_COMPONENTS;

export const meta = { id: 'scrollbar', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([INLINE_DEMO_COMPONENTS.ScrollbarShowcase.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  return <ScrollbarShowcase key={demoKey} />;
}
