import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { MorphingDialog } = DEMO_COMPONENTS;

export const meta = { id: 'morphing-dialog', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([MorphingDialog.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
return (
        <div className="py-10 flex flex-col items-center justify-center gap-4">
          <MorphingDialog
            key={demoKey}
            id="detail-morph"
            title="Authentication Settings"
            subtitle="Configure multi-factor tokens and OAuth2 providers."
            trigger={(open: () => void) => (
              <button
                onClick={open}
                className="mc-button h-[52px] w-[240px] max-w-full px-[10px] text-base leading-[20px] text-mc-50 whitespace-nowrap"
              >
                Open Dialog...
              </button>
            )}
            actions={(close: () => void) => (
              <>
                <button type="button" onClick={close} className="mc-button mc-button-general h-[52px] px-[10px] text-base leading-[20px]">
                  Cancel
                </button>
                <button type="button" onClick={close} className="mc-button mc-button-colored h-[52px] px-[10px] text-base leading-[20px]">
                  Save
                </button>
              </>
            )}
          >
            <p>Continuous layoutId expansion without jarring modal popping.</p>
          </MorphingDialog>
          <p className="px-4 text-center text-base text-mc-300">Click trigger to see smooth shared layout transition</p>
        </div>
      );
}
