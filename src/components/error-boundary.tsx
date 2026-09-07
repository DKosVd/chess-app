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
      <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
        {STR.errorBoundary.kicker}
      </p>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {STR.errorBoundary.title}
      </h1>
      <p className="max-w-md text-sm text-ink-muted">{STR.errorBoundary.text}</p>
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
