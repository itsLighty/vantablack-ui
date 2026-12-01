import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowLeft } from 'lucide-react';
import { Container } from '../layout/Container';
import { DocSidebar } from './DocSidebar';
import { DocIntroduction } from './sections/DocIntroduction';
import { DocQuickStart } from './sections/DocQuickStart';
import { DocArchitecture } from './sections/DocArchitecture';
import { DocCollaboration } from './sections/DocCollaboration';
import { DocSEO } from './sections/DocSEO';
import { cn } from '../../lib/utils';
import { mcButton, mcIconButton, mcLink } from '../layout/mc-chrome';
import { useModal } from '../../lib/hooks/useModal';
import { restoreOpenerFocus } from '../../lib/modal-stack';

const DOCS_DRAWER_ID = 'docs-mobile-nav';

export interface DocsPageProps {
  activeTopic: string;
  onSelectTopic: (topicId: string) => void;
  onNavigateHome: () => void;
  onNavigateComponents: () => void;
}

export const DocsPage: React.FC<DocsPageProps> = ({
  activeTopic,
  onSelectTopic,
  onNavigateHome,
  onNavigateComponents,
}) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // The phone docs drawer is a modal dialog on the shared modal stack: focus
  // moves to Close on open, Tab stays inside, Escape / Close / backdrop
  // dismiss it, the page behind is inert, and focus returns to the trigger,
  // unless a topic link navigated: then the new topic's heading takes focus
  // (restoreOpenerFocus). While it slides out it is already inert.
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closeDrawer = useCallback(() => setMobileSidebarOpen(false), []);
  const drawerRef = useModal<HTMLDivElement>({ isOpen: mobileSidebarOpen, onClose: closeDrawer, initialFocusRef: closeRef });
  const wasOpen = useRef(mobileSidebarOpen);
  useLayoutEffect(() => {
    const closed = wasOpen.current && !mobileSidebarOpen;
    wasOpen.current = mobileSidebarOpen;
    if (!closed) return;
    const a = document.activeElement;
    if (!a || a === document.body || drawerRef.current?.contains(a)) restoreOpenerFocus(triggerRef.current);
  }, [mobileSidebarOpen, drawerRef]);

  // The drawer only exists below lg: widening past it closes the drawer, so
  // an invisible modal never leaves the page inert.
  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => mq.matches && setMobileSidebarOpen(false);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [mobileSidebarOpen]);

  // Derive human-readable topic title for breadcrumbs
  const getBreadcrumbLabel = () => {
    switch (activeTopic) {
      case 'introduction':
        return 'Introduction';
      case 'quick-start':
        return 'Quick Start';
      case 'architecture':
        return 'Registry Architecture';
      case 'seo':
        return 'Automated SEO';
      case 'collaboration':
        return 'Contributing Guide';
      default:
        return 'Documentation';
    }
  };

  const handleSelectTopicWithMobileClose = (topicId: string) => {
    onSelectTopic(topicId);
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };

  return (
    <div className="min-h-screen text-mc-50 pt-2 pb-24">
      <Container size="xl">
        {/* Top Header & Breadcrumbs — quiet one-line rhythm, no heavy border row */}
        <div className="flex items-center justify-between gap-3 py-4 mb-6 sm:mb-8">
          {/* On a narrow screen the breadcrumb wraps under the Menu button,
              and a long topic name wraps further instead of being cut off
              (1.4.10, 1.4.12). */}
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            {/* Mobile Sidebar Trigger */}
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              aria-label="Open documentation menu"
              aria-expanded={mobileSidebarOpen}
              aria-controls={mobileSidebarOpen ? DOCS_DRAWER_ID : undefined}
              className={cn(mcButton, 'lg:hidden shrink-0 px-3')}
            >
              <Menu className="size-6" />
              <span>Menu</span>
            </button>

            {/* Breadcrumbs — same quiet rhythm as the site footer */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-mc-300 min-w-0"
            >
              <button
                onClick={onNavigateHome}
                className={cn(mcLink, 'shrink-0 hidden sm:inline')}
              >
                Vantablack UI
              </button>
              <span className="text-mc-400 hidden sm:inline">/</span>
              <button
                onClick={() => handleSelectTopicWithMobileClose('introduction')}
                className={cn(mcLink, 'shrink-0')}
              >
                Docs
              </button>
              <span className="text-mc-400">/</span>
              <span className="min-w-0 text-mc-50 [overflow-wrap:anywhere]">{getBreadcrumbLabel()}</span>
            </nav>
          </div>

          {/* Right Action — quiet back arrow */}
          <button
            onClick={onNavigateComponents}
            aria-label="Back to Components"
            className={mcIconButton}
          >
            <ArrowLeft className="size-6" />
          </button>
        </div>

        {/* Layout Grid: Sticky Sidebar + Centered Clean Content */}
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-12">
          {/* Desktop Sticky Sidebar */}
          <div className="hidden lg:block lg:w-72 shrink-0 lg:sticky lg:top-24 self-start">
            <DocSidebar
              activeTopic={activeTopic}
              onSelectTopic={handleSelectTopicWithMobileClose}
            />
          </div>

          {/* Mobile Sidebar Drawer */}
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
                  ref={drawerRef}
                  id={DOCS_DRAWER_ID}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={`${DOCS_DRAWER_ID}-title`}
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{
                    type: 'spring',
                    stiffness: 320,
                    damping: 32,
                    mass: 0.8,
                  }}
                  className="relative w-80 max-w-[85vw] bg-[var(--bg)] border-r-2 border-mc-900 h-full p-4 overflow-y-auto overscroll-contain z-10"
                >
                  <div className="flex items-center justify-between mb-6">
                    <span id={`${DOCS_DRAWER_ID}-title`} className="text-base text-mc-50">
                      Docs menu
                    </span>
                    <button
                      ref={closeRef}
                      type="button"
                      onClick={() => setMobileSidebarOpen(false)}
                      aria-label="Close documentation menu"
                      className={mcIconButton}
                    >
                      <X className="size-6" />
                    </button>
                  </div>
                  <DocSidebar
                    activeTopic={activeTopic}
                    onSelectTopic={handleSelectTopicWithMobileClose}
                  />
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Main Documentation Article */}
          <main className="flex-1 min-w-0 max-w-3xl pb-12">
            {activeTopic === 'introduction' && (
              <DocIntroduction onNavigateSection={handleSelectTopicWithMobileClose} />
            )}

            {activeTopic === 'quick-start' && (
              <DocQuickStart onNavigateSection={handleSelectTopicWithMobileClose} />
            )}

            {activeTopic === 'architecture' && (
              <DocArchitecture onNavigateSection={handleSelectTopicWithMobileClose} />
            )}

            {activeTopic === 'seo' && (
              <DocSEO onNavigateSection={handleSelectTopicWithMobileClose} />
            )}

            {activeTopic === 'collaboration' && (
              <DocCollaboration onNavigateSection={handleSelectTopicWithMobileClose} />
            )}

            {/* Fallback to Introduction for unknown or root doc topic */}
            {!['introduction', 'quick-start', 'architecture', 'seo', 'collaboration'].includes(activeTopic) && (
              <DocIntroduction onNavigateSection={handleSelectTopicWithMobileClose} />
            )}
          </main>
        </div>
      </Container>
    </div>
  );
};

export default DocsPage;
