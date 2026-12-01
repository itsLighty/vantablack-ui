'use client';

import React, { useState, useRef, useEffect, useId, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  User,
  ArrowUpRight,
  Plus,
  X,
  ArrowLeft,
  Mail,
  Globe,
  ExternalLink,
} from 'lucide-react';
import { cn } from '../../lib/utils';

export type DynamicIslandState = 'collapsed' | 'expanded' | 'profile' | 'share';

export type DynamicIslandSocialPlatform =
  | 'github'
  | 'x'
  | 'twitter'
  | 'linkedin'
  | 'instagram'
  | 'email'
  | 'website'
  | 'custom';

export interface DynamicIslandSocialItem {
  type?: DynamicIslandSocialPlatform;
  href: string;
  label?: string;
  icon?: React.ReactNode;
}

export type DynamicIslandSocials =
  | DynamicIslandSocialItem[]
  | {
      github?: string;
      x?: string;
      twitter?: string;
      linkedin?: string;
      instagram?: string;
      email?: string;
      website?: string;
      [key: string]: string | undefined;
    };

export interface DynamicIslandMetadataItem {
  label: string;
  value: string;
}

export interface DynamicIslandProps {
  avatar?: string;
  avatarAlt?: string;
  name?: string;
  role?: string;
  description?: string;
  greeting?: string;
  statusText?: string;
  metadata?: DynamicIslandMetadataItem[];
  socials?: DynamicIslandSocials;
  defaultState?: DynamicIslandState;
  state?: DynamicIslandState;
  onStateChange?: (state: DynamicIslandState) => void;
  className?: string;
  profileContent?: React.ReactNode;
  shareContent?: React.ReactNode;
  children?: React.ReactNode;
  idPrefix?: string;
}

/* -------------------------------------------------------------------------- */
/* Built-in Social Platform Icons (12×12 pixel art, 2px per art pixel)        */
/* -------------------------------------------------------------------------- */

function PixelGlyph({ rows, className = 'size-6' }: { rows: string[]; className?: string }) {
  const rects: React.ReactNode[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (row[x] !== '#') {
        x++;
        continue;
      }
      let w = 1;
      while (row[x + w] === '#') w++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={w} height={1} />);
      x += w;
    }
  });
  return (
    <svg viewBox="0 0 12 12" fill="currentColor" aria-hidden="true" shapeRendering="crispEdges" className={className}>
      {rects}
    </svg>
  );
}

const GITHUB_ROWS = [
  '.#........#.',
  '.##......##.',
  '.##########.',
  '############',
  '##..####..##',
  '##..####..##',
  '############',
  '.##########.',
  '..########..',
  '...##..##...',
  '...##..##...',
  '............',
];
const X_ROWS = [
  '##........##',
  '.##......##.',
  '..##....##..',
  '...##..##...',
  '....####....',
  '.....##.....',
  '....####....',
  '...##..##...',
  '..##....##..',
  '.##......##.',
  '##........##',
  '............',
];
const LINKEDIN_ROWS = [
  '############',
  '############',
  '##.#########',
  '############',
  '##.##.#..###',
  '##.##..##.##',
  '##.##.###.##',
  '##.##.###.##',
  '##.##.###.##',
  '############',
  '############',
  '............',
];
const INSTAGRAM_ROWS = [
  '.##########.',
  '#..........#',
  '#.......##.#',
  '#...####...#',
  '#..#....#..#',
  '#..#....#..#',
  '#..#....#..#',
  '#..#....#..#',
  '#...####...#',
  '#..........#',
  '.##########.',
  '............',
];

/* Default avatar: an 8×8 blocky head (pixel-art placeholder), drawn at a whole
   number of CSS px per art pixel so it stays crisp inside its Ore slot. */
const AVATAR_ROWS = [
  'HHHHHHHH',
  'HHHHHHHH',
  'HSSSSSSH',
  'SSSSSSSS',
  'SWESSEWS',
  'SSSNNSSS',
  'SSMMMMSS',
  'SSSSSSSS',
];
const AVATAR_INK: Record<string, string> = {
  H: '#45343d', // hair (plum ramp)
  S: '#be9a6e', // skin
  N: '#a5835a', // nose shade
  W: '#fbf9de', // eye white
  E: '#7345e5', // iris
  M: '#6e5c66', // mouth
};

