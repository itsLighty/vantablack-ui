"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useDragControls, type PanInfo } from "framer-motion";
import { cn } from "../../lib/utils";

function useControllableState<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void
): [T, (next: T) => void] {
  const [internal, setInternal] = React.useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : internal;

  const onChangeRef = React.useRef(onChange);
  React.useEffect(() => {
    onChangeRef.current = onChange;
  });

  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setInternal(next);
      onChangeRef.current?.(next);
    },
    [controlled]
  );

  return [current, set];
}

const spring = { type: "spring", stiffness: 380, damping: 38, mass: 0.9 } as const;

export type SheetSide = "right" | "left" | "top" | "bottom";

const SIDES = {
  right: {
    pos: "inset-y-0 right-0 h-full w-[88vw] max-w-[26rem]",
    from: { x: "100%" },
    to: { x: 0 },
    axis: "x",
    elastic: { left: 0, right: 0.6 },
    dismiss: (i: PanInfo) => i.offset.x > 96 || i.velocity.x > 500,
  },
  left: {
    pos: "inset-y-0 left-0 h-full w-[88vw] max-w-[26rem]",
    from: { x: "-100%" },
    to: { x: 0 },
    axis: "x",
    elastic: { left: 0.6, right: 0 },
    dismiss: (i: PanInfo) => i.offset.x < -96 || i.velocity.x < -500,
  },
  top: {
    pos: "inset-x-0 top-0 mx-auto max-h-[85dvh] w-full max-w-lg",
    from: { y: "-100%" },
    to: { y: 0 },
    axis: "y",
    elastic: { top: 0.6, bottom: 0 },
    dismiss: (i: PanInfo) => i.offset.y < -96 || i.velocity.y < -500,
  },
  bottom: {
    pos: "inset-x-0 bottom-0 mx-auto max-h-[85dvh] w-full max-w-lg",
    from: { y: "100%" },
    to: { y: 0 },
    axis: "y",
    elastic: { top: 0, bottom: 0.6 },
    dismiss: (i: PanInfo) => i.offset.y > 96 || i.velocity.y > 500,
  },
} as const;

/* ───────────── root + context ───────────── */

interface SheetCtx {
  open: boolean;
  setOpen: (open: boolean) => void;
  titleId: string;
  descId: string;
  hasDesc: boolean;
  setHasDesc: (v: boolean) => void;
}
const SheetContext = React.createContext<SheetCtx | null>(null);
function useSheet() {
  const ctx = React.useContext(SheetContext);
  if (!ctx) throw new Error("Sheet parts must be used inside <Sheet>");
  return ctx;
}

export function Sheet({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const [hasDesc, setHasDesc] = React.useState(false);
  const titleId = React.useId();
  const descId = React.useId();
  const value = React.useMemo(
    () => ({ open: isOpen, setOpen, titleId, descId, hasDesc, setHasDesc }),
    [isOpen, setOpen, titleId, descId, hasDesc]
  );
  return <SheetContext.Provider value={value}>{children}</SheetContext.Provider>;
}

/** Unstyled button, bring your own classes. */
export function SheetTrigger({ onClick, ...props }: React.ComponentProps<"button">) {
  const { setOpen } = useSheet();
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      {...props}
      onClick={(e) => {
        onClick?.(e);
        setOpen(true);
      }}
    />
  );
}

export function SheetClose({ onClick, ...props }: React.ComponentProps<"button">) {
  const { setOpen } = useSheet();
  return (
    <button
      type="button"
      {...props}
      onClick={(e) => {
        onClick?.(e);
        setOpen(false);
      }}
    />
  );
}

/* ───────────── content ───────────── */

