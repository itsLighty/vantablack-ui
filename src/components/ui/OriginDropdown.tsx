'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export type DropdownSide = 'top' | 'right' | 'bottom' | 'left';

export interface OriginDropdownItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  destructive?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface OriginDropdownProps {
  /** Trigger element (rendered as a button by default) */
  trigger?: React.ReactNode;
  /** Items rendered in the menu */
  items?: OriginDropdownItem[];
  /** Pre-built menu content (alternative to items) */
  children?: React.ReactNode;
  /** Side the menu should open from */
  side?: DropdownSide;
  /** Optional controlled open state */
  open?: boolean;
  /** Default open state (uncontrolled) */
  defaultOpen?: boolean;
  /** Open state change callback */
  onOpenChange?: (open: boolean) => void;
  className?: string;
  /** Placeholder trigger content if no trigger provided */
  placeholder?: string;
  /** Title shown in the menu's Ore header strip (defaults to the placeholder) */
  menuTitle?: string;
}

const sideTransform: Record<DropdownSide, { x: number; y: number }> = {
  top: { x: 0, y: 8 },
  bottom: { x: 0, y: -8 },
  left: { x: 8, y: 0 },
  right: { x: -8, y: 0 },
};

const sideStyles: Record<DropdownSide, string> = {
  top: 'bottom-full left-0 mb-[8px]',
  bottom: 'top-full left-0 mt-[8px]',
  left: 'right-full top-0 mr-[8px]',
  right: 'left-full top-0 ml-[8px]',
};

const sideOrigin: Record<DropdownSide, string> = {
  top: 'origin-bottom-left',
  bottom: 'origin-top-left',
  left: 'origin-right-top',
  right: 'origin-left-top',
};

/**
 * OriginDropdown — Origin-aware expansion rather than simply appearing.
 * The menu materializes from the chosen side with an outward -> inward
 * translation, so the perceived origin is the edge of the trigger closest to
 * the menu. (Minecraft edition: the popup sprite is never scaled; it slides in
 * whole GUI pixels.)
 */
export const OriginDropdown: React.FC<OriginDropdownProps> = ({
  trigger,
  items,
  children,
  side = 'bottom',
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  placeholder = 'Open menu',
  menuTitle,
}) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const rootRef = useRef<HTMLDivElement>(null);

  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const offsetT = sideTransform[side];

  return (
    <div ref={rootRef} className={cn('relative inline-block', className)}>
      {/* Ore dropdown trigger: General (light stone) button, label left,
          chevron right. */}
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cn(
          'mc-button mc-button-general inline-flex h-[52px] min-w-[200px] items-center justify-between gap-[12px] px-[16px] text-base leading-[20px] whitespace-nowrap',
          open && 'mc-button-highlighted'
        )}
      >
        {trigger ?? <span>{placeholder}</span>}
        {/* Pixel art never rotates: the chevron swaps direction instead. */}
        <span className="flex size-4 shrink-0 items-center justify-center" aria-hidden>
          {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={menuTitle ?? placeholder}
            initial={{
              opacity: 0,
              x: offsetT.x,
              y: offsetT.y,
            }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{
              opacity: 0,
              x: offsetT.x / 2,
              y: offsetT.y / 2,
            }}
            transition={motionTransitions.springSnappy}
            className={cn(
              // Ore menu popup (OreDropdown): popup frame, centred title strip
              // with the seamless close, then joined OreMenuButton rows.
              'mc-popup-frame absolute z-50 w-max min-w-[260px] max-w-[calc(100vw-2rem)] shadow-[4px_4px_0_0_rgb(10_7_9/0.5)]',
              sideStyles[side],
              sideOrigin[side]
            )}
          >
            <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px]">
              <span className="min-w-0 flex-auto truncate text-center text-base leading-[20px]">{menuTitle ?? placeholder}</span>
              <span className="inline-flex shrink-0 items-center gap-[8px]">
                <button type="button" aria-label="Close menu" className="mc-cross-button" onClick={() => setOpen(false)} />
              </span>
            </div>
            {children ? (
              <div className="p-[20px]">{children}</div>
            ) : (
              <div className="flex flex-col">
                {items?.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      disabled={item.disabled}
                      onClick={() => {
                        if (item.disabled) return;
                        item.onSelect?.();
                        setOpen(false);
                      }}
                      className={cn(
                        // OreMenuButton: 1u gutter + 1u frame around content (8px/10px, min 48px)
                        'mc-menu-row relative flex min-h-[52px] w-full items-center gap-[12px] px-[14px] py-[12px] text-left text-base leading-[20px] whitespace-nowrap',
                        item.destructive ? 'text-mc-red' : 'text-mc-50'
                      )}
                    >
                      {item.icon && <span className="flex size-4 shrink-0 items-center justify-center [&>svg]:size-4">{item.icon}</span>}
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate">{item.label}</span>
                        {item.description && <span className="truncate text-mc-300">{item.description}</span>}
                      </span>
                    </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
