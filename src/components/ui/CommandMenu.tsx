'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Layout, BookOpen, Terminal, CornerDownLeft, Cpu, GitPullRequest } from 'lucide-react';
import { GithubIcon } from '../icons/GithubIcon';
import { cn, copyToClipboard } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { GITHUB_URL } from '../../lib/constants';
import { CATALOG_INDEX } from '../registry/catalog-index';

export interface CommandItem {
  id: string;
  title: string;
  category: 'Components' | 'Documentation' | 'Actions' | 'Navigation';
  icon: React.ReactNode;
  shortcut?: string;
  onSelect: () => void;
}

export interface CommandMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectComponent?: (id: string) => void;
  onNavigateDocs?: (topicId?: string) => void;
}

/** White Ore pixel magnifier (the shared Search icon is a coloured sprite). */
const SEARCH_GLYPH = ['.XXXX...', 'X....X..', 'X....X..', 'X....X..', 'X....X..', '.XXXX...', '.....XX.', '......XX'];
const SearchGlyph: React.FC<{ className?: string }> = ({ className }) => (
  <svg aria-hidden viewBox="0 0 8 8" width={16} height={16} fill="currentColor" shapeRendering="crispEdges" className={className}>
    {SEARCH_GLYPH.flatMap((r, y) => Array.from(r).map((c, x) => (c === 'X' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)))}
  </svg>
);

