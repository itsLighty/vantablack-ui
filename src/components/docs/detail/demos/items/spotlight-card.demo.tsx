import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';
import { Sun } from 'lucide-react';


const { SpotlightCard } = DEMO_COMPONENTS;

export const meta = { id: 'spotlight-card', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([SpotlightCard.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
return (
        <div className="py-8 flex justify-center">
          <SpotlightCard key={demoKey} className="max-w-md w-full p-2">
            <div className="flex items-center gap-2 mb-2">
              <Sun className="size-6 shrink-0 text-mc-50" />
              <h4 className="text-base leading-5 text-mc-50">Spotlight Shader</h4>
            </div>
            <p className="text-base leading-5 text-mc-300 mb-5">
              Pointer-aware block light, spreading one level per cell from the cursor.
            </p>
            <div className="flex items-center justify-between gap-2 mb-2 text-base leading-5">
              <span className="text-mc-300">Light level</span>
              <span className="text-mc-50">15</span>
            </div>
            <div className="mc-progress" role="progressbar" aria-label="Light level" aria-valuemin={0} aria-valuemax={15} aria-valuenow={15}>
              <div className="mc-progress-fill w-full" />
            </div>
          </SpotlightCard>
        </div>
      );
}