function PixelAvatar({ cell }: { cell: number }) {
  const rects: React.ReactNode[] = [];
  AVATAR_ROWS.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      let w = 1;
      while (row[x + w] === c) w++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={w} height={1} fill={AVATAR_INK[c]} />);
      x += w;
    }
  });
  return (
    <svg viewBox="0 0 8 8" width={8 * cell} height={8 * cell} aria-hidden="true" shapeRendering="crispEdges" className="block shrink-0">
      {rects}
    </svg>
  );
}

const GithubPlatformIcon: React.FC<{ className?: string }> = ({ className }) => <PixelGlyph rows={GITHUB_ROWS} className={className} />;
const XPlatformIcon: React.FC<{ className?: string }> = ({ className }) => <PixelGlyph rows={X_ROWS} className={className} />;
const LinkedinPlatformIcon: React.FC<{ className?: string }> = ({ className }) => <PixelGlyph rows={LINKEDIN_ROWS} className={className} />;
const InstagramPlatformIcon: React.FC<{ className?: string }> = ({ className }) => <PixelGlyph rows={INSTAGRAM_ROWS} className={className} />;

function renderPlatformIcon(item: DynamicIslandSocialItem): React.ReactNode {
  if (item.icon) return item.icon;
  switch (item.type) {
    case 'github':
      return <GithubPlatformIcon className="size-6" />;
    case 'x':
    case 'twitter':
      return <XPlatformIcon className="size-6" />;
    case 'linkedin':
      return <LinkedinPlatformIcon className="size-6" />;
    case 'instagram':
      return <InstagramPlatformIcon className="size-6" />;
    case 'email':
      return <Mail className="size-6" />;
    case 'website':
      return <Globe className="size-6" />;
    default:
      return <ExternalLink className="size-6" />;
  }
}


/* -------------------------------------------------------------------------- */
/* DynamicIsland Component                                                    */
/* -------------------------------------------------------------------------- */

