"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { copyMessage, useAnnounce } from "../../lib/use-announce";
import {
  AlertTriangle,
  ArrowUp,
  Check,
  ArrowDown,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  RotateCw,
  Settings,
} from "lucide-react";
import { OreSpinner } from "../../lib/mc";

/* -------------------------------------------------------------------------- */
/*  AIResponse — a streaming-ready AI message: markdown, code, sources, tools, */
/*  actions. One file · deps: react 19, framer-motion, tailwindcss.            */
/*  No lucide, no lib/utils, no design-system tokens.                          */
/*                                                                             */
/*  SECURITY: model output is untrusted. Every link (markdown links AND       */
/*  source URLs) goes through safeHref(): only http, https and mailto (and     */
/*  same-site relative paths) are ever rendered as links. javascript:, data:,  */
/*  vbscript:, file:, blob:, obfuscated variants (java\tscript:) and URLs with */
/*  embedded credentials are blocked and shown as plain text.                  */
/* -------------------------------------------------------------------------- */

/* ========================================================================== */
/*  Security                                                                  */
/* ========================================================================== */

const ALLOWED_PROTOCOLS = ["http:", "https:", "mailto:"];
const RELATIVE_BASE = "https://relative.invalid";

/**
 * Returns a safe href, or null if the URL must not become a link.
 * Uses the same URL parser the browser uses, so obfuscation tricks
 * (case, tabs/newlines, leading spaces, backslashes) can't slip through.
 */
export function safeHref(raw: string | null | undefined, allowed: string[] = ALLOWED_PROTOCOLS): string | null {
  if (!raw) return null;
  const value = raw.trim();
  // eslint-disable-next-line no-control-regex
  if (!value || /[\u0000-\u001f\u007f]/.test(value)) return null;

  let url: URL;
  try {
    url = new URL(value, RELATIVE_BASE);
  } catch {
    return null;
  }

  // Relative reference: "/docs", "./x", "#section", "?q=1"
  if (url.origin === RELATIVE_BASE) return value;

  if (!allowed.includes(url.protocol)) return null;
  if (url.username || url.password) return null; // https://trusted.com@evil.com tricks
  return url.href; // normalized, never the raw string
}

