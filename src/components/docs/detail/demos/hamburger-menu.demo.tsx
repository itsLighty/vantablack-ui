import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DEMO_COMPONENTS } from '../demo-registry';
const { HamburgerMenu } = DEMO_COMPONENTS;

const LINKS = ['Play', 'Marketplace', 'Settings'];

export const HamburgerMenuShowcase: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="py-12 px-4 flex flex-col items-center justify-center gap-4">
      {/* Ore popup: header strip with the menu button and a centred title,
          joined OreMenuButton rows below (flush, 1-unit overlap) */}
      <div className="mc-popup-frame w-full max-w-[320px]">
        <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] py-0 pl-[14px] pr-[14px]">
          <HamburgerMenu isOpen={isOpen} onChange={setIsOpen} size={24} className="!size-11 shrink-0" />
          <span className="min-w-0 flex-[1_0_0] truncate text-center text-base leading-5 text-mc-50">Menu</span>
        </div>
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.nav
              aria-label="Demo menu"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className="overflow-hidden"
            >
              <div className="flex flex-col">
                {LINKS.map((label) => (
                  <button
                    key={label}
                    type="button"
                    className="mc-menu-row flex min-h-[52px] items-center gap-[12px] px-[14px] py-[12px] text-left text-base leading-5"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
        <p className="p-[20px] text-center text-base leading-5 text-mc-300">
          Click to morph: {isOpen ? 'Open' : 'Closed'}
        </p>
      </div>
    </div>
  );
};

export default HamburgerMenuShowcase;
