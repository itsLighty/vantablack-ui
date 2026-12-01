import React from 'react';
import { useMotionPaused } from '../../lib/motion-pause';

export interface PreviewSkeletonProps {
  componentId?: string;
}

export const PreviewSkeleton: React.FC<PreviewSkeletonProps> = ({ componentId }) => {
  // Common skeleton styles
  // Empty inventory slots while the preview chunk loads.
  // While animations are paused the slots are a static fallback (no pulse).
  const paused = useMotionPaused();
  const pulse = paused ? '' : 'animate-pulse ';
  const shimmer = `${pulse}mc-slot`;
  const shimmerSolid = `${pulse}bg-mc-750`;

  const renderSkeleton = () => {
    switch (componentId) {
      case 'draw-checkbox':
        return (
          <div className="flex items-center gap-3">
            <div className={`w-6 h-6 rounded-none ${shimmer}`} />
            <div className={`h-4 w-24 rounded-none ${shimmerSolid}`} />
          </div>
        );
      case 'lock-input':
        return (
          <div className="flex flex-col gap-2">
            <div className={`h-10 w-64 rounded-none ${shimmer}`} />
          </div>
        );
      case 'origin-dropdown':
        return (
          <div className={`h-10 w-32 rounded-none ${shimmer}`} />
        );
      case 'slide-pagination':
        return (
          <div className="flex gap-2">
            <div className={`w-8 h-8 rounded-none ${shimmer}`} />
            <div className={`w-8 h-8 rounded-none ${shimmer}`} />
            <div className={`w-8 h-8 rounded-none ${shimmer}`} />
            <div className={`w-8 h-8 rounded-none ${shimmer}`} />
          </div>
        );
      case 'unfold-accordion':
        return (
          <div className="flex flex-col gap-2 w-full max-w-60">
            <div className={`h-12 w-full rounded-none ${shimmer}`} />
            <div className={`h-12 w-full rounded-none ${shimmer}`} />
            <div className={`h-12 w-full rounded-none ${shimmer}`} />
          </div>
        );
      case 'liquid-toggle':
        return (
          <div className={`w-14 h-8 rounded-none ${shimmer}`} />
        );
      case 'gooey-menu':
        return (
          <div className={`w-12 h-12 rounded-none ${shimmer}`} />
        );
      case 'pill-navigation':
        return (
          <div className="flex gap-2">
            <div className={`h-8 w-16 rounded-none ${shimmer}`} />
            <div className={`h-8 w-16 rounded-none ${shimmer}`} />
            <div className={`h-8 w-16 rounded-none ${shimmer}`} />
          </div>
        );
      case 'neon-edge-button':
        return (
          <div className={`h-10 w-32 rounded-none ${shimmer}`} />
        );
      // Buttons & Small Toggles
      case 'button':
      case 'magnetic-button':
      case 'split-button':
      case 'liquid-ripple-button':
      case 'typewriter-button':
      case 'rainbow-button':
      case 'morphing-button':
      case 'press-button':
        return (
          <div className={`h-10 w-32 rounded-none ${shimmer}`} />
        );

      // Navigations, Docks & Tabs
      case 'animated-tabs':
      case 'floating-action-dock':
      case 'small-floating-dock':
      case 'glass-navbar':
      case 'hamburger-menu':
      case 'branching-submenu':
        return (
          <div className="flex gap-2 p-2 rounded-none">
            <div className={`w-10 h-10 rounded-none ${shimmer}`} />
            <div className={`w-10 h-10 rounded-none ${shimmer}`} />
            <div className={`w-10 h-10 rounded-none ${shimmer}`} />
          </div>
        );

      // Cards & Big Containers
      case 'card':
      case 'spotlight-card':
      case 'reveal-card':
      case 'peek-card':
      case 'wallet-card':
      case 'wallet-balance':
      case 'money-card':
      case 'stacked-cards':
      case 'story-card':
      case 'pricing':
      case 'faq':
      case 'login':
      case 'sign-up':
      case 'profile-card':
      case 'payment-receipt-printer':
      case 'package-box':
        return (
          <div className="flex flex-col gap-3 w-full max-w-64 p-4 rounded-none border-2 border-mc-700">
            <div className={`h-32 w-full rounded-none ${shimmer}`} />
            <div className={`h-4 w-3/4 rounded-none ${shimmerSolid}`} />
            <div className={`h-4 w-1/2 rounded-none ${shimmerSolid}`} />
          </div>
        );

      // Modals & Dialogs
      case 'morphing-dialog':
      case 'settle-modal':
        return (
          <div className={`w-64 h-48 rounded-none ${shimmer}`} />
        );

      // Inputs & Search
      case 'expandable-search':
      case 'ios-search-bar':
      case 'spotlight-search':
      case 'otp-input':
        return (
          <div className={`h-12 w-64 rounded-none ${shimmer}`} />
        );

      // Toasts & Notifications
      case 'notification-stack':
      case 'undo-toast':
      case 'velocity-toast':
      case 'notification-bell':
        return (
          <div className="flex flex-col gap-2 items-center">
            <div className={`h-14 w-64 rounded-none ${shimmer}`} />
            <div className={`h-14 w-60 rounded-none ${shimmer} opacity-60`} />
          </div>
        );

      // Loaders & Circular Animations
      case 'orbital-loading-ring':
      case 'morphing-shape-loader':
      case 'intro-loader':
      case 'loader':
      case 'circular-orbit':
      case 'thinking-orb':
      case 'speed-warp':
        return (
          <div className={`w-16 h-16 rounded-none ${shimmer}`} />
        );

      // Text & Typography
      case 'text-scramble-decoder':
      case 'glyph-matrix':
      case 'glitch-text':
      case 'scrollvelocitytext':
        return (
          <div className="flex flex-col items-center gap-2">
            <div className={`h-8 w-48 rounded-none ${shimmer}`} />
            <div className={`h-8 w-32 rounded-none ${shimmer}`} />
          </div>
        );

      // Specific Lists & Feeds
      case 'activity-feed':
      case 'ai-agent-activity':
      case 'ai-response':
        return (
          <div className="flex flex-col gap-3 w-full max-w-60">
            <div className="flex gap-3 items-center">
              <div className={`w-8 h-8 rounded-none ${shimmer}`} />
              <div className={`h-4 w-32 rounded-none ${shimmerSolid}`} />
            </div>
            <div className={`h-16 w-full rounded-none ${shimmer}`} />
          </div>
        );
      case 'advanced-data-table':
      case 'smart-comparison':
      case 'metric-hud':
      case 'interactive-timeline':
      case 'expandable-data-row':
        return (
          <div className="flex flex-col gap-2 w-full max-w-70">
            <div className="flex justify-between items-center mb-2">
              <div className={`h-6 w-24 rounded-none ${shimmerSolid}`} />
              <div className={`h-6 w-16 rounded-none ${shimmerSolid}`} />
            </div>
            <div className={`h-8 w-full rounded-none ${shimmer}`} />
            <div className={`h-8 w-full rounded-none ${shimmer}`} />
            <div className={`h-8 w-full rounded-none ${shimmer}`} />
          </div>
        );
      case 'avatar-stack':
        return (
          <div className="flex gap-1">
            <div className={`w-12 h-12 rounded-none ${shimmer}`} />
            <div className={`w-12 h-12 rounded-none ${shimmer}`} />
            <div className={`w-12 h-12 rounded-none ${shimmer}`} />
          </div>
        );
      case 'animated-number':
        return (
          <div className={`h-10 w-24 rounded-none ${shimmer}`} />
        );
      default:
        // Default generic component layout
        return (
          <div className="w-full max-w-55 flex flex-col items-center gap-2.5">
            <div className={`w-16 h-16 rounded-none ${shimmer}`} />
            <div className={`h-4 w-24 rounded-none ${shimmerSolid}`} />
            <div className={`h-4 w-16 rounded-none ${shimmerSolid} opacity-70`} />
          </div>
        );
    }
  };

  return (
    <div
      data-testid="preview-skeleton"
      className="h-52 w-full flex flex-col items-center justify-center p-4 select-none"
      aria-label="Loading component preview..."
      role="status"
    >
      {renderSkeleton()}
    </div>
  );
};
