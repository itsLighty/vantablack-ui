import React from 'react';
import type { DetailPartProps, MainTab } from '../types';
import { Check, Copy } from 'lucide-react';
import { isComponentNew } from '../../../../lib/components';
import { cn } from '../../../../lib/utils';
import { NewBadge } from '../../../common/NewBadge';
import { McCode } from '../../McCode';
import { mcButtonGeneral, mcCodeWell, mcHeading, mcIconButton, mcRail } from '../../../layout/mc-chrome';

/**
 * A titled docs region: 32px Ten tan heading + actions, then an Ore rail panel
 * (#2a1d24 inside a 1-unit #45343d border) with 20px padding.
 */
export const McPanel: React.FC<{
  id?: string;
  title: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}> = ({ id, title, actions, children, className, bodyClassName }) => (
  <section id={id} className={cn('space-y-4', className)}>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h2 className={mcHeading}>{title}</h2>
      {actions}
    </div>
    <div className={cn(mcRail, 'p-4 sm:p-5', bodyClassName)}>{children}</div>
  </section>
);

/** Square Ore copy button (pixel copy icon, check when copied). */
export const McCopyButton: React.FC<{
  copied: boolean;
  onClick: () => void;
  label: string;
  copiedLabel: string;
  title?: string;
}> = ({ copied, onClick, label, copiedLabel, title }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(mcIconButton, mcButtonGeneral, 'size-[52px]')}
    title={title ?? (copied ? 'Copied' : label)}
    aria-label={copied ? copiedLabel : label}
  >
    {copied ? <Check className="size-6" /> : <Copy className="size-6" />}
  </button>
);

const TABS: { id: MainTab; label: string }[] = [
  { id: 'preview', label: 'Preview' },
  { id: 'usage', label: 'Usage' },
  { id: 'code', label: 'Code' },
];

