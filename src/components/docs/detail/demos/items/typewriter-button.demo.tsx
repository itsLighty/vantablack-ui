import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { TypewriterButton } = DEMO_COMPONENTS;

export const meta = { id: 'typewriter-button', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([TypewriterButton.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
return (
        <div className="py-12 px-4 flex flex-col items-center justify-center gap-6">
          <div className="mc-popup flex flex-wrap items-center justify-center gap-2 p-2 max-w-full">
            <TypewriterButton
              key={demoKey}
              soundEnabled
              variant="primary"
              charDuration={65}
            >
              npx vantablack add button
            </TypewriterButton>
            <TypewriterButton
              key={`${demoKey}-sec`}
              soundEnabled
              variant="secondary"
              charDuration={50}
            >
              git push origin main
            </TypewriterButton>
          </div>
          <p className="px-4 text-center text-base text-mc-300">Click a button to replay the typewriter reveal with Web Audio clicks</p>
        </div>
      );
}
