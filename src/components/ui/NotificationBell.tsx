'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface Notification {
  id: string;
  message: string;
  timestamp: Date | string;
  read: boolean;
  action?: () => void;
}

export interface NotificationBellProps {
  /** List of notifications. */
  notifications: Notification[];
  /** Handler when an item is marked as read. */
  onMarkAsRead: (id: string) => void;
  /** Optional handler to mark all as read. */
  onMarkAllAsRead?: () => void;
  /** Controlled open state of notification drawer/panel. */
  isOpen?: boolean;
  /** Open state change handler. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Show numeric counter inside red badge. Default is true. */
  showCount?: boolean;
  /** Custom CSS class names. */
  className?: string;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  isOpen: controlledIsOpen,
  onOpenChange,
  showCount = true,
  className,
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isPanelOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const setPanelOpen = useCallback(
    (open: boolean) => {
      if (onOpenChange) onOpenChange(open);
      else setInternalIsOpen(open);
    },
    [onOpenChange]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;
  const prevCountRef = useRef(unreadCount);

  // Trigger subtle bell shake when new unread notifications arrive
  useEffect(() => {
    if (unreadCount > prevCountRef.current) {
      setIsShaking(true);
      const timer = setTimeout(() => setIsShaking(false), 600);
      return () => clearTimeout(timer);
    }
    prevCountRef.current = unreadCount;
  }, [unreadCount]);

  // Click outside to close panel
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setPanelOpen(false);
      }
    };
    if (isPanelOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      return () => document.removeEventListener('mousedown', handleOutsideClick);
    }
  }, [isPanelOpen, setPanelOpen]);

  const badgeText = unreadCount > 99 ? '99+' : String(unreadCount);

  return (
    <div ref={containerRef} className={cn('relative inline-block', className)}>
      {/* Bell trigger: an Ore icon button (52px, 16px pixel glyph) */}
      <motion.button
        type="button"
        onClick={() => setPanelOpen(!isPanelOpen)}
        animate={
          isShaking
            ? {
                // Pixel art never rotates: the bell rattles sideways in 2px steps.
                x: [0, -4, 4, -4, 2, -2, 0],
              }
            : {}
        }
        transition={{ duration: 0.5, ease: 'easeInOut' }}
        aria-expanded={isPanelOpen}
        aria-haspopup="dialog"
        aria-label={
          unreadCount > 0
            ? `${unreadCount} unread notifications`
            : 'Notifications'
        }
        className={cn(
          'mc-button relative flex size-[52px] items-center justify-center text-mc-50',
          isPanelOpen && 'mc-button-highlighted'
        )}
      >
        <Bell className="size-6" />

        {/* Unread badge: Ore red tag (pastel #ff8a8a, #1e1e20 ink, 1-unit
            outline, 30px), hung off the corner so it clears the glyph. Pops
            in with a 2px hop (no scaling of pixel text). */}
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              aria-hidden="true"
              initial={{ y: -4, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -4, opacity: 0 }}
              transition={motionTransitions.springSnappy}
              className={cn(
                'pointer-events-none absolute',
                showCount
                  ? 'mc-tag mc-tag-red -top-[16px] -right-[14px] min-w-[30px] text-base'
                  : '-top-[4px] -right-[4px] size-[12px] border-2 border-[#1e1e1f] bg-[#ff8a8a]'
              )}
            >
              {showCount ? badgeText : null}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Ore popup: #373a39 body, header strip, list, action strip */}
      <AnimatePresence>
        {isPanelOpen && (
          <motion.div
            role="dialog"
            aria-label="Notifications"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={motionTransitions.springSnappy}
            className="absolute left-1/2 z-50 mt-[12px] w-[calc(100vw-4rem)] max-w-[340px] -translate-x-1/2 mc-popup-frame overflow-hidden sm:left-auto sm:right-0 sm:w-[420px] sm:max-w-none sm:translate-x-0"
          >
            {/* Header strip */}
            <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px]">
              <span className="min-w-0 flex-[1_0_0] truncate text-center text-base leading-[20px]">Notifications</span>
              <span className="inline-flex shrink-0 items-center gap-[8px]">
                {unreadCount > 0 && (
                  <span className="mc-popup-badge shrink-0 text-base">
                    {unreadCount} new
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  className="mc-cross-button"
                  aria-label="Close notifications"
                />
              </span>
            </div>

            {/* List: each notification is an Ore toast (mc-toast) laid out
                as 16px icon slot · message/time · optional action. The
                message is the toast title (pixel face, mc-toast-title); the
                time is body copy (Noto Sans 14px, inherited from mc-toast). */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center gap-[8px] px-[20px] py-[32px] text-center">
                  <Bell className="size-6 text-mc-400" />
                  <p className="text-base text-mc-300">No notifications right now</p>
                </div>
              ) : (
                <div className="flex flex-col gap-[8px] pt-[10px] pr-[12px] pb-[12px] pl-[10px]">
                  {notifications.map((item) => {
                    const dateString =
                      typeof item.timestamp === 'string'
                        ? item.timestamp
                        : item.timestamp.toLocaleDateString();

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mc-toast flex min-h-[64px] items-center gap-[12px] py-[2px] pl-[2px]"
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-[8px]">
                          {/* Icon slot: white bell = unread, grey check = read */}
                          <span
                            aria-hidden="true"
                            className={cn('flex h-5 w-4 shrink-0 items-center justify-center', item.read ? 'text-mc-400' : 'text-mc-50')}
                          >
                            {item.read ? <Check className="size-4" /> : <Bell className="size-4" />}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="mc-toast-title break-words" style={item.read ? { color: '#b1b2b5' } : undefined}>
                              {item.message}
                            </p>
                            <span className="mt-[4px] block text-[14px] leading-[18px] text-mc-400">
                              {dateString}
                            </span>
                          </div>
                        </div>

                        {!item.read && (
                          <button
                            type="button"
                            onClick={() => onMarkAsRead(item.id)}
                            className="mc-button flex size-[44px] shrink-0 items-center justify-center text-mc-50"
                            title="Mark as read"
                            aria-label="Mark notification as read"
                          >
                            <CheckCheck className="size-4" />
                          </button>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Action strip */}
            {unreadCount > 0 && onMarkAllAsRead && (
              <div className="mc-popup-actions px-[8px] py-[12px]">
                <button
                  type="button"
                  onClick={onMarkAllAsRead}
                  className="mc-button mc-button-general flex h-[52px] w-full items-center justify-center gap-[8px] px-[10px] text-base leading-[20px] whitespace-nowrap"
                >
                  <CheckCheck className="size-6" />
                  <span>Mark all as read</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
