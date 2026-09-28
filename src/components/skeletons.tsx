import type { ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';




export function SkeletonStatus({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{STR.common.loading}</span>
      {children}
    </div>
  );
}


export function SkeletonLine({ className }: { className?: string }) {
  return <Skeleton className={cn('h-4 w-full', className)} />;
}


export function SkeletonLines({ count = 3, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className={cn('h-4', index === count - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  );
}


export function SkeletonFigure({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Skeleton className="h-7 w-16" />
      <Skeleton className="h-3 w-24" />
    </div>
  );
}


export function SkeletonFigures({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4', className)}>
      {Array.from({ length: count }, (_, index) => (
        <SkeletonFigure key={index} />
      ))}
    </div>
  );
}


export function SkeletonRows({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface-2 px-3 py-2.5"
        >
          <Skeleton className="h-4 w-2/5" />
          <Skeleton className="h-4 w-14 shrink-0" />
        </div>
      ))}
    </div>
  );
}


export function SkeletonChart({ className }: { className?: string }) {
  return <Skeleton className={cn('h-[120px] w-full', className)} />;
}


export function SkeletonRadar({ className }: { className?: string }) {
  return (
    <Skeleton
      className={cn('mx-auto aspect-square w-full max-w-[300px] rounded-full', className)}
    />
  );
}


export function SkeletonChips({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="h-11 w-32 rounded-md" />
      ))}
    </div>
  );
}


export function SkeletonCard({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4 rounded-lg border border-border bg-surface p-5',
        className,
      )}
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-64 max-w-full" />
      </div>
      <SkeletonLines count={lines} />
    </div>
  );
}


export function SkeletonTiles({ count = 3, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4"
        >
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-20 w-full" />
        </div>
      ))}
    </div>
  );
}
