'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * A premium dark profile card: a painted cover-art panel on top with a
 * Follow action, and a detail panel below holding avatar, name,
 * description, follower stats, and an outbound website link.
 *
 * Spring-tap on Follow (Rule 11) and a soft hover lift on the avatar
 * (Rule 12) are the only motion — everything else is static, in
 * keeping with the "minimal at idle, sophisticated on interaction"
 * philosophy (Rule 1).
 *
 * The Follow button lives in an isolated motion context so its scale
 * change never reflows the rest of the card.
 */
export interface ProfileCardProps extends React.HTMLAttributes<HTMLElement> {
  /** Display name shown in the detail panel header. */
  name?: string;
  /** Handle rendered as the small caption under the name. */
  username?: string;
  /** Biographical text shown under the name. */
  description?: string;
  /** Pre-formatted follower count (e.g. "24,3K"). */
  followers?: string;
  /** Pre-formatted post count (e.g. "72"). */
  posts?: string;
  /** Website domain (e.g. "jether.com"). */
  website?: string;
  /** Label for the primary action button. */
  actionLabel?: string;
  /** Optional click handler for the action button. */
  onAction?: () => void;
  className?: string;
}

// Pixel art helpers: every shape is a whole-texel rect, drawn crisp.
const px = { shapeRendering: 'crispEdges' as const, 'aria-hidden': true };

/**
 * Verified badge: an aqua stepped seal with a dark tick (12×12 texels, 2px
 * each). The tick is #1e1418 (text-on-aqua) so it reads at AA against the
 * #2ccea6 seal, and the badge carries an accessible "Verified" name.
 */
const VerifiedIcon: React.FC = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 12 12"
    shapeRendering="crispEdges"
    role="img"
    aria-label="Verified"
  >
    <title>Verified</title>
    <path d="M4 0h4v1h2v1h1v2h1v4h-1v2h-1v1H8v1H4v-1H2v-1H1V8H0V4h1V2h1V1h2z" fill="#2ccea6" />
    <path d="M3 6h1v1h1v1h1V7h1V6h1V5h1V4h1v1H9v1H8v1H7v1H6v1H5V8H4V7H3z" fill="#1e1418" />
  </svg>
);

/** The X (Twitter) mark redrawn on a 12×12 pixel grid. */
const XLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg width="24" height="24" viewBox="0 0 12 12" fill="currentColor" className={className} {...px}>
    <path d="M1 1h3v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v2H8v-1H7V9H6V8H5V7H4V6H3V5H2V4H1z" />
    <path d="M10 1h1v1h-1v1H9v1H8v1H7V4h1V3h1V2h1zM5 7h1v1H5v1H4v1H3v1H1v-1h1V9h1V8h1V7z" />
  </svg>
);

/**
 * Cover art: a monochrome Ore night sky. Flat grey bands (no gradients),
 * square stars and the game's square moon, over a stepped hill line. 4px texels.
 */
const STARS: [string, number][] = [
  ['6%', 24], ['14%', 64], ['22%', 16], ['31%', 92], ['38%', 40], ['47%', 12], ['55%', 72],
  ['63%', 28], ['71%', 104], ['80%', 52], ['88%', 20], ['94%', 84], ['10%', 128], ['44%', 136],
];
const HILLS = [36, 44, 44, 52, 60, 60, 52, 44, 36, 36, 28, 28, 36, 44, 52, 52, 44, 36, 28, 20, 20, 28, 36, 44];

const CoverArtwork: React.FC = () => (
  <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#120c10]">
    <div className="absolute inset-x-0 top-[96px] h-[48px] bg-[#1a1216]" />
    <div className="absolute inset-x-0 top-[144px] bottom-0 bg-[#392a32]" />
    {STARS.map(([left, top], i) => (
      <span
        key={i}
        className={cn('absolute size-1', i % 3 === 0 ? 'bg-mc-50' : 'bg-[#aba092]')}
        style={{ left, top }}
      />
    ))}
    {/* square moon with craters */}
    <div className="absolute right-[18%] top-[24px] size-12 bg-mc-100">
      <span className="absolute left-2 top-2 size-3 bg-mc-200" />
      <span className="absolute right-2 top-5 size-2 bg-mc-200" />
      <span className="absolute left-4 bottom-2 size-2 bg-mc-200" />
    </div>
    {/* stepped hill silhouette */}
    <div className="absolute inset-x-0 bottom-0 flex items-end">
      {HILLS.map((h, i) => (
        <span key={i} className="flex-1 bg-[#120c10]" style={{ height: h }} />
      ))}
    </div>
  </div>
);

