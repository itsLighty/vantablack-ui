import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { Search, Menu, X } from 'lucide-react';
import { GithubIcon } from '../icons/GithubIcon';
import { GITHUB_URL } from '../../lib/constants';
import { motionTransitions } from '../../lib/motion-tokens';
import { cn } from '../../lib/utils';
import { useModal } from '../../lib/hooks/useModal';
import { restoreOpenerFocus } from '../../lib/modal-stack';
import { EasyUISnail } from './EasyUISnail';
import { mcIconButton, mcRow, mcRowSelected } from './mc-chrome';

export interface NavbarProps {
  onOpenSearch: () => void;
  onNavigateComponents: () => void;
  onNavigateDocs: () => void;
  onNavigateHome?: () => void;
  onNavigateSponsors?: () => void;
  /** 'none' (e.g. an unknown URL) leaves every tab unselected. */
  activeView?: 'showcase' | 'components' | 'docs' | 'component-detail' | 'sponsors' | 'sponsor-success' | 'skill' | 'none';
}

/**
 * Site header in the Ore UI docs style: logo left, an Ore horizontal navbar
 * in the middle (dark 54px tabs joined at one unit; the current page sinks
 * into the #2a1d24 face with the white line, white text throughout), an Ore
 * textbox search and square Ore icon button on the right. On phones the
 * quick actions (search, menu) dock inside the header itself, so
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

  // The open phone menu is a modal dialog: focus moves into it, Tab and
  // Shift+Tab stay inside, Escape and Close dismiss it, and the rest of the
  // page (header controls included) is inert while it is open. Focus then
  // returns to the menu toggle, unless a menu link navigated: then the new
  // page's heading takes focus (restoreOpenerFocus). While the menu fades
  // out it is already inert, so the next Tab moves on from the toggle. It
  // sits on the shared modal stack, so a dialog opened above it owns Escape,
  // Tab and the inert background.
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const closeMobileMenu = useCallback(() => setMobileOpen(false), []);
  const mobileMenuRef = useModal<HTMLDivElement>({ isOpen: mobileOpen, onClose: closeMobileMenu });
  const wasMobileOpen = useRef(mobileOpen);
  useLayoutEffect(() => {
    const closed = wasMobileOpen.current && !mobileOpen;
    wasMobileOpen.current = mobileOpen;
    if (!closed) return;
    const a = document.activeElement;
    if (!a || a === document.body || mobileMenuRef.current?.contains(a)) restoreOpenerFocus(menuToggleRef.current);
  }, [mobileOpen, mobileMenuRef]);

  // Short viewports (1.4.10): cap the menu to the room left under the header
  // and scroll it inside, so a focused row is never pushed offscreen.
  const [menuTop, setMenuTop] = useState(0);
  useLayoutEffect(() => {
    if (!mobileOpen) return;
    // The popup hangs 8px under the sticky header (top-full mt-2).
    const measure = () => {
      const header = mobileMenuRef.current?.parentElement;
      if (header) setMenuTop(Math.max(0, Math.round(header.getBoundingClientRect().bottom)) + 8);
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true });
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure);
    };
  }, [mobileOpen, mobileMenuRef]);

  // The menu only exists below md: widening the window past it closes the
  // menu, so an invisible modal can never leave the page inert.
  useEffect(() => {
    if (!mobileOpen) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => mq.matches && setMobileOpen(false);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [mobileOpen]);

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
    <motion.header {...barMotion} className="sticky top-0 z-40 w-full bg-mc-900">
      <div className="relative z-40 mx-auto flex h-full w-full max-w-[1440px] items-end justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, onNavigateHome || onNavigateComponents)}
          className="group flex items-center gap-2 self-center py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50 focus-visible:outline-offset-2"
          aria-label="EasyUI Home"
        >
          <EasyUISnail size={40} className="text-mc-gold" />
          <span className="text-base text-mc-gold group-hover:underline group-focus-visible:underline">easyui</span>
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
            aria-keyshortcuts="Control+K"
          >
            {/* Name comes from the visible "Search..." text (2.5.3); the
                shortcut is exposed separately through aria-keyshortcuts. */}
            <Search className="size-6 shrink-0" />
            <span className="flex-1 truncate">Search...</span>
            <span className="text-mc-400" aria-hidden="true">Ctrl K</span>
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            className={cn(mcIconButton, 'xl:hidden')}
            aria-label="Search components"
            aria-keyshortcuts="Control+K"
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

        {/* Mobile quick actions, docked in the header: Search -> Menu */}
        <div aria-label="Quick actions" role="group" className="flex items-center gap-2 self-center md:hidden">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenSearch();
            }}
            aria-label="Search components"
            aria-keyshortcuts="Control+K"
            title="Search components"
            className={mcIconButton}
          >
            <Search className="size-6" />
          </button>
          <button
            ref={menuToggleRef}
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls={mobileOpen ? 'mobile-nav' : undefined}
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
            data-modal-keep=""
          />
        )}
      </AnimatePresence>

      {/* Mobile menu: an Ore popup that drops from the header, right-aligned
          under the menu button. */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            ref={mobileMenuRef}
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-nav-title"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={motionTransitions.springSmooth}
            style={{ maxHeight: `calc(100dvh - ${menuTop || 76}px - 8px)` }}
            className="mc-popup md:hidden absolute right-4 top-full z-40 mt-2 w-[calc(100vw-32px)] max-w-[280px] overflow-y-auto overscroll-contain p-0"
          >
            <div className="mb-[calc(2*var(--op))] flex min-h-11 items-center justify-between gap-2 pl-[calc(4*var(--op))]">
              <span id="mobile-nav-title" className="text-base leading-5 text-mc-50">Menu</span>
              <button type="button" onClick={closeMobileMenu} aria-label="Close menu" className="mc-cross-button mr-[calc(4*var(--op))]" />
            </div>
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
