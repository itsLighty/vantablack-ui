"use client";

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  animate,
  motion,
  useDragControls,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { CircleUserRound } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  MoneyCard — balance, quick-send contacts, last transaction, Send / Receive */
/*  Deps: react 19, react-dom, framer-motion, tailwindcss. Nothing else.       */
/*                                                                             */
/*  The component is CONTROLLED: you own `balance` + `transactions`, and it    */
/*  calls `onSend` / `onRequest` (promises). Resolve = success screen, reject  */
/*  = inline error. Update your state/server inside those handlers.            */
/*  See <MoneyCardDemo /> at the bottom for a complete wiring example.         */
/* -------------------------------------------------------------------------- */

export type Contact = {
  id: string;
  name: string;
  /** A 1–2 letter monogram, an icon, or an image URL (https:, /, data:) */
  avatar: ReactNode;
  /** Monogram colour (drawn on a neutral Ore tile) */
  tint: string;
};

export type Transaction = {
  id: string;
  title: string;
  date: Date | string | number;
  /** Signed, in major units. Negative = money out, positive = money in */
  amount: number;
  /** Emoji / image URL / any node. Falls back to an arrow icon */
  icon?: ReactNode;
};

export type TransferRequest = { contact: Contact; amount: number; note: string };

export type MoneyCardProps = {
  user?: { name: string; avatar: ReactNode };
  balance?: number;
  contacts?: Contact[];
  /** Newest first */
  transactions?: Transaction[];
  onSend?: (req: TransferRequest) => Promise<void>;
  onRequest?: (req: TransferRequest) => Promise<void>;
  /** Override what "View all" does (default: opens the built-in activity list) */
  onViewAll?: () => void;
  currency?: string;
  locale?: string;
  /** Shown in settings and on the receive sheet with a copy button */
  paymentLink?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const MAX_INT_DIGITS = 8;
const MAX_VISIBLE_CONTACTS = 5;

/* --------------------------------- Helpers --------------------------------- */

const isSrc = (s: string) => /^(https?:|\/|data:|blob:)/.test(s);
const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2);

function useMoney(locale: string, currency: string) {
  return useMemo(() => {
    const nf = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const grouped = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
    const symbol =
      new Intl.NumberFormat(locale, { style: "currency", currency })
        .formatToParts(0)
        .find((p) => p.type === "currency")?.value ?? currency;
    const decimal = nf.formatToParts(1.1).find((p) => p.type === "decimal")?.value ?? ".";
    return {
      symbol,
      decimal,
      num: (v: number) => nf.format(v),
      int: (n: number) => grouped.format(n),
      full: (v: number) => `${symbol}${nf.format(v)}`,
    };
  }, [locale, currency]);
}
type Money = ReturnType<typeof useMoney>;

function fmtDate(d: Date | string | number, locale: string) {
  const date = new Date(d);
  const day = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(date);
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
  return `${day} · ${time}`;
}

// Keypad logic on a raw string like "12.5" — avoids float math entirely
function press(raw: string, key: string): string {
  if (key === "⌫") return raw.slice(0, -1);
  if (key === ".") return raw.includes(".") ? raw : raw === "" ? "0." : `${raw}.`;
  if (raw.includes(".")) return raw.split(".")[1].length >= 2 ? raw : raw + key;
  if (raw.length >= MAX_INT_DIGITS) return raw;
  if (raw === "0") return key === "0" ? raw : key;
  return raw + key;
}
function showRaw(raw: string, m: Money) {
  const [i = "", d = ""] = raw.split(".");
  const int = m.int(Number(i || "0"));
  return raw.includes(".") ? `${int}${m.decimal}${d}` : int;
}

function useMedia(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return matches;
}

/* ---------------------------------- Icons ---------------------------------- */

