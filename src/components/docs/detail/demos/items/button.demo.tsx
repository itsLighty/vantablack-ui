import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { Button } = DEMO_COMPONENTS;

export const meta = { id: 'button', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([Button.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  void props;
return (
        <div className="dark py-6 px-4 w-full space-y-5 max-w-xl mx-auto">
          {/* Ore popup: header strip + 20px body */}
          <div className="mc-popup-frame">
            <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] text-base">Visual Variants</div>
            {/* One green CTA; the rest are dark, stone and meaning colours. */}
            <div className="mc-popup-body flex flex-wrap items-center gap-2">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="gradient">Gradient</Button>
            </div>
          </div>

          <div className="mc-popup-frame">
            <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] text-base">Sizes & Loading</div>
            <div className="mc-popup-body flex flex-wrap items-center gap-2">
              <Button size="sm" variant="default">Small</Button>
              <Button size="md" variant="default">Medium</Button>
              <Button size="lg" variant="default">Large</Button>
              <Button size="md" variant="secondary" isLoading={true} loadingText="Processing">
                Loading
              </Button>
            </div>
          </div>
        </div>
      );
}
