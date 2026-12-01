import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { reportClientError } from '../lib/error-reporting';
import { flushTracwellEvents } from '../lib/tracwell-client';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

const CHUNK_RELOAD_KEY = 'vantablack-ui-chunk-reload-at';

function isChunkLoadError(error: Error | null): boolean {
  return /(?:failed to fetch dynamically imported module|importing a module script failed|loading (?:css )?chunk|chunkloaderror)/i.test(error?.message ?? '');
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary] Uncaught application error:', error, info.componentStack);
    reportClientError(error, 'react-error-boundary', info.componentStack || undefined);

    if (isChunkLoadError(error)) {
      try {
        const lastReloadAt = Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY));
        if (!lastReloadAt || Date.now() - lastReloadAt > 60_000) {
          window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
          const flushTimeout = new Promise<void>((resolve) => window.setTimeout(resolve, 1_000));
          void Promise.race([flushTracwellEvents(), flushTimeout]).finally(() => window.location.reload());
        }
      } catch {
        // Storage may be unavailable; leave the recovery action to the user.
      }
    }
  }

  private handleReset = () => {
    if (isChunkLoadError(this.state.error)) {
      window.location.reload();
      return;
    }

    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Ore popup: header strip with the centred title, 20px body, action
      // strip with one green CTA and a stone secondary button.
      return (
        <div
          role="alert"
          className="flex min-h-dvh w-full items-center justify-center bg-[var(--bg)] p-4 font-sans text-mc-50"
        >
          <div className="flex w-full max-w-[480px] flex-col bg-mc-750 shadow-[0_0_0_2px_#120c10]">
            <div className="mc-popup-header flex min-h-[47px] items-center justify-center gap-3 px-[14px]">
              <AlertTriangle className="size-6 shrink-0 text-[#d9a441]" aria-hidden="true" />
              <h1 className="text-base font-normal text-mc-50">Something went wrong</h1>
            </div>

            <div className="flex flex-col gap-4 p-5 text-center">
              <p className="text-base text-mc-300">
                An unexpected error occurred while rendering this page. You can try refreshing the view or return home.
              </p>

              {/* Development Error Details */}
              {Boolean(import.meta.env?.DEV) && this.state.error && (
                <pre className="mc-field w-full whitespace-pre-wrap break-words px-3 py-3 text-left text-base text-mc-red">
                  {this.state.error.message}
                </pre>
              )}
            </div>

            <div className="mc-popup-actions grid grid-cols-2 gap-2 p-2">
              <button
                type="button"
                onClick={this.handleReset}
                className="mc-button mc-button-colored inline-flex h-[52px] items-center justify-center whitespace-nowrap px-[10px] text-base text-mc-50"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={() => (window.location.href = '/')}
                className="mc-button mc-button-general inline-flex h-[52px] items-center justify-center whitespace-nowrap px-[10px] text-base"
              >
                Go home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
