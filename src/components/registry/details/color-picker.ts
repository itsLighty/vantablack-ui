// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "color-picker",
  "name": "Color Picker",
  "tagline": "Pixel colour picker with Ore sliders and swatch slots",
  "description": "An Ore-styled colour picker: a stepped pixel saturation and brightness well, Ore hue and alpha sliders, hex, RGB and HSL fields with validation, preset and recent swatch slots, and an EyeDropper button.",
  "category": "Forms",
  "badges": [
    "Ore UI",
    "Forms",
    "Accessible",
    "Tailwind"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/color-picker.json",
  "installPromptHash": "ad133277982f321c808b7e64ae269337ceb88ab3799bc6fabadca355c20ae957",
  "features": [
    "Saturation/brightness well drawn in 4px steps (canvas, pixelated) inside a #7a6872 Ore edge, with a square pixel handle",
    "Ore hue and alpha sliders with stone handles; the alpha track sits on a plum checkerboard",
    "Hex field with live validation and an Ore invalid state; RGB and HSL fields behind an Ore segmented switch",
    "Preset swatch slots (gold frame when selected), recent colours and a previous/new comparison chip",
    "EyeDropper button where the browser supports it (hidden otherwise)",
    "Controlled or uncontrolled; onChange(hex, { rgb, hsl, hsv, alpha })"
  ],
  "props": [
    {
      "name": "value",
      "type": "string",
      "default": "undefined",
      "description": "Controlled colour (#rgb, #rrggbb or #rrggbbaa)"
    },
    {
      "name": "defaultValue",
      "type": "string",
      "default": "'#e1be7b'",
      "description": "Starting colour when uncontrolled"
    },
    {
      "name": "onChange",
      "type": "(hex: string, detail: { rgb, hsl, hsv, alpha }) => void",
      "default": "undefined",
      "description": "Fires on every change"
    },
    {
      "name": "onChangeComplete",
      "type": "(hex: string, detail) => void",
      "default": "undefined",
      "description": "Fires when a pick settles (pointer up, Enter, swatch, eyedropper)"
    },
    {
      "name": "alpha",
      "type": "boolean",
      "default": "false",
      "description": "Show the alpha slider and field; hex gains alpha digits below 100%"
    },
    {
      "name": "presets",
      "type": "{ name: string; value: string }[]",
      "default": "palette + dyes",
      "description": "Preset swatches"
    },
    {
      "name": "showRecent",
      "type": "boolean",
      "default": "true",
      "description": "Show the recent colours row"
    },
    {
      "name": "defaultRecent",
      "type": "string[]",
      "default": "[]",
      "description": "Starting recent colours"
    },
    {
      "name": "maxRecent",
      "type": "number",
      "default": "8",
      "description": "How many recent colours to keep"
    },
    {
      "name": "eyedropper",
      "type": "boolean",
      "default": "true",
      "description": "Offer the EyeDropper button where supported"
    },
    {
      "name": "defaultFormat",
      "type": "'hex' | 'rgb' | 'hsl'",
      "default": "'hex'",
      "description": "Field mode shown first"
    },
    {
      "name": "label",
      "type": "string",
      "default": "'Colour'",
      "description": "Name used in the picker's labels"
    },
    {
      "name": "areaHeight",
      "type": "number",
      "default": "160",
      "description": "Height of the saturation/brightness well in px"
    }
  ],
  "accessibility": [
    "The saturation/brightness well is a 2D slider: arrows move it (Shift for 10% steps) and aria-valuetext reads \"Saturation 60%, Brightness 80%\"",
    "Hue and alpha are role=\"slider\" with arrows, Page Up/Down, Home and End",
    "Invalid hex entries set aria-invalid and point to a visible error message",
    "The format switch and presets are radio groups with arrow-key navigation; every swatch has a name",
    "Ivory focus rings on every control; selected swatches keep their gold frame on hover"
  ],
  "createdAt": "2026-12-01",
  "usageCode": "import { useState } from \"react\";\nimport { ColorPicker, MINECRAFT_DYE_COLORS } from \"@/components/ui/color-picker\";\n\nexport function AccentPicker() {\n  const [accent, setAccent] = useState(\"#e1be7b\");\n\n  return <ColorPicker value={accent} onChange={(hex) => setAccent(hex)} presets={MINECRAFT_DYE_COLORS} />;\n}",
  "dependencies": [],
  "files": [
    {
      "path": "src/components/ui/ColorPicker.tsx",
      "type": "registry:ui",
      "target": "components/ui/color-picker.tsx"
    },
    {
      "path": "src/lib/utils.ts",
      "type": "registry:lib",
      "target": "lib/utils.ts"
    }
  ]
};

export default component;
