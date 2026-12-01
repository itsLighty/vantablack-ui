'use client';

import React, { useState, useMemo, useId } from 'react';
import { motion } from 'framer-motion';
import { Copy, Terminal, SlidersHorizontal } from 'lucide-react';
import { cn, copyToClipboard } from '../../lib/utils';
import { copyMessage, useAnnounce } from '../../lib/use-announce';

export interface SnippetParameter {
  id: string;
  label: string;
  type: 'boolean' | 'select' | 'text';
  defaultValue: any;
  options?: string[];
}

export interface SnippetItem {
  language: string;
  label: string;
  filename?: string;
  code: string | ((params: Record<string, any>) => string);
  highlightLines?: number[];
}

export interface CodeSnippetDeckProps extends React.HTMLAttributes<HTMLDivElement> {
  snippets: SnippetItem[];
  parameters?: SnippetParameter[];
  defaultLanguage?: string;
  showLineNumbers?: boolean;
  showWindowBar?: boolean;
  className?: string;
}

/** White Ore pixel check (the shared Check icon is a coloured game sprite). */
const CHECK_GLYPH = ['.......', '......X', '.....X.', 'X...X..', '.X.X...', '..X....', '.......'];
const CheckGlyph: React.FC<{ className?: string }> = ({ className }) => (
  <svg aria-hidden viewBox="0 0 7 7" width={14} height={14} fill="currentColor" shapeRendering="crispEdges" className={className}>
    {CHECK_GLYPH.flatMap((r, y) => Array.from(r).map((c, x) => (c === 'X' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)))}
  </svg>
);

