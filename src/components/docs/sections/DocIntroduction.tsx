import React from 'react';
import { Sparkles, Code2, ShieldCheck, Zap, Layers, Terminal } from 'lucide-react';
import { DocCodeBlock } from '../DocCodeBlock';
import { DocPagination } from '../DocPagination';

export interface DocIntroductionProps {
  onNavigateSection: (sectionId: string) => void;
}

export const DocIntroduction: React.FC<DocIntroductionProps> = ({ onNavigateSection }) => {
  return (
    <article className="space-y-12 animate-fade-in text-mc-300">
      {/* Header */}
      <header className="space-y-3 pb-8">
        <span className="text-base text-mc-heading">
          Getting Started · 01
        </span>
        <h1 className="text-2xl font-normal text-mc-50">
          Introduction
        </h1>
        <p className="text-base text-mc-300 max-w-2xl">
          Vantablack UI is an open-source library of micro-animated React components distributed via the official{' '}
          <strong className="text-mc-50 font-normal">shadcn GitHub Registry</strong>. It combines realistic spring physics, dark-mode aesthetics, and full source code ownership.
        </p>
      </header>

      {/* Quick Copy Installation */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Terminal className="size-6 shrink-0 text-mc-50" />
          <h2 className="text-2xl font-normal text-mc-heading">
            Quick Installation
          </h2>
        </div>
        <p className="text-base text-mc-300">
          Add any component directly to your project using the shadcn CLI. The code is placed straight into your{' '}
          <code className="bg-mc-800 px-1 text-mc-50 [overflow-wrap:anywhere]">
            components/ui/
          </code>{' '}
          folder.
        </p>
        <DocCodeBlock
          code="npx shadcn add https://ui.vantablack4.com/r/magnetic-button.json"
          language="bash"
          isTerminal={true}
        />
      </section>

      {/* Core Principles (4 clean cards) */}
      <section className="space-y-5">
        <div className="space-y-2">
          <span className="text-base text-mc-heading">
            Principles
          </span>
          <h2 className="text-2xl font-normal text-mc-heading">
            Design Philosophy
          </h2>
          <p className="text-base text-mc-300 max-w-2xl">
            Built for developers who care about refined tactile details and clean, maintainable architecture.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="mc-popup p-2">
            <div className="mc-slot size-9 flex items-center justify-center mb-3">
              <Code2 className="size-6 text-mc-50" />
            </div>
            <h3 className="text-base font-normal text-mc-50 mb-1">Source Ownership</h3>
            <p className="text-base text-mc-300">
              No black-box npm dependencies. You get the raw TSX component code to customize styles, animation parameters, and markup freely.
            </p>
          </div>

          <div className="mc-popup p-2">
            <div className="mc-slot size-9 flex items-center justify-center mb-3">
              <Zap className="size-6 text-mc-50" />
            </div>
            <h3 className="text-base font-normal text-mc-50 mb-1">Spring Physics</h3>
            <p className="text-base text-mc-300">
              Every element feels responsive and tactile, driven by calibrated spring physics curves in Framer Motion instead of rigid linear transitions.
            </p>
          </div>

          <div className="mc-popup p-2">
            <div className="mc-slot size-9 flex items-center justify-center mb-3">
              <Layers className="size-6 text-mc-50" />
            </div>
            <h3 className="text-base font-normal text-mc-50 mb-1">Auto-Synced Registry</h3>
            <p className="text-base text-mc-300">
              Components, dependencies, and metadata are automatically extracted from source files through AST analysis for reliable CLI distribution.
            </p>
          </div>

          <div className="mc-popup p-2">
            <div className="mc-slot size-9 flex items-center justify-center mb-3">
              <ShieldCheck className="size-6 text-mc-50" />
            </div>
            <h3 className="text-base font-normal text-mc-50 mb-1">Accessible & Type-Safe</h3>
            <p className="text-base text-mc-300">
              Full TypeScript prop types, keyboard accessibility, ARIA standards, and automatic{' '}
              <code className="bg-mc-800 px-1 text-mc-50 [overflow-wrap:anywhere]">
                prefers-reduced-motion
              </code>{' '}
              support.
            </p>
          </div>
        </div>
      </section>

      {/* Tech Stack Callout */}
      <section className="mc-popup p-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Sparkles className="size-6 text-mc-50 shrink-0" />
          <div className="text-base">
            <span className="text-mc-50">Built for modern React stacks</span>
            <p className="text-mc-300 text-base">
              Compatible with Next.js (App Router / Pages), Vite, Remix, and Astro.
            </p>
          </div>
        </div>
      </section>

      {/* Pagination Footer */}
      <DocPagination currentTopic="introduction" onNavigateTopic={onNavigateSection} />
    </article>
  );
};