function hostOf(href: string): string {
  try {
    const u = new URL(href, RELATIVE_BASE);
    if (u.origin === RELATIVE_BASE) return "";
    if (u.protocol === "mailto:") return "email";
    return u.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

const isExternal = (href: string) => {
  try {
    return new URL(href, RELATIVE_BASE).origin !== RELATIVE_BASE;
  } catch {
    return false;
  }
};

const safeColor = (c?: string) =>
  c && /^(#[0-9a-f]{3,8}|(rgb|hsl|oklch)a?\([0-9.,%\s/a-z-]+\)|[a-z]{3,20})$/i.test(c.trim()) ? c.trim() : undefined;

/* ========================================================================== */
/*  Types + context                                                           */
/* ========================================================================== */

export type AIResponseStatus = "idle" | "generating" | "streaming" | "complete" | "error" | "cancelled";

export interface AIResponseSource {
  id: string | number;
  title: string;
  url?: string;
  snippet?: string;
  sourceType?: "doc" | "github" | "web" | "api" | string;
}

export interface AIResponseContextValue {
  content: string;
  status: AIResponseStatus;
  modelName?: string;
  sources: AIResponseSource[];
  copied: boolean;
  copyContent: () => void;
  onRegenerate?: () => void;
  onFeedback?: (type: "like" | "dislike") => void;
  feedback?: "like" | "dislike" | null;
  accentColor?: string;
}

const AIResponseContext = createContext<AIResponseContextValue | null>(null);

export function useAIResponseContext() {
  const ctx = useContext(AIResponseContext);
  if (!ctx) throw new Error("AIResponse compound components must be used within <AIResponse>");
  return ctx;
}

/* ========================================================================== */
/*  Small utilities                                                           */
/* ========================================================================== */

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const SPRING = { type: "spring", duration: 0.4, bounce: 0 } as const;
const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.readOnly = true;
    ta.setAttribute("aria-hidden", "true");
    Object.assign(ta.style, { position: "fixed", left: "-9999px", top: "0" });
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Copy + visual state + a polite announcement of the result (4.1.3). */
function useCopy(what: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { announce, region } = useAnnounce();
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = useCallback(
    async (text: string) => {
      const ok = await copyText(text);
      announce(copyMessage(ok, what));
      if (ok) {
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1800);
      }
    },
    [announce, what],
  );
  return { copied, copy, region };
}

/* ---------------------------------- Icons ---------------------------------- */

const PATHS = {
  copy: "M9 9h10v10H9zM5 15V5h10",
  check: "M5 12.5l4.5 4.5L19 7.5",
  retry: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
  up: "M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z",
  external: "M7 17 17 7M8 7h9v9",
  chevron: "m6 9 6 6 6-6",
  tool: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4Z",
  alert: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 8v5M12 16.5v.01",
};

// Minecraft edition: the vector paths map onto the pixel-art icon set
// (2px per art pixel), so every glyph sits on the GUI grid.
const PIXEL_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  [PATHS.copy]: Copy,
  [PATHS.check]: Check,
  [PATHS.retry]: RotateCw,
  [PATHS.up]: ArrowUp,
  [PATHS.external]: ExternalLink,
  [PATHS.chevron]: ChevronDown,
  [PATHS.tool]: Settings,
  [PATHS.alert]: AlertTriangle,
};

function Ico({ d, className = "size-6" }: { d: string; className?: string; sw?: number }) {
  const Icon = PIXEL_ICONS[d] ?? Check;
  return <Icon className={className} aria-hidden />;
}

/* ---------------------------------- Styles --------------------------------- */

const muted = "text-mc-300";
// Ore focus: a 1-unit white ring.
const focus = "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50";
// Ore seamless icon button: no frame, faint face on hover, white ring on focus.
const iconBtn = `grid size-11 shrink-0 cursor-pointer place-items-center text-mc-50 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50 ${focus}`;
// Pressed feedback = Ore navbar selected (#392a32 face, dark/light rules, no
// white: white is keyboard focus only).
const PRESSED = "mc-selected";

/* ========================================================================== */
/*  Markdown (small, streaming-friendly, never touches innerHTML)             */
/* ========================================================================== */

type Block =
  | { type: "heading"; level: 1 | 2 | 3 | 4; text: string }
  | { type: "paragraph"; text: string }
  | { type: "code"; lang: string; code: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "hr" };

const RE = {
  fence: /^\s*```(.*)$/,
  heading: /^(#{1,4})\s+(.*)$/,
  ul: /^\s*[-*+]\s+(.*)$/,
  ol: /^\s*\d+[.)]\s+(.*)$/,
  quote: /^\s*>\s?(.*)$/,
  hr: /^\s*([-*_])(\s*\1){2,}\s*$/,
  tableDiv: /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/,
};

const splitRow = (l: string) =>
  l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((s) => s.trim());

function parseMarkdown(raw: string): Block[] {
  const lines = raw.replace(/\r\n?/g, "\n").split("\n");
  const out: Block[] = [];
  let i = 0;

  const startsBlock = (idx: number) => {
    const l = lines[idx];
    return (
      RE.fence.test(l) || RE.heading.test(l) || RE.hr.test(l) || RE.ul.test(l) || RE.ol.test(l) || RE.quote.test(l) ||
      (l.includes("|") && idx + 1 < lines.length && RE.tableDiv.test(lines[idx + 1]))
    );
  };

  while (i < lines.length) {
    const line = lines[i];

    const fence = line.match(RE.fence);
    if (fence) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !RE.fence.test(lines[i])) code.push(lines[i++]);
      i++; // closing fence (may be missing while streaming)
      out.push({ type: "code", lang: fence[1].trim() || "text", code: code.join("\n") });
      continue;
    }

    if (line.includes("|") && i + 1 < lines.length && RE.tableDiv.test(lines[i + 1])) {
      const headers = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) rows.push(splitRow(lines[i++]));
      out.push({ type: "table", headers, rows });
      continue;
    }

    const h = line.match(RE.heading);
    if (h) {
      out.push({ type: "heading", level: h[1].length as 1 | 2 | 3 | 4, text: h[2] });
      i++;
      continue;
    }

    if (RE.hr.test(line)) {
      out.push({ type: "hr" });
      i++;
      continue;
    }

    if (RE.quote.test(line)) {
      const q: string[] = [];
      while (i < lines.length && RE.quote.test(lines[i])) q.push(lines[i++].match(RE.quote)![1]);
      out.push({ type: "quote", text: q.join(" ") });
      continue;
    }

    const isUl = RE.ul.test(line);
    if (isUl || RE.ol.test(line)) {
      const re = isUl ? RE.ul : RE.ol;
      const items: string[] = [];
      while (i < lines.length && re.test(lines[i])) items.push(lines[i++].match(re)![1]);
      out.push({ type: "list", ordered: !isUl, items });
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !(para.length && startsBlock(i))) para.push(lines[i++]);
    out.push({ type: "paragraph", text: para.join(" ") });
  }
  return out;
}

const INLINE = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\s][^*\n]*\*|\[[^\]\n]+\]\([^)\s]+(?:\s+"[^"]*")?\))/g;

function Link({ href, children }: { href: string | undefined; children: React.ReactNode }) {
  const safe = safeHref(href);
  if (!safe) {
    // Unsafe or unparseable → plain text, never a link
    return (
      <span className="text-mc-400 line-through" title="Link blocked for your safety">
        {children}
      </span>
    );
  }
  const external = isExternal(safe);
  const host = hostOf(safe);
  return (
    <a
      href={safe}
      title={host ? `${host} — ${safe}` : safe}
      {...(external ? { target: "_blank", rel: "noopener noreferrer nofollow ugc", referrerPolicy: "no-referrer" as const } : {})}
      className={`inline-flex items-baseline gap-1 break-words text-mc-aqua hover:underline ${focus}`}
    >
      {children}
      {external && <Ico d={PATHS.external} className="-my-1 size-6 self-center text-mc-aqua" />}
    </a>
  );
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  // A fresh regex per call: renderInline recurses, and a shared /g regex would
  // have its lastIndex clobbered by the nested call (infinite loop).
  const re = new RegExp(INLINE.source, "g");
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const t = m[0];
    const k = m.index;
    if (t.startsWith("`")) {
      nodes.push(
        <code key={k} className="bg-[#120c10] px-[4px] font-mono text-base text-mc-50">
          {t.slice(1, -1)}
        </code>,
      );
    } else if (t.startsWith("**")) {
      nodes.push(<strong key={k} className="font-normal text-mc-yellow">{renderInline(t.slice(2, -2))}</strong>);
    } else if (t.startsWith("*")) {
      nodes.push(<em key={k}>{renderInline(t.slice(1, -1))}</em>);
    } else {
      const parts = t.match(/^\[([^\]]+)\]\(([^)\s]+)/);
      if (parts) nodes.push(<Link key={k} href={parts[2]}>{renderInline(parts[1])}</Link>);
    }
    last = re.lastIndex;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function Caret() {
  const reduce = useReducedMotion();
  return (
    // EditBox cursor: an underscore that blinks hard on/off every 300 ms.
    <motion.span
      aria-hidden
      className="ml-0.5 inline-block text-mc-50"
      animate={reduce ? { opacity: 1 } : { opacity: [1, 1, 0, 0] }}
      transition={reduce ? undefined : { repeat: Infinity, duration: 0.6, times: [0, 0.5, 0.5, 1], ease: "linear" }}
    >
      _
    </motion.span>
  );
}

