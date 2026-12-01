import React from 'react';
import { Globe, FileCode, CheckCircle2, ShieldCheck, RefreshCw } from 'lucide-react';
import { DocCodeBlock } from '../DocCodeBlock';
import { DocPagination } from '../DocPagination';

export interface DocSEOProps {
  onNavigateSection: (sectionId: string) => void;
}

export const DocSEO: React.FC<DocSEOProps> = ({ onNavigateSection }) => {
  return (
    <article className="space-y-12 animate-fade-in text-mc-300">
      {/* Header */}
      <header className="space-y-3 pb-8">
        <span className="text-base text-mc-heading">
          Architecture &amp; Engine · 02
        </span>
        <h1 className="text-2xl font-normal text-mc-50">
          Automated SEO System
        </h1>
        <p className="text-base text-mc-300 max-w-2xl">
          Every component in Vantablack UI inherits search engine optimization automatically—including dynamic document titles, canonical URLs, XML sitemaps, Open Graph preview cards, and schema.org JSON-LD structured data.
        </p>
      </header>

      {/* Feature 1: Dynamic SEO Hook */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="size-6 shrink-0 text-mc-50" />
          <h2 className="text-2xl font-normal text-mc-heading">
            Dynamic Head &amp; Canonical Resolution
          </h2>
        </div>
        <p className="text-base text-mc-300">
          The{' '}
          <code className="bg-mc-800 px-1 text-mc-50 [overflow-wrap:anywhere]">
            useSEO()
          </code>{' '}
          hook synchronizes page titles, meta descriptions, canonical URLs, and social tags as users navigate routes, pagination pages, or modal deep links:
        </p>

        <DocCodeBlock
          title="src/lib/seo/useSEO.ts"
          language="typescript"
          code={`useSEO({
  activeView,             // 'showcase' | 'components' | 'docs'
  componentPage,          // Page number (1, 2, ...)
  activeDocTopic,         // 'introduction' | 'quick-start' | ...
  selectedModalComponent, // VantablackComponentEntry | null
});`}
        />
      </section>

      {/* Feature 2: Structured Data */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <FileCode className="size-6 shrink-0 text-mc-50" />
          <h2 className="text-2xl font-normal text-mc-heading">
            Schema.org JSON-LD Structured Data
          </h2>
        </div>
        <p className="text-base text-mc-300">
          Search engines receive rich structured metadata for each component:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-base">
          <div className="mc-popup p-2 space-y-1">
            <h3 className="text-base text-mc-50 flex items-center gap-2">
              <CheckCircle2 className="size-6 shrink-0 text-mc-green" />
              SoftwareApplication Schema
            </h3>
            <p className="text-base text-mc-300">
              Declares application category, open-source MIT license, zero cost ($0.00), and framework dependencies (React, Tailwind, Framer Motion).
            </p>
          </div>

          <div className="mc-popup p-2 space-y-1">
            <h3 className="text-base text-mc-50 flex items-center gap-2">
              <CheckCircle2 className="size-6 shrink-0 text-mc-green" />
              BreadcrumbList &amp; TechArticle
            </h3>
            <p className="text-base text-mc-300">
              Generates accurate navigation trails (
              <code className="text-mc-50 [overflow-wrap:anywhere]">
                Vantablack UI → Components → Magnetic Button
              </code>
              ) and technical documentation timestamps.
            </p>
          </div>
        </div>
      </section>

      {/* Feature 3: Dynamic Sitemap */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <RefreshCw className="size-6 shrink-0 text-mc-50" />
          <h2 className="text-2xl font-normal text-mc-heading">
            Automated Sitemap Generation
          </h2>
        </div>
        <p className="text-base text-mc-300">
          On every build or component sync,{' '}
          <code className="bg-mc-800 px-1 text-mc-50 [overflow-wrap:anywhere]">
            public/sitemap.xml
          </code>{' '}
          is automatically updated with:
        </p>

        <ul className="text-base text-mc-300 space-y-1 pl-6 list-disc marker:text-mc-400">
          <li>
            All component showcase pages and deep links (
            <code className="text-mc-50 [overflow-wrap:anywhere]">/components/magnetic-button</code>)
          </li>
          <li>
            All documentation topics (
            <code className="text-mc-50 [overflow-wrap:anywhere]">/docs/introduction</code>,{' '}
            <code className="text-mc-50 [overflow-wrap:anywhere]">/docs/quick-start</code>)
          </li>
          <li>Canonical home and directory pagination pages</li>
        </ul>
      </section>

      {/* Feature 4: Automated CLI SEO Audit */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-6 shrink-0 text-mc-50" />
          <h2 className="text-2xl font-normal text-mc-heading">
            44-Point Automated SEO Health Audit
          </h2>
        </div>
        <p className="text-base text-mc-300">
          Run the audit tool in CI or locally to verify tag compliance, structured data validity, and sitemap parity:
        </p>

        <DocCodeBlock
          title="Terminal"
          isTerminal={true}
          language="bash"
          code="npm run seo:audit"
        />

        <div className="mc-popup p-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="mc-slot size-9 flex items-center justify-center text-base text-mc-50">
              100
            </div>
            <div>
              <h3 className="text-base font-normal text-mc-50">
                Technical SEO Score: 100/100
              </h3>
              <p className="text-base text-mc-300">
                44 automated health checks passing with 0 errors or warnings.
              </p>
            </div>
          </div>
          <span className="text-base text-mc-green self-start sm:self-auto">
            Audit Passing
          </span>
        </div>
      </section>

      {/* Pagination Footer */}
      <DocPagination currentTopic="seo" onNavigateTopic={onNavigateSection} />
    </article>
  );
};
