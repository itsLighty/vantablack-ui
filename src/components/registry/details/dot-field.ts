// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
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
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/dot-field",
  "installPromptHash": "4ea2fb58bd86737219a17bea130cb5771d820ee336a1662962b98eccb9d64da4",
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
      "default": "'#58585a'",
      "description": "Start colour (dithered towards gradientTo)"
    },
    {
      "name": "gradientTo",
      "type": "string",
      "default": "'#373a39'",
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
  "usageCode": "import { DotField } from \"@/components/ui/dot-field\";\n\nexport function Demo() {\n  return (\n    <div className=\"relative w-full h-[300px] overflow-hidden rounded-none bg-mc-900\">\n      <DotField\n        dotRadius={1.5}\n        dotSpacing={14}\n        gradientFrom=\"rgba(0, 170, 170, 0.35)\"\n        gradientTo=\"rgba(85, 85, 255, 0.25)\"\n      />\n    </div>\n  );\n}",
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
