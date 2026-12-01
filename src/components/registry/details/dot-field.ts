// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "dot-field",
  "name": "Dot Field",
  "tagline": "Lightweight static Canvas particle matrix background",
  "description": "High-performance lightweight static Canvas dot matrix background with dynamic gradient coloring and responsive density scaling.",
  "category": "Motion",
  "badges": [
    "HTML5 Canvas",
    "Static Visual",
    "Zero Overhead"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/dot-field.json",
  "installPromptHash": "b741304a540b037215d6c49a1ae91f5a0edd0eb38f8fe461cc5bc860e711913d",
  "features": [
    "Hardware-accelerated HTML5 Canvas rendering",
    "Zero CPU overhead — renders once and updates only on resize",
    "Two colours blended with a 4×4 ordered (Bayer) pixel dither, square dots on the 2px grid",
    "Responsive ResizeObserver layout support"
  ],
  "props": [
    {
      "name": "dotRadius",
      "type": "number",
      "default": "1.5",
      "description": "Dot size in px, snapped to the 2px grid (min 2)"
    },
    {
      "name": "dotSpacing",
      "type": "number",
      "default": "14",
      "description": "Spacing between adjacent dots in the grid (px)"
    },
    {
      "name": "gradientFrom",
      "type": "string",
      "default": "'#4d3b45'",
      "description": "Start colour (dithered towards gradientTo)"
    },
    {
      "name": "gradientTo",
      "type": "string",
      "default": "'#2a1d24'",
      "description": "End colour"
    },
    {
      "name": "className",
      "type": "string",
      "default": "''",
      "description": "Optional container CSS class"
    }
  ],
  "accessibility": [
    "Canvas decorative element",
    "Aria-hidden/pointer-events safe layer"
  ],
  "createdAt": "2026-08-08",
  "usageCode": "import { DotField } from \"@/components/ui/dot-field\";\n\nexport function Demo() {\n  return (\n    <div className=\"relative w-full h-[300px] overflow-hidden rounded-none bg-mc-900\">\n      <DotField\n        dotRadius={1.5}\n        dotSpacing={14}\n        gradientFrom=\"rgba(225, 190, 123, 0.35)\"\n        gradientTo=\"rgba(190, 154, 110, 0.25)\"\n      />\n    </div>\n  );\n}",
  "dependencies": [],
  "files": [
    {
      "path": "src/components/ui/DotField.tsx",
      "type": "registry:ui",
      "target": "components/ui/dot-field.tsx"
    },
    {
      "path": "src/components/ui/DotField.css",
      "type": "registry:ui",
      "target": "components/ui/dot-field.css"
    }
  ]
};

export default component;