// Pixel icons (pixelarticons, MIT): filled 24-unit art drawn at 2px per art pixel.
function Ico({ d, className = "size-6", sw = 0 }: { d: string; className?: string; sw?: number }) {
  void sw;
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" shapeRendering="crispEdges" aria-hidden>
      <path d={d} />
    </svg>
  );
}
const P = {
  up: "M11 20h2V4h-2zm2-12h2V6h-2zm2 2h2V8h-2zm2 2h2v-2h-2zm-6-4H9V6h2zM15 10H7V8h8zm2 2H5v-2h12z",
  down: "M13 12h6v2h-2v2h-2v2h-2v2h-2v-2H9v-2H7v-2H5v-2h6V4h2v8Z",
  swap: "M16 4h2v16h-2zm-2 10h2v4h-2zm-2 0h2v2h-2zm6 0h2v4h-2zm2 0h2v2h-2zM6 20h2V4H6zM4 10h2V6H4zm-2 0h2V8H2zm6 0h2V6H8zm2 0h2V8h-2z",
  close: "M7 19H5V17H7V19ZM19 19H17V17H19V19ZM9 15V17H7V15H9ZM17 17H15V15H17V17ZM11 15H9V13H11V15ZM15 15H13V13H15V15ZM13 13H11V11H13V13ZM11 11H9V9H11V11ZM15 11H13V9H15V11ZM9 9H7V7H9V9ZM17 9H15V7H17V9ZM7 7H5V5H7V7ZM19 7H17V5H19V7Z",
  back: "M6 7h2v2H6zm14 0h2v10h-2zM8 5h12v2H8zM4 9h2v2H4zm-2 2h2v2H2zm2 2h2v2H4zm2 2h2v2H6zm2 2h12v2H8zm6-6h2v2h-2zm2 2h2v2h-2zm0-4h2v2h-2zm-4 4h2v2h-2zm0-4h2v2h-2z",
  copy: "M8 6h12v2H8zM4 2h12v2H4zm2 6h2v12H6zM2 4h2v12H2zm6 16h12v2H8zM20 8h2v12h-2zm-4-4h2v2h-2zM4 16h2v2H4z",
  check: "M10 18H8v-2h2v2Zm-2-2H6v-2h2v2Zm4-2v2h-2v-2h2Zm-6 0H4v-2h2v2Zm8 0h-2v-2h2v2Zm2-2h-2v-2h2v2Zm2-2h-2V8h2v2Zm2-2h-2V6h2v2Z",
  cog: "M4 20h3v-2h4v4h2v-4h4v2h-2v4H9v-4H7v2H2v-5h2v3Zm18 2h-5v-2h3v-3h2v5ZM6 11H2v2h4v4H4v-2H0V9h4V7h2v4Zm14-2h4v6h-4v2h-2v-4h4v-2h-4V7h2v2Zm-6 7h-4v-2h4v2Zm-4-2H8v-4h2v4Zm6 0h-2v-4h2v4Zm-2-4h-4V8h4v2ZM7 4H4v3H2V2h5v2Zm8 0h2V2h5v5h-2V4h-3v2h-4V2h-2v4H7V4h2V0h6v4Z",
};

function HexIcon() {
  return <Ico d={P.cog} className="size-6" />;
}

// A 12x12-unit pixel ball in neutral Ore greys, drawn at 2px per unit.
const BALL_ROWS = [
  "....####....",
  "..########..",
  ".####x#####.",
  ".####x#####.",
  "#####x######",
  "xxxxxxxxxxxx",
  "#####x######",
  "#####x######",
  ".####x#####.",
  ".####x#####.",
  "..########..",
  "....####....",
];
export function BallIcon() {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 12 12" className="size-6" shapeRendering="crispEdges" aria-hidden data-ball={id}>
      {BALL_ROWS.flatMap((row, y) =>
        row.split("").map((ch, x) =>
          ch === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={ch === "x" ? "#6e5c66" : "#ebe3cb"} />,
        ),
      )}
    </svg>
  );
}

/* --------------------------------- Avatars --------------------------------- */

function Face({ src, tint }: { src: ReactNode; tint?: string }) {
  if (typeof src === "string") {
    return isSrc(src) ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" draggable={false} className="h-full w-full object-cover" />
    ) : (
      // Pixel monogram on a neutral tile (no colour emoji)
      <span
        aria-hidden
        className="flex h-full w-full items-center justify-center text-base leading-none"
        style={{ color: tint ?? "#fbf9de" }}
      >
        {src}
      </span>
    );
  }
  return (
    <span aria-hidden className="flex h-full w-full items-center justify-center">
      {src}
    </span>
  );
}

