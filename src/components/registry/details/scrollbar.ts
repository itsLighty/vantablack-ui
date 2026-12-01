// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "scrollbar",
  "name": "Scrollbar",
  "tagline": "Ore scroll area with draggable pixel scrollbars",
  "description": "An Ore-styled scroll area: native scrolling in a focusable viewport with custom Minecraft scrollbars, a dark framed track and a raised plum thumb that turns gold on hover and drag.",
  "category": "Navigation",
  "badges": [
    "Ore UI",
    "Scroll",
    "Accessible",
    "Tailwind"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/scrollbar.json",
  "installPromptHash": "ec7105a7e5bfacd2cfc9ae72ea9ac83e835213fbe2dc23cf5c1dcda8baa3deb5",
  "features": [
    "Keeps native scrolling: wheel, touch, keyboard and scroll anchoring all work unchanged",
    "Vertical, horizontal or both bars on a 2px grid: #1a1216 well in a #120c10 frame, raised Ore thumb",
    "Drag the thumb, click the track to page (hold to repeat), wheel over the bar to scroll",
    "Optional Ore step buttons with pixel chevrons (press and hold to repeat)",
    "Visibility modes: always, on hover/focus, or only while scrolling"
  ],
  "props": [
    {
      "name": "children",
      "type": "ReactNode",
      "description": "Scrollable content"
    },
    {
      "name": "orientation",
      "type": "'vertical' | 'horizontal' | 'both'",
      "default": "'vertical'",
      "description": "Which scrollbars to draw"
    },
    {
      "name": "type",
      "type": "'always' | 'hover' | 'scroll'",
      "default": "'hover'",
      "description": "When the bars are visible"
    },
    {
      "name": "maxHeight",
      "type": "number | string",
      "default": "undefined",
      "description": "Maximum viewport height (number = px)"
    },
    {
      "name": "height",
      "type": "number | string",
      "default": "undefined",
      "description": "Fixed viewport height (number = px)"
    },
    {
      "name": "steppers",
      "type": "boolean",
      "default": "false",
      "description": "Show Ore step buttons at both ends of each bar"
    },
    {
      "name": "step",
      "type": "number",
      "default": "40",
      "description": "Pixels scrolled by one step button press"
    },
    {
      "name": "scrollHideDelay",
      "type": "number",
      "default": "900",
      "description": "For type 'scroll': ms the bars stay after scrolling stops"
    },
    {
      "name": "aria-label",
      "type": "string",
      "default": "'Scrollable content'",
      "description": "Accessible name of the scrollable region"
    },
    {
      "name": "aria-labelledby",
      "type": "string",
      "default": "undefined",
      "description": "Id of an element naming the region"
    },
    {
      "name": "viewportClassName",
      "type": "string",
      "default": "undefined",
      "description": "Classes for the scrolling viewport (put padding here)"
    },
    {
      "name": "viewportRef",
      "type": "Ref<HTMLDivElement>",
      "default": "undefined",
      "description": "Ref to the scrolling viewport"
    },
    {
      "name": "onScroll",
      "type": "UIEventHandler<HTMLDivElement>",
      "default": "undefined",
      "description": "Scroll events of the viewport"
    },
    {
      "name": "paused",
      "type": "boolean",
      "default": "false",
      "description": "Skip the bar fade (automatic with reduced motion or Pause animations)"
    },
    {
      "name": "className",
      "type": "string",
      "default": "undefined",
      "description": "Classes for the outer grid"
    }
  ],
  "accessibility": [
    "The viewport is a named, focusable region (role=\"region\"), so keyboard users scroll it with arrows, Page Up/Down, Home/End and Space",
    "An ivory 2px focus ring frames the whole area while the viewport has keyboard focus",
    "The drawn scrollbars are aria-hidden decoration; scrolling stays native, so assistive tech and scroll anchoring are unaffected",
    "The bar fade is skipped under prefers-reduced-motion and the site Pause animations setting"
  ],
  "createdAt": "2026-12-01",
  "usageCode": "import { ScrollArea } from \"@/components/ui/scrollbar\";\n\nexport function ServerLog({ lines }: { lines: string[] }) {\n  return (\n    <ScrollArea aria-label=\"Server log\" maxHeight={280} type=\"hover\" steppers viewportClassName=\"p-3\">\n      {lines.map((line, i) => (\n        <p key={i}>{line}</p>\n      ))}\n    </ScrollArea>\n  );\n}",
  "dependencies": [],
  "files": [
    {
      "path": "src/components/ui/Scrollbar.tsx",
      "type": "registry:ui",
      "target": "components/ui/scrollbar.tsx"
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
