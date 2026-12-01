'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { cn, copyToClipboard } from '../../lib/utils';
import { copyMessage, useAnnounce } from '../../lib/use-announce';
import { motionTransitions } from '../../lib/motion-tokens';

export interface PeekCardData {
  title: string;
  subtitle?: string;
  amount?: string;
  status?: string;
  customer?: {
    name: string;
    email: string;
    avatar?: string;
  };
  timestamp?: string;
  metadata?: Array<{ label: string; value: string }>;
  actions?: Array<{ label: string; onClick?: () => void }>;
}

export interface PeekCardProps {
  /** Trigger element (e.g. text link, badge, invoice pill) */
  children: React.ReactNode;
  /** Peek data object or custom render function */
  data?: PeekCardData;
  /** Custom peek preview renderer */
  renderContent?: () => React.ReactNode;
  /** Hover delay in milliseconds */
  delay?: number;
  /** Placement preference: 'top' | 'bottom' | 'auto' */
  placement?: 'top' | 'bottom' | 'auto';
  /** Loading skeleton state */
  isLoading?: boolean;
  /** Custom class name for trigger */
  className?: string;
}

export const PeekCard: React.FC<PeekCardProps> = ({
  children,
  data = {
    title: 'Payment #3948',
    subtitle: 'Stripe Direct Charge',
    amount: '$249.00',
    status: 'Succeeded',
    customer: {
      name: 'Alexander Wright',
      email: 'alex.w@acme-corp.com',
    },
    timestamp: 'Oct 24, 2026 at 2:15 PM',
    metadata: [
      { label: 'Method', value: 'Mastercard •••• 4242' },
      { label: 'Fee', value: '$7.52 (3%)' },
      { label: 'Risk Score', value: 'Normal (08)' },
    ],
  },
  renderContent,
  delay = 200,
  placement = 'auto',
  isLoading = false,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { announce, region } = useAnnounce();
  const [calculatedPlacement, setCalculatedPlacement] = useState<'top' | 'bottom'>('top');
  const triggerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);

  const calculatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceAbove = rect.top;
    const spaceBelow = window.innerHeight - rect.bottom;

    if (placement === 'top') {
      setCalculatedPlacement('top');
    } else if (placement === 'bottom') {
      setCalculatedPlacement('bottom');
    } else {
      // Auto: prefer top unless space above is tight (< 220px)
      setCalculatedPlacement(spaceAbove < 220 && spaceBelow > spaceAbove ? 'bottom' : 'top');
    }
  }, [placement]);

  const handleMouseEnter = () => {
    timeoutRef.current = window.setTimeout(() => {
      calculatePosition();
      setIsOpen(true);
    }, delay);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(false);
  };

  const handleTriggerClick = (e: React.MouseEvent) => {
    // Mobile tap support
    e.stopPropagation();
    calculatePosition();
    setIsOpen(!isOpen);
  };

  const handleCopyEmail = async (email?: string) => {
    if (!email) return;
    const ok = await copyToClipboard(email);
    announce(copyMessage(ok, `customer email ${email}`));
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  return (
    <div
      ref={triggerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleTriggerClick}
      onFocus={() => {
        calculatePosition();
        setIsOpen(true);
      }}
      onBlur={() => setIsOpen(false)}
      tabIndex={0}
      className={cn('relative inline-flex items-center cursor-pointer select-none font-sans outline-none', className)}
    >
      {/* Anchor Trigger Component */}
      {children}
      {region}

      {/* Floating Connected Peek Card */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{
              opacity: 0,
              y: calculatedPlacement === 'top' ? 6 : -6,
            }}
            animate={{ opacity: 1, y: 0 }}
            exit={{
              opacity: 0,
              y: calculatedPlacement === 'top' ? 4 : -4,
              transition: { duration: 0.12 },
            }}
            transition={motionTransitions.springSnappy}
            className={cn(
              'absolute left-1/2 -translate-x-1/2 z-50 w-[360px] max-w-[calc(100vw-32px)] text-left text-base leading-[20px] cursor-default',
              calculatedPlacement === 'top' ? 'bottom-full mb-[8px]' : 'top-full mt-[8px]'
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ore popup card: #4d3b45 header strip (title + amount) over #2a1d24 body */}
            <div className="mc-popup-frame">
            {renderContent ? (
              <div className="p-[16px]">{renderContent()}</div>
            ) : isLoading ? (
              <div className="flex flex-col gap-[8px] p-[16px]" aria-busy="true">
                <div className="h-[20px] w-2/3 bg-[#392a32]" />
                <div className="mc-slot h-[44px]" />
                <div className="h-[20px] w-1/2 bg-[#392a32]" />
              </div>
            ) : (
              <>
                <div className="mc-popup-header flex items-start justify-between gap-[12px] px-[14px] py-[10px]">
                  <div className="min-w-0">
                    <p className="truncate text-mc-50">{data.title}</p>
                    {data.subtitle && <p className="truncate text-[#dcd1bc]">{data.subtitle}</p>}
                  </div>
                  {data.amount && <span className="shrink-0 text-mc-50 tabular-nums">{data.amount}</span>}
                </div>

                <div className="flex flex-col gap-[12px] p-[16px]">
                  {/* Customer */}
                  {data.customer && (
                    <div className="flex items-center justify-between gap-[12px]">
                      <div className="flex min-w-0 items-center gap-[12px]">
                        <div className="mc-slot grid size-11 shrink-0 place-items-center pt-[2px] text-mc-50">
                          {data.customer.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-mc-50">{data.customer.name}</p>
                          <p className="truncate text-[#dcd1bc]">{data.customer.email}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyEmail(data.customer?.email)}
                        className="mc-button grid size-11 shrink-0 place-items-center p-0"
                        title="Copy customer email"
                        aria-label="Copy customer email"
                      >
                        {copied ? <Check className="size-4 text-mc-green" /> : <Copy className="size-4" />}
                      </button>
                    </div>
                  )}

                  {/* Metadata rows */}
                  {data.metadata && (
                    <div className="flex flex-col">
                      <div className="mc-separator-top mb-[8px]" aria-hidden />
                      {data.metadata.map((item, idx) => (
                        <div key={idx} className="flex min-h-[28px] flex-wrap items-center justify-between gap-x-[12px]">
                          <span className="text-[#dcd1bc]">{item.label}</span>
                          <span className="ml-auto text-mc-50">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Footer */}
                  {data.timestamp && (
                    <div className="flex flex-wrap items-center justify-between gap-x-[12px]">
                      <span className="text-[#aba092]">{data.timestamp}</span>
                      <span className="ml-auto flex items-center gap-[8px] text-mc-green">
                        <span className="size-2 bg-mc-green" />
                        {data.status || 'Active'}
                      </span>
                    </div>
                  )}
                </div>
              </>
            )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
