import { useRef, useEffect } from 'react';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof el.scrollTo !== 'function') return;
    if (isHovered) {
      el.scrollTo({ top: 100, behavior: 'smooth' });
    } else {
      el.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [isHovered]);

  return (
    <div
      ref={scrollRef}
      className="w-full h-full min-h-[260px] sm:min-h-[300px] overflow-y-auto bg-transparent p-4 select-none relative scrollbar-none flex flex-col justify-center"
    >
      <div className="space-y-2 pb-2">
        <div className="sticky top-0 z-10 border-2 border-mc-900 bg-mc-750">
          <div className="mc-popup-header flex h-9 min-h-0 items-center justify-between gap-2 px-[14px]">
            <span className="truncate text-base text-mc-50">01. Architecture</span>
            <span className="shrink-0 text-base text-mc-200">Sticky</span>
          </div>
          <p className="truncate px-3 py-2 text-base text-mc-300">High-Speed Engine</p>
        </div>
        <div className="sticky top-2 z-20 border-2 border-mc-900 bg-mc-750">
          <div className="mc-popup-header flex h-9 min-h-0 items-center justify-between gap-2 px-[14px]">
            <span className="truncate text-base text-mc-50">02. Design</span>
            <span className="shrink-0 text-base text-mc-200">Layered</span>
          </div>
          <p className="truncate px-3 py-2 text-base text-mc-300">Pixel Grid</p>
        </div>
        <div className="sticky top-4 z-30 border-2 border-mc-900 bg-mc-750">
          <div className="mc-popup-header flex h-9 min-h-0 items-center justify-between gap-2 px-[14px]">
            <span className="truncate text-base text-mc-50">03. Production</span>
            <span className="shrink-0 text-base text-mc-200">Static</span>
          </div>
          <p className="truncate px-3 py-2 text-base text-mc-300">Zero Distortion</p>
        </div>
      </div>
    </div>
  );
}
