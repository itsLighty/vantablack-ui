import React, { useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { Skeleton, SkeletonText, SkeletonAvatar, SkeletonReveal } = DEMO_COMPONENTS;

export const SkeletonDemo: React.FC = () => {
  const [loading, setLoading] = useState(true);

  return (
    <div className="flex flex-col items-center justify-center gap-6 p-4 w-full max-w-lg">
      <button
        type="button"
        onClick={() => setLoading((l) => !l)}
        className="mc-button h-[52px] min-w-[260px] max-w-full truncate whitespace-nowrap px-3 text-base"
      >
        {loading ? 'Show real content' : 'Simulate loading skeleton'}
      </button>

      <div className="mc-popup w-full p-2" aria-live="polite">
        <SkeletonReveal
          loading={loading}
          skeleton={
            <div className="flex items-center gap-3">
              <SkeletonAvatar size={48} />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-4 w-2/3" />
                <SkeletonText lines={2} />
              </div>
            </div>
          }
        >
          <div className="flex items-center gap-3">
            <div className="mc-slot size-12 shrink-0 flex items-center justify-center text-base text-mc-50">
              EU
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="truncate text-base font-normal leading-5 text-mc-50">Vantablack Studio</h4>
              <p className="truncate text-base leading-5 text-mc-300">Lead Design Engineer, Batch 2</p>
              <p className="truncate text-base leading-5 text-mc-400">Loaded state rises in</p>
            </div>
          </div>
        </SkeletonReveal>
      </div>
    </div>
  );
};

export default SkeletonDemo;
