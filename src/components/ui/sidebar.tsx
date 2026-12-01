"use client";

import * as React from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronDown, ChevronRight, PanelLeft } from "lucide-react";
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

const spring = { type: "spring", stiffness: 420, damping: 36, mass: 0.8 } as const;
const EXPANDED = 248;
const COLLAPSED = 56;

export type SidebarChild = { id: string; label: string; badge?: string | number };
export type SidebarItem = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  children?: SidebarChild[];
};
export type SidebarSection = { title?: string; items: SidebarItem[] };

const SidebarContext = React.createContext({ collapsed: false });
/** Use inside `header` / `footer` to adapt to the icon-only state. */
export const useSidebar = () => React.useContext(SidebarContext);

export interface SidebarProps {
  sections: SidebarSection[];
  activeId: string;
  onActiveChange: (id: string) => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  className?: string;
}

export function Sidebar({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  mobileOpen: mobileProp,
  onMobileOpenChange,
  className,
  ...content
}: SidebarProps) {
  const [collapsed, setCollapsed] = useControllableState(collapsedProp, defaultCollapsed, onCollapsedChange);
  const [mobileOpen, setMobileOpen] = useControllableState(mobileProp, false, onMobileOpenChange);

  // ⌘B / Ctrl+B
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        if (window.matchMedia("(min-width: 768px)").matches) setCollapsed(!collapsed);
        else setMobileOpen(!mobileOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [collapsed, mobileOpen, setCollapsed, setMobileOpen]);

  // drawer: Esc to close + scroll lock
  React.useEffect(() => {
    if (!mobileOpen || window.matchMedia("(min-width: 768px)").matches) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen, setMobileOpen]);

  return (
    <>
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? COLLAPSED : EXPANDED }}
        transition={spring}
        className={cn(
          // Ore navbar rail: #1a1216 with a #120c10 edge; the current row is
          // the Ore navbar selection (#392a32 face, #1d1419 top / #4d3b45
          // bottom rule), counts are Ore navbar badges. White = focus only.
          "hidden h-full shrink-0 overflow-hidden border-r-2 border-mc-900 bg-mc-800 text-mc-50 md:block",
          className
        )}
      >
        <Panel {...content} collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <div key="drawer" className="fixed inset-0 z-50 md:hidden">
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-mc-950/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Navigation"
              className="absolute inset-y-0 left-0 w-[17rem] max-w-[85vw] overflow-hidden border-r-2 border-mc-900 bg-mc-800 text-mc-50"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={spring}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={{ left: 0.5, right: 0 }}
              dragMomentum={false}
              onDragEnd={(_, info: PanInfo) => {
                if (info.offset.x < -80 || info.velocity.x < -400) setMobileOpen(false);
              }}
            >
              <Panel {...content} collapsed={false} onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Put anywhere (e.g. your top bar). Only visible below md. */
export function SidebarTrigger({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label="Open navigation"
      className={cn(
        "mc-button grid size-11 place-items-center md:hidden",
        className
      )}
      {...props}
    >
      <PanelLeft className="size-4" />
    </button>
  );
}

/* ───────────────────────── internals ───────────────────────── */

type PanelProps = Pick<SidebarProps, "sections" | "activeId" | "onActiveChange" | "header" | "footer"> & {
  collapsed: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
};

