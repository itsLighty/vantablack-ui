/**
 * Class recipes for the documentation site's chrome (navbar, sidebars, docs
 * panels). Each one is built only from the Ore UI primitives in
 * src/styles/minecraft.css, so the site reads like the Ore UI docs: a #262627
 * canvas, #313233 rails with #1e1e1f outlines, dark Ore buttons, stone tabs.
 */

/** Standard Ore button: 52px tall, 10px side padding, 8px icon gap. Dark face. */
export const mcButton =
  'mc-button inline-flex h-[52px] items-center justify-center gap-2 px-[10px] text-base text-mc-50 whitespace-nowrap select-none focus-visible:outline-none';

/** Compact Ore button (Ore minimum, 44px) for dense rows: footers, toolbars. */
export const mcButtonSm =
  'mc-button inline-flex h-11 items-center justify-center gap-2 px-3 text-base text-mc-50 whitespace-nowrap select-none focus-visible:outline-none';

/** Secondary action: Ore "General" light stone face, dark label. */
export const mcButtonGeneral = 'mc-button-general';

/** The one primary CTA of a group: Ore "Colored" green face. */
export const mcButtonCta = 'mc-button-colored';

/** Square Ore icon button (44×44, 16px glyph). */
export const mcIconButton =
  'mc-button inline-flex size-11 shrink-0 items-center justify-center text-mc-50 select-none focus-visible:outline-none';

/** Ore textbox: #313233 well, #242425 top shadow, white ring on focus. 46px tall. */
export const mcField = 'mc-field h-[46px] w-full px-3 text-base text-mc-50 focus:outline-none';

/** Search textbox: like mcField, with the Ore #b1b2b5 hint. */
export const mcSearchField = `${mcField} placeholder:text-mc-300`;

/** Ore popup / card surface (#373a39 body, #1e1e1f outline). */
export const mcPopup = 'mc-popup bg-transparent text-mc-50';

/**
 * Ore rail / panel: #313233 surface inside a 1-unit #1e1e1f outline. Used for
 * the docs nav rail, the API table and other framed regions on the canvas.
 */
export const mcRail = 'relative border-2 border-mc-900 bg-mc-800';

/** Kept for older call sites: a framed #313233 panel (was the Java list well). */
export const mcListPanel = mcRail;

/** Ore textbox used as a read-only code/output well. */
export const mcWell = 'mc-field text-mc-50';

/**
 * Ore nav item row (OreNavbar item): 40px, 8px side padding, faint hover.
 * Selected rows add mcRowSelected.
 */
export const mcRow =
  'relative flex w-full min-h-10 items-center gap-3 px-3 py-[6px] text-left text-base text-mc-50 cursor-pointer select-none hover:bg-white/[0.06] focus-visible:z-10 focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_#ffffff]';

/** Selected nav row (Ore nav item selected): #48494a face, #2b2c2c top edge, #5a5b5c bottom edge. */
export const mcRowSelected =
  'bg-mc-700 hover:bg-mc-700 shadow-[inset_0_2px_0_#2b2c2c,inset_0_-2px_0_#5a5b5c] focus-visible:shadow-[inset_0_0_0_2px_#ffffff]';

/** Ore nav group header (non-clickable): #d0d1d4 label over a double divider. */
export const mcRowHeader =
  'flex min-h-10 items-center px-3 py-[6px] text-base text-[#d0d1d4] border-b-2 border-[#1d1e1f] shadow-[inset_0_-2px_0_#454647] select-none';

/** Screen / page title (Minecraft Ten, 32px). */
export const mcTitle = 'mc-title text-2xl font-normal text-mc-50';

/** Section heading (Minecraft Ten, 32px — Ten is never used below 32px). */
export const mcHeading = 'mc-title text-2xl font-normal text-mc-50';

/** Small heading / label (16px Minecraft Seven, never Ten). */
export const mcSubheading = 'text-base font-normal text-mc-50';

/** Ore secondary copy. */
export const mcMuted = 'text-mc-300';

/** Text link: Ore green, white on hover. */
export const mcLink =
  'text-mc-green hover:text-mc-50 focus-visible:outline-none focus-visible:underline cursor-pointer';

/** Ore item slot tile (44×44): sunken well, lighter face on hover/focus. */
export const mcSlotTile =
  'mc-slot relative flex items-center justify-center hover:bg-mc-700 focus-visible:outline-2 focus-visible:outline-mc-50 focus-visible:outline-offset-0';

/** Ore textbox used for code: 12px side padding, 8px vertical, scrolls sideways. */
export const mcCodeWell =
  'mc-field block px-3 py-3 text-base text-mc-50 whitespace-pre overflow-x-auto';

/**
 * The current choice of a segmented group: Ore selectable button, sunk green
 * face with the white indicator bar.
 */
export const mcButtonActive = 'mc-button-current cursor-default';

/** Segmented group: adjacent buttons overlap one unit so outlines fuse. */
export const mcSegment = '[&>*+*]:-ml-[2px]';

/** Ore dark canvas. */
export const mcCanvas = 'bg-[var(--bg)]';

/** Ore seamless close button (pixel ✕). */
export const mcCrossButton = 'mc-cross-button size-7';

/**
 * Calm preview stage: a #262627 well inside a #1e1e1f outline, with the Ore
 * 2-unit #242425 top shadow.
 */
export const mcStage = 'relative border-2 border-mc-900 bg-[#262627] shadow-[inset_0_4px_0_#242425]';

/** Ore divider under/over a block (1 unit dark + faint light line). */
export const mcSeparated =
  "relative before:absolute before:inset-x-0 before:top-0 before:h-1 before:content-[''] before:pointer-events-none before:bg-mc-900 after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:content-[''] after:pointer-events-none after:bg-mc-900";
