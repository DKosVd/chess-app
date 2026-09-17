import { Component, type ErrorInfo, type ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}


function ErrorFallback({ onReload }: { onReload: () => void }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em]">
        {STR.errorBoundary.title}
      </h1>
      <p className="max-w-md text-sm text-ink-2">{STR.errorBoundary.text}</p>
      <button
        type="button"
        onClick={onReload}
        className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
      >
        {STR.errorBoundary.reload}
      </button>
    </div>
  );
}


export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    
    if (import.meta.env.DEV) {
      console.error('[ErrorBoundary]', error, info.componentStack);
    }
  }

  private handleReload = (): void => {
    
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return <ErrorFallback onReload={this.handleReload} />;
    }
    return this.props.children;
  }
}
