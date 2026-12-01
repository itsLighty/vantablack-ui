import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ClaudeCodeMark, CursorMark, OpenAICodexMark } from './agent-marks';
import { mcButton, mcButtonCta, mcButtonGeneral, mcIconButton, mcInlineLink } from '../layout/mc-chrome';

const REPOSITORY_URL = 'https://github.com/Surajmaurya1/anti-slop-ui';
const SUPPORTED_AGENTS_URL = 'https://github.com/vercel-labs/skills/blob/main/docs/agents.md';
const INSTALL_COMMAND = 'npx skills add Surajmaurya1/anti-slop-ui --skill anti-slop-ui';

const AGENTS = [
  { name: 'Claude Code', Icon: ClaudeCodeMark },
  { name: 'OpenAI Codex', Icon: OpenAICodexMark },
  { name: 'Cursor', Icon: CursorMark },
];

type CopyState = 'idle' | 'copying' | 'copied' | 'error';

/**
 * Clipboard API fallback for browsers or embedded contexts where
 * navigator.clipboard is unavailable or blocked.
 */
function legacyCopy(text: string): boolean {
  if (typeof document === 'undefined') return false;

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

export const SkillPage: React.FC = () => {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [copyAttempt, setCopyAttempt] = useState(0);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    },
    []
  );

  async function copyCommand() {
    setCopyAttempt((attempt) => attempt + 1);
    setCopyState('copying');
    if (copyTimer.current) clearTimeout(copyTimer.current);
    let copied = false;

    try {
      if (navigator.clipboard?.writeText) {
        let timeoutId: ReturnType<typeof setTimeout> | undefined;
        copied = await Promise.race([
          navigator.clipboard.writeText(INSTALL_COMMAND).then(
            () => true,
            () => false
          ),
          new Promise<boolean>((resolve) => {
            timeoutId = setTimeout(() => resolve(false), 700);
          }),
        ]);
        if (timeoutId) clearTimeout(timeoutId);
      }
    } catch {
      copied = false;
    }

    if (!copied) copied = legacyCopy(INSTALL_COMMAND);
    setCopyState(copied ? 'copied' : 'error');

    copyTimer.current = setTimeout(() => setCopyState('idle'), 2200);
  }

  return (
    <main className="text-mc-50">
      <div className="mx-auto w-full max-w-[620px] px-5 pb-20 pt-12 sm:px-6 sm:pb-24 sm:pt-16">
        <p className="text-base text-mc-heading">
          Skill
        </p>
        {/* A PopupScreen-style dialog: popup sprite, 18 GUI px outer padding */}
        <article className="mc-popup mt-3 p-2 sm:p-3">
          <header>
            <h1 className="text-2xl font-normal text-mc-50">
              Anti-Slop UI
            </h1>
            <p className="mt-4 max-w-[54ch] text-base text-mc-300">
              A design skill for AI coding agents that helps build interfaces with intention,
              consistency, and personality ·{' '}
              Less generic UI · Better design decisions · Interfaces that feel made for the product
            </p>
          </header>

          <section aria-labelledby="value-title" className="mt-6">
            <h2
              id="value-title"
              className="text-base font-normal text-mc-heading"
            >
              Better interfaces, not more AI slop
            </h2>
            <p className="mt-2 max-w-[56ch] text-base text-mc-300">
              Anti-Slop UI gives your coding agent a structured design workflow, from understanding
              the product and defining its visual direction to implementing and checking the final
              interface
            </p>
            <p className="mt-3 text-base text-mc-300">
              Product thinking <span aria-hidden="true">·</span> Design direction{' '}
              <span aria-hidden="true">·</span> Accessibility <span aria-hidden="true">·</span>{' '}
              Visual consistency
            </p>
          </section>

          <section
            aria-labelledby="install-title"
            className="mt-6"
          >
            <h2
              id="install-title"
              className="text-base font-normal text-mc-heading"
            >
              Install
            </h2>
            <p className="mt-2 text-base text-mc-300">
              Run this command in your project directory to install Anti-Slop UI
            </p>

            <ul aria-label="Supported coding agents" className="mt-3 flex items-center gap-2">
              {AGENTS.map(({ name, Icon }) => (
                <li key={name} title={name} className="mc-slot flex size-11 shrink-0 items-center justify-center">
                  <Icon className="size-6 shrink-0 text-mc-50" />
                  <span className="sr-only">{name}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4">
              <div className="flex items-center gap-2">
                <div className="mc-field flex h-[52px] min-w-0 flex-1 items-center px-3">
                  <code
                    tabIndex={0}
                    aria-label={`Installation command: ${INSTALL_COMMAND}`}
                    className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-base text-mc-field-text [scrollbar-width:none] [-ms-overflow-style:none] focus-visible:outline-none [&::-webkit-scrollbar]:hidden"
                  >
                    {INSTALL_COMMAND}
                  </code>
                </div>
                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={copyCommand}
                    aria-label={
                      copyState === 'copied'
                        ? 'Installation command copied'
                        : copyState === 'error'
                          ? 'Copy failed, select the command manually'
                          : 'Copy installation command'
                    }
                    title={
                      copyState === 'copied'
                        ? 'Copied to clipboard'
                        : copyState === 'copying'
                          ? 'Copying command'
                          : copyState === 'error'
                            ? 'Copy failed'
                            : 'Copy command'
                    }
                    className={`${mcIconButton} ${mcButtonGeneral} size-[52px]`}
                  >
                    {copyState === 'copied' ? (
                      <Check
                        key={`copied-${copyAttempt}`}
                        className="size-6"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy
                        key={`copy-${copyAttempt}`}
                        className="size-6"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <p role="status" aria-live="polite" className="sr-only">
              {copyState === 'copied'
                ? 'Installation command copied to clipboard'
                : copyState === 'error'
                  ? 'Copy failed; select the command and copy it manually'
                  : copyState === 'copying'
                    ? 'Copying installation command'
                    : ''}
            </p>

            <p className="mt-3 text-base text-mc-300">
              The Skills CLI supports installation into Claude Code, Codex, Cursor and{' '}
              <a
                href={SUPPORTED_AGENTS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={mcInlineLink}
              >
                other supported agents
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>

            <div className="mt-6">
              <a
                href={REPOSITORY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${mcButton} ${mcButtonCta} w-full`}
              >
                View source on GitHub
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </section>
        </article>
      </div>
    </main>
  );
};

export default SkillPage;
