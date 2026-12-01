'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  CreditCard,
  ArrowUpRight,
  Copy,
  Check
} from 'lucide-react';
import { cn, copyToClipboard } from '../../lib/utils';
import { copyMessage, useAnnounce } from '../../lib/use-announce';
import { motionTransitions } from '../../lib/motion-tokens';
import { OreSpinner } from '../../lib/mc';

export interface DataRowItem {
  id: string;
  user: {
    name: string;
    email: string;
    avatar?: string;
    role?: string;
  };
  status: 'active' | 'pending' | 'churned' | 'paused';
  revenue: string | number;
  date: string;
  metadata?: {
    plan?: string;
    sessions?: number;
    lastActive?: string;
    billingMethod?: string;
    location?: string;
  };
  recentActivity?: Array<{
    action: string;
    timestamp: string;
  }>;
}

export interface ExpandableDataRowProps {
  /** Array of row items */
  items?: DataRowItem[];
  /** Allow multiple open rows simultaneously */
  allowMultiple?: boolean;
  /** Initial expanded row IDs */
  defaultExpandedIds?: string[];
  /** Loading skeleton state */
  isLoading?: boolean;
  /** Custom action callback */
  onRowAction?: (action: string, row: DataRowItem) => void;
  /** Custom class name */
  className?: string;
}

const defaultItems: DataRowItem[] = [
  {
    id: 'usr_01',
    user: {
      name: 'Sarah Connor',
      email: 'sarah.c@cyberdyne.io',
      role: 'Lead Architect',
    },
    status: 'active',
    revenue: '$4,280',
    date: 'Oct 24, 2026',
    metadata: {
      plan: 'Enterprise Plus',
      sessions: 482,
      lastActive: '12m ago',
      billingMethod: 'Visa •••• 8841',
      location: 'San Francisco, CA',
    },
    recentActivity: [
      { action: 'Upgraded team seat quota to 50 members', timestamp: '2 hours ago' },
      { action: 'Generated production API key for US-East cluster', timestamp: 'Yesterday' },
      { action: 'Completed SAML SSO authentication setup', timestamp: '3 days ago' },
    ],
  },
  {
    id: 'usr_02',
    user: {
      name: 'Marcus Vance',
      email: 'marcus@hyperion.tech',
      role: 'VP Engineering',
    },
    status: 'pending',
    revenue: '$1,950',
    date: 'Oct 22, 2026',
    metadata: {
      plan: 'Growth Pro',
      sessions: 124,
      lastActive: '2h ago',
      billingMethod: 'Mastercard •••• 1092',
      location: 'London, UK',
    },
    recentActivity: [
      { action: 'Requested custom SOC2 compliance report', timestamp: '4 hours ago' },
      { action: 'Added 4 new engineers to developer workspace', timestamp: '2 days ago' },
    ],
  },
  {
    id: 'usr_03',
    user: {
      name: 'Elena Rostova',
      email: 'elena@solaris.design',
      role: 'Principal Designer',
    },
    status: 'active',
    revenue: '$3,400',
    date: 'Oct 19, 2026',
    metadata: {
      plan: 'Design Scale',
      sessions: 890,
      lastActive: 'Just now',
      billingMethod: 'Apple Pay',
      location: 'Berlin, DE',
    },
    recentActivity: [
      { action: 'Exported component token dictionary (JSON)', timestamp: '10m ago' },
      { action: 'Created 8 new shared motion templates', timestamp: 'Yesterday' },
    ],
  },
  {
    id: 'usr_04',
    user: {
      name: 'Alex Chen',
      email: 'alex@quantum-ops.co',
      role: 'DevOps Lead',
    },
    status: 'paused',
    revenue: '$850',
    date: 'Oct 14, 2026',
    metadata: {
      plan: 'Starter Team',
      sessions: 42,
      lastActive: '5d ago',
      billingMethod: 'Invoice (Net-30)',
      location: 'Toronto, CA',
    },
    recentActivity: [
      { action: 'Paused subscription renewal pending budget review', timestamp: '5 days ago' },
    ],
  },
];

// Ore tags: status badges in the Ore tag colour sets.
const STATUS: Record<DataRowItem['status'], { label: string; tag: string }> = {
  active: { label: 'Active', tag: 'mc-tag-green' },
  pending: { label: 'Pending', tag: '[--tag-bg:#d9a441]' },
  paused: { label: 'Paused', tag: '' },
  churned: { label: 'Churned', tag: 'mc-tag-red' },
};

