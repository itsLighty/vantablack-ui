"use client";

import {
  forwardRef,
  type ClipboardEvent,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import {
  Archive,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  File as FileIcon,
  FileCode,
  FileText,
  Image as ImageIcon,
  LayoutGrid,
  Paperclip,
  X,
} from "lucide-react";
import { OreSpinner } from "../../lib/mc";

/* -------------------------------------------------------------------------- */
/*  PromptInput — the chat composer. Pairs with <AIResponse /> to finish the   */
/*  loop: type → send → stream → stop.                                         */
/*                                                                             */
/*  • Auto-growing textarea that glides open and glides shut after sending     */
/*  • Send button morphs into a Stop button while the reply streams            */
/*  • Attachments: button, drag & drop, paste · chips with previews + limits   */
/*  • Model picker (accessible listbox, flips up/down, typeahead)              */
/*  • Enter / ⇧Enter / ⌘↵ / Esc-to-stop · ↑ recalls your last prompts          */
/*  • IME-safe, iOS-zoom-safe, safe-area aware, light + dark                   */
/*                                                                             */
/*  One file · deps: react 19, framer-motion, tailwindcss, lucide-react.       */
/* -------------------------------------------------------------------------- */

/* ========================================================================== */
/*  Types                                                                     */
/* ========================================================================== */

export interface PromptModel {
  id: string;
  name: string;
  description?: string;
  /** Small pill, e.g. "Fast" or "Reasoning" */
  badge?: string;
}

export interface PromptAttachment {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  /** Object URL for image previews (revoked for you) */
  previewUrl?: string;
}

export interface PromptSubmit {
  text: string;
  files: File[];
  model: PromptModel | null;
}

export interface PromptInputHandle {
  focus: () => void;
  clear: () => void;
  setValue: (value: string) => void;
  attach: (files: File[] | FileList) => void;
}

export interface PromptInputProps {
  /**
   * Called when the user sends. Throw / reject to put their message back in the box.
   */
  onSend: (payload: PromptSubmit) => void | Promise<void>;
  /** true while the assistant is replying → the send button becomes Stop */
  streaming?: boolean;
  onStop?: () => void;

  models?: PromptModel[];
  /** Controlled model id */
  model?: string;
  defaultModel?: string;
  onModelChange?: (id: string) => void;

  placeholder?: string;
  maxLength?: number;
  /** Tallest the textarea grows before it scrolls (px, default 224) */
  maxHeight?: number;

  allowAttachments?: boolean;
  maxFiles?: number;
  maxFileSizeMB?: number;
  /** Same format as <input accept>, e.g. "image/*,.pdf" */
  accept?: string;

  disabled?: boolean;
  autoFocus?: boolean;
  /**
   * true: Enter sends, Shift+Enter adds a line · false: Enter adds a line.
   * ⌘/Ctrl+Enter always sends. Default: true on desktop, false on touch devices
   */
  enterToSend?: boolean;
  /** Extra buttons next to the model picker */
  actions?: ReactNode;
  /** Footer line under the box. `false` hides it */
  hint?: ReactNode | false;
  /** Pad the bottom for the iPhone home indicator (use when the composer is pinned to the screen bottom) */
  safeArea?: boolean;
  className?: string;
}

/* ========================================================================== */
/*  Helpers                                                                   */
/* ========================================================================== */

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

const DEFAULT_MODELS: PromptModel[] = [
  { id: "fast", name: "Fast", description: "Quick answers for everyday questions" },
  { id: "balanced", name: "Balanced", description: "Great quality at a good speed" },
  { id: "reasoning", name: "Reasoning", description: "Thinks longer for hard problems", badge: "Deep" },
];

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function matchesAccept(file: { name: string; type: string }, accept?: string) {
  if (!accept) return true;
  const rules = accept.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!rules.length) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return rules.some((r) => (r.startsWith(".") ? name.endsWith(r) : r.endsWith("/*") ? type.startsWith(r.slice(0, -1)) : type === r));
}

