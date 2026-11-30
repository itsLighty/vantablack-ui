import { Settings, User } from 'lucide-react';
import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { DirectionalTooltip } = DEMO_COMPONENTS;

export const meta = { id: 'directional-tooltip', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([DirectionalTooltip.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  void props;
  return (
    <div className="flex w-full flex-col items-center justify-center gap-[24px] py-12">
      <DirectionalTooltip side="top" content="Save your changes">
        <button className="mc-button mc-button-colored h-[52px] px-[20px] text-base">Save</button>
      </DirectionalTooltip>
      <div className="flex gap-[24px]">
        <DirectionalTooltip side="left" content="Profile">
          <button aria-label="Profile" className="mc-button grid size-[52px] place-items-center">
            <User className="size-4" />
          </button>
        </DirectionalTooltip>
        <DirectionalTooltip side="right" content="Settings">
          <button aria-label="Settings" className="mc-button grid size-[52px] place-items-center">
            <Settings className="size-4" />
          </button>
        </DirectionalTooltip>
      </div>
      <DirectionalTooltip
        side="bottom"
        content="Long tooltips wrap inside a 320px max width, and the tooltip flips to the other side when it would leave the screen."
      >
        <button className="mc-button mc-button-general h-[52px] px-[20px] text-base">Details</button>
      </DirectionalTooltip>
      {/* At the left edge: "left" has no room, so it flips right */}
      <div className="flex w-full justify-start">
        <DirectionalTooltip side="left" content="No room on the left, so I flip">
          <button className="mc-button h-[52px] px-[20px] text-base">Edge</button>
        </DirectionalTooltip>
      </div>
    </div>
  );
}
