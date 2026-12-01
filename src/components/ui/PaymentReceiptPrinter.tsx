'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, RotateCcw, Copy, CheckCircle2, Store, Printer } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { copyMessage, useAnnounce } from '../../lib/use-announce';

// Fallback clipboard utility for standalone copy-paste support; resolves to
// whether the text reached the clipboard.
async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(
      () => true,
      () => false
    );
  }
  if (typeof document === 'undefined') return false;
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.left = '-999999px';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {}
  textArea.remove();
  return ok;
}

// Resilient spring transition tokens with zero-dependency fallback
const defaultSpringSnappy = motionTransitions?.springSnappy || {
  type: 'spring',
  stiffness: 400,
  damping: 25,
  mass: 0.5,
};


// Pixel helpers --------------------------------------------------------------

// Torn-paper edge: stepped teeth on the 2px GUI grid (used as a CSS mask).
const TEETH_MASK =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 2' shape-rendering='crispEdges'><rect x='1' y='0' width='2' height='1'/><rect x='0' y='1' width='4' height='1'/></svg>\")";

// Barcode bars in GUI pixels: [bar, gap, bar, gap, …]. 1 GUI px = 2 CSS px.
const BARCODE = [2, 1, 1, 1, 2, 1, 1, 2, 3, 1, 1, 1, 2, 1, 1, 1, 3, 2, 1, 1, 2, 1, 1, 2, 2, 1, 3, 1, 1, 1, 2, 2, 1, 1, 3, 1, 2, 1, 1, 1, 2, 1, 1, 2, 3, 1, 1, 1, 2];

function Barcode() {
  let x = 0;
  const bars: { x: number; w: number }[] = [];
  BARCODE.forEach((w, i) => {
    if (i % 2 === 0) bars.push({ x, w });
    x += w;
  });
  return (
    <svg width={x * 2} height={32} viewBox={`0 0 ${x} 16`} fill="currentColor" shapeRendering="crispEdges" aria-hidden>
      {bars.map((b) => (
        <rect key={b.x} x={b.x} y={0} width={b.w} height={16} />
      ))}
    </svg>
  );
}

// Dashed receipt rule: 4px dashes, 4px gaps, 2px tall.
const Rule = () => (
  <div
    aria-hidden
    className="h-[2px] w-full opacity-40"
    style={{ background: 'repeating-linear-gradient(90deg, currentColor 0 4px, transparent 4px 8px)' }}
  />
);

export interface ReceiptItem {
  name: string;
  price: string | number;
  quantity?: number;
  description?: string;
  tag?: string;
}

export interface PaymentReceiptPrinterProps {
  /** Current lifecycle status of payment & printing */
  status?: 'idle' | 'printing' | 'completed' | 'success';
  /** Store or merchant brand name */
  merchant?: string;
  /** Merchant location or subtext */
  merchantSubtext?: string;
  /** Custom logo or icon component for merchant */
  merchantLogo?: React.ReactNode;
  /** Order or invoice tracking number */
  orderNumber?: string;
  /** Transaction timestamp or custom date string */
  date?: string | Date;
  /** List of purchased items on receipt */
  items?: ReceiptItem[];
  /** Single item shorthand fallback */
  item?: ReceiptItem;
  /** Subtotal cost (optional, auto-derived if omitted) */
  subtotal?: string | number;
  /** Tax amount (optional) */
  tax?: string | number;
  /** Discount amount (optional) */
  discount?: string | number;
  /** Final total amount paid */
  total?: string | number;
  /** Currency symbol */
  currency?: string;
  /** Payment method label (e.g. "Apple Pay •••• 4242") */
  paymentMethod?: string;
  /** Receipt footer message */
  message?: string;
  /** Automatically trigger printing animation on mount */
  autoPrint?: boolean;
  /** Duration of receipt printing extrusion in seconds */
  printDuration?: number;
  /** Whether to show the top payment status card */
  showStatusCard?: boolean;
  /** Title for the payment status banner */
  statusTitle?: string;
  /** Subtitle for the payment status banner */
  statusSubtitle?: string;
  /** Whether to show interactive action buttons (Replay, Copy, Print) */
  showActions?: boolean;
  /** Whether to render the thermal barcode */
  showBarcode?: boolean;
  /** Whether to render jagged serrated paper edges */
  showCutEffect?: boolean;
  /** Paper color theme */
  paperTheme?: 'light' | 'dark' | 'cream';
  /** Callback fired when paper printing extrusion begins */
  onPrintStart?: () => void;
  /** Callback fired when paper printing extrusion finishes */
  onPrintComplete?: () => void;
  /** Callback fired when replay animation is triggered */
  onReplay?: () => void;
  /** Additional container CSS class names */
  className?: string;
  /** Additional printer housing CSS class names */
  printerClassName?: string;
  /** Additional receipt paper CSS class names */
  receiptClassName?: string;
}

