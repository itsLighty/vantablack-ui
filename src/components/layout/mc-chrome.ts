/**
 * Class recipes for the documentation site's chrome (navbar, sidebars, docs
 * panels). Each one is built only from the Ore UI primitives in
 * src/styles/minecraft.css, in the plum + gold default palette: a #22171d
 * canvas, #120c10 header base, #2a1d24 panels with #45343d borders, gold for
 * branding, links and the active choice, ivory text.
 */

/** Standard Ore button: 52px tall, 10px side padding, 8px icon gap. Dark face. */
export const mcButton =
  'mc-button inline-flex h-[52px] items-center justify-center gap-2 px-[10px] text-base text-mc-50 whitespace-nowrap select-none focus-visible:outline-none';

/** Compact Ore button (Ore minimum, 44px) for dense rows: footers, toolbars. */
export const mcButtonSm =
  'mc-button inline-flex h-11 items-center justify-center gap-2 px-3 text-base text-mc-50 whitespace-nowrap select-none focus-visible:outline-none';

/** Secondary action: raised plum face, ivory label. */
export const mcButtonGeneral = 'mc-button-general';

/** The one primary CTA of a group: gold face, dark label. */
export const mcButtonCta = 'mc-button-colored';

/** Square Ore icon button (44×44, 16px glyph). */
export const mcIconButton =
  'mc-button inline-flex size-11 shrink-0 items-center justify-center text-mc-50 select-none focus-visible:outline-none';

/**
 * Ore textbox: #1a1216 well, #171014 top shadow, 46px tall. The primitive
 * draws the 1-unit ivory focus ring itself, so nothing here may cancel it.
 */
export const mcField = 'mc-field h-[46px] w-full px-3 text-base text-mc-50';

/** Search textbox: like mcField, with the muted #aba092 hint. */
export const mcSearchField = `${mcField} placeholder:text-mc-400`;

/** Ore popup / card surface (#2a1d24 body, #120c10 outline). */
export const mcPopup = 'mc-popup bg-transparent text-mc-50';

/**
 * Panel: #2a1d24 surface inside a 1-unit #45343d border. Used for the docs
 * nav rail, the API table and other framed regions on the canvas.
 */
export const mcRail = 'relative border-2 border-mc-600 bg-mc-750';

/** Kept for older call sites: a framed panel (was the Java list well). */
export const mcListPanel = mcRail;

/** Ore textbox used as a read-only code/output well. */
export const mcWell = 'mc-field text-mc-50';

/**
 * Ore nav item row (OreNavbar item): at least 40px, 8px side padding, faint
 * hover. The row grows instead of clipping: a long label (or one under WCAG
 * text spacing) wraps, between words first and mid-word only as a last
 * resort (1.4.10, 1.4.12). A label in its own span also needs min-w-0.
 * Selected rows add mcRowSelected.
 */
export const mcRow =
  'relative flex w-full min-h-10 items-center gap-3 px-3 py-[6px] text-left text-base text-mc-50 [overflow-wrap:anywhere] cursor-pointer select-none hover:bg-white/[0.06] focus-visible:z-10 focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_#fbf9de]';

/** Selected nav row (mc-selected-nav): #392a32 face, gold label, 2-unit gold bar on the left. */
export const mcRowSelected =
  'mc-selected-nav hover:bg-mc-700 focus-visible:shadow-[inset_0_0_0_2px_#fbf9de,inset_4px_0_0_#e1be7b]';

/** Nav group header (non-clickable): section-heading tan label over a subtle divider. */
export const mcRowHeader =
  'flex min-h-10 items-center px-3 py-[6px] text-base [overflow-wrap:anywhere] text-mc-heading border-b-2 border-mc-divider select-none';

/** Screen / page title (Minecraft Ten, 32px). */
export const mcTitle = 'mc-title text-2xl font-normal text-mc-50';

/** Section heading (Minecraft Ten, 32px — Ten is never used below 32px): tan. */
export const mcHeading = 'mc-title text-2xl font-normal text-mc-heading';

/** Small heading / label (16px Minecraft Seven, never Ten). */
export const mcSubheading = 'text-base font-normal text-mc-50';

/** Ore secondary copy (#dcd1bc). */
export const mcMuted = 'text-mc-300';

/** Meta and hints (#aba092): dates, counts, captions. */
export const mcMeta = 'text-mc-400';

/** Eyebrow over a title ("Directory", "Documentation"): section-heading tan. */
export const mcEyebrow = 'text-base text-mc-heading';

/**
 * Keyboard focus for bare text and links: the Ore 1-unit (2px) ivory ring,
 * offset one unit so it never sits on the glyphs.
 */
export const mcFocusRing =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50 focus-visible:outline-offset-2';

/** Text link: gold, lighter gold on hover, ivory ring + underline on focus. */
export const mcLink = `text-mc-gold hover:text-mc-brand-hover focus-visible:underline cursor-pointer ${mcFocusRing}`;

/**
 * Text link inside running prose: mcLink plus a persistent underline (offset
 * 2 units, 1 unit thick), so it is told from the text around it by more than
 * colour (1.4.1). Breadcrumbs and nav keep plain mcLink.
 */
export const mcInlineLink = `${mcLink} underline underline-offset-[calc(2*var(--op))] decoration-[length:var(--op)]`;

/** Ore item slot tile (44×44): sunken well, lighter face on hover/focus. */
export const mcSlotTile =
  'mc-slot relative flex items-center justify-center hover:bg-mc-700 focus-visible:outline-2 focus-visible:outline-mc-50 focus-visible:outline-offset-0';

/** Ore textbox used for code: 12px side padding, 8px vertical, scrolls sideways. */
export const mcCodeWell =
  'mc-field block px-3 py-3 text-base text-mc-50 whitespace-pre overflow-x-auto';

/**
 * The current choice of a segmented group: Ore selectable button, sunk gold
 * face with the ivory indicator bar.
 */
export const mcButtonActive = 'mc-button-current cursor-default';

/** Segmented group: adjacent buttons overlap one unit so outlines fuse. */
export const mcSegment = '[&>*+*]:-ml-[2px]';

/** Ore dark canvas. */
export const mcCanvas = 'bg-[var(--bg)]';

/** Ore seamless close button (pixel ✕). */
export const mcCrossButton = 'mc-cross-button size-7';

/**
 * Calm preview stage: a #22171d well inside a #120c10 outline, with the Ore
 * 2-unit #171014 top shadow.
 */
export const mcStage = 'relative border-2 border-mc-900 bg-[#22171d] shadow-[inset_0_4px_0_#171014]';

/** Ore divider under/over a block (1 unit dark + faint light line). */
export const mcSeparated =
  "relative before:absolute before:inset-x-0 before:top-0 before:h-1 before:content-[''] before:pointer-events-none before:bg-mc-900 after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:content-[''] after:pointer-events-none after:bg-mc-900";
