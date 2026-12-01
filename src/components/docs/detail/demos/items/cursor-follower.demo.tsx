import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { CursorFollower } = DEMO_COMPONENTS;

export const meta = { id: 'cursor-follower', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([CursorFollower.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  void props;
return (
        <div className="flex w-full min-w-0 flex-col items-center justify-center gap-6 px-4 py-12">
          <CursorFollower />
          {/* Ore popup: header strip + body */}
          <div className="mc-popup-frame max-w-md w-full text-center">
            <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] py-[6px] text-base">
              Interactive Follower Stage
            </div>
            <div className="mc-popup-body flex flex-col items-center gap-3">
              <p className="text-base text-[#dcd1bc]">
                Move your pointer across this page: the crosshair follows with spring momentum, and the progress bar fills while it moves.
              </p>
              {/* Ore tags stay one 32px line: one tag per spring value */}
              <div className="flex flex-wrap justify-center gap-2">
                <span className="mc-tag mc-tag-dark text-base">Spring</span>
                <span className="mc-tag mc-tag-dark text-base">Stiffness 450</span>
                <span className="mc-tag mc-tag-dark text-base">Damping 32</span>
              </div>
            </div>
          </div>
        </div>
      );
}