export const PaymentReceiptPrinter: React.FC<PaymentReceiptPrinterProps> = ({
  status: controlledStatus,
  merchant = 'Vantablack Store',
  merchantSubtext = 'Official Component Registry',
  merchantLogo,
  orderNumber = '#4821',
  date,
  items,
  item,
  subtotal,
  tax,
  discount,
  total = '$200.00',
  currency = '$',
  paymentMethod = 'Apple Pay •••• 4242',
  message = 'Thank you for your order!',
  autoPrint = true,
  printDuration = 2.4,
  showStatusCard = true,
  statusTitle = 'Payment Complete',
  statusSubtitle = 'Receipt has been issued',
  showActions = true,
  showBarcode = true,
  showCutEffect = true,
  paperTheme = 'light',
  onPrintStart,
  onPrintComplete,
  onReplay,
  className,
  printerClassName,
  receiptClassName,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [internalStatus, setInternalStatus] = useState<'idle' | 'printing' | 'completed'>(
    shouldReduceMotion ? 'completed' : autoPrint ? 'printing' : 'idle'
  );
  const [copied, setCopied] = useState(false);
  const { announce, region } = useAnnounce();
  const [printKey, setPrintKey] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Normalize items list
  const receiptItems: ReceiptItem[] = items && items.length > 0
    ? items
    : item
    ? [item]
    : [
        { name: 'Vantablack Pro Subscription', price: '$200.00', quantity: 1, tag: 'Annual' },
      ];

  // Derive date string
  const formattedDate = date
    ? typeof date === 'string'
      ? date
      : date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
    : 'Aug 20, 2026 · 10:42 AM';

  const currentStatus = controlledStatus || internalStatus;
  const isPrinting = currentStatus === 'printing';
  const isCompleted = currentStatus === 'completed' || currentStatus === 'success';

  // Handle printing timeline sequence
  const startPrinting = useCallback(() => {
    if (shouldReduceMotion) {
      setInternalStatus('completed');
      onPrintComplete?.();
      return;
    }

    setInternalStatus('printing');
    onPrintStart?.();

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setInternalStatus('completed');
      onPrintComplete?.();
    }, printDuration * 1000);
  }, [shouldReduceMotion, printDuration, onPrintStart, onPrintComplete]);

  useEffect(() => {
    if (autoPrint && !shouldReduceMotion) {
      const delay = setTimeout(() => {
        startPrinting();
      }, 400);
      return () => clearTimeout(delay);
    }
  }, [autoPrint, shouldReduceMotion, startPrinting]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleReplay = () => {
    setPrintKey((prev) => prev + 1);
    setInternalStatus('idle');
    onReplay?.();
    setTimeout(() => {
      startPrinting();
    }, 150);
  };

  const handleCopyOrder = async () => {
    const ok = await copyTextToClipboard(orderNumber);
    announce(copyMessage(ok, `order number ${orderNumber}`));
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Paper colours: flat, hard 4px drop. Light papers use the GUI's #1e1418 ink, no text shadow.
  const paperThemeStyles = {
    light: 'bg-mc-50 text-[#1e1418] mc-no-shadow',
    dark: 'bg-mc-800 text-mc-50',
    cream: 'bg-mc-100 text-[#1e1418] mc-no-shadow',
  };
  const paperFill = { light: 'bg-mc-50', dark: 'bg-mc-800', cream: 'bg-mc-100' }[paperTheme];
  const isDarkPaper = paperTheme === 'dark';

  const fmt = (v: string | number) => (typeof v === 'number' ? `${currency}${v.toFixed(2)}` : v);

  // Step-blink (on/off), like a redstone lamp: no soft fades.
  const blink = (t: number) => (t < 0.5 ? 0 : 1);

  return (
    <div
      className={cn(
        'w-full max-w-[420px] mx-auto flex flex-col items-center select-none font-sans text-base leading-[20px]',
        className
      )}
      role="region"
      aria-label="Payment Receipt Printer"
    >
      {region}
      {/* 1. Status banner: the advancement toast (160×32 GUI px; icon at 8,8; title at 30,7; text at 30,18) */}
      {showStatusCard && (
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={defaultSpringSnappy}
          className="mc-toast relative mb-4 flex min-h-16 w-[320px] max-w-full shrink-0 items-start gap-[12px] py-[2px] pr-[8px] pl-[8px]"
          aria-live="polite"
        >
          <div className="mt-[8px] flex size-8 shrink-0 items-center justify-center text-mc-green">
            <Check className="size-6" />
          </div>
          {/* Toast type: pixel title (mc-toast-title, 16/20) over secondary
              16px pixel body copy; both wrap so the 16px face never clips */}
          <div className="min-w-0 flex-1 py-[4px]">
            <h4 className="mc-toast-title break-words font-normal">{statusTitle}</h4>
            <p className="mt-[4px] break-words text-base leading-5 text-mc-300">{statusSubtitle}</p>
          </div>
          <span className="sr-only">{isPrinting ? 'Printing' : isCompleted ? 'Ready' : 'Idle'}</span>
        </motion.div>
      )}

      {/* 2. Printer */}
      <div className="w-full relative flex flex-col items-center">
        {/* Printer body: light container panel, like a dispenser/furnace GUI */}
        <motion.div
          animate={
            isPrinting && !shouldReduceMotion
              ? {
                  x: [0, -2, 0, 2, 0],
                  y: [0, 0, 2, 0],
                }
              : { x: 0, y: 0 }
          }
          transition={{
            repeat: isPrinting ? Infinity : 0,
            duration: 0.18,
            ease: 'easeInOut',
          }}
          className={cn('w-full z-20 relative mc-panel px-[4px] pt-[4px] pb-[8px]', printerClassName)}
        >
          {/* Control bar */}
          <div className="flex items-center justify-between gap-[8px] mb-[12px]">
            <div className="flex items-center gap-2 min-w-0">
              <div className="mc-slot size-11 flex items-center justify-center text-mc-50 shrink-0">
                <Printer className="size-6" />
              </div>
              <span className="truncate text-[#1e1418]">POS-8000</span>
            </div>

            {/* Status read-out: Ore textbox well (#1a1216, #171014 top shadow), pastel text */}
            <div className="flex items-center gap-[8px] h-11 px-[12px] pt-[4px] border-2 border-[#120c10] bg-[#1a1216] shadow-[inset_0_4px_0_#171014] shrink-0">
              <motion.span
                animate={isPrinting ? { opacity: [1, 0, 1] } : { opacity: 1 }}
                transition={{ repeat: Infinity, duration: 0.8, ease: blink }}
                className={cn('size-2', isPrinting || isCompleted ? 'bg-mc-green' : 'bg-[#6e5c66]')}
              />
              <span className={cn('uppercase', isPrinting || isCompleted ? 'text-mc-green' : 'text-[#dcd1bc]')}>
                {isPrinting ? 'FEED' : isCompleted ? 'ONLINE' : 'STANDBY'}
              </span>
            </div>
          </div>

          {/* Paper exit slot: sunken Ore well */}
          <div className="w-full h-[12px] border-2 border-[#120c10] bg-[#120c10]" />
        </motion.div>

        {/* 3. Receipt paper, extruding from the slot */}
        <div className="w-full relative -mt-2 z-10 overflow-hidden pt-1 pb-4 flex justify-center">
          <motion.div
            key={printKey}
            initial={
              shouldReduceMotion
                ? { y: 0, opacity: 1 }
                : { y: '-100%', opacity: 0.4 }
            }
            animate={
              isPrinting || isCompleted || shouldReduceMotion
                ? { y: '0%', opacity: 1 }
                : { y: '-100%', opacity: 0.4 }
            }
            transition={{
              duration: shouldReduceMotion ? 0.01 : printDuration,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={cn(
              'w-[calc(100%-32px)] relative px-4 pt-4 pb-4 text-left',
              paperThemeStyles[paperTheme],
              receiptClassName
            )}
          >
            {/* Top torn edge */}
            {showCutEffect && (
              <div
                aria-hidden
                className={cn('absolute top-0 inset-x-0 h-1 -translate-y-full', paperFill)}
                style={{ maskImage: TEETH_MASK, WebkitMaskImage: TEETH_MASK, maskSize: '8px 4px', WebkitMaskSize: '8px 4px', maskRepeat: 'repeat-x', WebkitMaskRepeat: 'repeat-x' }}
              />
            )}

            {/* Header */}
            <div className="text-center pb-2">
              <div className="inline-flex items-center justify-center size-6 mb-1">
                {merchantLogo || <Store className="size-6" />}
              </div>
              <h3 className="font-normal uppercase text-current truncate">{merchant}</h3>
              {merchantSubtext && <p className="opacity-70">{merchantSubtext}</p>}
            </div>
            <Rule />

            {/* Order meta */}
            <div className="py-2 space-y-0.5">
              <div className="flex justify-between gap-2">
                <span className="opacity-70 shrink-0">ORDER NO:</span>
                <span className="text-right">{orderNumber}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="opacity-70 shrink-0">DATE:</span>
                <span className="text-right">{formattedDate}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="opacity-70 shrink-0">PAYMENT:</span>
                <span className="text-right">{paymentMethod}</span>
              </div>
            </div>
            <Rule />

            {/* Items */}
            <div className="py-2 space-y-1">
              <div className="flex justify-between opacity-70 uppercase">
                <span>ITEM</span>
                <span>PRICE</span>
              </div>

              {receiptItems.map((itm, idx) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline gap-2">
                    <span className="truncate">
                      {itm.quantity && itm.quantity > 1 ? `${itm.quantity}x ` : ''}
                      {itm.name}
                    </span>
                    <span className="shrink-0">{fmt(itm.price)}</span>
                  </div>
                  {itm.description && <p className="opacity-70">{itm.description}</p>}
                </div>
              ))}
            </div>
            <Rule />

            {/* Totals */}
            <div className="py-2 space-y-0.5">
              {subtotal && (
                <div className="flex justify-between opacity-70">
                  <span>SUBTOTAL:</span>
                  <span>{fmt(subtotal)}</span>
                </div>
              )}
              {discount && (
                <div className={cn('flex justify-between', isDarkPaper ? 'text-mc-green' : 'text-mc-dark-green')}>
                  <span>DISCOUNT:</span>
                  <span>-{fmt(discount)}</span>
                </div>
              )}
              {tax && (
                <div className="flex justify-between opacity-70">
                  <span>TAX (0%):</span>
                  <span>{fmt(tax)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-[4px]">
                <span>TOTAL:</span>
                <span>{fmt(total)}</span>
              </div>
            </div>
            <Rule />

            {/* Barcode */}
            {showBarcode && (
              <div className="pt-3 text-center flex flex-col items-center">
                <Barcode />
                <span className="opacity-70 mt-1">* {orderNumber.replace('#', '')} *</span>
              </div>
            )}

            {/* Message */}
            <div className="pt-2 text-center">
              <p>{message}</p>
              <p className={isDarkPaper ? 'text-mc-400' : 'text-[#4d3b45]'}>AUTH #99824 · VANTABLACK ECOSYSTEM</p>
            </div>

            {/* Bottom torn edge */}
            {showCutEffect && (
              <div
                aria-hidden
                className={cn('absolute bottom-0 inset-x-0 h-1 translate-y-full -scale-y-100', paperFill)}
                style={{ maskImage: TEETH_MASK, WebkitMaskImage: TEETH_MASK, maskSize: '8px 4px', WebkitMaskSize: '8px 4px', maskRepeat: 'repeat-x', WebkitMaskRepeat: 'repeat-x' }}
              />
            )}
          </motion.div>
        </div>
      </div>

      {/* 4. Actions: stone buttons */}
      {showActions && (
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={defaultSpringSnappy}
          className="mt-[8px] grid grid-cols-1 gap-[8px] w-full sm:grid-cols-2"
        >
          <button
            type="button"
            onClick={handleReplay}
            disabled={isPrinting}
            className="mc-button h-[52px] flex items-center justify-center gap-[8px] px-[10px] text-base leading-[20px]"
            title="Replay printing animation"
          >
            <RotateCcw className="size-6 shrink-0" />
            <span className="truncate">Replay Print</span>
          </button>

          <button
            type="button"
            onClick={handleCopyOrder}
            className="mc-button h-[52px] flex items-center justify-center gap-[8px] px-[10px] text-base leading-[20px]"
            title="Copy order number"
          >
            {copied ? (
              <>
                <CheckCircle2 className="size-6 shrink-0 text-mc-green" />
                <span className="truncate">Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-6 shrink-0" />
                <span className="truncate">Copy Order</span>
              </>
            )}
          </button>
        </motion.div>
      )}
    </div>
  );
};
