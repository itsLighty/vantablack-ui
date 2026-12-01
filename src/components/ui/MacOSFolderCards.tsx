'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Layers, Terminal, Sparkles, Cpu } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface MacOSFolderCardItem {
  id: string;
  title: string;
  description: string;
  meta?: string;
  icon?: React.ReactNode;
}

export interface MacOSFolderCardsProps extends React.HTMLAttributes<HTMLDivElement> {
  folderTitle?: string;
  folderCategory?: string;
  items?: MacOSFolderCardItem[];
  defaultOpen?: boolean;
  isPeeked?: boolean;
}

const defaultItems: MacOSFolderCardItem[] = [
  {
    id: 'sync',
    title: 'Registry Sync',
    description: 'Catalog files react to component source changes.',
    meta: '01',
    icon: <Layers className="size-4 text-mc-50" />,
  },
  {
    id: 'audit',
    title: 'SEO Audit',
    description: 'Generated metadata is verified before release.',
    meta: '02',
    icon: <Sparkles className="size-4 text-mc-50" />,
  },
  {
    id: 'ship',
    title: 'Component Ship',
    description: 'Consumers install source-owned UI through shadcn.',
    meta: '03',
    icon: <Terminal className="size-4 text-mc-50" />,
  },
  {
    id: 'engine',
    title: 'Motion Engine',
    description: 'Physics-calibrated spring tokens with zero jitter.',
    meta: '04',
    icon: <Cpu className="size-4 text-mc-50" />,
  },
];

/** Round Framer's translate to the 2px Ore grid so pixel edges never blur. */
const snapPx = (v: unknown) => Math.round(parseFloat(String(v ?? 0)) / 2) * 2 || 0;
const snapTransform = ({ x, y }: { x?: unknown; y?: unknown }) =>
  `translate(${snapPx(x)}px, ${snapPx(y)}px)`;

