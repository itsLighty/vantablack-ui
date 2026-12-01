'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  RotateCcw,
  Copy,
  Download,
  Receipt,
  CreditCard,
  ArrowRight,
  ShieldCheck,
  X
} from 'lucide-react';
import { cn, copyToClipboard } from '../../lib/utils';
import { copyMessage, useAnnounce } from '../../lib/use-announce';
import { motionTransitions } from '../../lib/motion-tokens';
import { OreSpinner } from '../../lib/mc';

export type PaymentLifecycleStatus =
  | 'processing'
  | 'verifying'
  | 'success'
  | 'failed'
  | 'refunded';

// Quantise a tween into whole steps so motion moves in GUI pixels, not sub-pixels.
const stepped = (n: number) => (t: number) => Math.round(t * n) / n;

// Status frame: a sunken Ore tile (24×24 units) holding the 24px pixel status icon.
const frame = 'mc-slot relative size-12 flex items-center justify-center';

export interface PaymentReceiptItem {
  name: string;
  quantity?: number;
  price: string | number;
}

export interface PaymentStatusProps {
  /** Current payment status */
  status?: PaymentLifecycleStatus;
  /** Formatted payment amount (e.g. "$128.00" or 128) */
  amount?: string | number;
  /** Currency code or symbol */
  currency?: string;
  /** Unique transaction reference ID */
  transactionId?: string;
  /** Transaction date */
  date?: string | Date;
  /** Payment method label */
  paymentMethod?: string;
  /** Card or account last 4 digits */
  last4?: string;
  /** Custom error message when status is 'failed' */
  errorMessage?: string;
  /** Refund reason or note when status is 'refunded' */
  refundReason?: string;
  /** Itemized summary items for receipt view */
  items?: PaymentReceiptItem[];
  /** Merchant or product title */
  merchantName?: string;
  /** Retry payment handler */
  onRetry?: () => void;
  /** Change payment method handler */
  onChangePaymentMethod?: () => void;
  /** Custom handler when downloading receipt */
  onDownloadReceipt?: () => void;
  /** Custom handler when viewing receipt */
  onViewReceipt?: () => void;
  /** Custom class name */
  className?: string;
}

