import React, { useMemo } from 'react';
import { cn } from '../../lib/utils';

/**
 * Tiny dependency-free highlighter for TS/TSX/JS/shell snippets, coloured with
 * Minecraft's formatting codes:
 *   §6 gold     keywords          §a green   strings
 *   §b aqua     JSX tags / types  §e yellow  attributes / props
 *   §d purple   numbers, booleans §7 grey    punctuation
 *   #aba092 muted comments        #fbf9de    everything else (EditBox text)
 */

type TokenKind = 'comment' | 'string' | 'keyword' | 'number' | 'tag' | 'attr' | 'type' | 'punct' | 'plain' | 'command';

const KEYWORDS = new Set([
  'import', 'from', 'export', 'default', 'const', 'let', 'var', 'function', 'return', 'if', 'else',
  'for', 'while', 'switch', 'case', 'break', 'continue', 'new', 'typeof', 'instanceof', 'in', 'of',
  'as', 'type', 'interface', 'extends', 'implements', 'class', 'async', 'await', 'try', 'catch',
  'finally', 'throw', 'void', 'keyof', 'readonly', 'enum', 'declare', 'satisfies', 'this', 'super',
]);
const LITERALS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity']);
const COMMANDS = new Set(['npx', 'npm', 'pnpm', 'yarn', 'bun', 'bunx', 'git', 'cd', 'node']);

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*)|(`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(<\/?)([A-Za-z][\w.]*)|(\b\d[\d_.]*\b)|([A-Za-z_$][\w$-]*)(?=\s*=(?!=))|([A-Za-z_$][\w$]*)|([{}()[\];,.<>/=+\-*!?:&|%^~@]+)/g;

interface Token {
  kind: TokenKind;
  text: string;
}

function tokenize(code: string, language: string): Token[] {
  const tokens: Token[] = [];
  const isShell = language === 'bash' || language === 'sh' || language === 'shell';
  let last = 0;
  let lineStart = true;
  TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TOKEN_RE.exec(code))) {
    if (m.index > last) {
      const gap = code.slice(last, m.index);
      tokens.push({ kind: 'plain', text: gap });
      if (gap.includes('\n')) lineStart = true;
    }
    const [full, comment, str, tagOpen, tagName, num, attr, word, punct] = m;
    if (comment !== undefined) {
      // `#` only starts a comment in shell snippets; in TS it's a private field.
      if (comment.startsWith('#') && !isShell) {
        tokens.push({ kind: 'punct', text: '#' });
        TOKEN_RE.lastIndex = m.index + 1;
        last = m.index + 1;
        continue;
      }
      tokens.push({ kind: 'comment', text: comment });
    } else if (str !== undefined) {
      tokens.push({ kind: 'string', text: str });
    } else if (tagOpen !== undefined && tagName !== undefined) {
      tokens.push({ kind: 'punct', text: tagOpen });
      tokens.push({ kind: 'tag', text: tagName });
    } else if (num !== undefined) {
      tokens.push({ kind: 'number', text: num });
    } else if (attr !== undefined) {
      tokens.push({ kind: 'attr', text: attr });
    } else if (word !== undefined) {
      let kind: TokenKind = 'plain';
      if (isShell && lineStart && COMMANDS.has(word)) kind = 'command';
      else if (KEYWORDS.has(word)) kind = 'keyword';
      else if (LITERALS.has(word)) kind = 'number';
      else if (/^[A-Z]/.test(word)) kind = 'type';
      tokens.push({ kind, text: word });
    } else if (punct !== undefined) {
      tokens.push({ kind: 'punct', text: punct });
    } else {
      tokens.push({ kind: 'plain', text: full });
    }
    lineStart = false;
    last = TOKEN_RE.lastIndex;
  }
  if (last < code.length) tokens.push({ kind: 'plain', text: code.slice(last) });
  return tokens;
}

const TOKEN_CLASS: Record<TokenKind, string> = {
  comment: 'text-mc-400',
  string: 'text-mc-green',
  keyword: 'text-mc-gold',
  number: 'text-mc-light-purple',
  tag: 'text-mc-aqua',
  attr: 'text-mc-yellow',
  type: 'text-mc-aqua',
  punct: 'text-mc-300',
  plain: '',
  command: 'text-mc-gold',
};

export interface McCodeProps {
  code: string;
  language?: string;
  className?: string;
}

/** Highlighted `<code>` contents. Wrap it in a `<pre>` well. */
export const McCode: React.FC<McCodeProps> = ({ code, language = 'tsx', className }) => {
  const tokens = useMemo(() => tokenize(code, language), [code, language]);
  return (
    <code className={cn('text-mc-field-text', className)}>
      {tokens.map((t, i) =>
        t.kind === 'plain' ? (
          <React.Fragment key={i}>{t.text}</React.Fragment>
        ) : (
          <span key={i} className={TOKEN_CLASS[t.kind]}>
            {t.text}
          </span>
        )
      )}
    </code>
  );
};

export default McCode;