/* ========================================================================== */
/*  CodeBlock                                                                 */
/* ========================================================================== */

export interface CodeBlockProps {
  language?: string;
  code: string;
  filename?: string;
  className?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ language = "text", code, filename, className }) => {
  const { copied, copy, region } = useCopy(`${filename || language} code`);
  return (
    <figure className={cx("mc-field overflow-hidden", className)}>
      {region}
      <figcaption className="flex h-11 items-center justify-between gap-2 border-b-2 border-[#120c10] pl-4">
        <span className={`truncate font-mono text-base ${muted}`}>{filename || language}</span>
        <button
          type="button"
          onClick={() => copy(code)}
          aria-label={copied ? "Code copied" : "Copy code"}
          className={`inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-3 text-base text-mc-50 hover:bg-white/10 ${focus}`}
        >
          <Ico d={copied ? PATHS.check : PATHS.copy} className="size-6" />
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </figcaption>
      <pre
        tabIndex={0}
        aria-label={`${filename || language} code`}
        className="overflow-x-auto px-4 py-4 font-mono text-base leading-[20px] text-mc-50 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-mc-50"
      >
        <code>{code}</code>
      </pre>
    </figure>
  );
};

/* ========================================================================== */
/*  Header                                                                    */
/* ========================================================================== */

