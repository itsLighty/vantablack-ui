import React, { useState } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { Search, Menu, X, Sun, Moon } from 'lucide-react';
import { GithubIcon } from '../icons/GithubIcon';
import { GITHUB_URL } from '../../lib/constants';
import { useTheme } from '../../lib/theme/useTheme';
import { motionTransitions } from '../../lib/motion-tokens';
import { cn } from '../../lib/utils';
import { EasyUISnail } from './EasyUISnail';
import { mcCanvas, mcIconButton, mcRow, mcRowSelected } from './mc-chrome';

export interface NavbarProps {
  onOpenSearch: () => void;
  onNavigateComponents: () => void;
  onNavigateDocs: () => void;
  onNavigateHome?: () => void;
  onNavigateSponsors?: () => void;
  activeView?: 'showcase' | 'components' | 'docs' | 'component-detail' | 'sponsors' | 'sponsor-success' | 'skill';
}

/**
 * Site header in the Ore UI docs style: logo left, an Ore horizontal navbar
 * in the middle (dark 54px tabs joined at one unit; the current page sinks
 * into the #373a39 face with the white line, white text throughout), an Ore
 * textbox search and square Ore icon button on the right. On phones the
 * quick actions (search, theme, menu) dock inside the header itself, so
 * nothing floats over the page content.
 */
export const Navbar: React.FC<NavbarProps> = ({
  onOpenSearch,
  onNavigateComponents,
  onNavigateDocs,
  onNavigateHome,
  onNavigateSponsors,
  activeView = 'showcase',
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { scrollY } = useScroll();
  const { theme, toggleTheme } = useTheme();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (latest > 15 && !isScrolled) {
      setIsScrolled(true);
    } else if (latest <= 15 && isScrolled) {
      setIsScrolled(false);
    }
  });

  const handleLinkClick = (e: React.MouseEvent, action?: () => void) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      action?.();
      setMobileOpen(false);
    }
  };

  // The bar tightens by 8px once the page scrolls; the 54px tabs stay on the
  // separator (60px leaves the 4px separator + the full tab).
  const barMotion = {
    initial: false,
    animate: { height: isScrolled ? 60 : 68 },
    transition: {
      type: 'spring' as const,
      stiffness: 220,
      damping: 28,
      mass: 0.8,
    },
  };

  const isHome = activeView === 'showcase';
  const isComponents = activeView === 'components' || activeView === 'component-detail';
  const isSponsors = activeView === 'sponsors';

  const tabClass = (active: boolean, first = false) =>
    cn(
      'mc-tab relative flex h-[54px] w-36 lg:w-40 items-center justify-center text-base text-mc-50 cursor-pointer select-none focus-visible:z-10',
      !first && '-ml-[2px]',
      active && 'mc-tab-selected z-[1]'
    );

  const mobileLinks: { href: string; label: string; active: boolean; action?: () => void; external?: boolean }[] = [
    { href: '/', label: 'Home', active: isHome, action: onNavigateHome || onNavigateComponents },
    { href: '/components', label: 'Components', active: isComponents, action: onNavigateComponents },
    { href: '/docs/introduction', label: 'Docs', active: activeView === 'docs', action: onNavigateDocs },
    { href: '/sponsors', label: 'Sponsors', active: isSponsors, action: onNavigateSponsors },
    { href: GITHUB_URL, label: 'GitHub', active: false, external: true },
  ];

  return (
    <motion.header {...barMotion} className={cn('sticky top-0 z-40 w-full', mcCanvas)}>
      <div className="relative z-40 mx-auto flex h-full w-full max-w-[1440px] items-end justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, onNavigateHome || onNavigateComponents)}
          className="group flex items-center gap-2 self-center py-1 cursor-pointer focus-visible:outline-none"
          aria-label="EasyUI Home"
        >
          <EasyUISnail size={40} className="text-mc-50" />
          <span className="text-base text-mc-50 group-hover:underline group-focus-visible:underline">easyui</span>
        </a>

        {/* Tabs: Home / Components / Sponsors */}
        <nav
          aria-label="Main Navigation"
          className="absolute bottom-1 left-1/2 hidden -translate-x-1/2 items-end md:flex"
        >
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, onNavigateHome || onNavigateComponents)}
            aria-current={isHome ? 'page' : undefined}
            className={tabClass(isHome, true)}
          >
            Home
          </a>
          <a
            href="/components"
            onClick={(e) => handleLinkClick(e, onNavigateComponents)}
            aria-current={isComponents ? 'page' : undefined}
            className={tabClass(isComponents)}
          >
            Components
          </a>
          <a
            href="/sponsors"
            onClick={(e) => handleLinkClick(e, onNavigateSponsors)}
            aria-current={isSponsors ? 'page' : undefined}
            className={tabClass(isSponsors)}
          >
            Sponsors
          </a>
        </nav>

        {/* Search field + GitHub */}
        <div className="hidden items-center gap-2 self-center md:flex">
          <button
            type="button"
            onClick={onOpenSearch}
            className="mc-field hidden h-11 w-56 items-center gap-2 px-3 text-left text-base text-mc-300 cursor-text xl:flex"
            aria-label="Search components (Cmd+K)"
          >
            <Search className="size-6 shrink-0" />
            <span className="flex-1 truncate">Search...</span>
            <span className="text-mc-400" aria-hidden="true">Ctrl K</span>
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            className={cn(mcIconButton, 'xl:hidden')}
            aria-label="Search components (Cmd+K)"
            title="Search"
          >
            <Search className="size-6" />
          </button>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={mcIconButton}
            aria-label="GitHub"
            title="GitHub"
          >
            <GithubIcon className="size-6" />
          </a>
        </div>

        {/* Mobile quick actions, docked in the header: Search -> Theme -> Menu */}
        <div aria-label="Quick actions" role="group" className="flex items-center gap-2 self-center md:hidden">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenSearch();
            }}
            aria-label="Search components (Cmd+K)"
            title="Search components"
            className={mcIconButton}
          >
            <Search className="size-6" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className={mcIconButton}
          >
            {theme === 'dark' ? <Sun className="size-6" /> : <Moon className="size-6" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            title={mobileOpen ? 'Close menu' : 'Open menu'}
            className={mcIconButton}
          >
            {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {/* Header separator under the tab row */}
      <div className="mc-separator-top absolute inset-x-0 bottom-0" aria-hidden="true" />

      {/* Mobile: dim the page behind the menu (no blur in Minecraft) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setMobileOpen(false)}
            className="md:hidden fixed inset-0 bg-mc-950/50 z-30"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Mobile menu: an Ore popup that drops from the header, right-aligned
          under the menu button. */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav"
            role="dialog"
            aria-label="Mobile Navigation Menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={motionTransitions.springSmooth}
            className="mc-popup md:hidden absolute right-4 top-full z-40 mt-2 w-[calc(100vw-32px)] max-w-[280px] p-0"
          >
            <nav className="flex flex-col" aria-label="Mobile Navigation">
              {mobileLinks.map((link) =>
                link.external ? (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={mcRow}
                  >
                    {link.label}
                  </a>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.action)}
                    aria-current={link.active ? 'page' : undefined}
                    className={cn(mcRow, link.active && mcRowSelected)}
                  >
                    {link.label}
                  </a>
                )
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Navbar;
