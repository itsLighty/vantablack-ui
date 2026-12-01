import React, { useCallback, useEffect, useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, PanelLeft, Search, X } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { useModal } from '../../../../lib/hooks/useModal';
import { restoreOpenerFocus } from '../../../../lib/modal-stack';
import { isComponentNew } from '../../../../lib/components';
import { NewBadge } from '../../../common/NewBadge';
import { mcIconButton, mcLink, mcRail, mcRow, mcRowHeader, mcRowSelected, mcSearchField } from '../../../layout/mc-chrome';
import type { ComponentCatalogIndex, VantablackComponentEntry } from '../../../../types/component';
import type { ComponentDetailPageProps } from '../types';

type NavigationProps = Pick<ComponentDetailPageProps, 'onSelectComponent' | 'onNavigateHome' | 'onNavigateComponents' | 'onNavigateDocs'> & {
  component: VantablackComponentEntry;
  isDesktopSidebarOpen: boolean;
  setIsDesktopSidebarOpen: Dispatch<SetStateAction<boolean>>;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: Dispatch<SetStateAction<boolean>>;
  sidebarFilter: string;
  setSidebarFilter: Dispatch<SetStateAction<string>>;
  filteredComponents: ComponentCatalogIndex[];
};

// Sidebar = Ore nav rail: 40px item rows, group headers over a double
// divider, the current page on #392a32 with its top/bottom edges.
const sideRow = cn(mcRow, 'text-mc-50');
const sideHeading = mcRowHeader;
const sideGroup = 'flex flex-col pb-4 last:pb-0';

const SIDEBAR_TOGGLE_ID = 'detail-sidebar-toggle';
const MOBILE_DRAWER_ID = 'detail-catalog-drawer';
const DESKTOP_SIDEBAR_ID = 'detail-desktop-sidebar';
const DRAWER_QUERY = '(max-width: 1023.98px)';

/** True below the lg breakpoint, where the sidebar is the modal drawer. */
function useDrawerViewport() {
  const [drawer, setDrawer] = useState(() => typeof window !== 'undefined' && window.matchMedia(DRAWER_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(DRAWER_QUERY);
    const onChange = () => setDrawer(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return drawer;
}

export const DetailHeader: React.FC<NavigationProps> = ({ component, onNavigateComponents, isDesktopSidebarOpen, setIsDesktopSidebarOpen, mobileSidebarOpen, setMobileSidebarOpen }) => {
  // One toggle drives two sidebars: the modal drawer below lg, the docked
  // rail from lg up. Its expanded state and target follow the one in use.
  const drawer = useDrawerViewport();
  const expanded = drawer ? mobileSidebarOpen : isDesktopSidebarOpen;
  return (
  <div className="flex items-center justify-between gap-3 mb-6">
    {/* Left: sidebar toggle + breadcrumb */}
    <div className="flex items-center gap-3 min-w-0">
      <button
        id={SIDEBAR_TOGGLE_ID}
        type="button"
        aria-expanded={expanded}
        aria-controls={expanded ? (drawer ? MOBILE_DRAWER_ID : DESKTOP_SIDEBAR_ID) : undefined}
        onClick={() => {
          if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setMobileSidebarOpen((prev) => !prev);
          } else {
            setIsDesktopSidebarOpen((prev) => !prev);
          }
        }}
        className={mcIconButton}
        title={isDesktopSidebarOpen ? 'Toggle sidebar' : 'Expand sidebar'}
        aria-label="Toggle sidebar"
      >
        <PanelLeft className="size-6" />
      </button>

      {/* Breadcrumb Trail: a long component name wraps onto further lines
          instead of being cut off (1.4.10, 1.4.12). */}
      <nav aria-label="Breadcrumb" className="text-base text-mc-300 min-w-0">
        <ol className="flex flex-wrap items-center gap-1 list-none p-0 m-0 min-w-0">
          <li className="shrink-0">
            <a
              href="/components"
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                  e.preventDefault();
                  onNavigateComponents();
                }
              }}
              className={mcLink}
            >
              Components
            </a>
          </li>
          <li aria-hidden className="shrink-0 text-mc-400"><ChevronRight className="size-6" /></li>
          <li aria-current="page" className="min-w-0 text-mc-50 [overflow-wrap:anywhere]">
            {component.name}
          </li>
        </ol>
      </nav>
    </div>
  </div>
  );
};

const SidebarFilter: React.FC<{ value: string; onChange: (v: string) => void; placeholder: string }> = ({ value, onChange, placeholder }) => (
  <div className="relative">
    <Search className="z-10 size-6 absolute left-3 top-1/2 -translate-y-1/2 text-mc-300 pointer-events-none" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label="Filter components"
      className={cn(mcSearchField, 'pl-11 pr-11')}
    />
    {value && (
      <button
        onClick={() => onChange('')}
        className="absolute right-2 top-1/2 z-10 size-7 -translate-y-1/2 cursor-pointer mc-cross-button focus-ring"
        aria-label="Clear filter"
      />
    )}
  </div>
);

