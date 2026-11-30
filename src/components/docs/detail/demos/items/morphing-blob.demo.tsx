import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { MorphingBlob } = DEMO_COMPONENTS;

export const meta = { id: 'morphing-blob', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([MorphingBlob.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  void props;
return (
        <div className="flex items-center justify-center h-[400px] w-full overflow-hidden">
          {/* Drawn 1:1 in GUI pixels, so phones get a smaller blob instead of a scaled one */}
          <div className="hidden sm:block">
            <MorphingBlob speed={10} baseRadius={180} points={18} />
          </div>
          <div className="sm:hidden">
            <MorphingBlob speed={10} baseRadius={124} points={18} width={300} height={300} />
          </div>
        </div>
      );
}