/* Ore UI port: the table is an Ore popup frame with a #4d3b45 header strip;
   rows carry a 1-unit divider and a faint hover face; an expanded row gets the
   Ore navbar selection (#392a32, #1d1419 top / #4d3b45 bottom rule; white is
   keyboard focus only) and its details open in
   a sunken well below. Actions are dark Ore buttons. The chevron swaps glyphs
   instead of rotating (pixel art is never rotated). */
export const ExpandableDataRow: React.FC<ExpandableDataRowProps> = ({
  items = defaultItems,
  allowMultiple = false,
  defaultExpandedIds = ['usr_01'],
  isLoading = false,
  onRowAction,
  className,
}) => {
  const [expandedIds, setExpandedIds] = useState<string[]>(defaultExpandedIds);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { announce, region } = useAnnounce();

  const toggleRow = (id: string) => {
    if (allowMultiple) {
      setExpandedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    } else {
      setExpandedIds((prev) => (prev.includes(id) ? [] : [id]));
    }
  };

  const handleCopyEmail = async (email: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copyToClipboard(email);
    announce(copyMessage(ok, `email ${email}`));
    if (!ok) return;
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getStatusBadge = (status: DataRowItem['status']) => {
    const s = STATUS[status];
    return (
      <span className={cn('mc-tag text-base whitespace-nowrap', s.tag)}>{s.label}</span>
    );
  };

  if (isLoading) {
    return (
      <div className={cn('mc-popup-frame flex w-full flex-col items-center gap-3 p-[20px]', className)}>
        {[1, 2, 3].map((n) => (
          <div key={n} className="mc-slot h-12 w-full" />
        ))}
        <span role="status" className="inline-flex items-center gap-[8px] text-base text-mc-300">
          <OreSpinner cell={2} />
          Loading
        </span>
      </div>
    );
  }

  const actionButton = 'mc-button flex h-[44px] w-full items-center justify-between gap-2 px-[10px] text-base whitespace-nowrap';

  return (
    <div className={cn('mc-popup-frame w-full overflow-hidden select-none', className)}>
      {region}
      {/* Desktop Table Header strip (hidden on mobile) */}
      <div className="mc-popup-header hidden min-h-[47px] grid-cols-12 items-center gap-4 px-[14px] py-[8px] text-base text-[#f3eed5] md:grid">
        <div className="col-span-5">User & Account</div>
        <div className="col-span-2">Status</div>
        <div className="col-span-2">Revenue</div>
        <div className="col-span-2">Date Added</div>
        <div className="col-span-1 text-right">Details</div>
      </div>

      {/* Row Items */}
      <div>
        {items.map((item) => {
          const isExpanded = expandedIds.includes(item.id);
          const Chevron = isExpanded ? ChevronDown : ChevronRight;

          return (
            <div key={item.id}>
              {/* Row Header Target */}
              <button
                type="button"
                onClick={() => toggleRow(item.id)}
                className={cn(
                  'block min-h-[60px] w-full cursor-pointer px-3 py-[10px] text-left outline-none focus-visible:shadow-[inset_0_0_0_2px_#fbf9de] sm:px-5',
                  isExpanded
                    ? 'mc-selected'
                    : 'shadow-[inset_0_-2px_0_rgb(0_0_0/0.22)] [@media(hover:hover)]:hover:bg-[#352730]'
                )}
                aria-expanded={isExpanded}
              >
                {/* Desktop layout */}
                <div className="hidden grid-cols-12 items-center gap-4 md:grid">
                  <div className="col-span-5 flex min-w-0 items-center gap-3">
                    <Chevron className="size-6 shrink-0 text-[#dcd1bc]" />

                    <div className="mc-slot grid size-[40px] shrink-0 place-items-center text-base text-[#fbf9de]">
                      {item.user.name.slice(0, 2).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-base text-[#fbf9de]">{item.user.name}</p>
                      <p className="truncate text-base text-[#dcd1bc]">{item.user.email}</p>
                    </div>
                  </div>

                  <div className="col-span-2">{getStatusBadge(item.status)}</div>

                  <div className="col-span-2 truncate text-base text-[#fbf9de]">{item.revenue}</div>

                  <div className="col-span-2 truncate text-base text-[#dcd1bc]">{item.date}</div>

                  <div className="col-span-1 flex justify-end">
                    <span className="text-base text-[#fbf9de]">{isExpanded ? 'Hide' : 'View'}</span>
                  </div>
                </div>

                {/* Mobile Responsive Card layout */}
                <div className="flex items-center justify-between gap-3 md:hidden">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="mc-slot grid size-[40px] shrink-0 place-items-center text-base text-[#fbf9de]">
                      {item.user.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex min-w-0 items-center gap-2">
                        <p className="truncate text-base text-[#fbf9de]">{item.user.name}</p>
                      </div>
                      <div className="mt-[2px] flex min-w-0 items-center gap-2 text-base">
                        <span className="shrink-0 text-[#fbf9de]">{item.revenue}</span>
                        {getStatusBadge(item.status)}
                      </div>
                    </div>
                  </div>

                  <Chevron className="size-6 shrink-0 text-[#dcd1bc]" />
                </div>
              </button>

              {/* Smooth Unfolding Expansion Container (Minimal & Calm) */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={motionTransitions.springGentle}
                    className="overflow-hidden"
                  >
                    {/* sunken Ore well under the selected row */}
                    <div className="space-y-4 bg-[#1a1216] p-[12px] shadow-[inset_0_4px_0_#171014,inset_0_-2px_0_rgb(0_0_0/0.22)] sm:p-[20px] sm:pl-14">
                      {/* 3-Column Grid on Desktop, Stack on Mobile */}
                      <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-6">
                        {/* Section 1: Account Specs (Key-Value Pairs) */}
                        <div className="space-y-2 md:col-span-5">
                          <span className="block text-base text-[#fbf9de]">Account Metadata</span>
                          <div className="text-base">
                            {[
                              ['Plan Tier', item.metadata?.plan || 'Standard', 'text-[#fbf9de]'],
                              ['Location', item.metadata?.location || 'Unknown', 'text-[#f3eed5]'],
                              ['Payment', item.metadata?.billingMethod || 'Card', 'text-[#f3eed5]'],
                              ['Last Active', item.metadata?.lastActive || 'Recently', 'text-[#f3eed5]'],
                            ].map(([k, v, c]) => (
                              <div key={k} className="flex min-h-[32px] items-center justify-between gap-3 border-b-2 border-[#392a32] py-[4px]">
                                <span className="shrink-0 text-[#dcd1bc]">{k}</span>
                                <span className={cn('truncate', c)}>{v}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Section 2: Recent Activity */}
                        <div className="space-y-2 md:col-span-4">
                          <span className="block text-base text-[#fbf9de]">Recent Activity</span>
                          <div className="space-y-[8px]">
                            {item.recentActivity?.map((act, i) => (
                              <div key={i} className="flex items-start gap-2 text-base">
                                <span className="mt-[6px] size-2 shrink-0 bg-[#aba092]" />
                                <div className="min-w-0">
                                  <p className="text-[#f3eed5]">{act.action}</p>
                                  <span className="block text-[#aba092]">{act.timestamp}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Section 3: Actions & ID */}
                        <div className="flex flex-col justify-between space-y-4 md:col-span-3">
                          <div className="space-y-2">
                            <span className="block text-base text-[#fbf9de]">Actions</span>
                            <div className="space-y-2">
                              <button type="button" onClick={(e) => handleCopyEmail(item.user.email, item.id, e)} className={actionButton}>
                                <span className="truncate">{copiedId === item.id ? 'Copied!' : 'Copy Email'}</span>
                                {copiedId === item.id ? (
                                  <Check className="size-6 shrink-0 text-[#9ddf77]" />
                                ) : (
                                  <Copy className="size-6 shrink-0" />
                                )}
                              </button>

                              <button type="button" onClick={() => onRowAction?.('manage-billing', item)} className={actionButton}>
                                <span className="truncate">Billing</span>
                                <CreditCard className="size-6 shrink-0" />
                              </button>

                              <button type="button" onClick={() => onRowAction?.('view-profile', item)} className={actionButton}>
                                <span className="truncate">User Profile</span>
                                <ArrowUpRight className="size-6 shrink-0" />
                              </button>
                            </div>
                          </div>

                          <div className="border-t-2 border-[#392a32] pt-2 text-base text-[#aba092]">Ref: {item.id}</div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};