export const CodeSnippetDeck: React.FC<CodeSnippetDeckProps> = ({
  snippets = [],
  parameters = [],
  defaultLanguage,
  showLineNumbers = true,
  showWindowBar = true,
  className,
  ...props
}) => {
  const [activeLang, setActiveLang] = useState<string>(
    defaultLanguage || snippets[0]?.language || 'typescript'
  );
  const [copied, setCopied] = useState(false);
  const { announce, region } = useAnnounce();
  const [showConfig, setShowConfig] = useState(false);
  const deckId = useId();

  // Parameter values state
  const [paramValues, setParamValues] = useState<Record<string, any>>(() => {
    const initial: Record<string, any> = {};
    parameters.forEach((p) => {
      initial[p.id] = p.defaultValue;
    });
    return initial;
  });

  const activeSnippet = useMemo(() => {
    return snippets.find((s) => s.language === activeLang) || snippets[0];
  }, [snippets, activeLang]);

  // Compute final code string
  const resolvedCode = useMemo(() => {
    if (!activeSnippet) return '';
    if (typeof activeSnippet.code === 'function') {
      return activeSnippet.code(paramValues);
    }
    return activeSnippet.code;
  }, [activeSnippet, paramValues]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(resolvedCode);
    announce(copyMessage(ok, `${activeSnippet?.label ?? activeLang} snippet`));
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleParamChange = (id: string, value: any) => {
    setParamValues((prev) => ({ ...prev, [id]: value }));
  };

  const codeLines = useMemo(() => {
    return resolvedCode.split('\n');
  }, [resolvedCode]);

  return (
    <div
      role="region"
      aria-label="Multi-runtime code snippet deck"
      className={cn(
        // Ore popup: outline frame, header strip, body, footer strip
        'mc-popup-frame w-full overflow-hidden text-mc-50',
        className
      )}
      {...props}
    >
      {region}
      {/* header strip: file name + actions */}
      <div className="mc-popup-header flex flex-wrap items-center justify-between gap-3 min-h-[47px] px-[14px]">
        {/* min-h-11: a wrapped text row matches the 44px control row */}
        <div className="flex min-h-11 items-center gap-3 min-w-0">
          {showWindowBar && (
            <div className="flex items-center gap-1" aria-hidden="true">
              <span className="size-2 bg-[#aba092]" />
              <span className="size-2 bg-[#aba092]" />
              <span className="size-2 bg-[#aba092]" />
            </div>
          )}

          {activeSnippet?.filename && (
            <div className="flex items-center gap-2 min-w-0 text-base leading-5 text-mc-50">
              <Terminal className="size-4 shrink-0" />
              <span className="truncate">{activeSnippet.filename}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {parameters.length > 0 && (
            <label className="flex min-h-11 items-center gap-2 text-base leading-5 cursor-pointer select-none" title="Customize snippet parameters">
              <SlidersHorizontal className="size-4 shrink-0" />
              <span className="hidden sm:inline">Params</span>
              {/* Ore switch */}
              <button
                type="button"
                role="switch"
                aria-checked={showConfig}
                aria-expanded={showConfig}
                aria-label="Show snippet parameters"
                onClick={() => setShowConfig((prev) => !prev)}
                className="mc-switch"
              >
                <span className="mc-switch-handle" />
              </button>
            </label>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="mc-button h-11 w-[116px] inline-flex items-center justify-center gap-2 px-[10px] text-base whitespace-nowrap"
            title="Copy code"
          >
            {copied ? (
              <>
                <CheckGlyph className="text-[#9ddf77]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-4 shrink-0" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="p-3 sm:p-5 space-y-4">
        {showConfig && parameters.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
            className="flex flex-wrap items-end gap-x-6 gap-y-4 text-base leading-5"
          >
            {parameters.map((param) => {
              if (param.type === 'boolean') {
                const checked = !!paramValues[param.id];
                return (
                  <label
                    key={param.id}
                    className="flex min-h-11 items-center gap-3 cursor-pointer select-none text-mc-50"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => handleParamChange(param.id, e.target.checked)}
                      className="peer sr-only"
                    />
                    {/* Ore checkbox; white ring on keyboard focus */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mc-checkbox shrink-0 peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-mc-50',
                        checked && 'mc-checkbox-checked'
                      )}
                    />
                    <span>{param.label}</span>
                  </label>
                );
              }

              if (param.type === 'select') {
                // Ore selectable buttons: one joined group, current choice sunk + gold.
                const opts = param.options ?? [];
                const current = paramValues[param.id];
                const labelId = `${deckId}-${param.id}-label`;
                return (
                  <div key={param.id} className="flex flex-col gap-2 max-w-full">
                    <span id={labelId} className="text-[#dcd1bc]">{param.label}</span>
                    <div role="radiogroup" aria-labelledby={labelId} className="flex flex-wrap">
                      {opts.map((opt, i) => (
                        <button
                          key={opt}
                          type="button"
                          role="radio"
                          aria-checked={current === opt}
                          onClick={() => handleParamChange(param.id, opt)}
                          className={cn(
                            'mc-button mc-selectable px-3 text-base whitespace-nowrap capitalize',
                            current === opt ? 'mc-button-current' : 'mc-button-general',
                            i > 0 && '-ml-[2px]'
                          )}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }

              if (param.type === 'text') {
                return (
                  <label key={param.id} className="flex flex-col gap-2">
                    <span className="text-[#dcd1bc]">{param.label}</span>
                    <input
                      type="text"
                      value={paramValues[param.id] || ''}
                      onChange={(e) => handleParamChange(param.id, e.target.value)}
                      className="mc-field h-[46px] w-[220px] max-w-full px-3 text-base text-mc-50"
                    />
                  </label>
                );
              }

              return null;
            })}
          </motion.div>
        )}

        <div>
          {/* runtime tabs: Ore horizontal navbar, 54px tabs joined at one unit; selected = sunk #2a1d24 face + white line, white text */}
          <div role="tablist" aria-label="Runtime" className="flex items-end overflow-x-auto scrollbar-none">
            {snippets.map((snip, i) => {
              const isSelected = activeLang === snip.language;
              return (
                <button
                  key={snip.language}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  id={`${deckId}-tab-${snip.language}`}
                  onClick={() => setActiveLang(snip.language)}
                  className={cn(
                    'mc-tab h-[54px] min-w-[112px] px-4 text-base leading-5 text-mc-50 whitespace-nowrap',
                    isSelected && 'mc-tab-selected',
                    i > 0 && '-ml-[2px]'
                  )}
                >
                  <span>{snip.label}</span>
                </button>
              );
            })}
          </div>

          {/* code well: Ore textbox surface */}
          <div
            role="tabpanel"
            aria-labelledby={`${deckId}-tab-${activeLang}`}
            className="relative -mt-[2px] overflow-x-auto max-h-[500px] border-2 border-[#120c10] bg-[#1a1216] shadow-[inset_0_4px_0_0_#171014]"
          >
            <pre className="pt-3 pb-2 text-base text-mc-50 leading-5">
              {codeLines.map((line, idx) => {
                const lineNum = idx + 1;
                const isHighlighted = activeSnippet?.highlightLines?.includes(lineNum);

                return (
                  <div
                    key={idx}
                    className={cn(
                      'flex items-start pr-3 border-l-2',
                      isHighlighted ? 'bg-[#392a32] border-[#aba092]' : 'border-transparent'
                    )}
                  >
                    {showLineNumbers && (
                      <span className="w-11 select-none text-[#aba092] text-right pr-3 shrink-0">
                        {lineNum}
                      </span>
                    )}
                    <span className="flex-1 whitespace-pre">{line || ' '}</span>
                  </div>
                );
              })}
            </pre>
          </div>
        </div>
      </div>

      <div className="mc-popup-actions flex min-h-[47px] items-center justify-between gap-3 px-3 sm:px-5 py-[11px] text-base leading-5 text-[#ebe3cb]">
        <span className="truncate">Runtime: {activeSnippet?.label}</span>
        <span className="shrink-0">{codeLines.length} lines</span>
      </div>
    </div>
  );
};