function TxIcon({ tx }: { tx: Transaction }) {
  const icon = tx.icon;
  return (
    <span className="grid h-full w-full place-items-center overflow-hidden text-base leading-none">
      {typeof icon === "string" ? (
        <Face src={icon} />
      ) : icon ? (
        icon
      ) : (
        <Ico d={tx.amount < 0 ? P.up : P.down} className="size-6 text-mc-300" />
      )}
    </span>
  );
}

/* ------------------------------ Animated number ----------------------------- */

function AnimatedAmount({ value, format }: { value: number; format: (v: number) => string }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, format);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const c = animate(mv, value, { duration: reduce ? 0 : 0.9, ease: EASE_OUT });
    return () => c.stop();
  }, [value, mv, reduce]);
  return <motion.span>{text}</motion.span>;
}

/* ---------------------------------- Sheet ---------------------------------- */
// Bottom sheet on phones (drag handle to dismiss), centered dialog on desktop.

function Sheet({
  open,
  title,
  labelId,
  onClose,
  onExited,
  children,
}: {
  open: boolean;
  title: string;
  labelId: string;
  onClose: () => void;
  onExited: () => void;
  children: ReactNode;
}) {
  const desktop = useMedia("(min-width: 640px)");
  const reduce = useReducedMotion();
  const drag = useDragControls();
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Lock page scroll without layout shift
  useEffect(() => {
    if (!open) return;
    const b = document.body;
    const prev = { o: b.style.overflow, p: b.style.paddingRight };
    const gap = window.innerWidth - document.documentElement.clientWidth;
    b.style.overflow = "hidden";
    if (gap > 0) b.style.paddingRight = `${gap}px`;
    return () => {
      b.style.overflow = prev.o;
      b.style.paddingRight = prev.p;
    };
  }, [open]);

  useEffect(() => {
    if (open) ref.current?.focus({ preventScroll: true });
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !ref.current) return;
    const f = Array.from(ref.current.querySelectorAll<HTMLElement>('button:not(:disabled), input, [href]'));
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === ref.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const enter = desktop ? { opacity: 1, scale: 1, y: 0 } : { y: 0 };
  // whole-pixel slide + fade on desktop (no fractional scale on the sprite)
  const leave = desktop ? { opacity: 0, scale: 1, y: 12 } : { y: "100%" };

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence onExitComplete={onExited}>
      {open && (
        <motion.div
          key="layer"
          className="fixed inset-0 z-[100]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.2, ease: EASE_OUT }}
        >
          <div className="absolute inset-0 bg-mc-950/50" onClick={onClose} aria-hidden />
          <div className="pointer-events-none absolute inset-0 flex items-end justify-center sm:items-center sm:p-4">
            <motion.div
              ref={ref}
              role="dialog"
              aria-modal="true"
              aria-labelledby={labelId}
              tabIndex={-1}
              onKeyDown={onKeyDown}
              // Ore popup: header strip + #2a1d24 body
              className="mc-popup-frame pointer-events-auto relative flex max-h-[94dvh] w-full flex-col overflow-hidden text-mc-50 outline-none sm:max-h-[min(88dvh,740px)] sm:max-w-[420px]"
              initial={leave}
              animate={enter}
              exit={leave}
              transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.45, bounce: 0.1 }}
              drag={desktop ? false : "y"}
              dragListener={false}
              dragControls={drag}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 110 || info.velocity.y > 600) onClose();
              }}
            >
              <div
                className="mc-popup-header flex touch-none flex-col items-center px-[14px] pb-[6px] pt-[6px]"
                onPointerDown={(e) => !desktop && drag.start(e)}
              >
                <span className="mb-1 h-1 w-10 bg-mc-300 sm:hidden" aria-hidden />
                <div className="flex min-h-9 w-full items-center gap-[8px]">
                  <h2 id={labelId} className="min-w-0 flex-[1_0_0] break-words text-center text-base font-normal text-mc-50">
                    {title}
                  </h2>
                  <span className="inline-flex shrink-0 items-center gap-[8px]">
                    <button
                      type="button"
                      onClick={onClose}
                      onPointerDown={(e) => e.stopPropagation()}
                      aria-label="Close"
                      className="mc-cross-button focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50"
                    />
                  </span>
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-[max(20px,env(safe-area-inset-bottom))]">
                {children}
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ------------------------------ Sheet contents ------------------------------ */