/** A sample 8×8 pixel avatar logo (light tile, dark blocks). */
const AvatarLogo: React.FC = () => (
  <svg width="64" height="64" viewBox="0 0 8 8" {...px}>
    <rect width="8" height="8" fill="#f3eed5" />
    <path d="M2 1h2v2H2zM4 1h2v3H5v1H4zM2 3h2v3H3V5H2zM4 4h2v2H4z" fill="#120c10" />
  </svg>
);

export const ProfileCard: React.FC<ProfileCardProps> = ({
  name = 'Suraj',
  username = '@surajmaurya_m',
  description = 'Building Vantablack UI. Engineer.',
  followers = '200K',
  posts = '72',
  website = 'ui.vantablack4.com',
  actionLabel = 'Follow',
  onAction,
  className,
  ...props
}) => {

  return (
    <article
      className={cn(
        'mc-popup relative mx-auto w-full max-w-[586px] overflow-hidden text-mc-50 text-base leading-[20px]',
        className
      )}
      {...props}
    >
      {/* ============== Cover ============== */}
      <div
        className={cn(
          'relative h-[260px] w-full',
          'max-sm:h-[180px]'
        )}
      >
        <CoverArtwork />

        {/* Secondary + primary action — grouped at the bottom-right
            of the cover. The Follow button is a motion.button so the
            spring-tap (Rule 11) is owned by the Motion runtime. */}
        <div
          className={cn(
            'absolute bottom-[12px] right-[12px] flex items-center gap-[8px]',
            'max-sm:bottom-2 max-sm:right-2'
          )}
        >
          <button
            type="button"
            aria-label="Open X (Twitter) profile in a new tab"
            className="mc-button flex size-[52px] items-center justify-center p-0"
          >
            <XLogo />
          </button>

          <motion.button
            type="button"
            onClick={onAction}
            aria-label={actionLabel}
            // Ore buttons give feedback by face colour + sinking into the ledge (no scale).
            className="mc-button mc-button-colored h-[52px] w-[120px] px-[10px] text-base leading-[20px] font-normal whitespace-nowrap"
          >
            {actionLabel}
          </motion.button>
        </div>
      </div>

      {/* ============== Details ============== */}
      <div
        className={cn(
          'relative px-[20px] pb-[8px] pt-16',
          'max-sm:px-3 max-sm:pt-14'
        )}
      >
        {/* Avatar — slightly elevates on hover (Rule 12). Stays
            pinned to the cover seam regardless of responsive padding
            because the surrounding detail panel owns its position. */}
        <div
          className={cn(
            'mc-slot absolute left-[20px] top-[-52px] flex size-[104px] items-center justify-center',
            'max-sm:left-3 max-sm:top-[-44px] max-sm:size-[88px]'
          )}
        >
          <AvatarLogo />
        </div>

        {/* Name + verified tick — kept inline so the tick never drops
            to a new line regardless of the name's length. */}
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="m-0 truncate text-2xl leading-[36px] font-normal text-mc-50">
            {name}
          </h2>
          <VerifiedIcon />
        </div>

        {/* Handle */}
        <p className="truncate text-[#aba092]">
          {username}
        </p>

        {/* Bio */}
        <p className="mt-[12px] max-w-[500px] text-[#dcd1bc]">
          {description}
        </p>

        {/* Follower + post counts */}
        <div className="mt-[12px] flex flex-wrap items-center gap-x-[24px] gap-y-[4px]">
          <span>
            <strong className="font-normal text-mc-50">{followers}</strong>{' '}
            <span className="text-[#dcd1bc]">Followers</span>
          </span>
          <span>
            <strong className="font-normal text-mc-50">{posts}</strong>{' '}
            <span className="text-[#dcd1bc]">Posts</span>
          </span>
        </div>

        {/* Outbound link — Rule 33: a visible focus ring keeps the
            card keyboard-navigable. target="_blank" gets a rel
            pairing for safety (Rule 75: external link hygiene). */}
        <a
          href={`https://${website}`}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={`Visit ${website} (opens in a new tab)`}
          className="group mt-[8px] -ml-[8px] flex min-h-[44px] w-fit items-center gap-[8px] px-[8px] text-mc-gold outline-none hover:bg-[rgb(255_255_255/0.14)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-0 focus-visible:outline-mc-50"
        >
          <Globe aria-hidden="true" className="size-6 shrink-0" />
          {website}
        </a>
      </div>
    </article>
  );
};

export default ProfileCard;
