import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { RevealCard } = DEMO_COMPONENTS;

export const meta = { id: 'reveal-card', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([RevealCard.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
return (
        <div className="py-8 flex justify-center">
          <RevealCard
            key={demoKey}
            revealContent={
              <dl className="space-y-2 text-base leading-5">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-mc-300">Latency</dt>
                  <dd className="text-mc-green">0.12ms</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-mc-300">Region</dt>
                  <dd className="text-mc-50">us-east-1</dd>
                </div>
              </dl>
            }
            className="max-w-sm w-full"
          >
            <h4 className="mb-2 text-base font-normal leading-5 text-mc-50">Interactive 3D Tilt</h4>
            <p className="text-base leading-5 text-mc-300">Hover cursor to rotate perspective and reveal telemetry.</p>
          </RevealCard>
        </div>
      );
}