export const TabNavigation: React.FC<DetailPartProps> = (props) => {
  const { activeTab, setActiveTab } = props;
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let next = -1;
    if (e.key === 'ArrowRight') next = (index + 1) % TABS.length;
    if (e.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = TABS.length - 1;
    if (next >= 0) {
      e.preventDefault();
      setActiveTab(TABS[next].id);
      tabRefs.current[next]?.focus();
    }
  };

  return (
    <div>
      {/* Ore horizontal navbar: dark 54px tabs joined at one unit; the open view sinks into the #2a1d24 face with the white line */}
      <div role="tablist" aria-label="Component documentation views" className="flex items-end overflow-x-auto scrollbar-none p-[2px]">
        {TABS.map((tab, index) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`detail-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${tab.id}-section`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                'mc-tab relative flex h-[54px] min-w-0 flex-1 sm:flex-none sm:w-40 shrink-0 items-center justify-center px-3 text-base cursor-pointer focus-visible:z-10',
                index > 0 && '-ml-[2px]',
                selected && 'mc-tab-selected z-[1]'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const OverviewSection: React.FC<DetailPartProps> = (props) => {
  const { component } = props;
  return (
    <div id="overview-section" className="space-y-3">
      <div className="flex items-center gap-4 flex-wrap">
        <h1 className="text-2xl font-normal text-mc-50">
          {component.name}
        </h1>
        {isComponentNew(component) && <NewBadge size="sm" />}
      </div>

      {/* Subtitle / Description */}
      <p className="text-base text-mc-300 max-w-3xl">
        {component.description || component.tagline}
      </p>
    </div>
  );
};

export const UsageSection: React.FC<DetailPartProps> = (props) => {
  const { component, activeTab, copiedCode, handleCopy } = props;
  const importStmt = `import { ${component.name.replace(/[\s-]+/g, '')} } from "@/components/ui/${component.id}";`;
  return (
    activeTab === 'usage' && (
      <div id="usage-section" role="tabpanel" aria-labelledby="detail-tab-usage" className="space-y-8">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-base text-mc-heading">Import Component</span>
            <McCopyButton
              copied={copiedCode === 'import'}
              onClick={() => handleCopy(importStmt, 'import')}
              label="Copy import statement"
              copiedLabel="Copied import statement"
              title={copiedCode === 'import' ? 'Copied' : 'Copy Import Statement'}
            />
          </div>
          <pre className={mcCodeWell}>
            <McCode code={importStmt} />
          </pre>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-base text-mc-heading">Example Code</span>
            <McCopyButton
              copied={copiedCode === 'usage'}
              onClick={() => handleCopy(component.usageCode, 'usage')}
              label="Copy example code"
              copiedLabel="Copied example code"
              title={copiedCode === 'usage' ? 'Copied' : 'Copy Example Code'}
            />
          </div>
          <pre className={cn(mcCodeWell, 'max-h-[460px] overflow-y-auto')}>
            <McCode code={component.usageCode} />
          </pre>
        </div>
      </div>
    )
  );
};

export const CodeSection: React.FC<DetailPartProps> = (props) => {
  const { component, activeTab, effectiveSourceCode, copiedCode, handleCopy } = props;
  return (
    activeTab === 'code' && (
      <div id="code-section" role="tabpanel" aria-labelledby="detail-tab-code" className="space-y-3">
        <div className="flex items-center justify-between gap-3 min-w-0">
          <span className="text-base text-mc-300 truncate">
            src/components/ui/{component.id}.tsx
          </span>
          <McCopyButton
            copied={copiedCode === 'source'}
            onClick={() => handleCopy(effectiveSourceCode, 'source')}
            label="Copy source code"
            copiedLabel="Copied source code"
            title={copiedCode === 'source' ? 'Copied' : 'Copy Source Code'}
          />
        </div>
        <pre className={cn(mcCodeWell, 'max-h-[520px] overflow-y-auto')}>
          <McCode code={effectiveSourceCode} />
        </pre>
      </div>
    )
  );
};

// API table: Ore rail with a tan header row over a 1-unit #45343d rule and
// 44px rows split by 1-unit #352730 dividers. Prop names in Ore green, types
// in Ore blue (syntax colours, as in the code wells).
const propCell = 'py-3 px-4';

export const PropsSection: React.FC<DetailPartProps> = (props) => {
  const { component } = props;
  return (
    <McPanel id="props-section" title="API Reference" bodyClassName="p-0 sm:p-0">
      {component.props && component.props.length > 0 ? (
        <>
        {/* Phones: one list entry per prop */}
        <ul className="sm:hidden">
          {component.props.map((p, i) => (
            <li key={i} className="space-y-1 border-b-2 border-mc-divider last:border-b-0 px-4 py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="min-w-0 text-mc-green [overflow-wrap:anywhere]">{p.name}</span>
                {/* Long defaults (arrays, objects) shrink and break anywhere at 320px (1.4.10) */}
                <span className="min-w-0 text-mc-50 [overflow-wrap:anywhere]">{p.default || '—'}</span>
              </div>
              <div className="text-mc-blue break-words">{p.type}</div>
              <p className="text-mc-300">{p.description}</p>
            </li>
          ))}
        </ul>
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-base">
            <thead className="text-mc-heading">
              <tr className="border-b-2 border-mc-600">
                <th scope="col" className={cn(propCell, 'font-normal')}>Prop</th>
                <th scope="col" className={cn(propCell, 'font-normal')}>Type</th>
                <th scope="col" className={cn(propCell, 'font-normal')}>Default</th>
                <th scope="col" className={cn(propCell, 'font-normal')}>Description</th>
              </tr>
            </thead>
            <tbody>
              {component.props.map((p, i) => (
                <tr key={i} className="align-top border-b-2 border-mc-divider last:border-b-0">
                  <td className={cn(propCell, 'text-mc-green whitespace-nowrap')}>{p.name}</td>
                  <td className={cn(propCell, 'text-mc-blue break-words')}>{p.type}</td>
                  <td className={cn(propCell, 'text-mc-50 whitespace-nowrap')}>{p.default || '—'}</td>
                  <td className={cn(propCell, 'text-mc-300')}>{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      ) : (
        <p className="p-5 text-base text-mc-300">Standard React HTML element attributes supported.</p>
      )}
    </McPanel>
  );
};

export const RelatedSection: React.FC<DetailPartProps> = (props) => {
  const { relatedComponents, onSelectComponent } = props;
  return (
    relatedComponents.length > 0 && (
      <section id="related-section" className="space-y-4">
        <h2 className={mcHeading}>Related Components</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {relatedComponents.map((rel) => (
            <a
              key={rel.id}
              href={`/components/${rel.id}`}
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                  e.preventDefault();
                  onSelectComponent(rel.id);
                }
              }}
              // Ore card: rail panel, lighter face on hover, white ring on focus.
              className={cn(mcRail, 'flex flex-col gap-1 p-5 text-left cursor-pointer hover:bg-mc-700 focus-visible:outline-2 focus-visible:outline-mc-50 focus-visible:outline-offset-0')}
            >
              <span className="block text-base text-mc-400">
                {rel.category}
              </span>
              <h3 className="text-base font-normal text-mc-50 truncate">
                {rel.name}
              </h3>
              <p className="text-base text-mc-300 line-clamp-2">
                {rel.tagline || rel.description}
              </p>
            </a>
          ))}
        </div>
      </section>
    )
  );
};
