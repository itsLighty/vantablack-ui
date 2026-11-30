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
  const [isHovered, setIsHovered] = useState(false);

  const handleCopyCLI = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const copied = await copyToClipboard(component.cliCommand);
    if (!copied) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    trackTracwellEvent('component_install_command_copied', {
      component_id: component.id,
    });
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      onSelect(component.id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLAnchorElement>) => {
    if (e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      onSelect(component.id);
    }
  };

  return (
    <a
      href={`/components/${component.id}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      className={cn(
        // Ore card: #313233 rail around a calm #262627 stage, a 44px title row
        // under it; hover lifts the rail face, focus draws the white ring.
        'group flex flex-col p-2 cursor-pointer hover:bg-mc-700 focus-visible:outline-2 focus-visible:outline-mc-50 focus-visible:outline-offset-0',
        mcRail,
        className
      )}
    >
      {/* Inset Live Preview Box — backdrop follows the global theme. */}
      <div className={cn(mcStage, 'overflow-hidden min-h-[260px] sm:min-h-[300px] flex flex-col justify-center')}>
        {/* Subtle Copy CLI Button (Reveals on card hover) — minimal, ghost-like */}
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

        {/* Scalable Registry-Driven Preview Renderer */}
        <ComponentPreviewRenderer component={component} isHovered={isHovered} />
      </div>

      {/* Title row: name + NEW tag, arrow brightens on hover */}
      <div className="flex min-h-11 items-center justify-between gap-3 px-2 pt-2">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-base font-normal text-mc-50 truncate">
            {component.name}
          </h3>
          {showNew && <NewBadge size="xs" />}
        </div>
        <ArrowUpRight
          className="size-6 text-mc-400 shrink-0 group-hover:text-mc-50 group-focus-visible:text-mc-50"
          strokeWidth={2}
        />
      </div>
    </a>
  );
};
