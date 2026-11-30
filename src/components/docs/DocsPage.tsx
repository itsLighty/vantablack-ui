import React, { useState } from 'react';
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
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Sidebar Trigger */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              aria-label="Open documentation menu"
              className={cn(mcButton, 'lg:hidden shrink-0 px-3')}
            >
              <Menu className="size-6" />
              <span>Menu</span>
            </button>

            {/* Breadcrumbs — same quiet rhythm as the site footer */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-base text-mc-300 min-w-0"
            >
              <button
                onClick={onNavigateHome}
                className={cn(mcLink, 'shrink-0 hidden sm:inline')}
              >
                EasyUI
              </button>
              <span className="text-mc-400 hidden sm:inline">/</span>
              <button
                onClick={() => handleSelectTopicWithMobileClose('introduction')}
                className={cn(mcLink, 'shrink-0')}
              >
                Docs
              </button>
              <span className="text-mc-400">/</span>
              <span className="text-mc-50 truncate">{getBreadcrumbLabel()}</span>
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
                  className="relative w-80 max-w-[85vw] bg-[var(--bg)] border-r-2 border-mc-900 h-full p-4 overflow-y-auto z-10"
                >
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-base text-mc-50">
                      Menu
                    </span>
                    <button
                      onClick={() => setMobileSidebarOpen(false)}
                      aria-label="Close menu"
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