export const MacOSFolderCards: React.FC<MacOSFolderCardsProps> = ({
  folderTitle = 'Components',
  items = defaultItems,
  defaultOpen = false,
  isPeeked,
  className,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [internalHover, setInternalHover] = useState(false);
  const reducedMotion = useReducedMotion();

  const isHovered = isPeeked !== undefined ? isPeeked : internalHover;
  const peek = isHovered && !reducedMotion;

  const toggleFolder = () => setIsOpen((prev) => !prev);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleFolder();
    } else if (e.key === 'Escape' && isOpen) {
      setIsOpen(false);
    }
  };

  // Up to three cards peek out of the pocket, front card first.
  const peekCards = items.slice(0, 3);
  const peekOffsets = [
    // Resting slivers stay below the label line; peeking cards clear a full
    // 28px header strip so every label is readable.
    { rest: 0, y: -10, x: 0, inset: 0 },
    { rest: -4, y: -40, x: -6, inset: 6 },
    { rest: -8, y: -70, x: 8, inset: 12 },
  ];

  return (
    <div
      className={cn(
        'relative w-full max-w-3xl mx-auto select-none flex flex-col items-center justify-center min-h-[220px]',
        className
      )}
      {...props}
    >
      <AnimatePresence mode="wait">
        {!isOpen ? (
          /* ========================================================== */
          /* 1. ORE FOLDER: stacked popups peeking out of a dark pocket */
          /* ========================================================== */
          <motion.div
            key="white-folder-icon"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={motionTransitions.springGentle}
            onMouseEnter={() => setInternalHover(true)}
            onMouseLeave={() => setInternalHover(false)}
            onClick={toggleFolder}
            onKeyDown={handleKeyDown}
            tabIndex={0}
            role="button"
            aria-expanded={false}
            aria-label={`${folderTitle} folder. Click to reveal cards.`}
            className="group flex flex-col items-center gap-4 cursor-pointer outline-none p-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50"
          >
            <motion.div
              animate={peek ? { y: -6 } : { y: 0 }}
              transformTemplate={snapTransform}
              transition={motionTransitions.springSnappy}
              className="relative h-40 w-56 select-none"
            >
              {/* Back of the folder = one Ore popup: #2a1d24 body in a 1-unit
                  frame, a #4d3b45 header strip across its top, and the tab is
                  that strip continuing up (no outline between tab and body). */}
              <div className="mc-popup-frame absolute inset-x-0 bottom-0 top-[24px]" />
              <div className="mc-popup-header absolute left-[2px] right-[2px] top-[26px] h-[22px] min-h-0" />
              <div className="absolute left-0 top-0 h-[26px] w-24 border-2 border-b-0 border-[#120c10] bg-[#4d3b45] shadow-[inset_2px_2px_0_rgb(255_255_255/0.2)]" />
              {/* bridge: the tab face runs over the body's top edge into the strip */}
              <div className="absolute left-[2px] top-[24px] h-[4px] w-[92px] bg-[#4d3b45] shadow-[inset_2px_0_0_rgb(255_255_255/0.2)]" />

              {/* Peek cards: mini Ore popups (header strip on #2a1d24 body) */}
              <div className="absolute inset-x-3 bottom-3 top-12 pointer-events-none">
                {peekCards
                  .map((item, i) => ({ item, i }))
                  .reverse()
                  .map(({ item, i }) => {
                    const o = peekOffsets[i];
                    return (
                      <motion.div
                        key={item.id}
                        animate={peek ? { y: o.y, x: o.x } : { y: o.rest, x: 0 }}
                        transformTemplate={snapTransform}
                        transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                        className="mc-popup-frame absolute top-0 h-20 flex flex-col"
                        style={{ left: o.inset, right: o.inset }}
                      >
                        <div className="mc-popup-header flex h-[28px] min-h-0 shrink-0 items-center justify-center px-[6px] text-base leading-5">
                          <span className="min-w-0 truncate text-center text-mc-50">{item.title}</span>
                        </div>
                      </motion.div>
                    );
                  })}
              </div>

              {/* Front flap: Ore popup body with a light top bevel */}
              <motion.div
                animate={peek ? { y: 4 } : { y: 0 }}
                transformTemplate={snapTransform}
                transition={{ type: 'spring', stiffness: 350, damping: 24 }}
                className="mc-popup-frame absolute inset-x-0 bottom-0 h-16 shadow-[inset_0_2px_0_rgb(255_255_255/0.2)]"
              />
            </motion.div>

            {/* Folder label (Ore: no underlines; the white focus ring marks focus) */}
            <div className="flex items-center gap-2 text-base text-mc-50">
              <span>{folderTitle}</span>
              <span className="mc-tag">{items.length}</span>
            </div>
          </motion.div>
        ) : (
          /* ========================================================== */
          /* 2. OPENED VIEW: grid of Ore popup cards                    */
          /* ========================================================== */
          <motion.div
            key="minimal-cards-expanded"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transformTemplate={snapTransform}
            transition={motionTransitions.springGentle}
            // One Ore popup: centred title strip (count badge + seamless close)
            // over a #2a1d24 body holding the card popups.
            className="mc-popup-frame w-full"
            onKeyDown={(e) => {
              if (e.key === 'Escape') setIsOpen(false);
            }}
          >
            {/* OrePopupHeader: title centred in the space left of the trailing group */}
            <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px] text-base leading-5">
              <h3 className="min-w-0 flex-[1_0_0] truncate text-center text-base font-normal text-mc-50">{folderTitle}</h3>
              <span className="inline-flex shrink-0 items-center gap-[8px]">
                <span className="mc-popup-badge" aria-label={`${items.length} items`}>{items.length}</span>
                <button type="button" onClick={toggleFolder} className="mc-cross-button" aria-label="Close folder" />
              </span>
            </div>

            {/* Cards grid: each card is an Ore popup (#4d3b45 strip on a #2a1d24 body) */}
            <div className="grid w-full gap-[16px] p-[10px] sm:grid-cols-2 sm:p-[20px]">
              {items.map((item, index) => (
                <motion.article
                  key={item.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={reducedMotion ? false : { opacity: 1, y: 0 }}
                  transformTemplate={snapTransform}
                  transition={{
                    type: 'spring',
                    stiffness: 350,
                    damping: 26,
                    delay: index * 0.03,
                  }}
                  whileHover={reducedMotion ? undefined : { y: -2 }}
                  className="mc-popup-frame flex cursor-pointer flex-col shadow-[4px_4px_0_0_rgb(10_7_9/0.35)]"
                >
                  {/* OrePopupHeader: title centred in the space left of the badge */}
                  <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px]">
                    <h4 className="min-w-0 flex-[1_0_0] truncate text-center text-base font-normal text-mc-50">{item.title}</h4>
                    <span className="inline-flex shrink-0 items-center gap-[8px]">
                      <span className="mc-popup-badge">{item.meta || `0${index + 1}`}</span>
                    </span>
                  </div>
                  {/* body: 16px icon slot, 12px gap, then the text */}
                  <div className="flex items-start gap-[12px] p-[20px] max-sm:p-[16px]">
                    <span className="mt-[2px] flex size-4 shrink-0 items-center justify-center text-mc-50 [&>svg]:size-4">
                      {item.icon || <Layers className="size-4 text-mc-50" />}
                    </span>
                    <p className="min-w-0 text-base text-mc-50">{item.description}</p>
                  </div>
                </motion.article>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Aliases for backwards compatibility
export const VelocityAwareScrollCards = MacOSFolderCards;
export type VelocityAwareScrollCardsProps = MacOSFolderCardsProps;
export type VelocityCardItem = MacOSFolderCardItem;

export default MacOSFolderCards;
