import React, { useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { Stepper, StepPanels } = DEMO_COMPONENTS;

export const StepperDemo: React.FC = () => {
  const [step, setStep] = useState(0);
  const [orientation, setOrientation] = useState<'horizontal' | 'vertical'>('horizontal');

  const steps = [
    { title: 'Account', description: 'Personal info' },
    { title: 'Team', description: 'Name project' },
    { title: 'Invite', description: 'Add team' },
    { title: 'Launch', description: 'Done' },
  ];

  return (
    <div className="flex flex-col items-center justify-center gap-5 p-2 sm:p-4 w-full max-w-3xl">
      {/* Ore segmented choice (current = sunk green) */}
      <div className="flex flex-col items-center gap-2">
        <span className="text-base leading-5 text-mc-300">Orientation</span>
        <div role="radiogroup" aria-label="Orientation" className="flex">
          {(['horizontal', 'vertical'] as const).map((o, i) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={orientation === o}
              onClick={() => setOrientation(o)}
              className={`mc-button mc-selectable w-[140px] px-[10px] text-base leading-5 ${i > 0 ? '-ml-[2px]' : ''} ${orientation === o ? 'mc-button-current' : 'mc-button-general'}`}
            >
              {o === 'horizontal' ? 'Horizontal' : 'Vertical'}
            </button>
          ))}
        </div>
      </div>

      {/* Ore popup: header strip + body + action strip */}
      <div className="mc-popup-frame w-full flex flex-col">
        <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px]">
          <span className="truncate text-base leading-5 text-mc-50">Create workspace</span>
        </div>

        <div className="mc-popup-body flex flex-col gap-6">
          <Stepper
            steps={steps}
            current={step}
            onStepChange={setStep}
            orientation={orientation}
          />

          <div className="mc-slot p-5 min-h-[140px] flex items-center justify-center text-center">
            <StepPanels current={step} className="w-full">
              <div className="flex flex-col gap-2 text-base leading-5">
                <h4 className="text-mc-50">Step 1: Your Account</h4>
                <p className="text-mc-300">Configure your profile details and preferences.</p>
              </div>
              <div className="flex flex-col gap-2 text-base leading-5">
                <h4 className="text-mc-50">Step 2: Team Setup</h4>
                <p className="text-mc-300">Name your workspace and pick a region.</p>
              </div>
              <div className="flex flex-col gap-2 text-base leading-5">
                <h4 className="text-mc-50">Step 3: Invite Team Members</h4>
                <p className="text-mc-300">Send email invitations to colleagues (optional).</p>
              </div>
              <div className="flex flex-col gap-2 text-base leading-5">
                <h4 className="text-mc-green">All Done!</h4>
                <p className="text-mc-300">Your workspace is ready to go.</p>
              </div>
            </StepPanels>
          </div>
        </div>

        <div className="mc-popup-actions flex items-center gap-3 p-3">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => s - 1)}
            className="mc-button mc-button-general h-[52px] flex-1 min-w-0 px-[10px] text-base leading-5 whitespace-nowrap truncate"
          >
            Back
          </button>
          <button
            type="button"
            disabled={step === steps.length - 1}
            onClick={() => setStep((s) => s + 1)}
            className="mc-button mc-button-colored h-[52px] flex-1 min-w-0 px-[10px] text-base leading-5 whitespace-nowrap truncate"
          >
            {step === steps.length - 2 ? 'Finish' : 'Next Step'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StepperDemo;
