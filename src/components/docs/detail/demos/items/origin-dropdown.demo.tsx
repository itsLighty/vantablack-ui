import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { OriginDropdown } = DEMO_COMPONENTS;

export const meta = { id: 'origin-dropdown', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([OriginDropdown.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  void props;
return (
        <div className="flex flex-wrap items-center justify-center gap-[16px] px-4 pt-[140px] pb-[260px]">
          <OriginDropdown
            side="bottom"
            placeholder="Account"
            menuTitle="Account"
            items={[
              { id: 'p', label: 'Profile', description: 'Manage account' },
              { id: 's', label: 'Settings', description: 'App preferences' },
              { id: 'o', label: 'Sign out', destructive: true },
            ]}
          />
          <OriginDropdown
            side="top"
            placeholder="Origin top"
            menuTitle="Placement"
            items={[{ id: 'a', label: 'Above trigger' }]}
          />
        </div>
      );
}
