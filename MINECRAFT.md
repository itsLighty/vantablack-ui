# Vantablack UI — Minecraft · Ore UI edition

Vantablack UI ports every component of its upstream library (see the
attribution in README.md) to **Ore UI**, the interface style of
current Minecraft (Bedrock), as specified by the community
*Minecraft – Ore UI Style* Figma file. It uses a dark take on Ore UI with a
plum and gold palette, and Ore's colour sets for meaning. Components keep their props,
behaviour, responsive layout and Framer Motion animation.

The construction follows ore-ui-react (MIT), a 1:1 implementation of that
Figma file. Unofficial fan project, not affiliated with Mojang or Microsoft.
The fonts in `public/fonts/minecraft-*` and the hotbar sprites in
`public/mc/gui` come from the game and minecraft.net. They're fine for a
private project; don't publish them in a public package.

## The Ore construction

Every control is one element drawn with hard-edged layers:

| Layer | Spec |
| --- | --- |
| Outline | 1 unit `#1e1e1f` around the whole control |
| Face | Flat colour |
| Light bevel | 1 unit translucent white, top and left edges of the face |
| Stroke | 1 unit lighter colour, right and bottom edges of the face |
| Extrusion | 2-unit solid block under the face, inside the outline |
| Hover | Darker face, brighter bevel |
| Press | Face sinks 2 units into the extrusion (the extrusion disappears) |
| Focus | 1-unit white ring outside the outline |

One Ore unit = `--op` = **2px**. Every border, gap and size is a multiple. No
gradients, blur, rounding, noise or text shadow.

## Primitives (`src/styles/minecraft.css`)

| Class | Ore element |
| --- | --- |
| `mc-button` | Button, dark face (default) |
| `+ mc-button-colored` / `-general` / `-destructive` / `-warning` / `-realms` | Green CTA / light stone / red / gold / purple |
| `mc-button-current` | Selected item in a group (green face) |
| `mc-button-highlighted` | Force the hover look (open trigger) |
| `mc-field` (+ `mc-field-highlighted`) | Textbox: `#313233` well, `#242425` 2-unit top shadow, white focus ring |
| `mc-checkbox` (+ `-checked` / `-indeterminate`) | 14×14 unit checkbox; checked = green with pixel check; disabled via `disabled` / `aria-disabled` / `data-disabled` |
| `mc-switch` + `mc-switch-handle` | OreSwitch 25×14 units: 12-unit track, raised stone handle, I/O glyphs; focus ring on the handle |
| `mc-ore-slider` + `mc-ore-slider-handle` | OreSlider: raised 6.5-unit track (`--fill`), 14.5-unit stone handle |
| `mc-menu-row` | OreMenuButton row: `#636365` gutter + `#999999` frame; stack with no gap (rows overlap 1 unit) |
| `mc-message` | Flat message strip: `--msg` colour, `--msg-text` (`#1e1e20` on light tones) |
| `mc-tag` (+ `-dark` / `-gold` / `-green` / `-red` / `-blue`) | Flat chip |
| `mc-popup-frame` + `mc-popup-header` / `mc-popup-body` / `mc-popup-actions` | Flush OrePopup composition |
| `mc-slider` + `mc-slider-handle` | Sunken track + stone handle (legacy) |
| `mc-tab` / `mc-tab-selected` | Tab-bar buttons; selected = light stone face |
| `mc-tab-header` | Tab-bar strip |
| `mc-popup` | Popup/card body `#373a39` with outline |
| `mc-popup-header` / `mc-popup-actions` | `#585959` header and action strips |
| `mc-panel` | Light stone surface (`#d0d1d5`, dark text) |
| `mc-slot` (+ `mc-slot-hover`) | Sunken tile / item slot |
| `mc-list` + `mc-selected` / `mc-selected-unfocused` | List area; selected row = lifted face + white ring |
| `mc-separator-top` / `-bottom` | Divider |
| `mc-tooltip` | Tooltip bubble |
| `mc-toast` / `mc-toast-system` / `mc-toast-light` (+ `mc-toast-title`) | Toast `#1e1e1f`; blue Ore message with "!"; grey message |
| `mc-progress` + `mc-progress-fill` | Progress bar |
| `mc-cross-button` | Seamless close ✕ |
| `mc-title` | Minecraft Ten title face |

## Tokens

Greys (`bg-mc-*`, `text-mc-*`):

| Token | Hex | Use |
| --- | --- | --- |
| `mc-900` | `#1e1e1f` | Outline |
| `mc-850` | `#242425` | Field top shadow |
| `mc-800` | `#313233` | Field / slot surface |
| `mc-750` | `#373a39` | Popup body |
| `mc-700` | `#48494a` | Dark control face |
| `mc-600` | `#58585a` | Hover face |
| `mc-500` | `#6d6d6e` | Frames |
| `mc-400` | `#8c8d90` | Tertiary text |
| `mc-300` | `#b1b2b5` | Secondary text, hints |
| `mc-200` | `#d0d1d5` | Stone face |
| `mc-100` | `#e3e3e5` | Stone bevel |
| `mc-50` | `#ffffff` | Text |

Colours: `mc-dark-green #387e24` (CTA) · `mc-dark-red #ce2727` ·
`mc-dark-blue #2e6be5` · `mc-gold #e1b922` · `mc-dark-purple #7345e5` ·
`mc-dark-aqua #2ccea6`. Text-on-dark pastels: `mc-green #9ddf77` ·
`mc-red #ff8a8a` · `mc-blue #89afff` · `mc-yellow #ffec72` ·
`mc-light-purple #ad99e7` · `mc-aqua #89ffe1`. Every Tailwind palette colour
is remapped onto these by hue family.

Type: `Minecraft` (Seven-style body, built from the game's glyphs) at 16px;
`Minecraft Ten` for h1/h2 and `mc-title`. Large text only at 32/48/64px.

Both fonts are **COLRv0 colour fonts** (each glyph is one layer of itself in
`currentColor`). Browsers draw colour glyphs as plain paths instead of using
the platform text rasteriser, so on Windows there is no ClearType colour
fringing and no DirectWrite smoothing: with outlines on whole pixels, text is
exactly two colours, like the game. (Webfonts can't carry bitmap strikes, and
gasp/hinting flags are ignored, so this is the reliable route.) Keep text on
whole-pixel x positions — fractional transforms such as `-50%` of an odd width
reintroduce antialiasing. Minecraft Ten is re-gridded so one font pixel is
1/16 em: 2px at 32px, 3px at 48px, 4px at 64px.

Loading: `OreSpinner` from `src/lib/mc.tsx` (7×7 ring, 4-cell arc, 16 frames).

## Scripts

| Script | Does |
| --- | --- |
| `python -I scripts/build-minecraft-font.py <client.jar> public/fonts` | Builds the body font (COLR) from the game jar |
| `python -I scripts/build-minecraft-ten.py <minecraft-ten source> public/fonts/minecraft-ten.woff2` | Re-grids Minecraft Ten to whole pixels and makes it COLR |
| `npx tsx scripts/minecraftify.ts` | Codemod for new upstream components: colours, square, no blur, pixel sizes |
| `npx tsx scripts/generate-minecraft-palette.ts` | Regenerates `minecraft-palette.css` |
| `npx tsx scripts/generate-pixel-icons.ts` | lucide → pixel icon shim |
