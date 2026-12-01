import React, { useState } from 'react';
import type { ComponentCatalogIndex } from '../../types/component';
import { Copy, Check, ArrowUpRight } from 'lucide-react';
import { NewBadge } from './NewBadge';
import { isComponentNew } from '../../lib/components';
import { copyToClipboard, cn } from '../../lib/utils';
import { trackTracwellEvent } from '../../lib/tracwell-client';
import { ComponentPreviewRenderer } from './ComponentPreviewRenderer';
import { mcButtonGeneral, mcIconButton, mcRail, mcStage } from '../layout/mc-chrome';

export interface ComponentCardProps {
  component: ComponentCatalogIndex;
  isNew?: boolean;
  onSelect: (id: string) => void;
  className?: string;
}

export const ComponentCard: React.FC<ComponentCardProps> = ({
  component,
  isNew,
  onSelect,
  className,
}) => {
  const showNew = isNew !== undefined ? isNew : isComponentNew(component);
  const [copied, setCopied] = useState(false);
  // Clipboard result for the card's polite status region (4.1.3).
  const [copyMessage, setCopyMessage] = useState('');
  const [isHovered, setIsHovered] = useState(false);

  const handleCopyCLI = async () => {
    const ok = await copyToClipboard(component.cliCommand);
    if (!ok) {
      setCopyMessage(`Could not copy the CLI command for ${component.name}`);
      setTimeout(() => setCopyMessage(''), 4000);
      return;
    }
    setCopied(true);
    setCopyMessage(`Copied CLI command for ${component.name}`);
    setTimeout(() => {
      setCopied(false);
      setCopyMessage('');
    }, 2000);
    trackTracwellEvent('component_install_command_copied', {
      component_id: component.id,
    });
  };

  // Native link activation (Enter, click); a plain left click stays in-app.
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      onSelect(component.id);
    }
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        // Ore card: #1a1216 rail around a calm #22171d stage, a 44px title row
        // under it; hover lifts the rail face, focus on the title link draws
        // the white ring around the whole card.
        'group flex flex-col p-2 cursor-pointer hover:bg-mc-700',
        mcRail,
        className
      )}
    >
      {/* Inset Live Preview Box — backdrop follows the global theme. */}
      <div className={cn(mcStage, 'overflow-hidden min-h-[260px] sm:min-h-[300px] flex flex-col justify-center')}>
        {/* Copy CLI: a sibling of the detail link (never nested in it), above
            the link's stretched hit area. Reveals on card hover or focus. */}
        <div className="absolute top-2 right-2 z-10 flex items-center gap-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
          <button
            type="button"
            onClick={handleCopyCLI}
            className={cn(mcIconButton, mcButtonGeneral)}
            title="Copy CLI command"
            aria-label={`Copy CLI command for ${component.name}`}
          >
            {copied ? (
              <Check className="size-6" />
            ) : (
              <Copy className="size-6" />
            )}
          </button>
        </div>

        {/* Scalable Registry-Driven Preview Renderer. The thumbnail is an
            illustration: inert, so none of its demo controls can take focus
            or swallow keys meant for the card. */}
        <div inert className="contents">
          <ComponentPreviewRenderer component={component} isHovered={isHovered} />
        </div>
      </div>

      {/* Title row: name + NEW tag, arrow brightens on hover. The name is the
          detail link; its ::after stretches over the whole card so the card
          stays one click target. Long names wrap (1.4.10). */}
      <div className="flex min-h-11 items-center justify-between gap-3 px-2 pt-2">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="min-w-0 text-base font-normal text-mc-50 [overflow-wrap:anywhere]">
            <a
              href={`/components/${component.id}`}
              onClick={handleClick}
              onFocus={() => setIsHovered(true)}
              onBlur={() => setIsHovered(false)}
              className="outline-none after:absolute after:-inset-[2px] after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-solid focus-visible:after:outline-mc-50"
            >
              {component.name}
            </a>
          </h3>
          {showNew && <NewBadge size="xs" />}
        </div>
        <ArrowUpRight
          aria-hidden="true"
          className="size-6 text-mc-400 shrink-0 group-hover:text-mc-50 group-has-[a:focus-visible]:text-mc-50"
          strokeWidth={2}
        />
      </div>

      {/* Clipboard result, announced politely; always mounted. */}
      <span role="status" className="sr-only">{copyMessage}</span>
    </div>
  );
};