export const CommandMenu: React.FC<CommandMenuProps> = ({
  isOpen,
  onClose,
  onSelectComponent,
  onNavigateDocs,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const commandItems: CommandItem[] = useMemo(() => {
    // Dynamic component entries derived from generated catalog
    const componentEntries: CommandItem[] = CATALOG_INDEX.map((comp) => ({
      id: comp.id,
      title: comp.name,
      category: 'Components',
      icon: comp.category === 'Motion' ? <Sparkles className="size-4" /> : <Layout className="size-4" />,
      shortcut: 'C',
      onSelect: () => {
        onSelectComponent?.(comp.id);
        onClose();
      },
    }));

    const docEntries: CommandItem[] = [
      {
        id: 'doc-intro',
        title: 'Docs: Introduction & Vision',
        category: 'Documentation',
        icon: <BookOpen className="size-4" />,
        shortcut: 'D',
        onSelect: () => {
          onNavigateDocs?.('introduction');
          onClose();
        },
      },
      {
        id: 'doc-quickstart',
        title: 'Docs: Quick Start & shadcn CLI',
        category: 'Documentation',
        icon: <Terminal className="size-4" />,
        shortcut: 'D',
        onSelect: () => {
          onNavigateDocs?.('quick-start');
          onClose();
        },
      },
      {
        id: 'doc-architecture',
        title: 'Docs: Automatic Structure & Registry Engine',
        category: 'Documentation',
        icon: <Cpu className="size-4" />,
        shortcut: 'D',
        onSelect: () => {
          onNavigateDocs?.('architecture');
          onClose();
        },
      },
      {
        id: 'doc-collaboration',
        title: 'Docs: How to Collaborate & Add Components',
        category: 'Documentation',
        icon: <GitPullRequest className="size-4" />,
        shortcut: 'D',
        onSelect: () => {
          onNavigateDocs?.('collaboration');
          onClose();
        },
      },
    ];

    const actionEntries: CommandItem[] = [
      {
        id: 'cli-add',
        title: 'Copy CLI Add Command',
        category: 'Actions',
        icon: <Terminal className="size-4" />,
        shortcut: '⌘C',
        onSelect: () => {
          copyToClipboard('npx shadcn add https://ui.vantablack4.com/r/magnetic-button.json');
          onClose();
        },
      },
      {
        id: 'github-repo',
        title: 'View GitHub Repository',
        category: 'Navigation',
        icon: <GithubIcon className="size-4" />,
        shortcut: 'G',
        onSelect: () => {
          window.open(GITHUB_URL, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
    ];

    return [...componentEntries, ...docEntries, ...actionEntries];
  }, [onSelectComponent, onNavigateDocs, onClose]);

  const filteredItems = useMemo(() => {
    return commandItems.filter(
      (item) =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
    );
  }, [commandItems, query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        }
      }
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
      } else if (e.key === 'Enter' && filteredItems[selectedIndex]) {
        e.preventDefault();
        filteredItems[selectedIndex].onSelect();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 sm:px-6"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-mc-950/65"
          />

          {/* Palette: Ore popup — #120c10 frame, header strip, searchbox,
              joined menu rows, actions strip with the key hints. */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={motionTransitions.springSnappy}
            className="relative z-10 w-full max-w-xl overflow-hidden mc-popup-frame text-mc-50 shadow-[4px_4px_0_0_rgb(0_0_0/0.5)]"
          >
            <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px] text-base leading-5">
              <span className="min-w-0 flex-[1_0_0] truncate text-center">Command Palette</span>
              <span className="inline-flex shrink-0 items-center gap-[8px]">
                <button type="button" onClick={onClose} aria-label="Close command palette" className="mc-cross-button" />
              </span>
            </div>

            {/* Ore searchbox */}
            <div className="p-[10px]">
              <div className="mc-field flex h-[46px] items-center gap-3 px-3">
                <SearchGlyph className="shrink-0 text-[#dcd1bc]" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(0);
                  }}
                  placeholder="Search components, docs, actions..."
                  aria-label="Search commands"
                  className="w-full min-w-0 bg-transparent text-base leading-5 text-mc-50 placeholder:text-[#dcd1bc] focus:outline-none"
                />
                <kbd className="mc-tag shrink-0 text-base">Esc</kbd>
              </div>
            </div>

            {/* Results: joined Ore menu rows (OreMenuButton), flush to the frame */}
            {/* exactly six 56px rows (54px pitch, 1-unit overlap): never a half-cut row */}
            <div className="max-h-[326px] overflow-y-auto" role="listbox" aria-label="Commands">
              {filteredItems.length === 0 ? (
                <div className="py-8 px-2 text-center text-base text-[#dcd1bc]">
                  No commands or documentation matching "{query}"
                </div>
              ) : (
                <div className="flex flex-col">
                  {filteredItems.map((item, idx) => {
                    const isSelected = idx === selectedIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={item.onSelect}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        role="option"
                        aria-selected={isSelected}
                        data-active={isSelected ? 'true' : undefined}
                        className={cn(
                          // content: 16px icon slot, 12px gap, 8px/10px inside the 1u gutter + 1u frame
                          'mc-menu-row relative flex w-full min-h-[56px] items-center justify-between gap-[12px] px-[14px] py-[12px] text-base leading-5 text-left'
                          // active row = Ore hover face (#2a1d24) via data-active;
                          // white stays for :focus-visible only
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-[12px]">
                          <span className="flex size-4 shrink-0 items-center justify-center">{item.icon}</span>
                          <span className="truncate">{item.title}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-[12px]">
                          <span className="hidden sm:inline text-[#dcd1bc]">{item.category}</span>
                          {isSelected && <CornerDownLeft className="size-4" />}
                          {item.shortcut && (
                            <kbd className="mc-tag mc-tag-dark min-w-7 justify-center">
                              {item.shortcut}
                            </kbd>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer: Ore actions strip with key hints */}
            <div className="mc-popup-actions flex items-center justify-between gap-3 px-[12px] py-[12px] text-base leading-5 text-mc-50">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-2">
                  <kbd className="mc-tag mc-tag-dark">↑↓</kbd> navigate
                </span>
                <span className="flex items-center gap-2">
                  <kbd className="mc-tag mc-tag-dark">↵</kbd> select
                </span>
              </div>
              <span className="hidden sm:inline whitespace-nowrap">{filteredItems.length} results</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