function CopyLink({ link, className = "" }: { link: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable — ignore */
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className={`mc-button inline-flex h-[52px] max-w-full items-center justify-center gap-2 px-[10px] text-base leading-5 text-mc-50 whitespace-nowrap ${className}`}
    >
      <Ico d={P.copy} className="size-6 shrink-0" />
      <span aria-live="polite" className="truncate">{copied ? "Link copied" : link}</span>
    </button>
  );
}

function TransferSheet({
  mode,
  contacts,
  initialContactId,
  balance,
  money: m,
  paymentLink,
  onSubmit,
  onClose,
  lock,
}: {
  mode: "send" | "request";
  contacts: Contact[];
  initialContactId?: string;
  balance: number;
  money: Money;
  paymentLink?: string;
  onSubmit: (req: TransferRequest) => Promise<void>;
  onClose: () => void;
  lock: React.RefObject<boolean>;
}) {
  const [contactId, setContactId] = useState<string | null>(initialContactId ?? null);
  const [raw, setRaw] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"idle" | "pending">("idle");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ amount: number; name: string } | null>(null);

  const contact = contacts.find((c) => c.id === contactId) ?? null;
  const cents = Math.round(parseFloat(raw || "0") * 100);
  const over = mode === "send" && cents > Math.round(balance * 100);
  const valid = !!contact && cents > 0 && !over;
  const isSend = mode === "send";

  useEffect(() => {
    lock.current = status === "pending";
    return () => {
      lock.current = false;
    };
  }, [status, lock]);

  const submit = async () => {
    if (!valid || !contact || status === "pending") return;
    setStatus("pending");
    setError(null);
    try {
      await onSubmit({ contact, amount: cents / 100, note: note.trim() });
      setDone({ amount: cents / 100, name: contact.name });
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Something went wrong. Please try again.");
    } finally {
      setStatus("idle");
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (status === "pending" || done) return;
    const t = e.target as HTMLElement;
    if (t.tagName === "INPUT") {
      if (e.key === "Enter") {
        e.preventDefault();
        submit();
      }
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[0-9.,]$/.test(e.key)) {
      e.preventDefault();
      setError(null);
      setRaw((r) => press(r, e.key === "," ? "." : e.key));
    } else if (e.key === "Backspace") {
      e.preventDefault();
      setRaw((r) => press(r, "⌫"));
    } else if (e.key === "Enter" && t.tagName !== "BUTTON") {
      e.preventDefault();
      submit();
    }
  };

  if (done) {
    return (
      <div className="flex flex-col items-center px-2 pb-2 pt-6 text-center">
        <motion.div
          className="mc-slot grid size-[68px] place-items-center"
          initial={{ scale: 1, opacity: 0, y: 8 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
        >
          <svg viewBox="0 0 24 24" className="size-12 text-mc-green" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
            <motion.path
              d={P.check}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.4, ease: EASE_OUT }}
            />
          </svg>
        </motion.div>
        <h3 className="mt-4 text-base font-normal text-mc-50" role="status">
          {isSend ? "Money sent" : "Request sent"}
        </h3>
        <p className="mt-1 text-base text-mc-300">
          {isSend
            ? `${m.full(done.amount)} to ${done.name}`
            : `${done.name} was asked for ${m.full(done.amount)}`}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mc-button mc-button-colored mt-6 h-[52px] w-full text-base leading-5 text-mc-on-brand"
        >
          Done
        </button>
      </div>
    );
  }

  const shown = showRaw(raw, m);
  // Pixel font scales only: 2x / 3x / 4x
  const size = shown.length > 11 ? "text-2xl" : shown.length > 8 ? "text-5xl" : "text-6xl";
  const label = status === "pending"
    ? isSend ? "Sending…" : "Requesting…"
    : !contact ? "Choose a recipient"
      : cents === 0 ? "Enter an amount"
        : over ? "Not enough balance"
          : `${isSend ? "Send" : "Request"} ${m.full(cents / 100)} ${isSend ? "to" : "from"} ${contact.name}`;

  return (
    <div onKeyDown={onKeyDown} className="flex flex-col gap-4 pt-1">
      <div role="group" aria-label="Choose a contact" className="flex justify-between gap-1">
        {contacts.slice(0, MAX_VISIBLE_CONTACTS).map((c) => {
          const on = c.id === contactId;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => setContactId(c.id)}
              // chosen contact = Ore navbar selected (mc-selected); white is focus only
              className={`group flex w-16 flex-col items-center gap-2 py-[6px] outline-none ${on ? "mc-selected" : ""}`}
            >
              <span
                className={`mc-slot mc-slot-hover grid size-12 place-items-center ${on ? "" : `${contactId ? "opacity-50" : ""} group-focus-visible:outline-2 group-focus-visible:outline-solid group-focus-visible:outline-mc-50`}`}
              >
                <span className="grid size-10 place-items-center overflow-hidden text-base leading-none">
                  <Face src={c.avatar} tint={c.tint} />
                </span>
              </span>
              <span className={`max-w-full truncate text-base ${on ? "text-mc-50" : "text-mc-300"}`}>
                {c.name}
              </span>
            </button>
          );
        })}
      </div>

      <div className="text-center">
        <div
          className={`flex items-baseline justify-center gap-2 font-normal tabular-nums whitespace-nowrap ${size}`}
          aria-label={`Amount ${m.symbol}${shown}`}
        >
          <span className="text-mc-300">{m.symbol}</span>
          <span className={raw ? "text-mc-50" : "text-mc-300"}>{shown}</span>
        </div>
        <p
          className={`mt-1 min-h-5 text-base ${over ? "text-mc-red" : "text-mc-300"}`}
          role={over ? "alert" : undefined}
        >
          {over
            ? "That's more than your balance"
            : isSend
              ? `Balance ${m.full(balance)}`
              : contact
                ? `Requesting from ${contact.name}`
                : "Choose who to request from"}
        </p>
      </div>

      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={40}
        placeholder="Add a note"
        aria-label="Note (optional)"
        enterKeyHint="send"
        className="mc-field h-[46px] w-full px-3 pt-[4px] text-base leading-5 text-mc-50 placeholder:text-mc-300"
      />

      <div className="grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"].map((k) => (
          <button
            key={k}
            type="button"
            aria-label={k === "⌫" ? "Delete" : k === "." ? "Decimal point" : k}
            onClick={() => {
              setError(null);
              setRaw((r) => press(r, k));
            }}
            className="mc-button grid h-[52px] place-items-center text-base leading-5 tabular-nums text-mc-50 [-webkit-tap-highlight-color:transparent]"
          >
            {k === "⌫" ? <Ico d={P.back} className="size-6" /> : k}
          </button>
        ))}
      </div>

      <div className="min-h-5 text-center" aria-live="polite">
        {error && (
          <p role="alert" className="text-base text-mc-red">
            {error}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={submit}
        disabled={!valid || status === "pending"}
        className="mc-button mc-button-colored flex h-[52px] w-full items-center justify-center gap-2 text-base leading-5 text-mc-on-brand whitespace-nowrap"
      >
        <span className="truncate px-2">{label}</span>
      </button>

      {!isSend && paymentLink && (
        <div className="flex justify-center">
          <CopyLink link={paymentLink} />
        </div>
      )}
    </div>
  );
}

