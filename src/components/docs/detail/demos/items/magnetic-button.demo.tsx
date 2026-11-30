import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';
import { Sparkles } from 'lucide-react';


const { MagneticButton } = DEMO_COMPONENTS;

export const meta = { id: 'magnetic-button', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([MagneticButton.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
return (
        <div className="py-12 px-4 w-full flex flex-col items-center justify-center gap-4">
          <MagneticButton key={demoKey} variant="primary" size="lg" strength={0.4}>
            <span>Magnetic Button</span>
            <Sparkles className="size-6 shrink-0 text-mc-50" />
          </MagneticButton>
          <p className="text-base text-mc-300 text-center">Hover cursor around button to test magnetic pull</p>
        </div>
      );
}
