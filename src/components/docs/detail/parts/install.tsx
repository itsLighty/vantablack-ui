import React from 'react';
import type { DetailPartProps, PkgManager } from '../types';
import { cn } from '../../../../lib/utils';
import { McCode } from '../../McCode';
import { McCopyButton, McPanel } from './content';
import { mcButtonActive, mcButtonSm, mcCodeWell, mcInlineLink, mcSegment } from '../../../layout/mc-chrome';

/** Segmented choice: Ore selectable buttons fused at one unit; current = sunk gold. */
const choiceButton = (active: boolean, width = 'w-24') =>
  cn(mcButtonSm, 'mc-selectable h-[54px]', width, 'px-3', active ? mcButtonActive : 'mc-button-general');

/** One-line command shown in an Ore textbox, 52px tall to sit beside the copy button. */
const commandWell = cn(mcCodeWell, 'min-w-0 flex-1 py-[14px] overflow-y-hidden');

export const InstallSection: React.FC<DetailPartProps> = (props) => {
  const { component, setActiveTab, copiedCode, pkgManager, setPkgManager, installMode, setInstallMode, handleCopy, getInstallDepCommand } = props;
  return (
    <McPanel
      id="install-section"
      title="Installation"
      actions={
        // CLI vs Manual toggle
        <div className={cn('flex items-center', mcSegment)} role="group" aria-label="Installation method">
          <button
            type="button"
            onClick={() => setInstallMode('cli')}
            aria-pressed={installMode === 'cli'}
            className={choiceButton(installMode === 'cli')}
          >
            CLI
          </button>
          <button
            type="button"
            onClick={() => setInstallMode('manual')}
            aria-pressed={installMode === 'manual'}
            className={choiceButton(installMode === 'manual')}
          >
            Manual
          </button>
        </div>
      }
    >
      {installMode === 'cli' ? (
        <div className="space-y-4">
          <p className="text-base text-mc-300">
            Add the component directly to your repository using shadcn CLI:
          </p>
          <div className="flex items-center gap-2">
            <pre className={commandWell}>
              <McCode code={component.cliCommand} language="bash" />
            </pre>
            <McCopyButton
              copied={copiedCode === 'cli'}
              onClick={() => handleCopy(component.cliCommand, 'cli')}
              label="Copy CLI command"
              copiedLabel="Copied CLI command"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Package Manager selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-base text-mc-300">1. Install dependencies</span>
            <div className={cn('flex items-center', mcSegment)} role="group" aria-label="Package manager">
              {(['pnpm', 'npm', 'yarn', 'bun'] as PkgManager[]).map((pm) => (
                <button
                  key={pm}
                  type="button"
                  onClick={() => setPkgManager(pm)}
                  aria-pressed={pkgManager === pm}
                  className={choiceButton(pkgManager === pm, 'w-[72px]')}
                >
                  {pm}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <pre className={commandWell}>
              <McCode code={getInstallDepCommand()} language="bash" />
            </pre>
            <McCopyButton
              copied={copiedCode === 'deps'}
              onClick={() => handleCopy(getInstallDepCommand(), 'deps')}
              label="Copy install command"
              copiedLabel="Copied install command"
            />
          </div>

          <p className="text-base text-mc-300 pt-1">
            2. Copy the component source code from the{' '}
            <button type="button" onClick={() => setActiveTab('code')} className={mcInlineLink}>
              Code tab
            </button>{' '}
            into your project at <code className="text-mc-50 break-all">components/ui/{component.id}.tsx</code>.
          </p>
        </div>
      )}
    </McPanel>
  );
};
