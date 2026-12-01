'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight, ExternalLink } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface NavItem {
  id?: string;
  label: string;
  href: string;
  icon?: React.ReactNode;
  badge?: string;
  active?: boolean;
  external?: boolean;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
}

export interface GlassNavbarProps {
  /** Brand / Logo element or text */
  brand?: React.ReactNode;
  /** Brand link destination */
  brandHref?: string;
  /** Navigation links */
  items?: NavItem[];
  /** Right-hand side call-to-action button or custom element */
  cta?: React.ReactNode;
  /** Currently active item ID or label */
  activeId?: string;
  /** Floating pill style vs full-width attached bar */
  variant?: 'floating' | 'full-width';
  /** Sticky positioning at the top of the viewport */
  sticky?: boolean;
  /** Enable background blur glassmorphism effect */
  glass?: boolean;
  /** Additional container classes */
  className?: string;
  /** Callback when navigation item is clicked */
  onItemSelect?: (item: NavItem) => void;
}

/** Ore hnav badge: borderless #ebe3cb box with #1e1418 text, for badges inside tabs. */
const badgeClass = 'mc-tab-badge';

export const GlassNavbar: React.FC<GlassNavbarProps> = ({
  brand = (
    <div className="flex items-center gap-2">
      <div className="mc-slot flex size-11 items-center justify-center text-base leading-5 text-mc-50">
        E
      </div>
      <span className="text-base leading-5 text-mc-50">Vantablack UI</span>
    </div>
  ),
  brandHref = '/',
  items = [
    { label: 'Overview', href: '#overview' },
    { label: 'Components', href: '#components', badge: '16+' },
    { label: 'Showcase', href: '#showcase' },
    { label: 'Docs', href: '#docs' },
  ],
  cta = (
    <a
      href="#get-started"
      className="mc-button mc-button-colored inline-flex h-[52px] items-center justify-center gap-2 whitespace-nowrap px-4 text-base leading-5 no-underline"
    >
      <span>Get Started</span>
      <ArrowRight className="size-6" />
    </a>
  ),
  activeId,
  variant = 'floating',
  sticky = true,
  glass = true,
  className,
  onItemSelect,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<string>(
    activeId || (items.find((i) => i.active)?.label ?? items[0]?.label ?? '')
  );
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (activeId) {
      setActiveItem(activeId);
    }
  }, [activeId]);

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    setActiveItem(item.id || item.label);
    if (item.onClick) {
      item.onClick(e);
    }
    if (onItemSelect) {
      onItemSelect(item);
    }
    setMobileMenuOpen(false);
  };

  const isFloating = variant === 'floating';

  return (
    <header
      ref={navRef}
      className={cn(
        'w-full z-50',
        sticky && 'sticky top-0',
        isFloating ? 'pt-3 sm:pt-4 px-4 sm:px-6' : 'px-0',
        className
      )}
      role="banner"
    >
      {/* Ore UI: floating = an Ore popup bar (#2a1d24, #120c10 outline);
          full-width = a screen header strip closed by an Ore divider. Ore has
          no blur: "glass" lays a translucent black over the page instead. */}
      <div
        className={cn(
          'relative mx-auto',
          isFloating ? 'mc-popup max-w-5xl !border-[8px] px-2' : 'w-full px-4 py-2 sm:px-8',
          !isFloating && (glass ? 'bg-[rgb(10_7_9/0.3)]' : 'bg-[#1a1216]')
        )}
      >
        <nav
          className="flex items-center justify-between gap-4"
          aria-label="Main Navigation"
        >
          {/* Brand / Logo */}
          <a
            href={brandHref}
            className="flex items-center gap-2 text-inherit no-underline focus-ring rounded-none shrink-0 cursor-pointer"
            aria-label="Home"
          >
            {brand}
          </a>

          {/* Desktop Navigation: an Ore horizontal navbar. Each item is a 54px
              mc-tab joined to its neighbour at one unit (-2px); the current
              item sinks into the #2a1d24 mc-tab-selected face with a gold label
              and gold indicator. Ivory text elsewhere; hover is the tab's own
              #392a32 face. */}
          <div className="hidden md:flex items-end pl-[2px]">
            {items.map((item) => {
              const currentId = item.id || item.label;
              const isCurrent = activeItem === currentId;

              return (
                <a
                  key={currentId}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  onClick={(e) => handleLinkClick(e, item)}
                  className={cn(
                    'mc-tab relative -ml-[2px] flex h-[54px] shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap px-4 text-base leading-5 text-mc-50 no-underline focus-visible:z-10',
                    isCurrent && 'mc-tab-selected z-[1]'
                  )}
                  aria-current={isCurrent ? 'page' : undefined}
                >
                  {item.icon && (
                    <span className="flex size-6 shrink-0 items-center justify-center text-current [&>svg]:size-6">
                      {item.icon}
                    </span>
                  )}
                  <span>{item.label}</span>
                  {item.badge && <span className={badgeClass}>{item.badge}</span>}
                  {item.external && <ExternalLink className="size-6" />}
                </a>
              );
            })}
          </div>

          {/* Desktop Right Action Area / CTA */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {cta}
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex md:hidden items-center gap-2">
            {cta && (
              <div className="hidden sm:block">
                {cta}
              </div>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="mc-button flex size-[52px] items-center justify-center p-0 text-mc-50"
            >
              <motion.div
                key={mobileMenuOpen ? 'close' : 'menu'}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={motionTransitions.springSnappy}
              >
                {mobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
              </motion.div>
            </button>
          </div>
        </nav>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -8, height: 0 }}
              transition={motionTransitions.springGentle}
              className="overflow-hidden md:hidden"
            >
              <div className="mc-separator-top mt-2 w-full" />
              <div className="flex flex-col gap-1 pb-1 pt-2">
                {items.map((item) => {
                  const currentId = item.id || item.label;
                  const isCurrent = activeItem === currentId;

                  return (
                    <a
                      key={currentId}
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      onClick={(e) => handleLinkClick(e, item)}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={cn(
                        'flex h-11 cursor-pointer items-center justify-between px-4 text-base leading-5 no-underline outline-none',
                        isCurrent ? 'mc-selected-nav' : 'text-mc-300 hover:bg-[#392a32] hover:text-mc-50 focus-visible:shadow-[inset_0_0_0_2px_#fbf9de]'
                      )}
                    >
                      <div className="flex items-center gap-2">
                        {item.icon && (
                          <span className="flex size-6 items-center justify-center text-current [&>svg]:size-6">
                            {item.icon}
                          </span>
                        )}
                        <span>{item.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.badge && <span className={badgeClass}>{item.badge}</span>}
                        {item.external && <ExternalLink className="size-6 text-mc-300" />}
                      </div>
                    </a>
                  );
                })}

                {cta && (
                  <div className="mt-2 flex flex-col pt-1 [&>*]:w-full">
                    <div className="mc-separator-top mb-3 w-full" />
                    {cta}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {!isFloating && <div className="mc-separator-top absolute inset-x-0 bottom-[-4px]" />}
      </div>
    </header>
  );
};
