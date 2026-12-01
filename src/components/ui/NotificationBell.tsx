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

        {/* Unread badge: Ore red tag (pastel #ff8a8a, #1e1418 ink, 1-unit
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
                  ? 'mc-tag [--tag-bg:#c93636] [--tag-text:#fbf9de] -top-[16px] -right-[14px] min-w-[30px] text-base'
                  : '-top-[4px] -right-[4px] size-[12px] border-2 border-[#120c10] bg-[#c93636]'
              )}
            >
              {showCount ? badgeText : null}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Ore popup: #2a1d24 body, header strip, list, action strip */}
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
              <Bell className="size-6 shrink-0 text-mc-50" />
              <span className="min-w-0 flex-[1_0_0] break-words text-base leading-5">Notifications</span>
              <span className="inline-flex shrink-0 items-center gap-[12px]">
                {/* unread count: Ore gold tag (gold = new / active) */}
                {unreadCount > 0 && (
                  <span className="mc-tag mc-tag-gold shrink-0 text-base">
                    {badgeText} new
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

            {/* List: one sunken Ore well (slot inset, Ore scrollbar) holding
                plum rows split by the #352730 divider. Unread rows sit raised
                on the card plum with a gold edge bar and a gold bell; read rows
                stay flat in the well with a muted check. All copy is the 16px
                pixel face: message ivory (read: secondary), time muted. */}
            <div className="p-[8px]">
              <div className="mc-slot max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center gap-[8px] px-[20px] py-[32px] text-center">
                    <Bell className="size-6 text-mc-400" />
                    <p className="text-base leading-5 text-mc-300">No notifications right now</p>
                  </div>
                ) : (
                  <ul className="flex flex-col">
                    {notifications.map((item, index) => {
                      const dateString =
                        typeof item.timestamp === 'string'
                          ? item.timestamp
                          : item.timestamp.toLocaleDateString();

                      return (
                        <motion.li
                          key={item.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className={cn(
                            'flex items-center gap-[12px] py-[10px] pr-[10px] pl-[16px]',
                            index > 0 && 'border-t-2 border-[#352730]',
                            !item.read && 'bg-[#2a1d24] shadow-[inset_4px_0_0_#e1be7b]'
                          )}
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-[10px]">
                            <span
                              aria-hidden="true"
                              className={cn('flex h-5 w-6 shrink-0 items-center justify-center', item.read ? 'text-mc-400' : 'text-mc-gold')}
                            >
                              {item.read ? <Check className="size-6" /> : <Bell className="size-6" />}
                            </span>

                            <div className="min-w-0 flex-1">
                              <p className={cn('break-words text-base leading-5', item.read ? 'text-mc-300' : 'text-mc-50')}>
                                {item.message}
                              </p>
                              <span className="mt-[4px] block text-base leading-5 text-mc-400">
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
                              <Check className="size-6" />
                            </button>
                          )}
                        </motion.li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            {/* Action strip: the panel's primary action, gold */}
            {unreadCount > 0 && onMarkAllAsRead && (
              <div className="mc-popup-actions p-[8px]">
                <button
                  type="button"
                  onClick={onMarkAllAsRead}
                  className="mc-button mc-button-colored flex h-[52px] w-full items-center justify-center gap-[8px] px-[10px] text-base leading-5 whitespace-nowrap"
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
