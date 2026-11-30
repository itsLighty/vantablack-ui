import React, { type Dispatch, type SetStateAction } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, PanelLeft, Search, X } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { isComponentNew } from '../../../../lib/components';
import { NewBadge } from '../../../common/NewBadge';
import { mcIconButton, mcLink, mcRail, mcRow, mcRowHeader, mcRowSelected, mcSearchField } from '../../../layout/mc-chrome';
import type { ComponentCatalogIndex, EasyComponentMeta } from '../../../../types/component';
import type { ComponentDetailPageProps } from '../types';

type NavigationProps = Pick<ComponentDetailPageProps, 'onSelectComponent' | 'onNavigateHome' | 'onNavigateComponents' | 'onNavigateDocs'> & {
  component: EasyComponentMeta;
  isDesktopSidebarOpen: boolean;
  setIsDesktopSidebarOpen: Dispatch<SetStateAction<boolean>>;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: Dispatch<SetStateAction<boolean>>;
  sidebarFilter: string;
  setSidebarFilter: Dispatch<SetStateAction<string>>;
  filteredComponents: ComponentCatalogIndex[];
};

// Sidebar = Ore nav rail: 40px item rows, group headers over a double
// divider, the current page on #48494a with its top/bottom edges.
const sideRow = cn(mcRow, 'text-mc-50');
const sideHeading = mcRowHeader;
const sideGroup = 'flex flex-col pb-4 last:pb-0';

export const DetailHeader: React.FC<NavigationProps> = ({ component, onNavigateComponents, isDesktopSidebarOpen, setIsDesktopSidebarOpen, setMobileSidebarOpen }) => (
  <div className="flex items-center justify-between gap-3 mb-6">
    {/* Left: sidebar toggle + breadcrumb */}
    <div className="flex items-center gap-3 min-w-0">
      <button
        type="button"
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

      {/* Breadcrumb Trail */}
      <nav aria-label="Breadcrumb" className="text-base text-mc-300 min-w-0">
        <ol className="flex items-center gap-1 list-none p-0 m-0 min-w-0">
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
          <li aria-current="page" className="text-mc-50 truncate">
            {component.name}
          </li>
        </ol>
      </nav>
    </div>
  </div>
);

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

export const MobileSidebarDrawer: React.FC<NavigationProps> = ({ component, mobileSidebarOpen, setMobileSidebarOpen, sidebarFilter, setSidebarFilter, filteredComponents, onSelectComponent }) => (
  <AnimatePresence>
    {mobileSidebarOpen && (
      <div className="fixed inset-0 z-50 lg:hidden flex">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 bg-mc-950/60"
          onClick={() => setMobileSidebarOpen(false)}
        />
        <motion.div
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
            <span className="text-base text-mc-50">Components Catalog</span>
            <button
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
                    <span className="truncate">{item.name}</span>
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

export const DesktopSidebar: React.FC<NavigationProps> = ({ isDesktopSidebarOpen, sidebarFilter, setSidebarFilter, onNavigateHome, onNavigateComponents, onNavigateDocs, component, filteredComponents, onSelectComponent }) => (
  isDesktopSidebarOpen && (
    <aside className="hidden lg:flex w-72 shrink-0 sticky top-20 self-start h-[calc(100vh-6rem)] flex-col gap-4 select-none">
      {/* Filter Search Box */}
      <SidebarFilter value={sidebarFilter} onChange={setSidebarFilter} placeholder="Search..." />

      {/* Ore nav rail: #313233 panel, grouped 40px rows */}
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
                <span className="truncate">{item.name}</span>
                {isNew && <NewBadge size="xs" />}
              </a>
            );
          })}
        </div>
      </nav>
    </aside>
  )
);
