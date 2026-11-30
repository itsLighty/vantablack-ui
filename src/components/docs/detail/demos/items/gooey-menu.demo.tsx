import { ChevronDown, UserRound } from 'lucide-react';
import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { GooeyMenu } = DEMO_COMPONENTS;

export const meta = { id: 'gooey-menu', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([GooeyMenu.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  const profileOptions = ['Profile', 'Settings', 'Privacy and Security', 'Notifications', 'Log out'];
  // Destructive entry in the Ore red pastel.
  const optionClassName = (option: string) => (option === 'Log out' ? '!text-mc-red' : undefined);

  return (
    <div className="flex flex-wrap items-start justify-center gap-x-6 gap-y-8 px-2 py-10">
      <section className="w-[300px] max-w-full" data-testid="gooey-menu-default-demo">
        <GooeyMenu key={`default-${demoKey}`} />
      </section>

      <section className="w-[280px]" data-testid="gooey-menu-profile-demo">
        <div className="min-h-[380px]">
          <GooeyMenu
            key={`profile-${demoKey}`}
            width={280}
            options={profileOptions}
            optionClassName={optionClassName}
            triggerLabel="Open profile menu"
            menuTitle="Profile"
            triggerClassName="mc-button justify-center"
            triggerStyle={{ width: 52, height: 52, padding: 0 }}
            trigger={
              <span aria-hidden="true" className="flex size-4 items-center justify-center">
                <UserRound className="size-4" />
              </span>
            }
          />
        </div>
      </section>

      <section className="w-[280px]" data-testid="gooey-menu-compact-demo">
        <div className="flex min-h-[380px] justify-end">
          <GooeyMenu
            key={`compact-${demoKey}`}
            width={280}
            align="end"
            options={profileOptions}
            optionClassName={optionClassName}
            triggerLabel="Open account menu"
            menuTitle="My account"
            triggerClassName="mc-button mc-button-general"
            triggerStyle={{ width: 200, height: 52, padding: '0 12px' }}
            trigger={
              <span className="flex w-full items-center justify-between gap-2 whitespace-nowrap text-base leading-5">
                <UserRound className="size-4" aria-hidden="true" />
                My account
                <ChevronDown className="size-4" aria-hidden="true" />
              </span>
            }
          />
        </div>
      </section>
    </div>
  );
}
