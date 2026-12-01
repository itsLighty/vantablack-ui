// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "glitch-text",
  "name": "Glitch Text",
  "tagline": "Cybernetic glitch typography with 5 distinct kinetic animation modes",
  "description": "A multi-modal cybernetic glitch typography component featuring 5 distinct animation variants (RGB split chromatic aberration, cyberpunk clip-slicing, analog VHS tracking loss, matrix rune scramble decode, and electrical voltage surge).",
  "category": "Motion",
  "badges": [
    "Glitch",
    "Cyberpunk",
    "Kinetic Typography",
    "Interactive"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/glitch-text.json",
  "installPromptHash": "00950d83ef5801cb075676420bf4919d11c1906168cd92ae9bdccfe41395f108",
  "features": [
    "5 distinct visual glitch modes: 'rgb-split', 'slice', 'vhs', 'scramble', and 'pulse'",
    "Interactive trigger options: 'continuous' periodic looping, on 'hover', or interactive 'click' burst",
    "Dual chromatic color customization (color1/color2, with backward-compatible greenColor/purpleColor)",
    "Calibrated multi-tiered intensity scaling: 'low', 'medium', and 'high'",
    "Screen-reader safe: rendered as unbroken native text with aria-hidden on decorative duplicate slices",
    "Full prefers-reduced-motion compliance freezing all displacements into clean resting text",
    "Polymorphic rendering via the 'as' prop ('span', 'h1', 'h2', 'p', etc.) with full ref forwarding"
  ],
  "props": [
    {
      "name": "text",
      "type": "string",
      "description": "The text string to animate with the cybernetic glitch effects"
    },
    {
      "name": "variant",
      "type": "'rgb-split' | 'slice' | 'vhs' | 'scramble' | 'pulse'",
      "default": "'rgb-split'",
      "description": "Visual animation mode: chromatic aberration, horizontal slicing, VHS jitter, matrix decode, or voltage pulse"
    },
    {
      "name": "trigger",
      "type": "'continuous' | 'hover' | 'click'",
      "default": "'continuous'",
      "description": "Interaction trigger mode governing when the glitch animation activates"
    },
    {
      "name": "color1",
      "type": "string",
      "default": "'#9ddf77'",
      "description": "Primary chromatic aberration color (alias: greenColor)"
    },
    {
      "name": "color2",
      "type": "string",
      "default": "'#89afff'",
      "description": "Secondary chromatic aberration color (alias: purpleColor)"
    },
    {
      "name": "intensity",
      "type": "'low' | 'medium' | 'high'",
      "default": "'medium'",
      "description": "Glitch magnitude scaling multiplier for displacement, skew, and jitter"
    },
    {
      "name": "duration",
      "type": "number",
      "default": "0.5",
      "description": "Duration in seconds of an active glitch burst cycle"
    },
    {
      "name": "repeatDelay",
      "type": "number",
      "default": "2.5",
      "description": "Rest interval in seconds between continuous glitch bursts"
    },
    {
      "name": "as",
      "type": "keyof JSX.IntrinsicElements",
      "default": "'span'",
      "description": "HTML tag to render as (e.g. 'h1', 'h2', 'span', 'p', 'div')"
    },
    {
      "name": "className",
      "type": "string",
      "description": "Additional CSS classes for font size, weight, color, and positioning"
    }
  ],
  "accessibility": [
    "Decorative split layers and slice artifacts are marked with aria-hidden='true' so screen readers read the text clearly once",
    "Under prefers-reduced-motion: reduce, all jitter, slice displacement, and color oscillations are neutralized"
  ],
  "createdAt": "2026-09-20",
  "usageCode": "import { GlitchText } from \"@/components/ui/glitch-text\";\n\nexport function Demo() {\n  return (\n    <div className=\"flex flex-col items-center gap-6 p-8\">\n      {/* 1. RGB Split (Chromatic Aberration) */}\n      <GlitchText\n        as=\"h2\"\n        text=\"CHROMATIC SPLIT\"\n        variant=\"rgb-split\"\n        color1=\"#89ffe1\"\n        color2=\"#ff8a8a\"\n        className=\"text-4xl font-black tracking-tight\"\n      />\n\n      {/* 2. Cyberpunk Slicing */}\n      <GlitchText\n        as=\"h2\"\n        text=\"CYBERPUNK SLICE\"\n        variant=\"slice\"\n        color1=\"#e1be7b\"\n        color2=\"#89afff\"\n        className=\"text-4xl font-black tracking-tight\"\n      />\n\n      {/* 3. Matrix Scramble Decode on Hover */}\n      <GlitchText\n        as=\"span\"\n        text=\"SYSTEM BREACH DETECTED\"\n        variant=\"scramble\"\n        trigger=\"hover\"\n        color1=\"#e1be7b\"\n        className=\"text-lg font-mono text-mc-gold cursor-pointer\"\n      />\n    </div>\n  );\n}",
  "dependencies": [
    "framer-motion"
  ],
  "files": [
    {
      "path": "src/components/ui/GlitchText.tsx",
      "type": "registry:ui",
      "target": "components/ui/glitch-text.tsx"
    },
    {
      "path": "src/lib/utils.ts",
      "type": "registry:lib",
      "target": "lib/utils.ts"
    },
    {
      "path": "src/lib/motion-hold.ts",
      "type": "registry:lib",
      "target": "lib/motion-hold.ts"
    }
  ]
};

export default component;
