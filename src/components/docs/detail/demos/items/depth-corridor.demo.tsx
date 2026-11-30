import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { DepthCorridor } = DEMO_COMPONENTS;

export const meta = { id: 'depth-corridor', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([DepthCorridor.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
return (
        <div className="py-6 w-full max-w-xl mx-auto">
          <DepthCorridor
            key={demoKey}
            layers={[
              {
                id: '1',
                title: 'Edge Telemetry Gateway',
                subtitle: 'Real-time routing engine',
                content: <div><span className="text-[#9ddf77]">12.4ms</span> avg latency</div>,
              },
              {
                id: '2',
                title: 'Serverless Worker Pool',
                subtitle: 'Autonomous scaling nodes',
                content: <div><span className="text-[#9ddf77]">128</span> active clusters</div>,
              },
              {
                id: '3',
                title: 'Distributed State Cache',
                subtitle: 'In-memory key-value mesh',
                content: <div><span className="text-[#9ddf77]">99.98%</span> cache hit ratio</div>,
              },
              {
                id: '4',
                title: 'Cold Storage Archive',
                subtitle: 'S3-compatible immutable vault',
                content: <div><span className="text-[#9ddf77]">42.8 TB</span> encrypted data</div>,
              },
            ]}
          />
        </div>
      );
}
