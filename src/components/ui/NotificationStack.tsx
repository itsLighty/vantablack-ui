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
      description: 'magnetic-button synced from EasyUI GitHub registry.',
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

  // Ore toast cards (mc-toast: #1e1e1f surface, 2u/4u padding, hard 2-unit
  // shadow). Layout: 16px pixel icon slot · title/body · dismiss. The type is
  // carried only by the glyph's Ore pastel (green success, blue info, yellow
  // warning); the text stays white / #b1b2b5 so the stack reads monochrome.
  const TOAST_H = 72;
  // OreToast type: title in the pixel face (mc-toast-title, 16px/20px), body
  // copy in Noto Sans 14px at 1.3 (snapped to an 18px line).
  const TOAST_BODY = "[font-family:'Noto_Sans',sans-serif] text-[14px] leading-[18px]";
  const PEEK = 8; // each card behind peeks out 4 units below the one in front
  const tone: Record<NonNullable<NotificationItem['type']>, string> = {
    success: 'text-mc-green',
    info: 'text-mc-blue',
    warning: 'text-mc-yellow',
  };
  const glyph = (type: NotificationItem['type'] = 'info') =>
    type === 'success' ? <Check className="size-4" /> : type === 'warning' ? <AlertTriangle className="size-4" /> : <Info className="size-4" />;

  const visible = notifications.slice(0, isExpanded ? notifications.length : maxVisible);
  const stackDepth = isExpanded ? 0 : Math.max(0, visible.length - 1) * PEEK;

  return (
    <div className={cn('flex w-full max-w-[400px] flex-col gap-[8px] select-none', className)}>
      <div className="flex items-center gap-[8px] text-base leading-[20px] text-mc-300">
        <Bell className="size-6 shrink-0" />
        <span className="truncate">Notifications ({notifications.length})</span>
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
        className="relative mt-[4px] flex flex-col gap-[8px]"
        style={{ minHeight: notifications.length ? TOAST_H + stackDepth : 96 }}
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
                  style={{
                    position: isExpanded ? 'relative' : 'absolute',
                    top: 0,
                    left: depth * PEEK,
                    right: depth * PEEK,
                    height: TOAST_H,
                  }}
                  aria-hidden={depth > 0 || undefined}
                  className={cn(
                    // Ore toast gaps: icon slot to text 4u (8px), text to the
                    // dismiss 6u (12px, via the button's extra 4px margin).
                    'mc-toast flex shrink-0 cursor-grab items-center gap-[8px] pl-[4px] active:cursor-grabbing',
                    // Cards behind the front toast step up the grey ramp so
                    // each 4-unit peek (under the front card's hard shadow)
                    // reads as its own layer.
                    depth === 1 && '!border-[#313233] !bg-[#313233]',
                    depth >= 2 && '!border-[#48494a] !bg-[#48494a]'
                  )}
                >
                  <span
                    className={cn('flex h-5 w-4 shrink-0 items-center justify-center self-start mt-[10px]', tone[item.type ?? 'info'], depth > 0 && 'invisible')}
                    aria-hidden="true"
                  >
                    {glyph(item.type)}
                  </span>
                  <div className={cn('min-w-0 flex-1', depth > 0 && 'invisible')}>
                    <h4 className="mc-toast-title truncate font-normal">{item.title}</h4>
                    <div className={cn('mt-[6px] flex items-center gap-[8px]', TOAST_BODY)}>
                      <p className={cn('min-w-0 flex-1 truncate text-mc-300', TOAST_BODY)} title={item.description}>
                        {item.description}
                      </p>
                      {item.time && <span className="shrink-0 text-mc-400">{item.time}</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => dismiss(item.id)}
                    tabIndex={depth > 0 ? -1 : undefined}
                    className={cn('mc-cross-button ml-[4px]', depth > 0 && 'invisible')}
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
