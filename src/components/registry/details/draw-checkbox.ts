// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "draw-checkbox",
  "name": "DrawCheckbox",
  "tagline": "Checkmark draws itself, then settles",
  "description": "A checkbox whose checkmark draws itself (path length animation) and settles with a tiny overshoot. The box scales from 0.9 -> 1.04 -> 1.0 for a tactile snap feel.",
  "category": "Forms",
  "badges": [
    "Path Draw",
    "Overshoot",
    "Indeterminate",
    "Light & Dark"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/draw-checkbox.json",
  "installPromptHash": "2d10e9fd3550f7ee52cb73e7e8e3fbf10f1e1b7f6c26a5efdf806d8fee6e8fb1",
  "features": [
    "Checkmark animates via stroke-dashoffset (path length 0 -> 1) with a snappy draw curve",
    "Box scales 0.9 -> 1.04 -> 1.0 for a tiny physical overshoot, then settles",
    "Indeterminate state draws a bar from left to right via scaleX origin",
    "Accent background swaps to var(--accent) when checked — theme aware",
    "Full controlled / uncontrolled state support, plus ref forwarding"
  ],
  "props": [
    {
      "name": "label",
      "type": "React.ReactNode",
      "default": "undefined",
      "description": "Label text displayed next to the box"
    },
    {
      "name": "description",
      "type": "string",
      "default": "undefined",
      "description": "Helper text below the label"
    },
    {
      "name": "indeterminate",
      "type": "boolean",
      "default": "false",
      "description": "When true, renders a horizontal bar instead of a checkmark"
    },
    {
      "name": "checked",
      "type": "boolean",
      "default": "undefined",
      "description": "Controlled checked state"
    },
    {
      "name": "defaultChecked",
      "type": "boolean",
      "default": "false",
      "description": "Initial checked state (uncontrolled)"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "Prevents interaction"
    }
  ],
  "accessibility": [
    "Hidden native <input type=\"checkbox\"> preserves semantics and screen-reader support",
    "Visible box is a label proxy — clicking it forwards to the native input",
    "Disabled state communicated both visually and via aria-disabled"
  ],
  "createdAt": "2026-09-03",
  "usageCode": "import { DrawCheckbox } from \"@/components/ui/draw-checkbox\";\n\nexport function Demo() {\n  return (\n    <div className=\"space-y-3\">\n      <DrawCheckbox label=\"Email me product updates\" description=\"We send about one email per month.\" defaultChecked />\n      <DrawCheckbox label=\"Indeterminate option\" indeterminate />\n      <DrawCheckbox label=\"Accept terms\" />\n    </div>\n  );\n}",
  "dependencies": [
    "framer-motion"
  ],
  "files": [
    {
      "path": "src/components/ui/DrawCheckbox.tsx",
      "type": "registry:ui",
      "target": "components/ui/draw-checkbox.tsx"
    },
    {
      "path": "src/lib/utils.ts",
      "type": "registry:lib",
      "target": "lib/utils.ts"
    }
  ]
};

export default component;
