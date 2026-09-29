import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { FIGURE_CLASS, FIGURE_SIZE } from '@/components/ui/figure';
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


export function SkeletonPageHeader({
  actions = false,
  meta = false,
  compact = false,
  className,
}: {
  
  actions?: boolean;
  
  meta?: boolean;
  
  compact?: boolean;
  className?: string;
}) {
  return (
    <header className={cn('flex flex-wrap items-start justify-between gap-x-6 gap-y-3', className)}>
      <div className="flex min-w-0 flex-col gap-1.5">
        <SkeletonText
          textClass={
            compact
              ? 'text-[17px] leading-tight tracking-[-0.01em]'
              : 'text-[26px] leading-tight tracking-[-0.02em]'
          }
          className="w-64 max-w-full"
        />
        <SkeletonText
          textClass={compact ? 'line-clamp-2 text-[13px]' : 'text-sm'}
          className="w-80 max-w-full"
        />
        {meta ? <SkeletonText textClass="figure text-[13px]" className="w-40" /> : null}
      </div>
      {actions ? <SkeletonButton className="shrink-0" /> : null}
    </header>
  );
}


export function SkeletonText({
  textClass = 'text-sm',
  className,
}: {
  
  textClass?: string;
  
  className?: string;
}) {
  return (
    <Skeleton className={cn('h-auto', className)}>
      <span className={cn(textClass, 'invisible')} aria-hidden="true">
        {STR.common.loading}
      </span>
    </Skeleton>
  );
}


export function SkeletonLine({ className }: { className?: string }) {
  return <SkeletonText className={cn('w-full', className)} />;
}


export function SkeletonLines({ count = 3, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: count }, (_, index) => (
        <SkeletonLine key={index} className={index === count - 1 ? 'w-2/3' : undefined} />
      ))}
    </div>
  );
}


export function SkeletonFigure({
  size = 'md',
  className,
}: {
  size?: keyof typeof FIGURE_SIZE;
  className?: string;
}) {
  return (
    <div className={cn(FIGURE_CLASS.box, className)}>
      <SkeletonText textClass={cn(FIGURE_CLASS.value, FIGURE_SIZE[size])} className="w-16" />
      <SkeletonText textClass={FIGURE_CLASS.label} className="w-24" />
    </div>
  );
}


export function SkeletonFigures({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('grid', className)}>
      {Array.from({ length: count }, (_, index) => (
        <SkeletonFigure key={index} />
      ))}
    </div>
  );
}


export function SkeletonChart({ className }: { className?: string }) {
  return <Skeleton data-shape="chart" className={cn('aspect-[320/120] w-full', className)} />;
}


export function SkeletonRadar({ className }: { className?: string }) {
  return (
    <Skeleton
      data-shape="radar"
      className={cn('mx-auto aspect-square w-full max-w-[300px] rounded-full', className)}
    />
  );
}


export function SkeletonMeter({
  showValue = true,
  className,
}: {
  showValue?: boolean;
  className?: string;
}) {
  return (
    <div data-shape="meter" className={cn('flex items-center gap-3', className)}>
      <Skeleton className="h-1.5 flex-1 rounded-full" />
      {showValue ? <Skeleton className="h-3.5 w-9 shrink-0" /> : null}
    </div>
  );
}


export function SkeletonIconButton({
  shape = 'square',
  className,
}: {
  shape?: 'square' | 'text';
  className?: string;
}) {
  return (
    <Skeleton
      className={cn(shape === 'square' ? 'size-8 rounded-md' : 'h-8 w-28 rounded-md', className)}
    />
  );
}


const BUTTON_SIZE = { sm: 'h-8', default: 'h-10', lg: 'h-11' } as const;


export function SkeletonButton({
  className,
  size = 'sm',
}: {
  className?: string;
  size?: keyof typeof BUTTON_SIZE;
}) {
  return <Skeleton className={cn(BUTTON_SIZE[size], 'w-32 rounded-md', className)} />;
}


export function SkeletonChips({
  count = 4,
  className,
  itemClass = 'min-h-11 w-32 rounded-md',
}: {
  count?: number;
  className?: string;
  itemClass?: string;
}) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className={itemClass} />
      ))}
    </div>
  );
}


export function SkeletonVideo({ className }: { className?: string }) {
  return (
    <div
      data-shape="video"
      className={cn(
        'aspect-video w-full overflow-hidden rounded-md border border-border bg-surface-3',
        className,
      )}
    />
  );
}


export function SkeletonCard({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
        <SkeletonText textClass="text-[13px]" className="w-64 max-w-full" />
      </CardHeader>
      <CardContent>
        <SkeletonLines count={lines} />
      </CardContent>
    </Card>
  );
}


export function SkeletonPositionTiles({
  count = 6,
  className,
  action = false,
  badge = false,
}: {
  count?: number;
  className?: string;
  action?: boolean;
  badge?: boolean;
}) {
  return (
    <ul className={cn('grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4', className)}>
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="min-w-0">
          <Card className="relative overflow-hidden">
            <Skeleton className="aspect-square w-full rounded-none" />
            {badge ? <Skeleton className="absolute top-2 left-2 h-6 w-8 rounded-md" /> : null}
            {action ? <Skeleton className="absolute top-2 right-2 size-8 rounded-md" /> : null}
            <div className="flex min-w-0 flex-col gap-2 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Skeleton className="h-5 w-24 rounded-md" />
              </div>
              <SkeletonText textClass="text-[15px] leading-tight" className="w-3/4" />
              <SkeletonText textClass="text-[13px]" className="w-1/2" />
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}


export function SkeletonTiles({
  count = 3,
  className,
  band = false,
}: {
  count?: number;
  className?: string;
  
  band?: boolean;
}) {
  return (
    <ul className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="min-w-0">
          <Card className={cn('flex flex-col', band && 'overflow-hidden')}>
            {band ? (
              <Skeleton className="aspect-video w-full rounded-none border-b border-border bg-surface-2" />
            ) : null}
            <CardHeader>
              
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <SkeletonText textClass="text-[13px]" className="w-20" />
              </div>
              <SkeletonText textClass="text-[15px] leading-tight" className="mt-2 w-3/4" />
              <SkeletonText textClass="text-[13px]" className="w-full" />
            </CardHeader>
            <CardContent className="mt-auto flex flex-col gap-3">
              <SkeletonText textClass="text-[13px]" className="w-2/3" />
              <div className="flex flex-col gap-1.5">
                <SkeletonText textClass="text-[13px]" className="w-24" />
                <SkeletonMeter />
              </div>
              <SkeletonButton className="w-full" />
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
