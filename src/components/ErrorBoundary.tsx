import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#090B0E] text-[#F5F3EF] flex items-center justify-center p-6">
          <div className="max-w-md w-full border border-white/10 bg-[#12161C] rounded-2xl p-8">
            <p className="text-xs tracking-wide text-[#E85D3F] mb-2">
              Something went wrong
            </p>
            <h1 className="font-display text-2xl font-semibold mb-3">
              Unable to render this view
            </h1>
            <p className="text-sm text-[#A3A8B2] leading-relaxed mb-6 break-words">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium bg-[#E85D3F] text-white rounded-lg hover:bg-[#d54e31] transition-colors cursor-pointer"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
