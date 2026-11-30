import React, { useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { Alert, AlertTitle, AlertDescription } = DEMO_COMPONENTS;

export const AlertDemo: React.FC = () => {
  const [alerts, setAlerts] = useState({
    success: true,
    warning: true,
    danger: true,
  });

  const resetAll = () => setAlerts({ success: true, warning: true, danger: true });

  return (
    <div className="flex w-full max-w-xl flex-col items-stretch justify-center gap-5 p-4 text-left">
      <div className="flex w-full flex-col gap-2">
        {alerts.success && (
          <Alert tone="success" dismissible onDismiss={() => setAlerts((a) => ({ ...a, success: false }))}>
            <AlertTitle>Operation successful</AlertTitle>
            <AlertDescription>Your components have been deployed cleanly to production.</AlertDescription>
          </Alert>
        )}

        {alerts.warning && (
          <Alert
            tone="warning"
            dismissible
            action={
              <button
                type="button"
                className="mc-button h-[44px] whitespace-nowrap px-3 text-base"
              >
                Review
              </button>
            }
            onDismiss={() => setAlerts((a) => ({ ...a, warning: false }))}
          >
            <AlertTitle>Subscription renewing soon</AlertTitle>
            <AlertDescription>Your team plan will automatically renew in 3 days.</AlertDescription>
          </Alert>
        )}

        {alerts.danger && (
          <Alert tone="danger" dismissible onDismiss={() => setAlerts((a) => ({ ...a, danger: false }))}>
            <AlertTitle>Payment failed</AlertTitle>
            <AlertDescription>Your card was declined. Content collapses smoothly when dismissed.</AlertDescription>
          </Alert>
        )}
      </div>

      {(!alerts.success || !alerts.warning || !alerts.danger) && (
        <button
          type="button"
          onClick={resetAll}
          className="mc-button mc-button-general h-[52px] w-[300px] max-w-full self-center whitespace-nowrap px-[10px] text-base"
        >
          Reset dismissed alerts
        </button>
      )}
    </div>
  );
};

export default AlertDemo;