export const DynamicIsland: React.FC<DynamicIslandProps> = ({
  avatar,
  avatarAlt,
  name = 'Suraj Maurya',
  role = 'Frontend Developer',
  description = 'Building thoughtful interfaces with React, Next.js, and Framer Motion.',
  greeting,
  statusText = 'Available for work',
  metadata,
  socials,
  defaultState = 'collapsed',
  state: controlledState,
  onStateChange,
  className,
  profileContent,
  shareContent,
  children,
  idPrefix,
}) => {
  const [internalState, setInternalState] = useState<DynamicIslandState>(defaultState);
  const isControlled = controlledState !== undefined;
  const currentState = isControlled ? controlledState : internalState;

  const rawId = useId();
  const instanceId = idPrefix || `dyn-island-${rawId.replace(/[:]/g, '')}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleStateChange = useCallback(
    (nextState: DynamicIslandState) => {
      if (!isControlled) {
        setInternalState(nextState);
      }
      onStateChange?.(nextState);
    },
    [isControlled, onStateChange]
  );

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    if (currentState === 'collapsed') return;

    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        handleStateChange('collapsed');
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleStateChange('collapsed');
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentState, handleStateChange]);

  // Normalize socials configuration
  const normalizedSocials: DynamicIslandSocialItem[] = useMemo(() => {
    if (!socials) {
      return [
        { type: 'github', href: 'https://github.com', label: 'GitHub' },
        { type: 'x', href: 'https://x.com', label: 'X (Twitter)' },
        { type: 'linkedin', href: 'https://linkedin.com', label: 'LinkedIn' },
        { type: 'instagram', href: 'https://instagram.com', label: 'Instagram' },
        { type: 'email', href: 'mailto:contact@example.com', label: 'Email' },
      ];
    }

    if (Array.isArray(socials)) return socials;

    const items: DynamicIslandSocialItem[] = [];
    const entries = Object.entries(socials);
    for (const [key, val] of entries) {
      if (!val) continue;
      const lower = key.toLowerCase();
      let type: DynamicIslandSocialPlatform = 'custom';
      let label = key;

      if (lower === 'github') {
        type = 'github';
        label = 'GitHub';
      } else if (lower === 'x' || lower === 'twitter') {
        type = 'x';
        label = 'X';
      } else if (lower === 'linkedin') {
        type = 'linkedin';
        label = 'LinkedIn';
      } else if (lower === 'instagram') {
        type = 'instagram';
        label = 'Instagram';
      } else if (lower === 'email') {
        type = 'email';
        label = 'Email';
      } else if (lower === 'website') {
        type = 'website';
        label = 'Website';
      }

      items.push({
        type,
        href: type === 'email' && !val.startsWith('mailto:') ? `mailto:${val}` : val,
        label,
      });
    }
    return items;
  }, [socials]);

  // Spring physics matching Vantablack UI motion philosophy
  const springTransition = shouldReduceMotion
    ? { duration: 0 }
    : {
        type: 'spring' as const,
        stiffness: 400,
        damping: 30,
        mass: 0.8,
      };

  const contentTransition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const };

  const effectiveGreeting = greeting || (name ? `Hello, I'm ${name}` : 'Welcome to Vantablack UI');

  // Ore UI: icon buttons are 44px dark Ore buttons with 2px-grid pixel glyphs;
  // the avatar sits in a sunken Ore tile; the island itself is an Ore toast
  // (#120c10 surface, hard 2-unit offset shadow).
  const iconButton = 'mc-button grid size-[44px] shrink-0 place-items-center';

  // Avatar with layoutId for spatial continuity: a sunken Ore slot holding the
  // photo, or the pixel-art head at 4px (44px slot) / 6px (60px slot) per art pixel.
  const renderAvatar = (sizeClass: string, isProfile = false) => {
    return (
      <motion.div
        layoutId={`${instanceId}-avatar`}
        transition={springTransition}
        className={cn('mc-slot relative flex shrink-0 items-center justify-center overflow-hidden select-none', sizeClass)}
      >
        {avatar ? (
          <img src={avatar} alt={avatarAlt || name || 'Avatar'} className="h-full w-full object-cover [image-rendering:pixelated]" />
        ) : (
          <div data-testid="dynamic-island-profile-icon" className="flex h-full w-full items-center justify-center">
            <PixelAvatar cell={isProfile ? 6 : 4} />
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div ref={containerRef} className="relative inline-flex items-center justify-center" role="region" aria-label="Dynamic Island">
      <motion.div
        layout
        transition={springTransition}
        className={cn(
          'relative z-30 inline-flex flex-col items-center justify-center overflow-hidden text-[#fbf9de]',
          // The built-in profile card is a flush Ore popup (header strip, body,
          // action strip) that keeps the toast's hard 2-unit drop shadow; every
          // other state is the Ore toast pill.
          currentState === 'profile' && !profileContent ? 'mc-popup-frame shadow-lg' : 'mc-toast',
          className
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {/* ============================================================= */}
          {/* STATE 1: COLLAPSED                                            */}
          {/* ============================================================= */}
          {currentState === 'collapsed' && (
            <motion.div
              key="island-collapsed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={contentTransition}
              className="flex items-center gap-[8px]"
            >
              {renderAvatar('size-[44px]')}
              <button
                type="button"
                onClick={() => handleStateChange('expanded')}
                aria-label="Expand dynamic island"
                aria-expanded={false}
                className={iconButton}
              >
                <Plus className="size-6" />
              </button>
            </motion.div>
          )}

          {/* ============================================================= */}
          {/* STATE 2: EXPANDED                                             */}
          {/* ============================================================= */}
          {currentState === 'expanded' && (
            <motion.div
              key="island-expanded"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={contentTransition}
              className="flex max-w-[calc(100vw-5rem)] flex-wrap items-center justify-end gap-[8px] sm:flex-nowrap"
            >
              {/* Avatar + greeting (the toast title) share the first row. The
                  greeting wraps instead of ending in "…"; on phones the
                  actions drop to a second row so it keeps a readable width. */}
              <div className="flex min-w-0 basis-full items-center gap-[8px] sm:basis-auto">
                {renderAvatar('size-[44px]')}
                <span className="mc-toast-title min-w-0 flex-1 break-words px-[4px] sm:max-w-[296px]">{effectiveGreeting}</span>
              </div>

              {children}

              {/* Action Buttons */}
              <div className="flex shrink-0 items-center gap-[8px]">
                <button type="button" onClick={() => handleStateChange('profile')} aria-label="View profile" title="View profile" className={iconButton}>
                  <User className="size-6" />
                </button>

                <button type="button" onClick={() => handleStateChange('share')} aria-label="Share links" title="Share links" className={iconButton}>
                  <ArrowUpRight className="size-6" />
                </button>

                <div aria-hidden className="h-[28px] w-[2px] bg-[#45343d]" />

                <button type="button" onClick={() => handleStateChange('collapsed')} aria-label="Collapse dynamic island" title="Collapse" className={iconButton}>
                  <X className="size-6" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ============================================================= */}
          {/* STATE 3: PROFILE                                              */}
          {/* ============================================================= */}
          {currentState === 'profile' && (
            <motion.div
              key="island-profile"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={contentTransition}
              className={cn('flex w-[400px] max-w-[calc(100vw-5rem)] flex-col', profileContent && 'p-[8px]')}
            >
              {profileContent || (
                <>
                  {/* Header strip: centred title + seamless close (back to summary) */}
                  <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px]">
                    <span aria-hidden="true" className="w-[28px] shrink-0" />
                    <span className="min-w-0 flex-[1_0_0] break-words text-center text-base leading-5 text-[#fbf9de]">Profile</span>
                    <button
                      type="button"
                      onClick={() => handleStateChange('expanded')}
                      aria-label="Back to summary"
                      title="Back to summary"
                      className="mc-cross-button"
                    />
                  </div>

                  <div className="mc-popup-body flex flex-col gap-[12px]">
                    {/* Identity: avatar slot · name / role */}
                    <div className="flex min-w-0 items-center gap-[12px]">
                      {renderAvatar('size-[60px]', true)}
                      <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
                        <h4 className="break-words text-base font-normal leading-5 text-[#fbf9de]">{name}</h4>
                        {role && <p className="break-words text-base leading-5 text-[#dcd1bc]">{role}</p>}
                      </div>
                    </div>

                    {/* Status: Ore green tag with a pixel status dot */}
                    {statusText && (
                      <span className="mc-tag mc-tag-green max-w-full self-start text-base">
                        <span aria-hidden="true" className="size-[8px] shrink-0 bg-[#1e1418]" />
                        <span className="min-w-0 whitespace-normal break-words">{statusText}</span>
                      </span>
                    )}

                    {description && <p className="text-base leading-5 text-[#dcd1bc]">{description}</p>}

                    {/* Metadata: a sunken Ore well of label / value rows split by
                        the subtle plum divider */}
                    {metadata && metadata.length > 0 && (
                      <dl className="mc-slot flex flex-col">
                        {metadata.map((item, idx) => (
                          <div
                            key={idx}
                            className={cn(
                              'flex min-w-0 flex-wrap items-start justify-between gap-x-[12px] px-[12px] py-[8px] text-base leading-5',
                              idx > 0 && 'border-t-2 border-[#352730]'
                            )}
                          >
                            <dt className="shrink-0 text-[#aba092]">{item.label}</dt>
                            <dd className="ml-auto min-w-0 break-words text-right text-[#fbf9de]">{item.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>

                  {/* Action strip: gold primary + plum secondary (stacked on phones) */}
                  <div className="mc-popup-actions flex flex-col gap-[8px] p-[8px] sm:flex-row">
                    <button
                      type="button"
                      onClick={() => handleStateChange('share')}
                      className="mc-button mc-button-colored inline-flex h-[52px] min-w-0 flex-1 items-center justify-center gap-[8px] px-[10px] text-base leading-5 whitespace-nowrap"
                    >
                      <span>Share Profile</span>
                      <ArrowUpRight className="size-6 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStateChange('expanded')}
                      className="mc-button mc-button-general inline-flex h-[52px] shrink-0 items-center justify-center gap-[8px] px-[16px] text-base leading-5 whitespace-nowrap"
                    >
                      <ArrowLeft className="size-6 shrink-0" />
                      <span>Back</span>
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* ============================================================= */}
          {/* STATE 4: SHARE                                                */}
          {/* ============================================================= */}
          {currentState === 'share' && (
            <motion.div
              key="island-share"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={contentTransition}
              className="flex max-w-[calc(100vw-5rem)] items-center gap-[8px]"
            >
              {shareContent || (
                <>
                  <button type="button" onClick={() => handleStateChange('expanded')} aria-label="Back to overview" title="Back to overview" className={iconButton}>
                    <ArrowLeft className="size-6" />
                  </button>

                  <div aria-hidden className="h-[28px] w-[2px] shrink-0 bg-[#45343d]" />

                  {/* Social icons row */}
                  <div className="no-scrollbar flex items-center gap-[8px] overflow-x-auto p-[2px]">
                    {normalizedSocials.length === 0 ? (
                      <span className="px-[8px] text-base leading-5 text-[#dcd1bc]">No links configured</span>
                    ) : (
                      normalizedSocials.map((item, idx) => (
                        <a
                          key={`${item.href}-${idx}`}
                          href={item.href}
                          target={item.type === 'email' ? undefined : '_blank'}
                          rel={item.type === 'email' ? undefined : 'noopener noreferrer'}
                          aria-label={item.label || item.type || 'Social link'}
                          title={item.label || item.type}
                          className={iconButton}
                        >
                          {renderPlatformIcon(item)}
                        </a>
                      ))
                    )}
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
