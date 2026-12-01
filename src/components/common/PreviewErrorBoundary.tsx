import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

export interface PreviewErrorBoundaryProps {
  componentId?: string;
  componentName?: string;
  children: ReactNode;
}

interface PreviewErrorBoundaryState {
  hasError: boolean;
}

export class PreviewErrorBoundary extends Component<
  PreviewErrorBoundaryProps,
  PreviewErrorBoundaryState
> {
  public state: PreviewErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(_: Error): PreviewErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log isolated preview errors for debugging without crashing the host app
    console.warn(
      `[Vantablack UI Preview Error] Failed to render preview for "${this.props.componentId || 'unknown'}":`,
      error,
      errorInfo
    );
  }

  private handleRetry = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    this.setState({ hasError: false });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div
          data-testid="preview-error-fallback"
          className="h-52 w-full flex flex-col items-center justify-center p-4 text-center select-none"
        >
          <div className="mc-slot size-11 flex items-center justify-center text-[#d9a441] mb-3">
            <AlertCircle className="size-6" />
          </div>
          <span className="text-base text-mc-50">
            Preview unavailable
          </span>
          <span className="text-base text-mc-300 mb-3 max-w-[240px] truncate">
            {this.props.componentName || 'Component preview could not be loaded'}
          </span>
          <button
            type="button"
            onClick={this.handleRetry}
            className="mc-button inline-flex h-11 items-center gap-2 px-3 text-base text-mc-50"
            aria-label="Retry loading preview"
          >
            <RotateCcw className="size-6" />
            <span>Retry</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
