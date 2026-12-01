import type { DemoProps } from '../../demo-types';
import { INLINE_DEMO_COMPONENTS } from '../../inline-demo-registry';

const { VideoPlayerShowcase } = INLINE_DEMO_COMPONENTS;

export const meta = { id: 'video-player', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([INLINE_DEMO_COMPONENTS.VideoPlayerShowcase.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  return <VideoPlayerShowcase key={demoKey} />;
}
