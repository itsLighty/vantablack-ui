import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { DotField } = DEMO_COMPONENTS;

export const meta = { id: 'dot-field', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([DotField.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  void props;
  return (
    // Ore sunken well (#1a1216, 2-unit top shadow, 1-unit outline); one Ore
    // accent dithered into a dark grey.
    <div className="mc-slot relative h-[280px] w-full overflow-hidden">
      <DotField dotRadius={4} dotSpacing={20} gradientFrom="#e1be7b" gradientTo="#4d3b45" className="h-full w-full" />
    </div>
  );
}
