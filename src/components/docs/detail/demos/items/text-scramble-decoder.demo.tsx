import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { TextScrambleDecoder } = DEMO_COMPONENTS;

export const meta = { id: 'text-scramble-decoder', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([TextScrambleDecoder.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
return (
        <div className="py-12 px-4 flex flex-col items-center gap-4">
          <TextScrambleDecoder key={demoKey} text="VANTABLACK.REGISTRY.SYNCED" trigger="manual" duration={1000} />
          <p className="text-base text-mc-300 text-center">Replay the controlled decode sequence.</p>
        </div>
      );
}
