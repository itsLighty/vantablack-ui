# Accessibility follow-up (WCAG 2.2 AA)

The plum and gold reskin passed council review. These items come from the exhaustive accessibility sweep (council round 36, Sol). They are behaviour issues in individual components, and nearly all of them come from the original upstream components rather than from the reskin.

**Already fixed (shared pass):**
- the Pause animations toggle (`src/lib/motion-pause.tsx`, `src/lib/motion-hold.ts`);
- the site overlays (mobile navbar, catalogue drawer, site search, fullscreen preview);
- component cards and the catalogue status;
- inline link underlines;
- launch-offer and search names;
- hero and API-default reflow;
- missing focus rings;
- the DataTable and PaymentReceiptPrinter contrast failures;
- copy-result announcements (`src/lib/use-announce.tsx`).

The rows below are what remains. Each item names the WCAG criterion, the file and the fix.

## Overlays and focus (2.4.3, 2.4.11, 4.1.2)

The navbar, `navigation.tsx` and `SpotlightSearch` now follow a shared modal pattern: `useFocusTrap`, `useInertBackground` (`src/lib/hooks/useInertBackground.ts`), Escape, and focus return. Use the same pattern for these:

| Component | Fix |
|---|---|
| CommandMenu | Use the modal focus pattern and return focus to the opener after Escape. Make the input a combobox over the results, scroll the active item into view, and give it an inset marker. |
| MorphingDialog, SettleModal, Sidebar (mobile) | Move focus inside on open, make the background inert, contain Tab, and restore the opener on close. |
| NotificationBell, NotificationStack | Bell: close on Escape and return focus to the bell. Stack: when a card is removed, move focus to the next Dismiss button or to the stack trigger. Announce new notifications and unread-count changes (4.1.3). |
| FocusMode | Make the dimmed cards inert. Keep Exit in the focus order, and announce the active card. |
| GlassNavbar | Include "Vantablack UI" in the home link's name (2.5.3). Escape from a mobile link should restore the menu button. |
| PeekCard | Use a native disclosure with `aria-expanded`/`aria-controls` and a visible focus ring. Add a hover bridge, and make Escape dismiss it and return focus (1.4.13). |

## Keyboard and pointer alternatives (2.1.1, 2.5.7)

| Component | Fix |
|---|---|
| DensityLens | Make the lens focusable and movable with the keyboard, and hide the magnified clone from assistive technology. |
| RevealCard | Use a native disclosure, or show the telemetry as persistent text. |
| GlitchText (Click mode), GravityParticleBurst, ShootingStars ("summon") | Add native buttons that trigger the same actions. |
| LiveLineChart, PullToRefresh | Chart: make the plot focusable and inspectable with the arrow keys. Make Pause/Resume visible labels, with Live/Paused as separate status text. Pull to refresh: replace the hidden Refresh fallback with a visible button. |
| DragToConfirm | Keep one visible native confirm button, expose drag progress separately, and announce success. |
| MetricHUD | Make the metric options a named radio group, make Copy a sibling, and give the selected option a visible marker beyond the face colour. |
| AIAgentActivity, CodeSnippetDeck, ScrollProgressNav, StickyPages | Give each overflowing scroll pane its own named tab stop with a visible ring. |
| AvatarStack | Show the full name on keyboard focus, or as a persistent caption. |

## Semantics and names (1.3.1, 4.1.2, 2.5.3, 4.1.3)

