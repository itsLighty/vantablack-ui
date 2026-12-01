import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { DocCodeBlock } from '../DocCodeBlock';
import { DocPagination } from '../DocPagination';

export interface DocQuickStartProps {
  onNavigateSection: (sectionId: string) => void;
}

export const DocQuickStart: React.FC<DocQuickStartProps> = ({ onNavigateSection }) => {
  return (
    <article className="space-y-12 animate-fade-in text-mc-300">
      {/* Header */}
      <header className="space-y-3 pb-8">
        <span className="text-base text-mc-heading">
          Getting Started · 02
        </span>
        <h1 className="text-2xl font-normal text-mc-50">
          Quick Start
        </h1>
        <p className="text-base text-mc-300 max-w-2xl">
          Get started with Vantablack UI in under 2 minutes. Install components directly into any React project using the shadcn CLI or copy the raw source code.
        </p>
      </header>

      {/* Step 1: Initialize shadcn */}
      <section className="space-y-4">
        <div className="flex items-baseline gap-3">
          <span className="text-base text-mc-heading">
            Step 01
          </span>
        </div>
        <h2 className="text-2xl font-normal text-mc-heading">
          Initialize shadcn in your project
        </h2>
        <p className="text-base text-mc-300">
          If your project doesn't have shadcn initialized yet, run the setup command in your terminal:
        </p>
        <DocCodeBlock code="npx shadcn@latest init" language="bash" isTerminal={true} />
      </section>

      {/* Step 2: Add Components */}
      <section className="space-y-4">
        <span className="text-base text-mc-heading">
          Step 02
        </span>
        <h2 className="text-2xl font-normal text-mc-heading">
          Install Components via shadcn CLI
        </h2>
        <p className="text-base text-mc-300">
          Reference the repository path and component slug to install any component directly:
        </p>
        <DocCodeBlock
          code={`# Install Magnetic Button
npx shadcn add https://ui.vantablack4.com/r/magnetic-button.json

# Install Spotlight Card
npx shadcn add https://ui.vantablack4.com/r/spotlight-card.json

# Install Animated Tabs
npx shadcn add https://ui.vantablack4.com/r/animated-tabs.json`}
          language="bash"
          isTerminal={true}
          title="Terminal"
        />

        <div className="mc-popup p-2 space-y-2">
          <div className="flex items-center gap-2 text-base text-mc-50">
            <CheckCircle2 className="size-6 shrink-0 text-mc-green" />
            <span>Automatic during CLI installation:</span>
          </div>
          <ul className="text-base text-mc-300 space-y-1 pl-6 list-disc marker:text-mc-400">
            <li>
              Component source file is placed in your{' '}
              <code className="bg-mc-800 px-1 text-mc-50 [overflow-wrap:anywhere]">
                components/ui/
              </code>{' '}
              folder.
            </li>
            <li>
              Required packages (
              <code className="text-mc-50 [overflow-wrap:anywhere]">framer-motion</code>,{' '}
              <code className="text-mc-50 [overflow-wrap:anywhere]">lucide-react</code>) are installed.
            </li>
            <li>
              Shared motion tokens and utilities are placed in{' '}
              <code className="text-mc-50 [overflow-wrap:anywhere]">lib/</code> automatically if referenced.
            </li>
          </ul>
        </div>
      </section>

      {/* Step 3: Usage in Code */}
      <section className="space-y-4">
        <span className="text-base text-mc-heading">
          Step 03
        </span>
        <h2 className="text-2xl font-normal text-mc-heading">
          Import &amp; Use in your Code
        </h2>
        <p className="text-base text-mc-300">
          Import the installed component directly into your React pages or components with full TypeScript autocomplete:
        </p>

        <DocCodeBlock
          code={`import React from 'react';
import { MagneticButton } from '@/components/ui/magnetic-button';
import { SpotlightCard } from '@/components/ui/spotlight-card';
import { ArrowRight } from 'lucide-react';

export function FeaturePreview() {
  return (
    <SpotlightCard className="mc-popup p-6 max-w-sm">
      <h3 className="text-base text-mc-50 mb-2">Tactile Interface</h3>
      <p className="text-base text-mc-300 mb-6">
        Pointer-aware micro-animations with continuous 60 FPS physics.
      </p>

      <MagneticButton variant="primary" strength={0.35}>
        <span>Explore Components</span>
        <ArrowRight className="size-6" />
      </MagneticButton>
    </SpotlightCard>
  );
}`}
          language="tsx"
          title="src/components/FeaturePreview.tsx"
        />
      </section>

      {/* Manual Setup Utilities */}
      <section className="space-y-4 pt-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-normal text-mc-heading">
            Manual Setup (Utilities &amp; Tokens)
          </h2>
          <p className="text-base text-mc-300 max-w-2xl">
            If you are copying source code manually without the shadcn CLI, ensure you have standard{' '}
            <code className="bg-mc-800 px-1 text-mc-50 [overflow-wrap:anywhere]">
              cn
            </code>{' '}
            and motion tokens:
          </p>
        </div>

        <DocCodeBlock
          code={`// src/lib/motion-tokens.ts
export const motionTransitions = {
  springSmooth: { type: 'spring', stiffness: 300, damping: 30 },
  springSnappy: { type: 'spring', stiffness: 400, damping: 25 },
  springBouncy: { type: 'spring', stiffness: 500, damping: 15 },
  springGentle: { type: 'spring', stiffness: 180, damping: 24 },
  easeOutCubic: { ease: [0.33, 1, 0.68, 1], duration: 0.25 },
} as const;`}
          language="typescript"
          title="src/lib/motion-tokens.ts"
        />
      </section>

      {/* Pagination Footer */}
      <DocPagination currentTopic="quick-start" onNavigateTopic={onNavigateSection} />
    </article>
  );
};