export const PaymentStatus: React.FC<PaymentStatusProps> = ({
  status = 'processing',
  amount = '$149.00',
  currency = '$',
  transactionId = 'tx_9842a8d11c7f',
  date = 'Today at 3:42 PM',
  paymentMethod = 'Apple Pay',
  last4 = '4242',
  errorMessage = "Payment couldn't be completed. Your card issuer declined the request.",
  refundReason = 'Refunded to original payment method within 3–5 business days.',
  items = [
    { name: 'Vantablack Pro Team Plan', quantity: 1, price: '$129.00' },
    { name: 'Priority Support Add-on', quantity: 1, price: '$20.00' },
  ],
  merchantName = 'Vantablack Cloud',
  onRetry,
  onChangePaymentMethod,
  onDownloadReceipt,
  onViewReceipt,
  className,
}) => {
  const [copied, setCopied] = useState(false);
  const { announce, region } = useAnnounce();
  const [showReceiptDetails, setShowReceiptDetails] = useState(false);

  const formattedAmount =
    typeof amount === 'number'
      ? `${currency}${amount.toFixed(2)}`
      : amount.startsWith(currency)
      ? amount
      : `${currency}${amount}`;

  const formattedDate =
    date instanceof Date
      ? date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : date;

  const handleCopyId = async () => {
    const ok = await copyToClipboard(transactionId);
    announce(copyMessage(ok, `transaction ID ${transactionId}`));
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (onDownloadReceipt) {
      onDownloadReceipt();
    } else {
      const receiptText = `RECEIPT - ${merchantName}
Transaction ID: ${transactionId}
Date: ${formattedDate}
Payment Method: ${paymentMethod} (•••• ${last4})
Amount: ${formattedAmount}
Status: ${status.toUpperCase()}
Items:
${items.map((i) => `- ${i.name} (${i.quantity || 1}x): ${i.price}`).join('\n')}
`;
      const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${transactionId}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  // Metadata rows: one line each — label left, value right-aligned,
  // never wrapping (the value truncates first).
  const row = 'flex min-h-[44px] flex-nowrap items-center justify-between gap-x-3 whitespace-nowrap';
  const rowLabel = 'shrink-0 text-[#dcd1bc]';
  const isPending = status === 'processing' || status === 'verifying';

  return (
    <div
      className={cn(
        // Ore popup: #4d3b45 title strip · #2a1d24 body · #4d3b45 action strip
        'mc-popup-frame w-full max-w-md mx-auto p-0 text-left font-sans text-base leading-[20px] select-none',
        className
      )}
    >
      {region}
      <div className="mc-popup-header flex h-[47px] items-center justify-center px-[14px]">
        <h2 className="truncate text-base leading-[20px] font-normal text-mc-50">{merchantName}</h2>
      </div>

      <div className="px-[20px] pt-[20px] pb-[16px]">
      <div className="flex flex-col items-center text-center">
        {/* Status indicator */}
        <div className="relative mb-[12px]">
          {status === 'processing' && (
            <div className={frame}>
              <CreditCard className="size-6 text-mc-50" />
            </div>
          )}

          {status === 'verifying' && (
            <div className={frame}>
              <ShieldCheck className="size-6 text-mc-50" />
            </div>
          )}

          {status === 'success' && (
            <motion.div
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={motionTransitions.springSnappy}
              className={frame}
            >
              {/* the tick is "drawn" left to right, one art pixel at a time */}
              <motion.span
                className="flex"
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ duration: 0.4, delay: 0.1, ease: stepped(12) }}
              >
                <Check className="size-6 text-mc-green" />
              </motion.span>
            </motion.div>
          )}

          {status === 'failed' && (
            <motion.div
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={motionTransitions.springSnappy}
              className={frame}
            >
              <X className="size-6 text-mc-red" />
            </motion.div>
          )}

          {status === 'refunded' && (
            <motion.div
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={motionTransitions.springSnappy}
              className={frame}
            >
              <RotateCcw className="size-6 text-mc-blue" />
            </motion.div>
          )}
        </div>

        {/* Heading and subtext */}
        <h3
          className={cn(
            'text-base leading-[20px] font-normal',
            status === 'success'
              ? 'text-mc-green'
              : status === 'failed'
              ? 'text-mc-red'
              : status === 'refunded'
              ? 'text-mc-blue'
              : 'text-mc-50'
          )}
        >
          {status === 'processing' && 'Processing Payment'}
          {status === 'verifying' && 'Verifying Transaction'}
          {status === 'success' && 'Payment Successful'}
          {status === 'failed' && "Payment Couldn't Be Completed"}
          {status === 'refunded' && 'Payment Refunded'}
        </h3>

        <p className="text-base leading-[20px] text-[#dcd1bc] mt-[4px] max-w-sm">
          {status === 'processing' && 'Securely communicating with payment provider...'}
          {status === 'verifying' && 'Confirming token authorization and anti-fraud checks...'}
          {status === 'success' && `Your purchase with ${merchantName} is confirmed.`}
          {status === 'failed' && errorMessage}
          {status === 'refunded' && refundReason}
        </p>

        {isPending && <OreSpinner cell={2} className="mt-[12px] text-mc-50" />}

        {/* Amount: 32px Minecraft Ten figure */}
        <div className="mt-[16px] flex flex-col items-center">
          <span className="text-[#dcd1bc]">Total</span>
          <span className="text-2xl text-mc-50 tabular-nums">{formattedAmount}</span>
        </div>
      </div>

      {/* Transaction details */}
      <AnimatePresence mode="wait">
        {(status === 'success' || status === 'refunded') && (
          <motion.div
            key="details"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={motionTransitions.springGentle}
            className="mt-[16px]"
          >
            <div className="mc-separator-top mb-[8px]" aria-hidden />
            <div className="flex flex-col">
              <div className={row}>
                <span className={rowLabel}>
                  <span className="sm:hidden">ID</span>
                  <span className="hidden sm:inline">Transaction ID</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="mc-button ml-auto inline-flex h-[44px] min-w-0 items-center gap-[8px] px-[10px] whitespace-nowrap"
                  title="Copy Transaction ID"
                  aria-label={`Copy transaction ID ${transactionId}`}
                >
                  <span className="min-w-0 truncate">{transactionId.slice(0, 14)}...</span>
                  {copied ? <Check className="size-4 shrink-0 text-mc-green" /> : <Copy className="size-4 shrink-0" />}
                </button>
              </div>

              <div className={row}>
                <span className={rowLabel}>Date</span>
                <span className="ml-auto min-w-0 truncate text-mc-50">{formattedDate}</span>
              </div>

              <div className={row}>
                <span className={rowLabel}>Method</span>
                <span className="ml-auto flex min-w-0 items-center gap-[8px] text-mc-50">
                  {/* 16px glyph slot (dropped on phones to keep one line) */}
                  <CreditCard className="hidden size-4 shrink-0 text-[#dcd1bc] sm:block" />
                  <span className="min-w-0 truncate">
                    {paymentMethod}
                    {last4 ? ` •••• ${last4}` : ''}
                  </span>
                </span>
              </div>
            </div>

            {/* Itemised breakdown (unfolds) */}
            <AnimatePresence>
              {showReceiptDetails && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={motionTransitions.springGentle}
                  className="overflow-hidden"
                >
                  <div className="mc-slot mt-[8px] px-[12px] pt-[12px] pb-[8px] flex flex-col gap-[4px]">
                    <p className="text-[#dcd1bc] mb-[4px]">Itemized Breakdown</p>
                    {items.map((item, idx) => (
                      <div key={idx} className="flex items-baseline justify-between gap-[8px] text-mc-50">
                        <span className="min-w-0 truncate">
                          {item.quantity ? `${item.quantity}x ` : ''}
                          {item.name}
                        </span>
                        <span className="shrink-0">{item.price}</span>
                      </div>
                    ))}
                    <div className="mc-separator-top mt-[4px]" aria-hidden />
                    <div className="flex justify-between text-mc-50">
                      <span>Total Paid</span>
                      <span>{formattedAmount}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
      </div>

      {/* Action strip: one gold CTA, stone secondary */}
      <AnimatePresence initial={false}>
        {(status === 'success' || status === 'refunded') && (
          <motion.div
            key="receipt-actions"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mc-popup-actions grid grid-cols-1 gap-[8px] p-[12px] sm:grid-cols-2"
          >
            <button
              type="button"
              onClick={() => {
                setShowReceiptDetails(!showReceiptDetails);
                onViewReceipt?.();
              }}
              aria-expanded={showReceiptDetails}
              className="mc-button mc-button-general h-[52px] inline-flex items-center justify-center gap-[8px] px-[10px]"
            >
              <Receipt className="size-6 shrink-0" />
              <span className="truncate">{showReceiptDetails ? 'Hide Details' : 'View Receipt'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="mc-button mc-button-colored h-[52px] inline-flex items-center justify-center gap-[8px] px-[10px]"
            >
              <Download className="size-6 shrink-0" />
              <span className="truncate">Download</span>
            </button>
          </motion.div>
        )}

        {status === 'failed' && (
          <motion.div
            key="failed-actions"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mc-popup-actions flex flex-col gap-[8px] p-[12px]"
          >
            <button
              type="button"
              onClick={onRetry}
              className="mc-button mc-button-colored w-full h-[52px] inline-flex items-center justify-center gap-[8px] px-[10px]"
            >
              <RotateCcw className="size-6" />
              <span>Try Again</span>
            </button>

            <button
              type="button"
              onClick={onChangePaymentMethod}
              className="mc-button mc-button-general w-full h-[52px] inline-flex items-center justify-center gap-[8px] px-[10px]"
            >
              <span>Change Payment Method</span>
              <ArrowRight className="size-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
