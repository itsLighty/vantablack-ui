"use client";

import {
  type ReactNode,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Wallet Balance — cards tucked in a pouch, tap the eye to reveal / hide      */
/*  Ore UI: the pouch is a sunken well, cards are neutral dark Ore faces with  */
/*  small 16px brand tiles, the pocket is a popup with a header strip. All on  */
/*  the 2px Ore grid.                                                          */
/*                                                                             */
/*  <WalletBalance />                                                          */
/*  <WalletBalance accounts={myAccounts} visible={v} onVisibleChange={setV} /> */
/* -------------------------------------------------------------------------- */

export type WalletAccount = {
  id: string;
  name: string;
  balance: number;
  /** Brand mark. Swap the typographic stand-ins for official SVGs here. */
  logo: ReactNode;
  /** Any CSS background color for the card */
  background: string;
  /** Color of the amount text on the card */
  amountColor?: string;
};

export type WalletBalanceProps = {
  /** Up to 3 accounts are shown (the layout fits three cards) */
  accounts?: WalletAccount[];
  /** Controlled visibility */
  visible?: boolean;
  /** Uncontrolled initial visibility (default true) */
  defaultVisible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  /** ISO currency used on the cards (default "USD") */
  currency?: string;
  locale?: string;
  totalLabel?: string;
  className?: string;
  style?: React.CSSProperties;
};

/* ------------------------------ Design space ------------------------------- */
// Everything is authored on a 320×372 stage in whole Ore units (2px). The
// stage is drawn 1:1 and only scaled down when the container is narrower, so
// pixels stay crisp at every width it fits.

const STAGE_W = 320;
const STAGE_H = 372;
const CARD_W = 264;
const CARD_H = 130;
const CARD_LEFT = (STAGE_W - CARD_W) / 2;
const HIDE_SCALE = 1; // cards slide into the pouch without resampling their pixels
const MAX_CARDS = 3;
const POCKET_TOP = 180;
const POCKET_H = 172;
const HEADER_H = 47;

const visibleTop = (i: number) => 14 + i * 50; // fanned out
const hiddenTop = (i: number) => 62 + i * 38; // tucked into the pouch

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const MASK = "******";

/* ------------------------------ Brand stand-ins ----------------------------- */
// Neutral Ore rows: each brand is a small 16px pixel tile (8 × 8 art at 2px per
// unit) next to the name in white. Swap these for official marks if needed.

function PixelTile({ bg, fg, d }: { bg: string; fg: string; d: string }) {
  return (
    <svg viewBox="0 0 8 8" width={16} height={16} shapeRendering="crispEdges" aria-hidden className="shrink-0">
      <rect width="8" height="8" fill={bg} />
      <path fill={fg} d={d} />
    </svg>
  );
}

function BrandMark({ name, tile }: { name: string; tile: ReactNode }) {
  return (
    <span className="flex items-center gap-2">
      {tile}
      <span className="text-base leading-5 text-mc-50">{name}</span>
    </span>
  );
}

// "S" on Ore purple
const STRIPE_TILE = <PixelTile bg="#7345e5" fg="#fbf9de" d="M2 1h4v1H2zM1 2h1v1H1zM2 3h3v1H2zM5 4h1v2H5zM1 6h4v1H1z" />;
// lightning bolt on Ore pastel green
const WISE_TILE = <PixelTile bg="#9ddf77" fg="#120c10" d="M4 1h2v1H4zM3 2h2v1H3zM2 3h4v1H2zM3 4h2v1H3zM2 5h2v1H2zM2 6h1v1H2z" />;
// "P" on Ore blue
const PAYPAL_TILE = <PixelTile bg="#2e6be5" fg="#fbf9de" d="M2 1h3v1H2zM2 2h1v4H2zM5 2h1v2H5zM3 4h2v1H3zM2 6h1v1H2z" />;

/** Neutral Ore card face (dark control grey). */
const CARD_FACE = "#392a32";

export const DEFAULT_ACCOUNTS: WalletAccount[] = [
  { id: "stripe", name: "Stripe", balance: 32495, logo: <BrandMark name="Stripe" tile={STRIPE_TILE} />, background: CARD_FACE, amountColor: "#fbf9de" },
  { id: "wise", name: "Wise", balance: 45654, logo: <BrandMark name="Wise" tile={WISE_TILE} />, background: CARD_FACE, amountColor: "#fbf9de" },
  { id: "paypal", name: "PayPal", balance: 345865, logo: <BrandMark name="PayPal" tile={PAYPAL_TILE} />, background: CARD_FACE, amountColor: "#fbf9de" },
];

/* ------------------------------- Small parts -------------------------------- */

// Crossfades between a real value and its mask. The real value is never in the
// DOM while hidden.
function Swap({
  show,
  value,
  mask = MASK,
  className = "",
  maskClassName = "",
}: {
  show: boolean;
  value: string;
  mask?: string;
  className?: string;
  maskClassName?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <span className="relative inline-flex">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={show ? "value" : "mask"}
          className={`whitespace-nowrap ${show ? className : maskClassName || className}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.18, ease: EASE_OUT }}
        >
          {show ? value : mask}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={open ? "open" : "closed"}
        className="flex size-4 items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.18, ease: EASE_OUT }}
        aria-hidden
      >
        {open ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
      </motion.span>
    </AnimatePresence>
  );
}

/* -------------------------------- Component --------------------------------- */

export function WalletBalance({
  accounts = DEFAULT_ACCOUNTS,
  visible,
  defaultVisible = true,
  onVisibleChange,
  currency = "USD",
  locale = "en-US",
  totalLabel = "Total Balance",
  className = "",
  style,
}: WalletBalanceProps) {
  const reduce = useReducedMotion();

  const [inner, setInner] = useState(defaultVisible);
  const isVisible = visible ?? inner;
  const toggle = () => {
    const next = !isVisible;
    if (visible === undefined) setInner(next);
    onVisibleChange?.(next);
  };

  const list = accounts.slice(0, MAX_CARDS);
  const total = useMemo(() => list.reduce((s, a) => s + a.balance, 0), [list]);
  const money = useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }),
    [locale, currency],
  );
  const plain = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }), [locale]);

  // Scale the fixed stage to whatever width we're given (mobile friendly)
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    // 1:1 whenever it fits; only shrink (never enlarge) so GUI pixels stay whole.
    const update = () => setScale(Math.min(1, el.clientWidth / STAGE_W));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const spring = (delay: number) =>
    reduce ? { duration: 0 } : ({ type: "spring", duration: 0.5, bounce: 0.16, delay } as const);

  return (
    <div
      ref={wrapRef}
      role="group"
      aria-label="Wallet balances"
      className={`relative mx-auto w-full max-w-[400px] select-none ${className}`}
      style={{
        height: STAGE_H * (scale ?? 1),
        ...style,
      }}
    >
      <div
        className="absolute left-1/2 top-0 origin-top"
        style={{
          width: STAGE_W,
          height: STAGE_H,
          marginLeft: -STAGE_W / 2,
          transform: `scale(${scale ?? 1})`,
          opacity: scale === null ? 0 : 1,
        }}
      >
        {/* Back of the pouch: sunken Ore well */}
        <div
          aria-hidden
          className="mc-slot absolute"
          style={{ left: 10, top: 96, width: 300, height: 266 }}
        />

        {/* Cards */}
        {list.map((a, i) => {
          const n = list.length;
          const delay = (isVisible ? i : n - 1 - i) * 0.03;
          return (
            <motion.div
              key={a.id}
              className="absolute overflow-hidden border-2 border-mc-900 will-change-transform"
              style={{
                left: CARD_LEFT,
                top: 0,
                width: CARD_W,
                height: CARD_H,
                zIndex: i + 1,
                transformOrigin: "50% 0%",
                // Ore face: 1-unit light bevel top/left, lighter stroke right/bottom.
                background: a.background,
                boxShadow: "inset 2px 2px 0 rgb(255 255 255 / 0.2), inset -2px -2px 0 rgb(255 255 255 / 0.08)",
              }}
              initial={false}
              animate={{
                y: isVisible ? visibleTop(i) : hiddenTop(i),
                scale: isVisible ? 1 : HIDE_SCALE,
              }}
              transition={spring(delay)}
            >
              <div className="flex h-[46px] items-center justify-between gap-3 px-4">
                <span aria-label={a.name} className="flex items-center">
                  {a.logo}
                </span>
                <span
                  className="text-base"
                  style={{ color: a.amountColor ?? "#fbf9de" }}
                >
                  <Swap show={isVisible} value={money.format(a.balance)} />
                </span>
              </div>
            </motion.div>
          );
        })}

        {/* Front pocket: Ore popup with a header strip */}
        <div
          className="pointer-events-none absolute flex flex-col bg-mc-750 shadow-[0_0_0_2px_#120c10]"
          style={{ left: 20, top: POCKET_TOP, width: 280, height: POCKET_H, zIndex: 10 }}
        >
          <div
            className="mc-popup-header flex shrink-0 items-center justify-center px-[14px] text-base"
            style={{ height: HEADER_H }}
          >
            {totalLabel}
          </div>
          <div className="flex h-[52px] items-center justify-center pt-4">
            <Swap
              show={isVisible}
              value={plain.format(total)}
              className="text-2xl text-mc-50"
              maskClassName="text-2xl text-mc-400"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={toggle}
          aria-pressed={isVisible}
          aria-label={isVisible ? "Hide balances" : "Show balances"}
          className="mc-button absolute flex h-11 w-[52px] items-center justify-center text-mc-50 [-webkit-tap-highlight-color:transparent]"
          style={{ left: STAGE_W / 2 - 26, top: POCKET_TOP + POCKET_H - 20 - 44, zIndex: 12 }}
        >
          <EyeIcon open={isVisible} />
        </button>
      </div>

      <span className="sr-only" aria-live="polite">
        {isVisible ? `Total balance ${plain.format(total)}` : "Balances hidden"}
      </span>
    </div>
  );
}

/* ---------------------------------- Demo ----------------------------------- */

export function WalletBalanceDemo() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-mc-900 p-6">
      <WalletBalance className="max-w-[360px]" />
    </div>
  );
}

export default WalletBalance;
