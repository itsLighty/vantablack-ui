import React from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetBody, SheetFooter, SheetClose } = DEMO_COMPONENTS;

export const SheetDemo: React.FC = () => (
  <Sheet>
    <SheetTrigger className="mc-button h-[52px] min-w-[200px] max-w-full whitespace-nowrap px-3 text-base">
      Open sheet
    </SheetTrigger>
    <SheetContent side="right">
      <SheetHeader>
        <SheetTitle>Edit profile</SheetTitle>
        <SheetDescription>
          Make changes, then save. Drag the sheet right — or swipe on touch — to dismiss.
        </SheetDescription>
      </SheetHeader>
      <SheetBody>
        <div className="space-y-5">
          <label className="block space-y-2 text-base leading-5 text-mc-300">
            <span className="block">Name</span>
            <input
              defaultValue="Suraj Maurya"
              className="mc-field h-[46px] w-full px-3 text-base text-mc-50 outline-none"
            />
          </label>
          <label className="block space-y-2 text-base leading-5 text-mc-300">
            <span className="block">Email</span>
            <input
              defaultValue="suraj@vantablack4.com"
              className="mc-field h-[46px] w-full px-3 text-base text-mc-50 outline-none"
            />
          </label>
          <label className="block space-y-2 text-base leading-5 text-mc-300">
            <span className="block">Bio</span>
            <textarea
              rows={3}
              defaultValue="Building tactile, micro-animated React components."
              className="mc-field w-full resize-none px-3 py-[6px] text-base leading-5 text-mc-50 outline-none"
            />
          </label>
        </div>
      </SheetBody>
      <SheetFooter>
        <SheetClose className="mc-button mc-button-general h-[52px] min-w-0 flex-1 whitespace-nowrap px-3 text-base">
          Cancel
        </SheetClose>
        <SheetClose className="mc-button mc-button-colored h-[52px] min-w-0 flex-1 whitespace-nowrap px-3 text-base">
          Save
        </SheetClose>
      </SheetFooter>
    </SheetContent>
  </Sheet>
);

export default SheetDemo;
