import React, { useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { SettleModal } = DEMO_COMPONENTS;

export const SettleModalDemo: React.FC = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mc-button h-[52px] min-w-[200px] max-w-full whitespace-nowrap px-3 text-base"
      >
        Open modal
      </button>
      <SettleModal
        open={open}
        onClose={() => setOpen(false)}
        title="Confirm archive"
        description="This will archive the project and notify collaborators."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mc-button mc-button-general h-[52px] min-w-0 flex-1 truncate whitespace-nowrap px-3 text-base"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mc-button mc-button-colored h-[52px] min-w-0 flex-1 truncate whitespace-nowrap px-3 text-base"
            >
              Archive
            </button>
          </>
        }
      />
    </>
  );
};

export default SettleModalDemo;
