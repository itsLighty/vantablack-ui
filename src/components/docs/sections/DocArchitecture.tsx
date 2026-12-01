import React from 'react';
import { Cpu, Layers, CheckCircle2, ShieldCheck, RefreshCw, Workflow } from 'lucide-react';
import { DocCodeBlock } from '../DocCodeBlock';
import { DocPagination } from '../DocPagination';

export interface DocArchitectureProps {
  onNavigateSection: (sectionId: string) => void;
}

export const DocArchitecture: React.FC<DocArchitectureProps> = ({ onNavigateSection }) => {
  return (
    <article className="space-y-12 animate-fade-in text-mc-300">
      {/* Header */}
      <header className="space-y-3 pb-8">
        <span className="text-base text-mc-heading">
          Architecture &amp; Engine · 01
        </span>
        <h1 className="text-2xl font-normal text-mc-50">
          Registry Architecture
        </h1>
        <p className="text-base text-mc-300 max-w-2xl">
          Vantablack UI eliminates manual registry maintenance. Automated scripts scan TypeScript AST imports, parse prop definitions, package dependencies, and synchronize the shadcn registry and website catalog in real time.
        </p>
      </header>

      {/* Visual Pipeline Flow */}
      <section className="space-y-5">
        <div className="flex items-center gap-2">
          <Workflow className="size-6 shrink-0 text-mc-50" />
          <h2 className="text-2xl font-normal text-mc-heading">
            Single Source of Truth Pipeline
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-base">
          <div className="mc-popup p-2 space-y-3">
            <div>
              <span className="text-base text-mc-heading block mb-2">
                01 · Inputs
              </span>
              <h3 className="text-base text-mc-50 mb-1">Source Code &amp; Meta</h3>
              <p className="text-base text-mc-300">
                Author writes{' '}
                <code className="text-mc-50 [overflow-wrap:anywhere]">ComponentName.tsx</code> and{' '}
                <code className="text-mc-50 [overflow-wrap:anywhere]">.meta.ts</code>
              </p>
            </div>
            <ul className="space-y-0 text-mc-300 text-base">
              <li>• Component JSX logic</li>
              <li>• Props interface &amp; docs</li>
              <li>• Optional companion CSS</li>
            </ul>
          </div>

          <div className="mc-popup p-2 space-y-3">
            <div>
              <span className="text-base text-mc-heading block mb-2">
                02 · Engine
              </span>
              <h3 className="text-base text-mc-50 mb-1">generate-registry.ts</h3>
              <p className="text-base text-mc-300">
                Automated AST scanner inspects imports and types
              </p>
            </div>
            <ul className="space-y-0 text-mc-300 text-base">
              <li>• AST dependency resolver</li>
              <li>• Package.json validation</li>
              <li>• Utility file bundler</li>
            </ul>
          </div>

          <div className="mc-popup p-2 space-y-3">
            <div>
              <span className="text-base text-mc-heading block mb-2">
                03 · Outputs
              </span>
              <h3 className="text-base text-mc-50 mb-1">Synced Endpoints</h3>
              <p className="text-base text-mc-300">
                All registries and catalog endpoints updated
              </p>
            </div>
            <ul className="space-y-0 text-mc-300 text-base">
              <li>
                • <code className="text-mc-50 text-base [overflow-wrap:anywhere]">/registry.json</code> and <code className="text-mc-50 text-base [overflow-wrap:anywhere]">/source/*.json</code>
              </li>
              <li>• shadcn CLI install targets</li>
              <li>• ⌘K search index</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Feature 1: AST Import & Dependency Discovery */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Cpu className="size-6 shrink-0 text-mc-50" />
          <h2 className="text-2xl font-normal text-mc-heading">
            Automated Dependency Discovery
          </h2>
        </div>
        <p className="text-base text-mc-300">
          When running{' '}
          <code className="bg-mc-800 px-1 text-mc-50 [overflow-wrap:anywhere]">
            npm run component:sync
          </code>
          , the generator reads component source code to detect dependencies:
        </p>

        <div className="space-y-2 text-base">
          <div className="mc-popup p-2 space-y-1">
            <span className="text-base text-mc-50">External NPM Packages</span>
            <p className="text-base text-mc-300">
              Imports like{' '}
              <code className="text-mc-50 [overflow-wrap:anywhere]">framer-motion</code> or{' '}
              <code className="text-mc-50 [overflow-wrap:anywhere]">lucide-react</code> are verified and mapped to the registry dependencies array.
            </p>
          </div>

          <div className="mc-popup p-2 space-y-1">
            <span className="text-base text-mc-50">Internal Utilities Linking</span>
            <p className="text-base text-mc-300">
              Imports from{' '}
              <code className="text-mc-50 [overflow-wrap:anywhere]">lib/motion-tokens</code> or{' '}
              <code className="text-mc-50 [overflow-wrap:anywhere]">lib/utils</code> are automatically added as registry prerequisites so the CLI downloads them cleanly.
            </p>
          </div>
        </div>
      </section>

      {/* Feature 2: Multi-File Support */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="size-6 shrink-0 text-mc-50" />
          <h2 className="text-2xl font-normal text-mc-heading">
            Multi-File Widget Support
          </h2>
        </div>
        <p className="text-base text-mc-300">
          Complex components split across multiple sub-files in a directory are fully supported:
        </p>

        <DocCodeBlock
          code={`src/components/ui/custom-dock/
├── CustomDock.tsx          # Primary component
├── dock-item.tsx           # Sub-component
├── dock-physics.ts         # Math/physics helper
└── meta.ts                 # Metadata descriptor`}
          language="text"
          title="Multi-File Component Layout"
        />
      </section>

      {/* Feature 3: Registry Validation */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-6 shrink-0 text-mc-50" />
          <h2 className="text-2xl font-normal text-mc-heading">
            Strict Validation Guarantees
          </h2>
        </div>
        <p className="text-base text-mc-300">
          Automated CI verification checks ensure zero broken installations before any release:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-base">
          {[
            'All registry JSON files conform to official shadcn schema',
            'Every component has a verified .meta.ts descriptor',
            'Zero missing or unresolvable npm dependencies',
            'Physical file paths on disk match registry targets',
            'Props documentation tables match TypeScript types',
            'Usage examples and code snippets are syntax-checked',
          ].map((check, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2 py-1"
            >
              <CheckCircle2 className="size-6 text-mc-green shrink-0" />
              <span className="text-mc-300">{check}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Single Sync Command */}
      <section className="mc-popup p-2 space-y-3">
        <div className="flex items-center gap-2">
          <RefreshCw className="size-6 shrink-0 text-mc-50" />
          <h2 className="text-base font-normal text-mc-heading">One-Command Sync &amp; Validate</h2>
        </div>
        <p className="text-base text-mc-300">
          Run the sync script anytime a component or metadata changes:
        </p>
        <DocCodeBlock code="npm run component:sync" language="bash" isTerminal={true} />
      </section>

      {/* Pagination Footer */}
      <DocPagination currentTopic="architecture" onNavigateTopic={onNavigateSection} />
    </article>
  );
};