type Kind = "image" | "pdf" | "code" | "data" | "archive" | "file";
function kindOf(f: { name: string; type: string }): Kind {
  const n = f.name.toLowerCase();
  if (f.type.startsWith("image/")) return "image";
  if (f.type === "application/pdf" || n.endsWith(".pdf")) return "pdf";
  if (/\.(zip|tar|gz|rar|7z)$/.test(n)) return "archive";
  if (/\.(csv|xlsx?|json|tsv)$/.test(n)) return "data";
  if (/\.(tsx?|jsx?|py|rb|go|rs|java|c|cpp|cs|php|sh|html|css|md|txt|yml|yaml|sql)$/.test(n) || f.type.startsWith("text/")) return "code";
  return "file";
}

const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");

/* ---------------------------------- Icons ---------------------------------- */

// Pixel icons (lucide-react renders pixel art at 2px per art pixel), in 24px boxes.
const KIND_ICON: Record<Kind, typeof FileIcon> = {
  image: ImageIcon,
  pdf: FileText,
  code: FileCode,
  data: LayoutGrid,
  archive: Archive,
  file: FileIcon,
};

// Ore icon button (22×22 units = 44px small preset), white pixel glyph.
const iconBtn = "mc-button grid size-11 shrink-0 place-items-center p-0 [-webkit-tap-highlight-color:transparent]";

/* ========================================================================== */
/*  Model picker                                                              */
/* ========================================================================== */