export interface AIResponseHeaderProps {
  title?: string;
  modelBadge?: string;
  timestamp?: string;
  icon?: React.ReactNode;
  className?: string;
}

// A 6×6 pixel-art gem (4px per art pixel) in the accent colour. While busy it
// blinks hard on/off (pixel art never rotates).
const GEM = ["..aa..", ".abba.", "abbcba", "abccba", ".abba.", "..aa.."];
function Orb({ active, accent }: { active: boolean; accent?: string }) {
  const reduce = useReducedMotion();
  const base = accent ?? "#2ccea6";
  const fill: Record<string, string> = {
    a: base,
    b: accent ? `color-mix(in srgb, ${accent} 50%, #fbf9de)` : "#89ffe1",
    c: "#fbf9de",
  };
  return (
    <motion.svg
      aria-hidden
      width={24}
      height={24}
      viewBox="0 0 24 24"
      className="block shrink-0"
      shapeRendering="crispEdges"
      animate={active && !reduce ? { opacity: [1, 1, 0.5, 0.5] } : { opacity: 1 }}
      transition={
        active && !reduce
          ? { repeat: Infinity, duration: 0.6, times: [0, 0.5, 0.5, 1], ease: "linear" }
          : { duration: 0 }
      }
    >
      {GEM.flatMap((row, y) =>
        row.split("").map((ch, x) =>
          ch === "." ? null : <rect key={`${x}-${y}`} x={x * 4} y={y * 4} width={4} height={4} fill={fill[ch]} />,
        ),
      )}
    </motion.svg>
  );
}

// No shimmer gradients in Ore: the 7×7 spinner leads the label.
const Shimmer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-flex items-center gap-[8px] text-mc-50">
    <OreSpinner cell={2} />
    {children}
  </span>
);

export const AIResponseHeader: React.FC<AIResponseHeaderProps> = ({
  title = "Assistant",
  modelBadge,
  timestamp,
  icon,
  className,
}) => {
  const { status, modelName, accentColor } = useAIResponseContext();
  const badge = modelBadge || modelName;
  const busy = status === "streaming" || status === "generating";

  return (
    // Ore popup header strip (#4d3b45) docked to the top of the card
    <header className={cx("mc-popup-header flex min-h-[47px] items-center justify-between gap-4 px-[14px] py-[6px]", className)}>
      <div className="flex min-w-0 items-center gap-3">
        {icon ?? <Orb active={busy} accent={accentColor} />}
        <span className="shrink-0 text-base text-mc-50">{title}</span>
        {badge && <span className="truncate text-base text-[#dcd1bc]">{badge}</span>}
      </div>

      <div className="flex shrink-0 items-center gap-3 text-base text-[#dcd1bc]" role="status" aria-live="polite">
        {status === "streaming" && (
          <span className="flex items-center gap-2 text-mc-green">
            <span className="size-2 animate-pulse bg-mc-green" aria-hidden />
            Streaming
          </span>
        )}
        {status === "generating" && <Shimmer>Thinking</Shimmer>}
        {status === "cancelled" && <span>Stopped</span>}
        {timestamp && <span className="hidden tabular-nums sm:inline">{timestamp}</span>}
      </div>
    </header>
  );
};

