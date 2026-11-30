import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { GlassNavbar } = DEMO_COMPONENTS;

export const meta = { id: 'glass-navbar', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([GlassNavbar.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
return (
        <div className="py-6 w-full space-y-4">
          <div className="mc-list overflow-hidden py-6">
            <div className="relative">
              <GlassNavbar
                key={demoKey}
                variant="floating"
                sticky={false}
                items={[
                  { label: 'Platform', href: '#platform' },
                  { label: 'Components', href: '#components', badge: 'New' },
                  { label: 'Showcase', href: '#showcase' },
                  { label: 'Docs', href: '#docs' },
                ]}
                cta={
                  <button
                    type="button"
                    className="mc-button mc-button-colored h-[52px] whitespace-nowrap px-4 text-base leading-5"
                  >
                    Deploy Now
                  </button>
                }
              />
            </div>
          </div>
        </div>
      );
}