function ModelPicker({
  models,
  value,
  onChange,
  disabled,
}: {
  models: PromptModel[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
}) {
  const reduce = useReducedMotion();
  const uid = useId();
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const typed = useRef({ s: "", t: undefined as ReturnType<typeof setTimeout> | undefined });
  const [open, setOpen] = useState(false);
  const [dropUp, setDropUp] = useState(true);
  const [pos, setPos] = useState<{ left: number; width: number; maxHeight: number; top?: number; bottom?: number }>({
    left: 0,
    width: 320,
    maxHeight: 360,
    top: 0,
  });
  const selected = Math.max(0, models.findIndex((m) => m.id === value));
  const [active, setActive] = useState(selected);
  const current = models[selected];

  // Keep the portal-rendered list inside the viewport: cap its width, nudge it
  // horizontally when the button is near an edge, and flip/scroll on short screens.
  const place = useCallback(() => {
    const r = btnRef.current?.getBoundingClientRect();
    if (!r) return;
    const margin = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(320, vw - margin * 2);
    const left = Math.min(Math.max(margin, r.left), Math.max(margin, vw - width - margin));
    const below = vh - r.bottom - margin * 2;
    const above = r.top - margin * 2;
    const up = !(below >= 300 || below > above);
    setDropUp(up);
    setPos(
      up
        ? { left, width, maxHeight: Math.max(120, Math.min(360, above)), bottom: vh - r.top + margin }
        : { left, width, maxHeight: Math.max(120, Math.min(360, below)), top: r.bottom + margin },
    );
  }, []);

  const show = () => {
    place();
    setActive(selected);
    setOpen(true);
    requestAnimationFrame(() => listRef.current?.focus({ preventScroll: true }));
  };
  const hide = (refocus = true) => {
    setOpen(false);
    if (refocus) btnRef.current?.focus({ preventScroll: true });
  };
  const choose = (i: number) => {
    onChange(models[i].id);
    hide();
  };

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!wrapRef.current?.contains(target) && !popRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onReflow = () => place();
    window.addEventListener("resize", onReflow);
    window.addEventListener("scroll", onReflow, true);
    return () => {
      window.removeEventListener("resize", onReflow);
      window.removeEventListener("scroll", onReflow, true);
    };
  }, [open, place]);
  useEffect(() => () => clearTimeout(typed.current.t), []);

  const onListKey = (e: KeyboardEvent) => {
    const n = models.length;
    if (e.key === "ArrowDown") setActive((a) => (a + 1) % n);
    else if (e.key === "ArrowUp") setActive((a) => (a - 1 + n) % n);
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(n - 1);
    else if (e.key === "Enter" || e.key === " ") choose(active);
    else if (e.key === "Escape") hide();
    else if (e.key === "Tab") hide(false);
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
      // typeahead
      clearTimeout(typed.current.t);
      typed.current.s += e.key.toLowerCase();
      typed.current.t = setTimeout(() => (typed.current.s = ""), 600);
      const hit = models.findIndex((m) => m.name.toLowerCase().startsWith(typed.current.s));
      if (hit >= 0) setActive(hit);
      return;
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={btnRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${uid}-list`}
        aria-label={`Model: ${current?.name}. Change model`}
        onClick={() => (open ? hide(false) : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show();
          }
        }}
        // Ore dropdown trigger: general (stone) button + chevron; hover look while open.
        className={cx(
          "mc-button mc-button-general inline-flex h-11 items-center gap-[8px] px-[10px] text-base leading-[20px] font-normal whitespace-nowrap",
          open && "mc-button-highlighted",
        )}
      >
        <span className="max-w-[9.5rem] truncate">{current?.name}</span>
        {open ? <ChevronUp className="size-6 shrink-0" /> : <ChevronDown className="size-6 shrink-0" />}
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={popRef}
                initial={{ opacity: 0, y: reduce ? 0 : dropUp ? 6 : -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.16, ease: EASE_OUT }}
                style={{
                  position: "fixed",
                  left: pos.left,
                  top: pos.top,
                  bottom: pos.bottom,
                  width: pos.width,
                  maxHeight: pos.maxHeight,
                  transformOrigin: dropUp ? "bottom left" : "top left",
                }}
                // Ore titled menu popup: 1-unit frame, centred title strip, then
                // joined OreMenuButton rows flush to the frame (no inner padding)
                className="mc-popup-frame z-[100] flex flex-col overflow-hidden text-base leading-[20px] shadow-[4px_4px_0_0_rgb(0_0_0/0.5)]"
              >
                <div
                  aria-hidden
                  className="mc-popup-header flex min-h-[47px] shrink-0 items-center justify-center px-[14px] py-[6px]"
                >
                  Model
                </div>
                <div
                  ref={listRef}
                  id={`${uid}-list`}
                  role="listbox"
                  tabIndex={-1}
                  aria-label="Models"
                  aria-activedescendant={`${uid}-${active}`}
                  onKeyDown={onListKey}
                  className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain outline-none"
                >
            {models.map((m, i) => {
              const on = i === selected;
              return (
                <div
                  key={m.id}
                  id={`${uid}-${i}`}
                  role="option"
                  aria-selected={on}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => choose(i)}
                  // Ore menu button rows, stacked flush (the primitive overlaps them by one
                  // unit); the keyboard/pointer row takes the darker hover face.
                  data-highlighted={i === active ? "" : undefined}
                  className="mc-menu-row relative flex cursor-pointer items-center gap-[12px] px-[14px] py-[12px]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-[8px]">
                      <span className="truncate text-mc-50">{m.name}</span>
                      {m.badge && <span className="shrink-0 text-mc-yellow">{m.badge}</span>}
                    </span>
                    {m.description && <span className="block text-[#ebe3cb]">{m.description}</span>}
                  </span>
                  {on && <Check className="size-6 shrink-0" />}
                </div>
              );
            })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

/* ========================================================================== */
/*  PromptInput                                                               */
/* ========================================================================== */

const TEXT = "text-base leading-[20px]"; // 16px on phones stops iOS zooming into the field
const PAD_X = "px-[12px]"; // Ore textbox inset: 6 units
const PAD_Y = "pt-[16px] pb-[12px]"; // one line = 48px (+frame = 52px), text clear of the 2-unit top shadow

export const PromptInput = forwardRef<PromptInputHandle, PromptInputProps>(function PromptInput(
  {
    onSend,
    streaming = false,
    onStop,
    models = DEFAULT_MODELS,
    model,
    defaultModel,
    onModelChange,
    placeholder = "Message the assistant…",
    maxLength = 8000,
    maxHeight = 224,
    allowAttachments = true,
    maxFiles = 5,
    maxFileSizeMB = 10,
    accept,
    disabled = false,
    autoFocus = false,
    enterToSend,
    actions,
    hint,
    safeArea = false,
    className = "",
  },
  ref,
) {
  const reduce = useReducedMotion();
  const uid = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const dragDepth = useRef(0);
  const errTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<PromptAttachment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [modelId, setModelId] = useState(defaultModel ?? models[0]?.id ?? "");
  const activeModelId = model ?? modelId;
  const currentModel = models.find((m) => m.id === activeModelId) ?? models[0] ?? null;

  const [finePointer, setFinePointer] = useState(true);
  const [modKey, setModKey] = useState<string | null>(null);
  useEffect(() => {
    setFinePointer(window.matchMedia("(pointer: fine)").matches);
    setModKey(/Mac|iPhone|iPad/i.test(navigator.userAgent) ? "⌘" : "Ctrl");
  }, []);
  const enter = enterToSend ?? finePointer;

  /* ------------------------- auto-growing textarea ------------------------- */
  // A hidden mirror measures the wrapped text, and a motion value glides the real
  // textarea to that height (so it opens *and* closes smoothly).
  const h = useMotionValue(48);
  const [atMax, setAtMax] = useState(false);
  const first = useRef(true);
  const measure = useCallback(() => {
    const m = mirrorRef.current;
    if (!m) return;
    const want = clamp(m.offsetHeight, 0, maxHeight);
    setAtMax(m.offsetHeight > maxHeight);
    if (first.current) {
      h.set(want);
      first.current = false;
    } else {
      animate(h, want, reduce ? { duration: 0 } : { type: "spring", duration: 0.34, bounce: 0 });
    }
  }, [h, maxHeight, reduce]);
  useLayoutEffect(measure, [text, measure]);
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    let lastW = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth !== lastW) {
        lastW = el.clientWidth;
        measure();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  /* ------------------------------ attachments ------------------------------ */
  const flashError = useCallback((msg: string) => {
    setError(msg);
    clearTimeout(errTimer.current);
    errTimer.current = setTimeout(() => setError(null), 5000);
  }, []);

  const addFiles = useCallback(
    (incoming: File[] | FileList) => {
      if (!allowAttachments || disabled) return;
      const list = Array.from(incoming);
      if (!list.length) return;
      const problems: string[] = [];
      setAttachments((prev) => {
        const next = [...prev];
        for (const f of list) {
          if (!matchesAccept(f, accept)) problems.push(`${f.name}: this file type isn't supported`);
          else if (f.size > maxFileSizeMB * 1024 * 1024) problems.push(`${f.name} is over ${maxFileSizeMB} MB`);
          else if (next.some((a) => a.name === f.name && a.size === f.size && a.file.lastModified === f.lastModified)) continue;
          else if (next.length >= maxFiles) problems.push(`You can attach up to ${maxFiles} files`);
          else {
            next.push({
              id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
              file: f,
              name: f.name,
              size: f.size,
              type: f.type,
              previewUrl: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined,
            });
          }
        }
        return next;
      });
      if (problems.length) {
        const uniq = Array.from(new Set(problems));
        flashError(uniq[0] + (uniq.length > 1 ? ` (+${uniq.length - 1} more)` : ""));
      }
    },
    [accept, allowAttachments, disabled, flashError, maxFileSizeMB, maxFiles],
  );

  const removeAttachment = (id: string) =>
    setAttachments((prev) => {
      const gone = prev.find((a) => a.id === id);
      if (gone?.previewUrl) URL.revokeObjectURL(gone.previewUrl);
      return prev.filter((a) => a.id !== id);
    });

  const live = useRef(attachments);
  live.current = attachments;
  useEffect(
    () => () => {
      live.current.forEach((a) => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
      clearTimeout(errTimer.current);
    },
    [],
  );

  /* --------------------------- history (↑ / ↓) ---------------------------- */
  const history = useRef<string[]>([]);
  const histIdx = useRef(-1);
  const draft = useRef("");

  /* -------------------------------- sending -------------------------------- */
  const canSend = !disabled && (text.trim().length > 0 || attachments.length > 0) && text.length <= maxLength;

  const submit = useCallback(async () => {
    if (streaming || !canSend) return;
    const payload: PromptSubmit = { text: text.trim(), files: attachments.map((a) => a.file), model: currentModel };
    const snapshot = { text, attachments };
    if (payload.text) history.current = [payload.text, ...history.current.filter((t) => t !== payload.text)].slice(0, 30);
    histIdx.current = -1;
    setText("");
    setAttachments([]);
    setError(null);
    try {
      await onSend(payload);
      snapshot.attachments.forEach((a) => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
    } catch {
      // put everything back so nothing the user typed is lost
      setText((t) => t || snapshot.text);
      setAttachments((a) => (a.length ? a : snapshot.attachments));
      flashError("Couldn't send. Your message is back in the box.");
    }
  }, [attachments, canSend, currentModel, flashError, onSend, streaming, text]);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => textRef.current?.focus(),
      clear: () => {
        setText("");
        setAttachments([]);
      },
      setValue: (v: string) => setText(v),
      attach: (files) => addFiles(files),
    }),
    [addFiles],
  );
  useEffect(() => {
    if (autoFocus) textRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return; // IME composition
    if (e.key === "Escape" && streaming) {
      e.preventDefault();
      onStop?.();
      return;
    }
    if (e.key === "Enter") {
      const mod = e.metaKey || e.ctrlKey;
      if (mod || (enter && !e.shiftKey && !e.altKey)) {
        e.preventDefault();
        void submit();
        return;
      }
    }
    const el = e.currentTarget;
    if (e.key === "ArrowUp" && history.current.length && el.selectionStart === 0 && el.selectionEnd === 0 && !e.shiftKey) {
      if (histIdx.current === -1) draft.current = text;
      const next = Math.min(histIdx.current + 1, history.current.length - 1);
      if (next !== histIdx.current || text !== history.current[next]) {
        e.preventDefault();
        histIdx.current = next;
        setText(history.current[next]);
        requestAnimationFrame(() => el.setSelectionRange(0, 0));
      }
    } else if (e.key === "ArrowDown" && histIdx.current >= 0 && el.selectionStart === el.value.length && !e.shiftKey) {
      e.preventDefault();
      const next = histIdx.current - 1;
      histIdx.current = next;
      setText(next < 0 ? draft.current : history.current[next]);
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    if (e.clipboardData.files.length) {
      e.preventDefault();
      addFiles(e.clipboardData.files);
    }
  };

  /* ----------------------------- drag and drop ----------------------------- */
  const dragProps = allowAttachments
    ? {
        onDragEnter: (e: DragEvent) => {
          if (!hasFiles(e)) return;
          e.preventDefault();
          dragDepth.current++;
          setDragging(true);
        },
        onDragOver: (e: DragEvent) => {
          if (hasFiles(e)) e.preventDefault();
        },
        onDragLeave: (e: DragEvent) => {
          if (!hasFiles(e)) return;
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (!dragDepth.current) setDragging(false);
        },
        onDrop: (e: DragEvent) => {
          if (!hasFiles(e)) return;
          e.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          addFiles(e.dataTransfer.files);
        },
      }
    : {};

  /* --------------------------------- render -------------------------------- */
  const nearLimit = text.length > maxLength * 0.85;
  const over = text.length > maxLength;
  const hintNode =
    hint === false ? null : hint !== undefined ? hint : modKey === null ? null : enter ? (
      <>
        <Kbd>Enter</Kbd> to send · <Kbd>Shift</Kbd> <Kbd>Enter</Kbd> new line
      </>
    ) : (
      <>
        <Kbd>{modKey === "⌘" ? "Cmd" : modKey}</Kbd> <Kbd>Enter</Kbd> to send
      </>
    );

  const sendLabel = streaming ? "Stop generating" : "Send message";
  const sendReady = streaming || canSend;

  return (
    <div className={cx("relative w-full", className)} style={safeArea ? { paddingBottom: "env(safe-area-inset-bottom)" } : undefined}>
      <div
        ref={cardRef}
        {...dragProps}
        className={cx("mc-popup relative text-base leading-[20px]", disabled && "opacity-60")}
      >
        {/* attachment chips */}
        <AnimatePresence initial={false}>
          {attachments.length > 0 && (
            <motion.ul
              key="chips"
              aria-label="Attachments"
              className="flex flex-wrap gap-[8px] overflow-hidden pb-[8px]"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.35, bounce: 0 }}
            >
              <AnimatePresence initial={false}>
                {attachments.map((a) => {
                  const kind = kindOf(a);
                  return (
                    <motion.li
                      key={a.id}
                      layout={!reduce}
                      initial={reduce ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.14 } }}
                      transition={{ type: "spring", duration: 0.3, bounce: 0.1 }}
                      className="group flex h-[56px] max-w-full items-center gap-[8px] bg-[#392a32] p-[4px] shadow-[0_0_0_2px_#120c10]"
                    >
                      <span className="mc-slot grid size-12 shrink-0 place-items-center overflow-hidden text-mc-50">
                        {a.previewUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={a.previewUrl} alt="" className="h-full w-full object-cover" draggable={false} />
                        ) : (
                          (() => {
                            const KindIcon = KIND_ICON[kind];
                            return <KindIcon className="size-6" />;
                          })()
                        )}
                      </span>
                      <span className="min-w-0 pr-1">
                        <span className="block max-w-[10.5rem] truncate text-mc-50 sm:max-w-[13rem]">{a.name}</span>
                        <span className="block text-[#dcd1bc]">{formatBytes(a.size)}</span>
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${a.name}`}
                        onClick={() => removeAttachment(a.id)}
                        className={iconBtn}
                      >
                        <X className="size-4" />
                      </button>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </motion.ul>
          )}
        </AnimatePresence>

        {/* textarea (with its hidden measuring twin) */}
        {/* multi-line Ore textbox: #1a1216 well, #171014 top shadow, white ring while focused */}
        <div className="mc-field relative overflow-hidden">
          <div
            ref={mirrorRef}
            aria-hidden
            className={cx("pointer-events-none invisible absolute inset-x-0 top-0 whitespace-pre-wrap break-words", PAD_X, PAD_Y, TEXT)}
            style={{ overflowWrap: "anywhere" }}
          >
            {text + "\u200b"}
          </div>
          <motion.textarea
            ref={textRef}
            value={text}
            rows={1}
            disabled={disabled}
            maxLength={maxLength + 400}
            placeholder={placeholder}
            aria-label="Message"
            aria-describedby={`${uid}-hint`}
            enterKeyHint={enter ? "send" : "enter"}
            onChange={(e) => {
              histIdx.current = -1;
              setText(e.target.value);
            }}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
            style={{ height: h, overflowY: atMax ? "auto" : "hidden" }}
            className={cx(
              "block w-full resize-none bg-transparent text-mc-field-text caret-mc-field-text outline-none disabled:text-mc-uneditable",
              PAD_X,
              PAD_Y,
              TEXT,
            )}
          />
        </div>

        {/* toolbar */}
        <div className="mt-[8px] flex items-center justify-between gap-[8px]">
          <div className="flex min-w-0 items-center gap-[8px]">
            {allowAttachments && (
              <>
                <input
                  ref={fileInput}
                  type="file"
                  multiple
                  hidden
                  accept={accept}
                  onChange={(e) => {
                    if (e.target.files) addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  disabled={disabled || attachments.length >= maxFiles}
                  aria-label="Attach files"
                  title="Attach files"
                  onClick={() => fileInput.current?.click()}
                  className={iconBtn}
                >
                  <Paperclip className="size-6" />
                </button>
              </>
            )}
            {models.length > 0 && (
              <ModelPicker
                models={models}
                value={activeModelId}
                disabled={disabled}
                onChange={(id) => {
                  setModelId(id);
                  onModelChange?.(id);
                }}
              />
            )}
            {actions}
          </div>

          <div className="flex shrink-0 items-center gap-[8px]">
            {nearLimit && (
              <span className={cx("tabular-nums", over ? "text-mc-red" : "text-[#dcd1bc]")} aria-live="polite">
                {text.length}/{maxLength}
              </span>
            )}

            {/* send ⇄ stop: one stone icon button; the glyph swaps (no spinner, no scaling) */}
            <div className="relative size-11 shrink-0">
              <button
                type="button"
                aria-label={sendLabel}
                title={streaming ? "Stop (Esc)" : "Send"}
                disabled={!sendReady}
                onClick={() => (streaming ? onStop?.() : void submit())}
                className={cx(iconBtn, "mc-button-colored relative overflow-hidden")}
              >
                <motion.span
                  className="absolute inset-0 grid place-items-center"
                  initial={false}
                  animate={{ opacity: streaming ? 0 : 1, y: streaming ? 8 : 0 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                >
                  <ArrowUp className="size-6" />
                </motion.span>
                <motion.span
                  className="absolute size-3 bg-current"
                  initial={false}
                  animate={{ opacity: streaming ? 1 : 0, y: streaming ? 0 : -8 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                />
              </button>
            </div>
          </div>
        </div>

        {/* drop zone overlay */}
        <AnimatePresence>
          {dragging && (
            <motion.div
              aria-hidden
              // drop target: dark veil framed by a 1-unit grey rule (white = focus only)
              className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-mc-950/75 shadow-[inset_0_0_0_2px_#dcd1bc]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
            >
              <span className="flex items-center gap-2 text-mc-50">
                <Paperclip className="size-6" /> Drop files to attach
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p id={`${uid}-hint`} className="sr-only">
        {enter ? "Press Enter to send, Shift and Enter for a new line." : "Press Control or Command and Enter to send."} Press Escape to stop a reply.
      </p>
      <div className="flex min-h-[32px] items-center justify-between gap-[12px] px-[4px] pt-[8px] text-base leading-[20px] text-[#dcd1bc]">
        <p role="alert" aria-live="polite" className={cx("min-w-0 truncate", error && "text-mc-red")}>
          {error ??
            (streaming && (
              <span className="inline-flex items-center gap-[8px] text-mc-50">
                <OreSpinner cell={2} />
                Replying
              </span>
            ))}
        </p>
        {!error && hintNode && <p className="hidden shrink-0 items-center gap-[6px] sm:flex [@media(pointer:coarse)]:hidden">{hintNode}</p>}
      </div>
    </div>
  );
});

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-grid h-[24px] min-w-[24px] place-items-center bg-[#392a32] px-[6px] font-sans text-base leading-[20px] font-normal text-mc-50 shadow-[0_0_0_2px_#120c10]">
      {children}
    </kbd>
  );
}

export default PromptInput;

/* ========================================================================== */
/*  Demo — a tiny chat that streams a reply. Swap the fake streamer for your   */
/*  API, and render the reply with <AIResponse /> to get the full experience.  */
/* ========================================================================== */

interface DemoMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
  files?: string[];
}

const REPLY =
  "Sure — here's a quick take. A good composer should feel instant: the box grows as you type, sending is one keystroke, and the moment the assistant starts replying the send button turns into a stop button so you're always in control.\n\nTry attaching a file, switching models, or pressing Escape while this is streaming.";

export function PromptInputDemo() {
  const [messages, setMessages] = useState<DemoMessage[]>([]);
  const [streaming, setStreaming] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const nextId = useRef(1);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => () => clearInterval(timer.current), []);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages]);

  const stop = useCallback(() => {
    clearInterval(timer.current);
    setStreaming(false);
  }, []);

  const send = useCallback(({ text, files, model }: PromptSubmit) => {
    const id = nextId.current++;
    const replyId = nextId.current++;
    setMessages((m) => [
      ...m,
      { id, role: "user", text, files: files.map((f) => f.name) },
      { id: replyId, role: "assistant", text: "" },
    ]);
    setStreaming(true);
    const full = `[${model?.name ?? "Model"}] ${REPLY}`;
    let i = 0;
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      i = Math.min(full.length, i + 3);
      setMessages((m) => m.map((x) => (x.id === replyId ? { ...x, text: full.slice(0, i) } : x)));
      if (i >= full.length) {
        clearInterval(timer.current);
        setStreaming(false);
      }
    }, 22);
  }, []);

  return (
    <div className="flex h-dvh flex-col bg-mc-900 text-base leading-[18px] text-mc-50">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pt-6 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-5 pb-6">
          {messages.length === 0 && (
            <p className="py-24 text-center text-mc-300">Say something to start. Your message streams back a reply.</p>
          )}
          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="ml-auto flex max-w-[85%] flex-col items-end gap-1.5">
                {!!m.files?.length && (
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {m.files.map((f) => (
                      <span key={f} className="bg-mc-800 px-2 py-1 text-mc-300">
                        {f}
                      </span>
                    ))}
                  </div>
                )}
                {m.text && (
                  <p className="whitespace-pre-wrap break-words bg-mc-800 px-2 py-1 text-mc-50">
                    {m.text}
                  </p>
                )}
              </div>
            ) : (
              <p key={m.id} className="max-w-[92%] whitespace-pre-wrap break-words text-mc-50">
                {m.text || (
                  <span className="inline-flex items-center gap-[8px] text-mc-300">
                    <OreSpinner cell={2} />
                    Thinking
                  </span>
                )}
              </p>
            ),
          )}
          <div ref={bottom} />
        </div>
      </div>

      <div className="px-3 pb-3 pt-1 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <PromptInput onSend={send} streaming={streaming} onStop={stop} safeArea autoFocus />
        </div>
      </div>
    </div>
  );
}
