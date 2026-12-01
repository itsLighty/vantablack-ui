'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  content?: React.ReactNode;
  badge?: string | number;
}

export interface AnimatedTabsProps {
  tabs: TabItem[];
  defaultTab?: string;
  activeTab?: string;
  onChange?: (tabId: string) => void;
  className?: string;
  tabsContainerClassName?: string;
  renderContent?: boolean;
  layoutId?: string;
  variant?: 'default' | 'glass' | 'pill';
}

export const AnimatedTabs: React.FC<AnimatedTabsProps> = ({
  tabs,
  defaultTab,
  activeTab: controlledActiveTab,
  onChange,
  className,
  tabsContainerClassName,
  renderContent = true,
  layoutId: customLayoutId,
  variant = 'default',
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState<string>(defaultTab || tabs[0]?.id || '');
  const activeTab = controlledActiveTab !== undefined ? controlledActiveTab : internalActiveTab;
  const uniqueId = React.useId();
  const indicatorLayoutId = customLayoutId || `active-tab-indicator-${uniqueId}`;

  React.useEffect(() => {
    if (defaultTab && controlledActiveTab === undefined) {
      setInternalActiveTab(defaultTab);
    }
  }, [defaultTab, controlledActiveTab]);

  const handleTabClick = (tabId: string) => {
    if (controlledActiveTab === undefined) {
      setInternalActiveTab(tabId);
    }
    onChange?.(tabId);
  };

  const currentTabObj = tabs.find((t) => t.id === activeTab);
  // Minecraft has one tab style; the variants keep their prop but share it.
  const isGlass = variant === 'glass' || variant === 'pill';

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {/* Ore horizontal navbar: dark 54px tabs joined at one unit (-2px).
          The selected tab IS the sunk mc-tab-selected face (#2a1d24); only
          Ore's 26×1-unit white line slides between tabs (layoutId scoped per
          instance with useId). White text throughout. */}
      <div className="flex flex-col">
        <div
          role="tablist"
          data-variant={isGlass ? 'glass' : 'default'}
          className={cn(
            'flex max-w-full items-end self-start overflow-x-auto p-[2px] select-none',
            tabsContainerClassName
          )}
        >
          {tabs.map((tab, i) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabClick(tab.id)}
                // the sliding line replaces the tab's own static line
                style={isActive ? ({ '--ore-v-ind': 'transparent' } as React.CSSProperties) : undefined}
                className={cn(
                  'mc-tab relative flex h-[54px] shrink-0 cursor-pointer items-center gap-2 px-4 text-base font-normal whitespace-nowrap text-mc-50 select-none focus-visible:z-10',
                  // adjacent outlines fuse into one divider
                  i > 0 && '-ml-[2px]',
                  isActive && 'mc-tab-selected z-[1]'
                )}
              >
                {isActive && (
                  <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center">
                    <motion.span
                      layoutId={indicatorLayoutId}
                      className="block h-[2px] w-[52px] max-w-[calc(100%-16px)] bg-[#e1be7b]"
                      transition={motionTransitions.springMorph}
                    />
                  </span>
                )}
                <span className="flex items-center gap-2">
                  {tab.icon && <span className="grid size-6 place-items-center [&>svg]:size-6">{tab.icon}</span>}
                  {tab.label}
                  {tab.badge ? (
                    // Ore tag (dark): #2a1d24, white text, 30px
                    <span className="mc-tag mc-tag-dark">
                      {tab.badge}
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mc-separator-top" aria-hidden="true" />
      </div>

      {renderContent && (
        <div className="relative min-h-[60px]">
          <AnimatePresence mode="wait">
            {currentTabObj?.content && (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={motionTransitions.springGentle}
                className="text-base text-mc-50"
              >
                {currentTabObj.content}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