function ActivityList({ transactions, money: m, locale }: { transactions: Transaction[]; money: Money; locale: string }) {
  if (!transactions.length) {
    return <p className="py-10 text-center text-base text-mc-300">No transactions yet</p>;
  }
  return (
    <ul className="mc-list flex flex-col p-1">
      {transactions.map((t) => (
        <li key={t.id} className="flex min-h-[72px] items-center gap-3 px-2 py-2">
          <span className="mc-slot size-12 shrink-0 p-[2px]">
            <TxIcon tx={t} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-base text-mc-50">{t.title}</span>
            <span className="block truncate text-base text-mc-300">{fmtDate(t.date, locale)}</span>
          </span>
          <span
            className={`shrink-0 text-base tabular-nums ${t.amount > 0 ? "text-mc-green" : "text-mc-50"}`}
          >
            {t.amount > 0 ? "+" : ""}
            {m.full(Math.abs(t.amount))}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="mc-switch"
    >
      <span className="mc-switch-handle" aria-hidden />
    </button>
  );
}

/* -------------------------------- Main card -------------------------------- */

type SheetConfig =
  | { type: "send" | "request"; contactId?: string }
  | { type: "activity" }
  | { type: "settings" };

const SHEET_TITLES = { send: "Send money", request: "Receive money", activity: "Activity", settings: "Settings" } as const;

// Square Ore icon buttons (52px, dark face).
const circleBtn =
  "mc-button relative grid size-[52px] shrink-0 place-items-center text-mc-50 [-webkit-tap-highlight-color:transparent]";

export const DEFAULT_USER = {
  name: "Ana",
  avatar: <CircleUserRound className="size-6 text-mc-50" strokeWidth={2} />,
};

export const DEFAULT_CONTACTS: Contact[] = [
  { id: "zane", name: "Zane", avatar: "Z", tint: "#9ddf77" },
  { id: "maya", name: "Maya", avatar: "M", tint: "#89afff" },
  { id: "remy", name: "Remy", avatar: "R", tint: "#ebcd92" },
  { id: "arjun", name: "Arjun", avatar: "A", tint: "#ad99e7" },
  { id: "nova", name: "Nova", avatar: "N", tint: "#89ffe1" },
];

export const DEFAULT_TRANSACTIONS: Transaction[] = [
  { id: "t0", title: "Dribbble Pro", date: new Date().toISOString(), amount: -60, icon: <BallIcon /> },
  { id: "t1", title: "Elena Rostova", date: new Date(Date.now() - 3600000 * 4).toISOString(), amount: 350 },
  { id: "t2", title: "Coffee Roasters", date: new Date(Date.now() - 86400000).toISOString(), amount: -14.5 },
];

export function MoneyCard({
  user = DEFAULT_USER,
  balance = 52002.5,
  contacts = DEFAULT_CONTACTS,
  transactions = DEFAULT_TRANSACTIONS,
  onSend,
  onRequest,
  onViewAll,
  currency = "USD",
  locale = "en-US",
  paymentLink = "pay.example/ana",
  className = "",
  style,
}: MoneyCardProps) {
  const reduce = useReducedMotion();
  const m = useMoney(locale, currency);
  const labelId = useId();

  const [sheet, setSheet] = useState<SheetConfig | null>(null);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [info, setInfo] = useState(false);

  const opener = useRef<HTMLElement | null>(null);
  const locked = useRef(false);
  const infoRef = useRef<HTMLDivElement>(null);

  const defaultSend = async (_req: TransferRequest) => {
    await new Promise((r) => setTimeout(r, 600));
  };
  const defaultRequest = async (_req: TransferRequest) => {
    await new Promise((r) => setTimeout(r, 600));
  };

  const handleSend = onSend ?? defaultSend;
  const handleRequest = onRequest ?? defaultRequest;

  const show = (c: SheetConfig) => {
    opener.current = document.activeElement as HTMLElement | null;
    setSheet(c);
    setOpen(true);
    setInfo(false);
  };
  const close = () => {
    if (!locked.current) setOpen(false); // can't dismiss mid-payment
  };

  // Info popover: outside click + Escape
  useEffect(() => {
    if (!info) return;
    const down = (e: PointerEvent) => {
      if (!infoRef.current?.contains(e.target as Node)) setInfo(false);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setInfo(false);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [info]);

  const last = transactions[0];
  const people = contacts.slice(0, MAX_VISIBLE_CONTACTS);

  return (
    <div
      className={`mx-auto w-full max-w-[480px] font-sans ${className}`}
      style={{
        containerType: "inline-size",
        ...style,
      }}
    >
      {/* The wallet is an Ore popup: header strip (user + info), #2a1d24 body,
          action strip with one gold CTA. */}
      <section aria-label="Wallet" className="mc-popup-frame relative flex flex-col">
        <div className="mc-popup-header flex min-h-[47px] items-center justify-between gap-3 px-[14px] py-[6px]">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-6 shrink-0 place-items-center overflow-hidden text-mc-50">
              <Face src={user.avatar} />
            </span>
            <span className="truncate text-base text-mc-50">{user.name}</span>
          </div>

          <div ref={infoRef} className="relative">
            <button
              type="button"
              onClick={() => setInfo((v) => !v)}
              aria-label="About your balance"
              aria-expanded={info}
              className="grid size-11 -m-[6px] place-items-center text-base leading-5 text-mc-50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50 [-webkit-tap-highlight-color:transparent]"
            >
              i
            </button>
            <AnimatePresence>
              {info && (
                <motion.div
                  role="status"
                  className="mc-tooltip absolute right-0 top-[calc(100%+8px)] z-20 w-[260px] text-base text-mc-50"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.16, ease: EASE_OUT }}
                >
                  Your available balance. It updates the moment a payment is sent or received.
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="mc-popup-body flex flex-col">
          {/* Balance */}
          <p className="text-center text-base text-mc-300">Your balance</p>
          <p
            aria-hidden
            className="mt-2 text-center text-2xl font-normal leading-none text-mc-50 tabular-nums whitespace-nowrap @[400px]:text-5xl"
          >
            {hidden ? (
              <>
                {m.symbol} ******
              </>
            ) : (
              <>
                {m.symbol} <AnimatedAmount value={balance} format={m.num} />
              </>
            )}
          </p>
          <span className="sr-only" aria-live="polite">
            {hidden ? "Balance hidden" : `Balance ${m.full(balance)}`}
          </span>

          {/* Quick-send contacts: a row of slots with pixel monograms */}
          <div
            role="group"
            aria-label="Send money to a recent contact"
            className="relative z-10 mt-5 flex justify-center gap-[2px] @[400px]:gap-2"
          >
            {people.map((c) => (
              <motion.button
                key={c.id}
                type="button"
                aria-label={`Send money to ${c.name}`}
                onClick={() => show({ type: "send", contactId: c.id })}
                transition={{ type: "spring", duration: 0.25, bounce: 0.2 }}
                className="mc-slot mc-slot-hover grid size-11 shrink-0 place-items-center outline-none @[400px]:size-12 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50 [-webkit-tap-highlight-color:transparent]"
              >
                <span className="grid size-10 place-items-center overflow-hidden text-base leading-none">
                  <Face src={c.avatar} tint={c.tint} />
                </span>
              </motion.button>
            ))}
          </div>

          {/* Last transaction */}
          <div className="mc-separator-top mt-5" aria-hidden />
          <div className="mt-4">
            <div className="flex items-center justify-between gap-2 text-base">
              <span className="text-mc-300">Last transaction</span>
              <button
                type="button"
                onClick={() => (onViewAll ? onViewAll() : show({ type: "activity" }))}
                className="shrink-0 whitespace-nowrap text-mc-50 underline outline-none hover:text-mc-yellow focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50 [-webkit-tap-highlight-color:transparent]"
              >
                View all
              </button>
            </div>

            <div className="relative mt-3 min-h-12">
              <AnimatePresence mode="popLayout" initial={false}>
                {last ? (
                  <motion.div
                    key={last.id}
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, y: reduce ? 0 : 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduce ? 0 : -10 }}
                    transition={{ duration: reduce ? 0 : 0.28, ease: EASE_OUT }}
                  >
                    <span className="mc-slot size-12 shrink-0 p-[2px]">
                      <TxIcon tx={last} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base text-mc-50">{last.title}</span>
                      <span className="block truncate text-base text-mc-300">{fmtDate(last.date, locale)}</span>
                    </span>
                    <span
                      className={`shrink-0 text-base font-normal tabular-nums ${last.amount > 0 ? "text-mc-green" : "text-mc-50"}`}
                    >
                      {last.amount > 0 ? "+" : "-"}
                      {m.full(Math.abs(last.amount))}
                    </span>
                  </motion.div>
                ) : (
                  <motion.p key="empty" className="py-3 text-base text-mc-300" initial={false}>
                    No transactions yet
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Actions: Ore action strip */}
        <div className="mc-popup-actions flex flex-wrap items-center gap-2 px-2 py-3">
          <button
            type="button"
            aria-label="Settings"
            onClick={() => show({ type: "settings" })}
            className={circleBtn}
          >
            <HexIcon />
          </button>
          <button
            type="button"
            aria-label="Activity"
            onClick={() => show({ type: "activity" })}
            className={circleBtn}
          >
            <Ico d={P.swap} className="size-6" />
          </button>
          <button
            type="button"
            onClick={() => show({ type: "request" })}
            className="mc-button mc-button-general relative flex h-[52px] min-w-[96px] flex-1 items-center justify-center gap-2 px-[10px] text-base leading-5 whitespace-nowrap [-webkit-tap-highlight-color:transparent]"
          >
            Receive <Ico d={P.down} className="hidden size-6 shrink-0 @[400px]:block" />
          </button>
          <button
            type="button"
            onClick={() => show({ type: "send" })}
            className="mc-button mc-button-colored relative flex h-[52px] min-w-[96px] flex-1 items-center justify-center gap-2 px-[10px] text-base leading-5 text-mc-on-brand whitespace-nowrap [-webkit-tap-highlight-color:transparent]"
          >
            <span className="relative">Send</span>
            <Ico d={P.up} className="relative hidden size-6 shrink-0 @[400px]:block" />
          </button>
        </div>
      </section>

      <Sheet
        open={open}
        title={sheet ? SHEET_TITLES[sheet.type] : ""}
        labelId={labelId}
        onClose={close}
        onExited={() => {
          setSheet(null);
          opener.current?.focus?.({ preventScroll: true });
        }}
      >
        {sheet && (sheet.type === "send" || sheet.type === "request") && (
          <TransferSheet
            mode={sheet.type}
            contacts={contacts}
            initialContactId={sheet.contactId}
            balance={balance}
            money={m}
            paymentLink={paymentLink}
            onSubmit={sheet.type === "send" ? handleSend : handleRequest}
            onClose={close}
            lock={locked}
          />
        )}
        {sheet?.type === "activity" && <ActivityList transactions={transactions} money={m} locale={locale} />}
        {sheet?.type === "settings" && (
          <div className="flex flex-col gap-4 pt-1">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-base text-mc-50">Hide balance</p>
                <p className="text-base text-mc-300">Mask your balance on the card</p>
              </div>
              <Switch checked={hidden} onChange={setHidden} label="Hide balance" />
            </div>
            {paymentLink && (
              <div className="pt-1">
                <div className="mc-separator-top mb-4" aria-hidden />
                <p className="text-base text-mc-50">Your payment link</p>
                <p className="mb-2 text-base text-mc-300">Anyone with this link can pay you</p>
                <CopyLink link={paymentLink} className="w-full" />
              </div>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ----------------------------- Demo / wiring example ------------------------ */

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const round2 = (n: number) => Math.round(n * 100) / 100;

export function MoneyCardDemo() {
  const [balance, setBalance] = useState(52002.5);
  const [txs, setTxs] = useState<Transaction[]>(() => {
    const d = new Date();
    d.setMonth(0, 17);
    d.setHours(20, 12, 0, 0);
    return [{ id: "t0", title: "Dribbble Pro", date: d, amount: -60, icon: <BallIcon /> }];
  });

  const record = (title: string, icon: ReactNode, amount: number) => {
    setBalance((b) => round2(b + amount));
    setTxs((p) => [{ id: uid(), title, icon, date: new Date(), amount }, ...p]);
  };

  const onSend = async ({ contact, amount }: TransferRequest) => {
    await wait(900); // API call simulation
    if (amount > balance) throw new Error("Insufficient funds");
    record(`To ${contact.name}`, contact.avatar, -amount);
  };

  const onRequest = async ({ contact, amount }: TransferRequest) => {
    await wait(700); // API call simulation
    setTimeout(() => record(`From ${contact.name}`, contact.avatar, amount), 2600);
  };

  return (
    <div className="flex items-center justify-center px-4 py-8 font-sans">
      <MoneyCard
        user={DEFAULT_USER}
        balance={balance}
        contacts={DEFAULT_CONTACTS}
        transactions={txs}
        onSend={onSend}
        onRequest={onRequest}
        paymentLink="pay.example/ana"
      />
    </div>
  );
}

export default MoneyCard;