| Component | Fix |
|---|---|
| ActivityFeed | Turn the filters into a named group of pressed buttons, or link the tabs to the feed panel. Announce result counts and copy results. |
| AdvancedDataTable | Include the visible number in the "Rows per page" name. Give the active picker row an inset focus marker. |
| AirportMatrixClock, TextScrambleDecoder | Provide screen-reader text (city and time; the decoded value) and hide the painted or changing glyphs. |
| AnimatedFileUpload | Give each file a named `progressbar` with a value. Announce start, completion and errors. |
| AnimatedTabs | Name the tablist and connect tabs and panels with `aria-controls`/`aria-labelledby`. Add roving focus and arrow-key navigation. |
| CarSmokePageTransition | Replace the nested trigger with a single native button whose name matches its visible label. |
| DataTable | Mobile cards: put each checkbox in a cell, or render the cards as a list of labelled fields. |
| DonutChart | Hide the transparent hit paths from assistive technology, and drive the active segment from the legend buttons. |
| GooeyMenu | Base the trigger's name on its visible selection. Give the keyboard-active option an inset marker. |
| PaymentStatus | Name the copy button from its visible, shortened ID. Expose the full ID as a description. |
| PhotoBox | Name the cover with `aria-labelledby` pointing at the rendered title and subtitle. |
| PillNavigation | Turn the primary items into menu buttons (`aria-haspopup`, `aria-expanded`, `aria-controls`) instead of tabs with no panels. |
| RecoveryLedger | Use a native disclosure button, with the Revert buttons as siblings named "Revert version …". |
| Sidebar, SmallFloatingDock | Sidebar: name the button by its visible "Collapse" label and expose the shortcut separately. Dock: include "4 notifications" in the Security control's name. |
| SmartComparison | Add screen-reader text beside the included/excluded symbols. Make the tooltip hoverable and dismissable, with a solid focus ring. |
| StoryCard | Render the active story as an article with its own action link. Neighbouring stories become title-named buttons, and off-screen clones leave the tab order. |
| StretchSwitch | Name each switch from its visible label and description, and require a name when there is no visible label. |

## Hover and focus content (1.4.13)

Make the popup, and the pointer path into it, hoverable. Keep the value while the pointer is inside, and support Escape. For chart scrubbers, a pinned readout outside the plot also works.

Affected: DirectionalTooltip, AvatarStack, FloatingActionDock, SmallFloatingDock, the collapsed Sidebar, the shared chart tooltip (`src/lib/chart-primitives.tsx`), FunnelChart, InteractiveAreaChart, LiveLineChart and TrafficCard.

## Reflow at 320px and text spacing (1.4.10, 1.4.12)

Let rows wrap, give text columns `min-width: 0`, use minimum heights instead of fixed heights, and cap controls to the stage width.

Affected:
- ActivityHeatmap, Breadcrumb and Stepper demos.
- AdvancedDataTable, AIAgentActivity, AIResponse.
- BatchGestureTray, ExpandableDataRow, SelectionBasket, ParticleDelete.
- Chat, DensityLens, DependencyTrace, FocusMode, MetricHUD.
- The CommandMenu, SpotlightSearch, Meteors, RainbowButton and TypewriterButton triggers.
- DirectionalTooltip, Earnings, InteractiveAreaChart, MorphingMegaMenu, SignUp, SlidePagination, UnfoldAccordion.
- DotShader, InteractiveTimeline, ProductTour.
- FAQ: the first category is cut off. GooeyMenu: a 300px trigger in a 240px stage.
- MorphingIcon, SplitButton, TextScrambleDecoder.
- MoneyCard, NotFound, PackageBox, PaymentReceiptPrinter, ProfileCard, WalletCard.
- SchedulePlanner, SmartComparison, SmoothAccordion, StackUnfoldPanel, StoryCard.
- DonutChart, ScrollProgressNav, SpeedWarp, StatCard, ThinkingOrb, TrafficCard, WaveTransition.

## Other

| Component | Criterion | Fix |
|---|---|---|
| DepthCorridor | 2.5.8 | Interior markers are 16×44px. Make each hit area at least 24px wide, or space them out. |
| Bookshelf | 2.4.7 | The book that slides forward on focus covers the left and right sides of its focus ring. Redesign the focus state. |
| Demo pause buttons (Meteors, GlyphMatrix, ThinkingOrb) | — | Their own Resume does nothing while the global Pause animations setting is on. Disable or label it in that state. |
