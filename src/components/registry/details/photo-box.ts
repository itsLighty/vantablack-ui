// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "photo-box",
  "name": "Photo Box",
  "tagline": "Frosted paper box with fanning polaroids and tactile zoom inspection",
  "description": "Tactile Japanese stationery-inspired photo box featuring frosted glass translucency, sliding paper box mechanics, fanning polaroid prints, and full-bleed image zoom.",
  "category": "Motion",
  "badges": [
    "Polaroid",
    "Stationery",
    "Glassmorphism",
    "Motion",
    "Interactive"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/photo-box.json",
  "installPromptHash": "4f7fac2f7eb2f62762180770036ef21914f63165cca8cd2139417a598574c0f0",
  "features": [
    "Pixel-art cover with hard-edged Ore shading over the stacked prints",
    "Sliding paper box drawer physics with spring-tuned easing and offset lip reveal",
    "Tri-slot polaroid fanning layout that expands on hover, tap, or focus",
    "Click-to-zoom polaroid inspection view with high-res framing and title captions",
    "Accessible keyboard navigation (Tab through prints, Enter to expand, Esc to dismiss)",
    "Responsive auto-scaling stage with ResizeObserver keeping pixel-perfect geometry down to mobile screens"
  ],
  "props": [
    {
      "name": "prints",
      "type": "PhotoPrint[]",
      "default": "DEFAULT_PRINTS",
      "description": "Up to 3 photo prints to display inside the box slots (title, caption, src or art)"
    },
    {
      "name": "title",
      "type": "string",
      "default": "'写真箱'",
      "description": "Headline kanji or text displayed on the frosted cover"
    },
    {
      "name": "subtitle",
      "type": "string",
      "default": "'Photo Box · 3 prints'",
      "description": "Subtext printed beneath the headline title"
    },
    {
      "name": "open",
      "type": "boolean",
      "default": "undefined",
      "description": "Optional controlled open state for external hover or trigger controls"
    },
    {
      "name": "className",
      "type": "string",
      "default": "''",
      "description": "Optional CSS class overrides applied to the outer stage container"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "default": "undefined",
      "description": "Callback invoked whenever the box opens or closes"
    },
    {
      "name": "onSelect",
      "type": "(id: string | null) => void",
      "default": "undefined",
      "description": "Callback invoked when an individual polaroid print is inspected or closed"
    }
  ],
  "accessibility": [
    "Full keyboard navigation allowing Tab selection and Enter activation of unboxed polaroid prints",
    "Esc key listener to collapse enlarged polaroids and pinned touch drawers",
    "ARIA attributes including role=\"dialog\", aria-modal=\"true\", and aria-expanded",
    "Automatic prefers-reduced-motion detection with instantaneous transitions"
  ],
  "createdAt": "2026-10-14",
  "usageCode": "import { PhotoBox } from \"@/components/ui/photo-box\";\n\nexport function Demo() {\n  return (\n    <div className=\"w-full py-12 flex justify-center\">\n      <PhotoBox />\n    </div>\n  );\n}",
  "dependencies": [
    "framer-motion"
  ],
  "files": [
    {
      "path": "src/components/ui/PhotoBox.tsx",
      "type": "registry:ui",
      "target": "components/ui/photo-box.tsx"
    },
    {
      "path": "src/lib/hooks/useFocusTrap.ts",
      "type": "registry:lib",
      "target": "lib/hooks/useFocusTrap.ts"
    }
  ]
};

export default component;
