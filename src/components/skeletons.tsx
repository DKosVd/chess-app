import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { FIGURE_CLASS, FIGURE_SIZE } from '@/components/ui/figure';
import { DIVIDER_ROW, LIST_ROW, LIST_ROW_WRAP } from '@/components/ui/list-row';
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
        Загрузка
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


export function SkeletonRows({
  rows = 4,
  wrap = false,
  divider = false,
  className,
}: {
  rows?: number;
  
  wrap?: boolean;
  
  divider?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col', divider ? undefined : 'gap-2', className)}>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={divider ? DIVIDER_ROW : wrap ? LIST_ROW_WRAP : LIST_ROW}>
          <SkeletonText className="w-2/5" />
          <SkeletonText className="w-14 shrink-0" />
        </div>
      ))}
    </div>
  );
}


export function SkeletonChart({ className }: { className?: string }) {
  return <Skeleton className={cn('aspect-[320/120] w-full', className)} />;
}


export function SkeletonRadar({ className }: { className?: string }) {
  return (
    <Skeleton
      className={cn('mx-auto aspect-square w-full max-w-[300px] rounded-full', className)}
    />
  );
}


export function SkeletonButton({ className }: { className?: string }) {
  return <Skeleton className={cn('h-8 w-32 rounded-md', className)} />;
}


export function SkeletonChips({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="min-h-11 w-32 rounded-md" />
      ))}
    </div>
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


export function SkeletonTiles({ count = 3, className }: { count?: number; className?: string }) {
  return (
    <ul className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="min-w-0">
          <Card className="flex flex-col">
            <CardHeader>
              <Skeleton className="h-5 w-20 rounded-full" />
              <SkeletonText textClass="text-[15px]" className="w-3/4" />
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Skeleton className="h-20 w-full" />
              <SkeletonLines count={2} />
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
