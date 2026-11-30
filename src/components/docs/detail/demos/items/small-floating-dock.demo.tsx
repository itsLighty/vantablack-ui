import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';
import { Code2, Terminal, Sparkles, ShieldCheck } from 'lucide-react';


const { SmallFloatingDock } = DEMO_COMPONENTS;

export const meta = { id: 'small-floating-dock', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([SmallFloatingDock.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
return (
        <div className="py-12 flex flex-col items-center justify-center gap-6">
          <div className="mc-list relative w-full max-w-md h-44 border-2 border-mc-950 flex items-start justify-center pt-8 px-4 overflow-hidden transform-gpu">
            <span className="text-base text-mc-300 text-center">Hover proximity to expand actions</span>
            <SmallFloatingDock
              key={demoKey}
              position="bottom-center"
              activeId="1"
              items={[
                { id: '1', label: 'AI Pilot', icon: <Sparkles className="size-6" />, action: () => { } },
                { id: '2', label: 'Terminal', icon: <Terminal className="size-6" />, action: () => { } },
                { id: '3', label: 'Code', icon: <Code2 className="size-6" />, action: () => { } },
                { id: '4', label: 'Security', icon: <ShieldCheck className="size-6" />, action: () => { }, badge: 4 },
              ]}
            />
          </div>
        </div>
      );
}