export const MobileSidebarDrawer: React.FC<NavigationProps> = ({ component, mobileSidebarOpen, setMobileSidebarOpen, sidebarFilter, setSidebarFilter, filteredComponents, onSelectComponent }) => {
  // The open drawer is a modal dialog: focus moves into it, Tab stays inside,
  // Escape / Close / backdrop dismiss it, the page behind is inert, and focus
  // returns to the sidebar toggle, unless a component link navigated: then
  // the new page's heading takes focus (restoreOpenerFocus). While it slides
  // out it is already inert. It sits on the shared modal stack, so only the
  // top dialog handles Escape and Tab and owns the inert background.
  const closeDrawer = useCallback(() => setMobileSidebarOpen(false), [setMobileSidebarOpen]);
  const panelRef = useModal<HTMLDivElement>({ isOpen: mobileSidebarOpen, onClose: closeDrawer });
  const wasOpen = useRef(mobileSidebarOpen);
  useLayoutEffect(() => {
    const closed = wasOpen.current && !mobileSidebarOpen;
    wasOpen.current = mobileSidebarOpen;
    if (!closed) return;
    const a = document.activeElement;
    if (!a || a === document.body || panelRef.current?.contains(a)) restoreOpenerFocus(document.getElementById(SIDEBAR_TOGGLE_ID));
  }, [mobileSidebarOpen, panelRef]);

  // The drawer only exists below lg: widening past it closes the drawer, so
  // an invisible modal never leaves the page inert.
  const drawer = useDrawerViewport();
  useEffect(() => {
    if (mobileSidebarOpen && !drawer) setMobileSidebarOpen(false);
  }, [mobileSidebarOpen, drawer, setMobileSidebarOpen]);

  return (
  <AnimatePresence>
    {mobileSidebarOpen && (
      <div className="fixed inset-0 z-50 lg:hidden flex">
        <motion.div
          data-modal-keep=""
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 bg-mc-950/60"
          onClick={() => setMobileSidebarOpen(false)}
        />
        <motion.div
          ref={panelRef}
          id={MOBILE_DRAWER_ID}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${MOBILE_DRAWER_ID}-title`}
          initial={{ x: '-100%' }}
          animate={{ x: 0 }}
          exit={{ x: '-100%' }}
          transition={{
            type: 'spring',
            stiffness: 320,
            damping: 32,
            mass: 0.8,
          }}
          className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col gap-4 border-r-2 border-mc-900 bg-[var(--bg)] p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span id={`${MOBILE_DRAWER_ID}-title`} className="text-base text-mc-50">Components Catalog</span>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className={mcIconButton}
              aria-label="Close components menu"
            >
              <X className="size-6" />
            </button>
          </div>

          <SidebarFilter value={sidebarFilter} onChange={setSidebarFilter} placeholder="Filter components..." />

          {/* Items: scrolling selection list */}
          <div className={cn(mcRail, 'flex min-h-0 flex-1 flex-col')}>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <h4 className={sideHeading}>Components</h4>
              {filteredComponents.map((item) => {
                const isActive = item.id === component.id;
                const isNew = isComponentNew(item);
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelectComponent(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(sideRow, 'justify-between', isActive && mcRowSelected)}
                  >
                    <span className="min-w-0 [overflow-wrap:anywhere]">{item.name}</span>
                    {isNew && <NewBadge size="xs" />}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
  );
};

export const DesktopSidebar: React.FC<NavigationProps> = ({ isDesktopSidebarOpen, sidebarFilter, setSidebarFilter, onNavigateHome, onNavigateComponents, onNavigateDocs, component, filteredComponents, onSelectComponent }) => (
  isDesktopSidebarOpen && (
    <aside id={DESKTOP_SIDEBAR_ID} className="hidden lg:flex w-72 shrink-0 sticky top-20 self-start h-[calc(100vh-6rem)] flex-col gap-4 select-none">
      {/* Filter Search Box */}
      <SidebarFilter value={sidebarFilter} onChange={setSidebarFilter} placeholder="Search..." />

      {/* Ore nav rail: #1a1216 panel, grouped 40px rows */}
      <nav aria-label="Documentation" className={cn(mcRail, 'min-h-0 flex-1 overflow-y-auto')}>
        <div className={sideGroup}>
          <h4 className={sideHeading}>Intro</h4>
          <button onClick={onNavigateHome} className={sideRow}>
            <span>Home</span>
          </button>
          <button onClick={onNavigateComponents} className={sideRow}>
            <span>Components</span>
          </button>
        </div>

        <div className={sideGroup}>
          <h4 className={sideHeading}>Guides</h4>
          <button onClick={() => onNavigateDocs('quick-start')} className={sideRow}>
            <span>Quick Start</span>
          </button>
          <button onClick={() => onNavigateDocs('architecture')} className={sideRow}>
            <span>Architecture</span>
          </button>
        </div>

        <div className={sideGroup}>
          <h4 className={sideHeading}>Components</h4>
          {filteredComponents.map((item) => {
            const isActive = item.id === component.id;
            const isNew = isComponentNew(item);
            return (
              <a
                key={item.id}
                href={`/components/${item.id}`}
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onSelectComponent(item.id);
                  }
                }}
                aria-current={isActive ? 'page' : undefined}
                className={cn(sideRow, 'justify-between', isActive && mcRowSelected)}
              >
                <span className="min-w-0 [overflow-wrap:anywhere]">{item.name}</span>
                {isNew && <NewBadge size="xs" />}
              </a>
            );
          })}
        </div>
      </nav>
    </aside>
  )
);
