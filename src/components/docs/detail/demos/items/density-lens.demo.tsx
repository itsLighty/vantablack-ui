import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { DensityLens } = DEMO_COMPONENTS;

export const meta = { id: 'density-lens', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([DensityLens.preload()]);
}

const NODES = [
  { id: 'NODE_US_EAST_1', label: 'US-EAST-1' },
  { id: 'NODE_EU_CENTRAL', label: 'EU-CENTRAL' },
  { id: 'NODE_AP_SOUTH', label: 'AP-SOUTH' },
];

export default function ComponentDemo(props: DemoProps) {
  void props;
  return (
    <div className="mx-auto w-full max-w-xl overflow-hidden py-4 sm:py-6">
      <DensityLens lensSize={140} zoomScale={2}>
        {/* Ore popup: #4d3b45 header strip, #2a1d24 body, 20px padding */}
        <div className="mc-popup-frame">
          <div className="mc-popup-header flex min-h-[47px] items-center justify-between gap-2 px-[14px] py-[6px]">
            <h4 className="truncate text-base">Cluster Topology</h4>
            <span className="mc-tag mc-tag-green shrink-0">Healthy</span>
          </div>
          <div className="mc-popup-body space-y-[16px]">
            <p className="text-base break-words text-[#dcd1bc]">
              Hover across this surface to inspect high-density telemetry and node architecture without expanding the
              layout.
            </p>
            <div className="flex flex-wrap gap-[8px] text-base">
              {NODES.map((n) => (
                <span key={n.id} className="mc-tag mc-tag-dark" title={n.id}>
                  {n.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </DensityLens>
    </div>
  );
}
