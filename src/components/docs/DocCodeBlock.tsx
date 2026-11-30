import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { copyToClipboard } from '../../lib/utils';
import { McCode } from './McCode';
import { cn } from '../../lib/utils';
import { mcButtonGeneral, mcCodeWell, mcIconButton } from '../layout/mc-chrome';

export interface DocCodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  isTerminal?: boolean;
  className?: string;
}

/** Code sample: label + stone copy button over an Ore textbox well. */
export const DocCodeBlock: React.FC<DocCodeBlockProps> = ({
  code,
  language = 'bash',
  title,
  isTerminal = false,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    copyToClipboard(code.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // For non-terminal blocks, use the title; otherwise fall back to the language label.
  const label = title ?? (isTerminal ? 'Terminal' : language);

  return (
    <div className={`my-5 space-y-3 text-mc-50 ${className}`}>
      <div className="flex items-center justify-between gap-3 min-w-0">
        <span className="truncate text-base text-mc-300">{label}</span>
        <button
          onClick={handleCopy}
          aria-label={copied ? 'Code copied' : 'Copy code to clipboard'}
          className={cn(mcIconButton, mcButtonGeneral)}
          title="Copy"
        >
          {copied ? <Check className="size-6" /> : <Copy className="size-6" />}
        </button>
      </div>

      <pre className={mcCodeWell}>
        <McCode code={code.trim()} language={isTerminal ? 'bash' : language} />
      </pre>
    </div>
  );
};