// SheetContent hands its close button to SheetHeader, which renders it in the
// header row's trailing slot (Ore popup header: title centred in the space
// left of the trailing controls). With no SheetHeader, SheetContent falls back
// to a corner close so the sheet can always be dismissed by pointer.
interface SheetContentCtx {
  showClose: boolean;
  close: () => void;
  registerHeader: () => () => void;
}
const SheetContentContext = React.createContext<SheetContentCtx | null>(null);

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function SheetContent({
  side = "right",
  showClose = true,
  className,
  children,
}: {
  side?: SheetSide;
  showClose?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const { open, setOpen, titleId, descId, hasDesc } = useSheet();
  const cfg = SIDES[side];
  const horizontal = side === "left" || side === "right";
  const panelRef = React.useRef<HTMLDivElement>(null);
  const returnTo = React.useRef<HTMLElement | null>(null);
  const controls = useDragControls();
  const [mounted, setMounted] = React.useState(false);
  const [headers, setHeaders] = React.useState(0);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const close = React.useCallback(() => setOpen(false), [setOpen]);
  const registerHeader = React.useCallback(() => {
    setHeaders((n) => n + 1);
    return () => setHeaders((n) => n - 1);
  }, []);
  const contentCtx = React.useMemo(
    () => ({ showClose, close, registerHeader }),
    [showClose, close, registerHeader]
  );

  // focus in, scroll lock, Esc, focus back out
  React.useEffect(() => {
    if (!open || !mounted) return;
    returnTo.current = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });

    const bar = window.innerWidth - document.documentElement.clientWidth;
    const { overflow, paddingRight } = document.body.style;
    document.body.style.overflow = "hidden";
    if (bar > 0) document.body.style.paddingRight = `${bar}px`;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      document.removeEventListener("keydown", onKey);
      returnTo.current?.focus({ preventScroll: true });
    };
  }, [open, mounted, setOpen]);

  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
      'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
    );
    if (!nodes?.length) {
      e.preventDefault();
      return;
    }
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const el = document.activeElement;
    if (e.shiftKey && (el === first || el === panelRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && el === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!mounted) return null;

  const handle = (
    <div
      onPointerDown={(e) => controls.start(e)}
      className="flex h-6 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
    >
      <span className="h-2 w-16 border-2 border-mc-950 bg-mc-500" />
    </div>
  );

  return createPortal(
    <AnimatePresence>
      {open && (
        <div key="sheet" className="fixed inset-0 z-50">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-mc-950/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={hasDesc ? descId : undefined}
            tabIndex={-1}
            className={cn(
              // Ore popup: #2a1d24 body in a #120c10 outline; SheetHeader is the
              // header strip and SheetFooter the action strip.
              "mc-popup-frame absolute flex flex-col overflow-hidden text-mc-50 outline-none",
              cfg.pos,
              className
            )}
            initial={cfg.from}
            animate={cfg.to}
            exit={cfg.from}
            transition={spring}
            drag={cfg.axis}
            dragControls={controls}
            dragListener={false}
            dragConstraints={{ top: 0, left: 0, right: 0, bottom: 0 }}
            dragElastic={cfg.elastic}
            dragMomentum={false}
            dragTransition={{ bounceStiffness: 700, bounceDamping: 45 }}
            onDragEnd={(_, info) => {
              if (cfg.dismiss(info)) setOpen(false);
            }}
            // left/right: swipe anywhere on touch. top/bottom: grab the handle.
            onPointerDown={horizontal ? (e) => e.pointerType !== "mouse" && controls.start(e) : undefined}
            onKeyDown={trapTab}
            style={horizontal ? { touchAction: "pan-y" } : undefined}
          >
            {side === "bottom" && handle}
            <SheetContentContext.Provider value={contentCtx}>{children}</SheetContentContext.Provider>
            {side === "top" && handle}

            {/* fallback only: a SheetHeader renders the close in its trailing slot */}
            {showClose && headers === 0 && (
              <button
                type="button"
                aria-label="Close"
                onClick={close}
                className={cn(
                  "mc-cross-button !absolute right-[14px] z-10",
                  side === "bottom" ? "top-[33px]" : "top-[9px]"
                )}
              />
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

/* ───────────── layout parts ───────────── */

// SheetHeader exposes a slot under its strip; SheetDescription portals into it,
// because OrePopupHeader holds one title line and the description belongs to the
// body (works with lazy-wrapped parts, unlike child-type checks).
const SheetHeaderSlotContext = React.createContext<HTMLDivElement | null>(null);

export function SheetHeader({ className, children, ...props }: React.ComponentProps<"div">) {
  const content = React.useContext(SheetContentContext);
  const registerHeader = content?.registerHeader;
  useIsoLayoutEffect(() => registerHeader?.(), [registerHeader]);
  const [slot, setSlot] = React.useState<HTMLDivElement | null>(null);
  return (
    <SheetHeaderSlotContext.Provider value={slot}>
      <div
        className={cn(
          // Ore popup header row: title block takes the remaining width, the
          // close sits in a non-shrinking trailing group (no spacer, no absolute)
          "mc-popup-header flex min-h-[47px] shrink-0 items-center gap-[8px] px-[14px] py-[6px]",
          className
        )}
        {...props}
      >
        <div className="flex min-w-0 flex-[1_0_0] flex-col items-center break-words text-center">{children}</div>
        {content?.showClose && (
          <span className="inline-flex shrink-0 items-center gap-[8px]">
            <button type="button" aria-label="Close" onClick={content.close} className="mc-cross-button" />
          </span>
        )}
      </div>
      <div ref={setSlot} className="shrink-0 px-[20px] pt-[20px] empty:hidden" />
    </SheetHeaderSlotContext.Provider>
  );
}

export function SheetTitle({ className, ...props }: React.ComponentProps<"h2">) {
  const { titleId } = useSheet();
  return <h2 className={cn("text-base font-normal leading-5 text-mc-50", className)} {...props} id={titleId} />;
}

export function SheetDescription({ className, ...props }: React.ComponentProps<"p">) {
  const { descId, setHasDesc } = useSheet();
  const slot = React.useContext(SheetHeaderSlotContext);
  React.useEffect(() => {
    setHasDesc(true);
    return () => setHasDesc(false);
  }, [setHasDesc]);
  const node = <p className={cn("mc-popup-secondary text-base leading-5", className)} {...props} id={descId} />;
  return slot ? createPortal(node, slot) : node;
}

export function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mc-popup-body flex-1 overflow-y-auto", className)} {...props} />;
}

export function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "mc-popup-actions flex shrink-0 flex-wrap items-center justify-end gap-2 p-2",
        className
      )}
      {...props}
    />
  );
}