function Panel({
  sections,
  activeId,
  onActiveChange,
  header,
  footer,
  collapsed,
  onToggle,
  onNavigate,
}: PanelProps) {
  const uid = React.useId();
  // Lists in the game have no hover background, so hover only drives the
  // collapsed-state tooltip.
  const [tip, setTip] = React.useState<{ label: string; x: number; y: number } | null>(null);
  const [open, setOpen] = React.useState<Set<string>>(
    () =>
      new Set(
        sections
          .flatMap((s) => s.items)
          .filter((i) => i.children?.some((c) => c.id === activeId))
          .map((i) => i.id)
      )
  );

  const enter = (e: React.MouseEvent<HTMLElement> | React.FocusEvent<HTMLElement>, label: string) => {
    const el = e.currentTarget;
    if (collapsed) {
      const r = el.getBoundingClientRect();
      setTip({ label, x: r.right + 10, y: r.top + r.height / 2 });
    } else setTip(null);
  };

  const renderItem = (item: SidebarItem) => {
    const hasChildren = !!item.children?.length;
    const isOpen = hasChildren && open.has(item.id) && !collapsed;
    const isActive = !hasChildren && activeId === item.id;

    const onClick = () => {
      if (!hasChildren) {
        onActiveChange(item.id);
        onNavigate?.();
      } else if (collapsed) {
        onToggle?.();
        setOpen((p) => new Set(p).add(item.id));
      } else {
        setOpen((p) => {
          const n = new Set(p);
          if (n.has(item.id)) n.delete(item.id);
          else n.add(item.id);
          return n;
        });
      }
    };

    return (
      <div key={item.id}>
        <button
          type="button"
          onClick={onClick}
          onMouseEnter={(e) => enter(e, item.label)}
          onFocus={(e) => enter(e, item.label)}
          aria-label={collapsed ? item.label : undefined}
          aria-expanded={hasChildren ? isOpen : undefined}
          aria-current={isActive ? "page" : undefined}
          className={cn(
            "relative flex h-11 w-full items-center gap-2 px-2 text-base text-mc-50 outline-none focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:content-[''] focus-visible:after:shadow-[inset_0_0_0_2px_#fbf9de]",
            isActive ? "text-[#e1be7b]" : "hover:bg-white/[0.06]"
          )}
        >
          {isActive && (
            <motion.span
              layoutId={`${uid}-active`}
              transition={spring}
              className="mc-selected-nav absolute inset-0"
            />
          )}
          <span className={cn("relative grid size-6 shrink-0 place-items-center [&>svg]:size-4", isActive && "text-[#e1be7b]")}>{item.icon}</span>
          <motion.span
            initial={false}
            animate={{ opacity: collapsed ? 0 : 1 }}
            transition={{ duration: 0.15 }}
            className="relative flex-1 truncate whitespace-nowrap text-left"
          >
            {item.label}
          </motion.span>
          {!collapsed && item.badge !== undefined && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative shrink-0 mc-popup-badge text-base"
            >
              {item.badge}
            </motion.span>
          )}
          {!collapsed && hasChildren &&
            (isOpen ? (
              <ChevronDown className="relative size-4 shrink-0 text-mc-300" />
            ) : (
              <ChevronRight className="relative size-4 shrink-0 text-mc-300" />
            ))}
        </button>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
              className="overflow-hidden"
            >
              <div className="ml-[18px] mt-1 space-y-[2px] border-l-2 border-mc-600 py-1 pl-3">
                {item.children!.map((c) => {
                  const active = c.id === activeId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        onActiveChange(c.id);
                        onNavigate?.();
                      }}
                      onMouseEnter={() => {
                        setTip(null);
                      }}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex h-10 w-full items-center gap-2 px-2 text-base outline-none focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:content-[''] focus-visible:after:shadow-[inset_0_0_0_2px_#fbf9de]",
                        active ? "mc-selected-nav" : "text-mc-200 hover:bg-white/[0.06] hover:text-mc-50"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`${uid}-dot`}
                          transition={spring}
                          className="absolute -left-[16px] top-[16px] size-2 bg-[#e1be7b]"
                        />
                      )}
                      <span className="flex-1 truncate text-left">{c.label}</span>
                      {c.badge !== undefined && (
                        <span className="shrink-0 mc-popup-badge text-base">{c.badge}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <SidebarContext.Provider value={{ collapsed }}>
      <div className="flex h-full flex-col">
        {header && (
          <div
            className={cn(
              "flex h-14 shrink-0 items-center overflow-hidden px-4",
              collapsed && "w-14 justify-center px-0 [&>div>*:not(:first-child)]:hidden [&>div]:gap-0 [&>*:not(:first-child)]:hidden"
            )}
          >
            {header}
          </div>
        )}

        <nav
          aria-label="Main"
          onMouseLeave={() => {
            setTip(null);
          }}
          className="relative flex-1 space-y-1 overflow-y-auto overflow-x-hidden p-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {sections.map((section, i) => (
            <div key={i} className="space-y-[2px]">
              {section.title &&
                (collapsed ? (
                  <div className="mx-2 my-3 h-[2px] bg-mc-600" />
                ) : (
                  <p className="truncate px-2 pb-2 pt-4 text-base leading-5 text-mc-400">
                    {section.title}
                  </p>
                ))}
              {section.items.map(renderItem)}
            </div>
          ))}
        </nav>

        {(footer || onToggle) && (
          <div className="shrink-0 space-y-1 p-2 pt-0">
            <div className="mc-separator-top -mx-2 mb-2" aria-hidden="true" />
            {footer}
            {onToggle && (
              <button
                type="button"
                onClick={onToggle}
                onMouseEnter={(e) => {
                  if (!collapsed) return;
                  const r = e.currentTarget.getBoundingClientRect();
                  setTip({ label: "Expand", x: r.right + 10, y: r.top + r.height / 2 });
                }}
                onMouseLeave={() => setTip(null)}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="relative flex h-11 w-full items-center gap-2 px-2 text-base text-mc-300 hover:bg-white/[0.06] hover:text-mc-50 outline-none focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:content-[''] focus-visible:after:shadow-[inset_0_0_0_2px_#fbf9de]"
              >
                <span className="grid size-6 shrink-0 place-items-center">
                  <PanelLeft className="size-4" />
                </span>
                <motion.span
                  initial={false}
                  animate={{ opacity: collapsed ? 0 : 1 }}
                  transition={{ duration: 0.15 }}
                  className="flex-1 whitespace-nowrap text-left"
                >
                  Collapse
                </motion.span>
                {!collapsed && (
                  <kbd className="font-[inherit] text-base text-mc-400">Ctrl+B</kbd>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {collapsed && tip && (
          <div
            key="tip"
            className="pointer-events-none fixed z-[60] -translate-y-1/2"
            style={{ left: tip.x, top: tip.y }}
          >
            <motion.div
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
              className="mc-tooltip whitespace-nowrap text-base text-mc-50"
            >
              {tip.label}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </SidebarContext.Provider>
  );
}
