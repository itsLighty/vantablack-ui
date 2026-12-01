'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Info, AlertTriangle, Bell } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  type?: 'success' | 'info' | 'warning';
  time?: string;
}

export interface NotificationStackProps {
  initialNotifications?: NotificationItem[];
  className?: string;
  maxVisible?: number;
}

export const NotificationStack: React.FC<NotificationStackProps> = ({
  initialNotifications = [
    {
      id: '1',
      title: 'Deployment Successful',
      description: 'Production build v2.4.0 deployed to edge nodes.',
      type: 'success',
      time: 'Just now',
    },
    {
      id: '2',
      title: 'Component Synced',
      description: 'magnetic-button synced from Vantablack UI GitHub registry.',
      type: 'info',
      time: '2m ago',
    },
    {
      id: '3',
      title: 'API Limit Warning',
      description: '85% of monthly request quota utilized.',
      type: 'warning',
      time: '10m ago',
    },
  ],
  className,
  maxVisible = 3,
}) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [isExpanded, setIsExpanded] = useState(false);

  const dismiss = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const addSampleNotification = () => {
    const types: ('success' | 'info' | 'warning')[] = ['success', 'info', 'warning'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const newNotif: NotificationItem = {
      id: Date.now().toString(),
      title: randomType === 'success' ? 'Cache Invalidation Done' : randomType === 'warning' ? 'High Memory Usage' : 'New Webhook Triggered',
      description: 'Triggered by automated pipeline workflow #841.',
      type: randomType,
      time: 'Just now',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // Ore toast cards in the Minecraft advancement-toast layout: a sunken item
  // slot carrying the type glyph in its Ore pastel (green success, blue info,
  // amber warning) · ivory title / secondary description / muted time, all in
  // the 16px pixel face and wrapping (never "…") · seamless dismiss. Cards
  // share one grid cell when stacked, so every card takes the tallest card's
  // height and the ones behind peek out evenly whatever the copy wraps to.
  const PEEK = 8; // each card behind peeks out 4 units below the one in front
  const tone: Record<NonNullable<NotificationItem['type']>, string> = {
    success: 'text-mc-green',
    info: 'text-mc-blue',
    warning: 'text-[#d9a441]',
  };
  const glyph = (type: NotificationItem['type'] = 'info') =>
    type === 'success' ? <Check className="size-6" /> : type === 'warning' ? <AlertTriangle className="size-6" /> : <Info className="size-6" />;

  const visible = notifications.slice(0, isExpanded ? notifications.length : maxVisible);
  const stackDepth = isExpanded ? 0 : Math.max(0, visible.length - 1) * PEEK;

  return (
    <div className={cn('flex w-full max-w-[400px] flex-col gap-[8px] select-none', className)}>
      {/* Section heading + Ore count badge */}
      <div className="flex min-w-0 items-center gap-[8px] text-base leading-5">
        <Bell className="size-6 shrink-0 text-mc-heading" />
        <span className="min-w-0 break-words text-mc-heading">Notifications</span>
        <span className="mc-tab-badge shrink-0 text-base">
          {notifications.length}
        </span>
      </div>
      <div className="flex items-center gap-[8px]">
        <button
          type="button"
          onClick={addSampleNotification}
          className="mc-button h-[52px] flex-1 px-[10px] text-base leading-[20px] text-mc-50 whitespace-nowrap"
        >
          Simulate
        </button>
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          aria-pressed={isExpanded}
          className="mc-button mc-button-general h-[52px] flex-1 px-[10px] text-base leading-[20px] whitespace-nowrap"
        >
          {isExpanded ? 'Stack' : 'Expand'}
        </button>
      </div>

      <div
        className={cn('relative mt-[4px]', isExpanded || !notifications.length ? 'flex flex-col gap-[8px]' : 'grid')}
        style={{ minHeight: notifications.length ? undefined : 96, paddingBottom: stackDepth }}
      >
        <AnimatePresence mode="popLayout">
          {notifications.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-[24px] text-center text-base text-mc-300"
            >
              No pending notifications
            </motion.div>
          ) : (
            visible.map((item, index) => {
              // Collapsed: cards behind step down PEEK px and in PEEK px per
              // side (whole units, no fractional scaling of the card).
              const depth = isExpanded ? 0 : index;
              const zIndex = notifications.length - index;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: -20 }}
                  animate={{
                    opacity: 1,
                    y: depth * PEEK,
                    zIndex,
                  }}
                  exit={{ opacity: 0, x: 80 }}
                  transition={motionTransitions.springResponsive}
                  drag="x"
                  dragConstraints={{ left: 0, right: 100 }}
                  onDragEnd={(_, info) => {
                    if (info.offset.x > 60) {
                      dismiss(item.id);
                    }
                  }}
                  style={
                    isExpanded
                      ? { position: 'relative' }
                      : {
                          // collapsed: every card in the same grid cell
                          // (equal heights), stepped in PEEK px per side
                          position: 'relative',
                          gridArea: '1 / 1',
                          marginLeft: depth * PEEK,
                          marginRight: depth * PEEK,
                        }
                  }
                  aria-hidden={depth > 0 || undefined}
                  className={cn(
                    // Ore toast gaps: slot to text 6u (12px), text to the
                    // dismiss 4u (8px).
                    'mc-toast flex shrink-0 cursor-grab items-start gap-[12px] py-[6px] pr-[4px] pl-[6px] active:cursor-grabbing',
                    // Cards behind the front toast step up the plum ramp so
                    // each 4-unit peek (under the front card's hard shadow)
                    // reads as its own layer.
                    depth === 1 && '!border-[#1a1216] !bg-[#1a1216]',
                    depth >= 2 && '!border-[#392a32] !bg-[#392a32]'
                  )}
                >
                  {/* item slot: sunken Ore well with the type glyph */}
                  <span
                    className={cn('mc-slot flex size-[40px] shrink-0 items-center justify-center', tone[item.type ?? 'info'], depth > 0 && 'invisible')}
                    aria-hidden="true"
                  >
                    {glyph(item.type)}
                  </span>
                  <div className={cn('min-w-0 flex-1 py-[2px]', depth > 0 && 'invisible')}>
                    <h4 className="mc-toast-title break-words font-normal">{item.title}</h4>
                    <p className="mt-[4px] break-words text-base leading-5 text-mc-300">{item.description}</p>
                    {item.time && <p className="mt-[4px] text-base leading-5 text-mc-400">{item.time}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismiss(item.id)}
                    tabIndex={depth > 0 ? -1 : undefined}
                    className={cn('mc-cross-button mt-[6px]', depth > 0 && 'invisible')}
                    aria-label="Dismiss"
                  />
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