/* ========================================================================== */
/*  Content                                                                   */
/* ========================================================================== */

export interface AIResponseContentProps {
  className?: string;
}

export const AIResponseContent: React.FC<AIResponseContentProps> = ({ className }) => {
  const { content, status, onRegenerate } = useAIResponseContext();
  const reduce = useReducedMotion();
  const blocks = useMemo(() => parseMarkdown(content), [content]);
  const streaming = status === "streaming";

  if (status === "generating" && !content) {
    return (
      <div className="space-y-4 px-5 py-6" role="status" aria-label="Generating response">
        {["w-3/4", "w-11/12", "w-1/2"].map((w, i) => (
          <motion.div
            key={i}
            className={`h-3 bg-mc-700 ${w}`}
            animate={reduce ? undefined : { opacity: [0.5, 1, 0.5] }}
            transition={reduce ? undefined : { repeat: Infinity, duration: 1.6, delay: i * 0.15, ease: "easeInOut" }}
          />
        ))}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="px-5 py-6">
      {/* Ore danger message strip */}
      <div role="alert" className="mc-message flex items-start gap-3 p-[6px] leading-[24px]" style={{ "--msg": "#c93636" } as React.CSSProperties}>
        <Ico d={PATHS.alert} className="size-6 shrink-0 text-mc-50" />
        <div className="min-w-0 flex-1 text-base">
          <p className="text-mc-50">Couldn’t finish this response</p>
          <p className="mt-[4px] break-words text-mc-50">{content || "The connection dropped or the model timed out."}</p>
          {onRegenerate && (
            <button type="button" onClick={onRegenerate} className="mc-button mt-3 h-[44px] whitespace-nowrap px-[10px] text-base">
              Try again
            </button>
          )}
        </div>
      </div>
      </div>
    );
  }

  if (!content) {
    return <p className={`px-5 py-8 text-center text-base ${muted}`}>Ready when you are.</p>;
  }

  const lastIdx = blocks.length - 1;
  const caretAt = (idx: number) => streaming && idx === lastIdx;
  const enter = streaming && !reduce ? { opacity: 0, y: 5 } : false;

  return (
    <div
      aria-live={streaming ? "polite" : "off"}
      aria-busy={streaming}
      className={cx("space-y-5 px-5 py-6 text-base leading-[24px] text-mc-50", className)}
    >
      {blocks.map((b, idx) => {
        const key = `${idx}-${b.type}`;
        const caret = caretAt(idx) ? <Caret /> : null;
        const wrap = (node: React.ReactNode) => (
          <motion.div key={key} initial={enter} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: EASE_OUT }}>
            {node}
          </motion.div>
        );

        switch (b.type) {
          case "heading": {
            const size = { 1: "text-2xl leading-[36px]", 2: "text-base", 3: "text-base", 4: "text-base" }[b.level];
            return wrap(
              <h3 className={`${size} pt-1 font-normal text-mc-50`}>
                {renderInline(b.text)}
                {caret}
              </h3>,
            );
          }
          case "paragraph":
            return wrap(<p className="break-words">{renderInline(b.text)}{caret}</p>);
          case "code":
            return wrap(<CodeBlock language={b.lang} code={b.code} />);
          case "list": {
            const Tag = b.ordered ? "ol" : "ul";
            return wrap(
              <Tag className="list-none space-y-2 pl-1">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-3 break-words">
                    {/* square pixel bullet / plain number: no round markers */}
                    {b.ordered ? (
                      <span className="shrink-0 tabular-nums text-mc-300">{j + 1}.</span>
                    ) : (
                      <span aria-hidden className="mt-[8px] size-2 shrink-0 bg-mc-300" />
                    )}
                    <span className="min-w-0">
                      {renderInline(it)}
                      {caret && j === b.items.length - 1 ? caret : null}
                    </span>
                  </li>
                ))}
              </Tag>,
            );
          }
          case "quote":
            return wrap(
              <blockquote className="border-l-4 border-mc-500 pl-4 text-mc-200">
                {renderInline(b.text)}
                {caret}
              </blockquote>,
            );
          case "hr":
            return wrap(<hr className="mc-separator-top border-0" />);
          case "table":
            return wrap(
              <div className="mc-slot overflow-x-auto">
                <table className="w-full min-w-[320px] border-collapse text-left text-base">
                  <thead>
                    <tr className="border-b-2 border-[#120c10] text-base text-mc-300">
                      {b.headers.map((h, j) => (
                        <th key={j} scope="col" className="px-3 py-2 font-normal">{renderInline(h)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, r) => (
                      <tr key={r}>
                        {row.map((cell, c) => (
                          <td key={c} className="px-3 py-2 text-mc-50">{renderInline(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>,
            );
        }
      })}
      {streaming && blocks[lastIdx]?.type !== undefined && ["code", "table", "hr"].includes(blocks[lastIdx].type) && <Caret />}
    </div>
  );
};

/* ========================================================================== */
/*  Sources                                                                   */
/* ========================================================================== */

export interface AIResponseSourcesProps {
  sources?: AIResponseSource[];
  title?: string;
  defaultExpanded?: boolean;
  className?: string;
}

export const AIResponseSources: React.FC<AIResponseSourcesProps> = ({
  sources: propSources,
  title = "Sources",
  defaultExpanded = false,
  className,
}) => {
  const { sources: ctx } = useAIResponseContext();
  const sources = propSources ?? ctx;
  const [open, setOpen] = useState(defaultExpanded);
  if (!sources?.length) return null;

  return (
    <div className={cx("px-5 pb-5", className)}>
      <div className="mc-separator-top mb-3" aria-hidden />
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`-ml-2 inline-flex h-11 cursor-pointer items-center gap-2 px-2 text-base text-mc-50 hover:bg-white/10 ${focus}`}
      >
        {open ? <ChevronUp className="size-6" aria-hidden /> : <ChevronDown className="size-6" aria-hidden />}
        {title}
        <span className="tabular-nums text-[#dcd1bc]">({sources.length})</span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={SPRING}
            className="overflow-hidden"
          >
            {sources.map((s, i) => {
              const href = safeHref(s.url);
              const host = href ? hostOf(href) : "";
              const inner = (
                <>
                  <span className="w-6 shrink-0 text-right text-base tabular-nums text-[#dcd1bc]">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-col sm:flex-row sm:items-baseline sm:gap-3">
                      <span className="truncate text-base text-mc-50 group-hover:underline">{s.title}</span>
                      {host && <span className="shrink-0 text-base text-[#dcd1bc]">{host}</span>}
                    </span>
                    {s.snippet && <span className="mt-[2px] block truncate text-base text-[#dcd1bc]">{s.snippet}</span>}
                  </span>
                  {href && isExternal(href) && <Ico d={PATHS.external} className="size-6 shrink-0 text-mc-300" />}
                </>
              );
              const row = "group flex min-h-11 items-start gap-3 px-1 py-[8px] hover:bg-white/5";
              return (
                <li key={s.id ?? i}>
                  {href ? (
                    <a
                      href={href}
                      title={href}
                      {...(isExternal(href) ? { target: "_blank", rel: "noopener noreferrer nofollow ugc", referrerPolicy: "no-referrer" as const } : {})}
                      className={`${row} ${focus}`}
                    >
                      {inner}
                    </a>
                  ) : (
                    <div className={row} title={s.url ? "Link blocked for your safety" : undefined}>
                      {inner}
                    </div>
                  )}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ========================================================================== */
/*  Tools summary                                                             */
/* ========================================================================== */

export interface AIResponseToolsSummaryProps {
  toolCount: number;
  tools?: Array<{ name: string; status?: "success" | "running" | "error"; duration?: string }>;
  onToggleDetails?: () => void;
  className?: string;
}

const DOT = { success: "bg-mc-green", running: "animate-pulse bg-mc-yellow", error: "bg-mc-red" } as const;

export const AIResponseToolsSummary: React.FC<AIResponseToolsSummaryProps> = ({
  toolCount,
  tools = [],
  onToggleDetails,
  className,
}) => {
  const [open, setOpen] = useState(false);
  if (toolCount <= 0) return null;

  return (
    // A second docked strip under the header (the tools section header); the
    // tool list opens below it as a sunken well, flush to the card edges.
    <div className={cx("border-b-2 border-[#120c10]", className)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          onToggleDetails?.();
        }}
        className={`flex min-h-12 w-full cursor-pointer items-center gap-3 whitespace-nowrap bg-[#392a32] px-5 text-left text-base text-mc-50 shadow-[inset_0_2px_0_rgb(255_255_255/0.1)] hover:bg-[#4d3b45] ${focus} focus-visible:-outline-offset-2`}
      >
        <Ico d={PATHS.tool} className="size-6 shrink-0" />
        <span className="flex-1 truncate">Used {toolCount} {toolCount === 1 ? "tool" : "tools"}</span>
        {tools.length > 0 && (
          <span className="hidden shrink-0 tabular-nums text-[#dcd1bc] sm:inline">
            {tools.filter((t) => (t.status ?? "success") === "success").length}/{tools.length} done
          </span>
        )}
        {open ? <ChevronUp className="size-6 shrink-0" aria-hidden /> : <ChevronDown className="size-6 shrink-0" aria-hidden />}
      </button>

      <AnimatePresence initial={false}>
        {open && tools.length > 0 && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={SPRING}
            className="overflow-hidden border-t-2 border-[#120c10] bg-[#1a1216] shadow-[inset_0_4px_0_#171014]"
          >
            {tools.map((t, i) => (
              <li
                key={i}
                className={cx(
                  "flex min-h-11 items-center justify-between gap-3 px-5 py-[8px] text-base",
                  i === 0 && "pt-[12px]",
                  i === tools.length - 1 && "pb-[10px]",
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className={cx("size-2 shrink-0", DOT[t.status ?? "success"])} aria-hidden />
                  <span className="truncate font-mono text-mc-50">{t.name}</span>
                  <span className="sr-only">{t.status ?? "success"}</span>
                </span>
                {t.duration && <span className="shrink-0 tabular-nums text-[#dcd1bc]">{t.duration}</span>}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ========================================================================== */
/*  Actions                                                                   */
/* ========================================================================== */

export interface AIResponseActionsProps {
  className?: string;
}

export const AIResponseActions: React.FC<AIResponseActionsProps> = ({ className }) => {
  const { copied, copyContent, onRegenerate, onFeedback, feedback, status } = useAIResponseContext();
  const busy = status === "streaming" || status === "generating";

  return (
    // Ore popup action strip with seamless icon buttons
    <div className={cx("mc-popup-actions mt-auto flex items-center gap-1 px-3 py-1", className)}>
      <button type="button" onClick={copyContent} className={iconBtn} aria-label={copied ? "Response copied" : "Copy response"} title="Copy">
        <Ico d={copied ? PATHS.check : PATHS.copy} className="size-6" />
      </button>

      {onRegenerate && (
        <button type="button" onClick={onRegenerate} disabled={busy} className={iconBtn} aria-label="Regenerate response" title="Regenerate">
          <Ico d={PATHS.retry} className="size-6" />
        </button>
      )}

      <span className="mx-1 h-6 w-[2px] bg-[#120c10]" aria-hidden />

      <button
        type="button"
        onClick={() => onFeedback?.("like")}
        aria-pressed={feedback === "like"}
        aria-label="Good response"
        title="Good response"
        className={cx(iconBtn, feedback === "like" && PRESSED)}
      >
        <Ico d={PATHS.up} className="size-6" />
      </button>
      <button
        type="button"
        onClick={() => onFeedback?.("dislike")}
        aria-pressed={feedback === "dislike"}
        aria-label="Poor response"
        title="Poor response"
        className={cx(iconBtn, feedback === "dislike" && PRESSED)}
      >
        <ArrowDown className="size-6" aria-hidden />
      </button>
    </div>
  );
};

/* ========================================================================== */
/*  Root                                                                      */
/* ========================================================================== */

export interface AIResponseProps {
  /** Markdown text. Safe to stream into: unfinished code fences and lists render fine */
  content?: string;
  status?: AIResponseStatus;
  modelName?: string;
  sources?: AIResponseSource[];
  /** Any CSS color (validated). Tints the orb */
  accentColor?: string;
  onRegenerate?: () => void;
  onFeedback?: (type: "like" | "dislike") => void;
  className?: string;
  /** Custom composition using the compound parts. Defaults to header + content + sources + actions */
  children?: React.ReactNode;
}

export const AIResponse: React.FC<AIResponseProps> = ({
  content = "",
  status = "complete",
  modelName = "EasyAI 2.0",
  sources = [],
  accentColor,
  onRegenerate,
  onFeedback,
  className,
  children,
}) => {
  const { copied, copy, region } = useCopy("response");
  const [feedback, setFeedback] = useState<"like" | "dislike" | null>(null);

  const value: AIResponseContextValue = {
    content,
    status,
    modelName,
    sources,
    copied,
    copyContent: () => void copy(content),
    onRegenerate,
    onFeedback: (type) => {
      setFeedback((prev) => (prev === type ? null : type));
      onFeedback?.(type);
    },
    feedback,
    accentColor: safeColor(accentColor),
  };

  return (
    <AIResponseContext.Provider value={value}>
      {region}
      <article
        aria-label="AI response"
        aria-busy={status === "streaming" || status === "generating"}
        className={cx(
          // Ore popup body; the header / action strips dock flush to its edges
          "mc-popup-frame flex w-full flex-col text-mc-50",
          className,
        )}
      >
        {children ?? (
          <>
            <AIResponseHeader />
            <AIResponseContent />
            {sources.length > 0 && <AIResponseSources />}
            <AIResponseActions />
          </>
        )}
      </article>
    </AIResponseContext.Provider>
  );
};

export default AIResponse;

/* ========================================================================== */
/*  Demo — streams a reply, includes a malicious link to show it's blocked    */
/* ========================================================================== */

const DEMO = `## Shipping a safer UI

Model output is **untrusted input**, so every link is checked before it renders. Here are three links in the same sentence: [a normal one](https://ui.vantablack4.com/docs), [a script link](javascript:alert(document.cookie)) and [an obfuscated one](java\tscript:alert(1)).

- Only \`http\`, \`https\` and \`mailto\` become links
- Credentials like \`https://good.com@evil.com\` are rejected
- External links open with \`noopener noreferrer nofollow\`

\`\`\`ts
import { safeHref } from "./ai-response";

safeHref("javascript:alert(1)"); // null
safeHref("https://ui.vantablack4.com"); // "https://ui.vantablack4.com/"
\`\`\`

| Scheme | Allowed |
| --- | --- |
| https | Yes |
| javascript | No |
| data | No |

> Treat every URL from a model like a URL from a stranger.`;

export function AIResponseDemo() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<AIResponseStatus>("generating");
  const run = useRef(0);

  const start = useCallback(() => {
    const id = ++run.current;
    setText("");
    setStatus("generating");
    setTimeout(() => {
      if (id !== run.current) return;
      setStatus("streaming");
      let i = 0;
      const tick = () => {
        if (id !== run.current) return;
        i = Math.min(DEMO.length, i + 3);
        setText(DEMO.slice(0, i));
        if (i < DEMO.length) setTimeout(tick, 16);
        else setStatus("complete");
      };
      tick();
    }, 900);
  }, []);

  useEffect(() => {
    start();
    return () => {
      run.current++;
    };
  }, [start]);

  return (
    <div className="flex min-h-dvh items-start justify-center bg-transparent p-4 sm:p-10">

      <div className="w-full max-w-2xl">
        <AIResponse
          content={text}
          status={status}
          onRegenerate={start}
          sources={[
            { id: 1, title: "Vantablack UI documentation", url: "https://ui.vantablack4.com/docs", snippet: "Components, tokens and registry" },
            { id: 2, title: "Blocked example", url: "javascript:alert(1)", snippet: "This link never renders as a link" },
          ]}
        />
      </div>
    </div>
  );
}