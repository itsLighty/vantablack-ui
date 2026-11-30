import { Layers } from 'lucide-react';
import type { DemoProps } from '../../demo-types';
import { StickyPages, type StickyPageItem } from '../../../../ui/StickyPages';

export const meta = { id: 'sticky-pages', aliases: ['stickypages', 'sticky-stacking-pages'] } as const;

export async function preload(): Promise<void> {
  // Self-contained demo: StickyPages is imported directly.
}

interface DemoPage {
  tag: string;
  aside: string;
  title: string;
  body: string;
  bg: string;
}

const DEMO_PAGES: DemoPage[] = [
  {
    tag: '01. Architecture',
    aside: 'Engine Layer',
    title: 'High-Performance Sub-system',
    body: 'Distributed architecture designed for low-latency web interactions with zero layout shifts.',
    bg: 'bg-mc-750',
  },
  {
    tag: '02. Design System',
    aside: 'Visual Tokens',
    title: 'Block-Perfect Pixel Grid',
    body: 'Ore faces, a bitmap font and hard 2px bevels on every surface.',
    bg: 'bg-mc-750',
  },
  {
    tag: '03. Production',
    aside: 'Release Flow',
    title: 'Zero Third-Party Lock-in',
    body: 'Direct code ownership delivered via the shadcn CLI with full typing.',
    bg: 'bg-mc-750',
  },
];

function PageBody({ page }: { page: DemoPage }) {
  return (
    <div className="flex h-full flex-col">
      {/* Ore popup header strip — stays visible as the pages stack */}
      <div className="mc-popup-header flex min-h-[47px] shrink-0 items-center justify-between gap-3 px-[14px]">
        <span className="truncate text-base text-mc-50">{page.tag}</span>
        <span className="hidden shrink-0 text-base text-mc-200 sm:inline">{page.aside}</span>
      </div>
      <div className="flex flex-1 flex-col justify-end p-5">
        <h3 className="text-base font-normal text-mc-50 sm:text-2xl">{page.title}</h3>
        <p className="mt-2 max-w-md text-base text-mc-300">{page.body}</p>
      </div>
    </div>
  );
}

const pages: StickyPageItem[] = DEMO_PAGES.map((page) => ({
  id: page.tag,
  bg: page.bg,
  content: <PageBody page={page} />,
}));

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  return (
    <div key={demoKey} className="flex w-full flex-col gap-4">
      {/* Info strip */}
      <div className="flex min-h-11 flex-col justify-between gap-2 border-2 border-mc-900 bg-mc-750 px-4 py-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-2 text-base text-mc-50">
          <Layers className="size-4 shrink-0" />
          <span>Pure CSS stacking · native browser scrolling</span>
        </div>
        <span className="self-end text-base text-mc-400 sm:self-auto">position: sticky</span>
      </div>

      {/* Scroll container: the game's list background with separators */}
      <div className="w-full">
        <div className="mc-separator-top" />
        <div className="mc-list relative h-[400px] w-full select-none overflow-y-auto p-3 sm:h-[460px] sm:p-4">
          <div className="space-y-4 pb-20">
            <div className="mc-slot flex h-40 flex-col items-center justify-center p-5 text-center sm:h-48">
              <span className="text-base text-mc-400">Scroll Container</span>
              <h3 className="mt-2 text-base font-normal text-mc-50">Scroll down to stack pages</h3>
              <p className="mt-2 max-w-sm text-base text-mc-300">
                Each page locks at the top and stacks over the previous one.
              </p>
            </div>

            <StickyPages pages={pages} pageHeight="280px" topOffset={0} stackOffset={48} />

            <div className="mc-slot flex h-36 flex-col items-center justify-center p-5 text-center sm:h-40">
              <span className="text-base text-mc-50">Natural flow resumes</span>
              <p className="mt-2 text-base text-mc-300">Normal scrolling continues after the stack releases.</p>
            </div>
          </div>
        </div>
        <div className="mc-separator-bottom" />
      </div>
    </div>
  );
}
