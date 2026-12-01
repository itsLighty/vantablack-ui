// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "button",
  "name": "Button",
  "tagline": "Multi-variant button system with tactile physics",
  "description": "A versatile, production-ready button system with 8 visual variants, 4 sizes, an Ore pixel-spinner loading state, icon slots, and spring tap feedback.",
  "category": "Buttons",
  "badges": [
    "Multi-variant",
    "Spring Tap",
    "Micro-interactions",
    "Accessible"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/button.json",
  "installPromptHash": "6daaa01d693949622a1f5e7e01a657f1892069ac211f7352853e1b3557d43c8f",
  "features": [
    "8 visual variants: Primary (the green CTA), Secondary (stone), Outline (dark), Ghost, Destructive, Success (dark face, green label), Link, Gradient",
    "4 sizes, all at least 44px tall: Small 44px, Medium 52px, Large 64px (104px minimum width), and a 52px square Icon",
    "Spring tap micro-interaction (whileTap 0.97) via Framer Motion",
    "Loading state = Ore 7×7 pixel spinner + label (8px gap) with aria-busy",
    "Left and right icon slots with automatic sizing and gap alignment",
    "Full width layout support (fullWidth)",
    "Ore UI construction: 1-unit outline, bevel, extrusion that sinks on press, white focus ring"
  ],
  "props": [
    {
      "name": "variant",
      "type": "'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'success' | 'link' | 'gradient'",
      "default": "'primary'",
      "description": "Visual presentation style"
    },
    {
      "name": "size",
      "type": "'sm' | 'md' | 'lg' | 'icon'",
      "default": "'md'",
      "description": "Dimensions and typography scale"
    },
    {
      "name": "isLoading",
      "type": "boolean",
      "default": "false",
      "description": "Shows the Ore pixel spinner before the label and disables interaction"
    },
    {
      "name": "loadingText",
      "type": "string",
      "default": "undefined",
      "description": "Optional label shown after the spinner while loading"
    },
    {
      "name": "leftIcon",
      "type": "React.ReactNode",
      "default": "undefined",
      "description": "Icon element placed before children"
    },
    {
      "name": "rightIcon",
      "type": "React.ReactNode",
      "default": "undefined",
      "description": "Icon element placed after children"
    },
    {
      "name": "fullWidth",
      "type": "boolean",
      "default": "false",
      "description": "Stretches button to 100% width of parent container"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "Prevents interaction and applies the Ore disabled face"
    }
  ],
  "accessibility": [
    "Native <button> semantics with explicit type=\"button\" default",
    "Ore 1-unit white focus ring on keyboard :focus-visible (skipped when disabled)",
    "Proper aria-busy and disabled accessibility states",
    "Respects prefers-reduced-motion media query"
  ],
  "createdAt": "2026-08-19",
  "usageCode": "import { Button } from \"@/components/ui/button\";\nimport { Sparkles, ArrowRight } from \"lucide-react\";\n\nexport function Demo() {\n  return (\n    <div className=\"flex flex-wrap items-center gap-3\">\n      <Button variant=\"primary\" leftIcon={<Sparkles className=\"w-4 h-4\" />}>\n        Get Started\n      </Button>\n      <Button variant=\"secondary\">Secondary</Button>\n      <Button variant=\"outline\">Outline</Button>\n      <Button variant=\"ghost\">Ghost</Button>\n      <Button variant=\"destructive\">Destructive</Button>\n    </div>\n  );\n}",
  "dependencies": [
    "framer-motion"
  ],
  "files": [
    {
      "path": "src/components/ui/Button.tsx",
      "type": "registry:ui",
      "target": "components/ui/button.tsx"
    },
    {
      "path": "src/lib/utils.ts",
      "type": "registry:lib",
      "target": "lib/utils.ts"
    },
    {
      "path": "src/lib/motion-tokens.ts",
      "type": "registry:lib",
      "target": "lib/motion-tokens.ts"
    },
    {
      "path": "src/lib/mc.tsx",
      "type": "registry:lib",
      "target": "lib/mc.tsx"
    }
  ],
  "featured": true
};

export default component;
