import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { StretchSwitch } = DEMO_COMPONENTS;

export const meta = { id: 'stretch-switch', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([StretchSwitch.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  void props;
return (
        <div className="py-12 flex justify-center px-4">
          <div className="flex w-full max-w-sm flex-col gap-4">
            <StretchSwitch className="w-full" defaultChecked label="Reduce motion" description="Disable spring animations" />
            <StretchSwitch className="w-full" label="Dark mode" description="Toggle dark theme" />
          </div>
        </div>
      );
}
