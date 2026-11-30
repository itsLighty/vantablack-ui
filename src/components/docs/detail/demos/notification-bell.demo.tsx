import React, { useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { NotificationBell } = DEMO_COMPONENTS;

export const NotificationBellShowcase: React.FC = () => {
  const [notifications, setNotifications] = useState([
    { id: '1', message: 'Edge worker deployed to global clusters.', timestamp: 'Just now', read: false },
    { id: '2', message: 'Memory consumption decreased by 14.8%.', timestamp: '12m ago', read: false },
    { id: '3', message: 'Database backup verified successfully.', timestamp: '1h ago', read: true },
  ]);

  const addNotification = () => {
    const newId = String(Date.now());
    setNotifications((prev) => [
      { id: newId, message: `New telemetry event emitted (#${newId.slice(-4)})`, timestamp: 'Just now', read: false },
      ...prev,
    ]);
  };

  const handleMarkRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="flex w-full flex-col items-center justify-start px-2 pt-8 pb-[460px] sm:pt-12">
      <div className="relative flex w-full max-w-sm flex-col items-center gap-[16px] p-4">
        <button
          type="button"
          onClick={addNotification}
          className="mc-button h-[52px] w-[300px] max-w-full truncate px-[10px] text-base leading-[20px] text-mc-50 whitespace-nowrap"
        >
          Trigger Alert
        </button>
        <NotificationBell
          notifications={notifications}
          onMarkAsRead={handleMarkRead}
          onMarkAllAsRead={handleMarkAllRead}
        />
      </div>
    </div>
  );
};

export default NotificationBellShowcase;
