import { Component, type ErrorInfo, type ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

interface ErrorBoundaryProps {
  children: ReactNode;
  
  compact?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
}


function ErrorFallback({ onReload, compact }: { onReload: () => void; compact: boolean }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4 px-6 text-center',
        compact ? 'py-16' : 'min-h-dvh',
      )}
    >
      <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em]">
        {STR.errorBoundary.title}
      </h1>
      <p className="max-w-md text-[17px] text-ink-2">{STR.errorBoundary.text}</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onReload}
          className={cn(buttonVariants({ variant: 'default' }))}
        >
          {STR.errorBoundary.reload}
        </button>
        
        <a href={ROUTES.home} className={cn(buttonVariants({ variant: 'ghost' }))}>
          {STR.common.backHome}
        </a>
      </div>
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
      return <ErrorFallback onReload={this.handleReload} compact={this.props.compact ?? false} />;
    }
    return this.props.children;
  }
}
