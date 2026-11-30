import React, { useState } from 'react';
import type { DragConfirmActionType } from '../../../ui/DragToConfirm';
import type { DragConfirmSize } from '../../../ui/DragToConfirm';
import { DEMO_COMPONENTS } from '../demo-registry';
const { DragToConfirm } = DEMO_COMPONENTS;

export const DragToConfirmShowcase: React.FC = () => {
  const [actionType, setActionType] = useState<DragConfirmActionType>('delete');
  const [size, setSize] = useState<DragConfirmSize>('md');
  const [statusText, setStatusText] = useState<string | null>(null);
  const [key, setKey] = useState(0);

  const presets: Record<
    DragConfirmActionType,
    { label: string; confirmedLabel: string; title: string; desc: string }
  > = {
    delete: {
      title: 'Destructive Action',
      label: 'Slide to delete database →',
      confirmedLabel: 'Database Deleted',
      desc: 'Protects critical databases with explicit drag confirmation',
    },
    confirm: {
      title: 'Deployment Release',
      label: 'Slide to confirm release →',
      confirmedLabel: 'Production Deployed',
      desc: 'High-stakes multi-region deployments with spring tactile slider',
    },
    unlock: {
      title: 'Access Security',
      label: 'Slide to unlock vault →',
      confirmedLabel: 'Vault Unlocked',
      desc: 'Safeguards privileged API credentials and hardware tokens',
    },
    archive: {
      title: 'Archive Project',
      label: 'Slide to archive project →',
      confirmedLabel: 'Project Archived',
      desc: 'Bulk state transitions with elastic snapback resistance',
    },
    submit: {
      title: 'Transfer Funds',
      label: 'Slide to transfer funds →',
      confirmedLabel: 'Transfer Completed',
      desc: 'Financial payments and irrevocable wire settlements',
    },
    continue: {
      title: 'Proceed Step',
      label: 'Slide to continue →',
      confirmedLabel: 'Step Completed',
      desc: 'Multi-step provisioning wizards and deployment checks',
    },
  };

  const currentPreset = presets[actionType] || presets.delete;

  const ACTIONS = ['delete', 'confirm', 'unlock', 'archive', 'submit'] as const;
  const SIZES = ['sm', 'md', 'lg'] as const;

  return (
    <div className="w-full max-w-lg mx-auto py-6 sm:py-8 space-y-[20px]">
      {/* Controls: Ore selectable buttons (current = green, sunk) */}
      <div className="space-y-[12px]">
        <div className="space-y-[4px]">
          <p className="text-base text-[#ffffff]">Action</p>
          <div role="radiogroup" aria-label="Action" className="flex flex-wrap">
            {ACTIONS.map((a, i) => (
              <button
                key={a}
                type="button"
                role="radio"
                aria-checked={actionType === a}
                onClick={() => {
                  setActionType(a);
                  setStatusText(null);
                  setKey((k) => k + 1);
                }}
                className={`mc-button mc-selectable px-[12px] text-base capitalize ${i > 0 ? '-ml-[2px]' : ''} ${
                  actionType === a ? 'mc-button-current' : 'mc-button-general'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-[4px]">
          <p className="text-base text-[#ffffff]">Handle</p>
          <div role="radiogroup" aria-label="Handle size" className="flex">
            {SIZES.map((sz, i) => (
              <button
                key={sz}
                type="button"
                role="radio"
                aria-checked={size === sz}
                onClick={() => {
                  setSize(sz);
                  setKey((k) => k + 1);
                }}
                className={`mc-button mc-selectable min-w-[52px] px-[12px] text-base ${i > 0 ? '-ml-[2px]' : ''} ${
                  size === sz ? 'mc-button-current' : 'mc-button-general'
                }`}
              >
                {sz.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Ore popup: header strip, body, action strip */}
      <div className="mc-popup-frame">
        <h3 className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] text-base">
          {currentPreset.title}
        </h3>
        <div className="mc-popup-body flex flex-col items-center gap-[16px]">
          <div className="w-full max-w-sm flex justify-center">
            <DragToConfirm
              key={`${actionType}-${size}-${key}`}
              actionType={actionType}
              size={size}
              label={currentPreset.label}
              confirmedLabel={currentPreset.confirmedLabel}
              onConfirm={() => {
                setStatusText(`Confirmed: ${currentPreset.title}`);
              }}
              onReset={() => {
                setStatusText(null);
              }}
            />
          </div>

          <p className="text-center text-base text-[#b1b2b5]">
            {statusText ? (
              <span className="text-[#9ddf77]">{statusText}</span>
            ) : (
              <span>Drag the slider or press Enter / Space</span>
            )}
          </p>
        </div>
        <div className="mc-popup-actions flex items-center justify-between gap-3 px-[12px] py-[8px] text-base">
          <span className="min-w-0 text-[#e3e3e5]">{currentPreset.desc}</span>
          <button
            type="button"
            onClick={() => {
              setStatusText(null);
              setKey((k) => k + 1);
            }}
            className="mc-button mc-button-general h-[44px] shrink-0 px-[12px] text-base"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default DragToConfirmShowcase;
