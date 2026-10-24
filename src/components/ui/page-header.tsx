import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';


export function PageHeader({
  title,
  description,
  meta,
  metaClassName,
  badge,
  actions,
  compact = false,
  className,
}: {
  title: string;
  description?: string;
  
  meta?: string;
  
  metaClassName?: string;
  
  badge?: ReactNode;
  
  actions?: ReactNode;
  
  compact?: boolean;
  className?: string;
}) {
  return (
    <header className={cn('flex flex-wrap items-start justify-between gap-x-6 gap-y-3', className)}>
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
          <h1
            className={cn(
              'leading-tight font-semibold text-ink',
              compact ? 'text-[17px] tracking-[-0.01em]' : 'text-[26px] tracking-[-0.02em]',
            )}
          >
            {title}
          </h1>
          {badge ? <div className="shrink-0">{badge}</div> : null}
        </div>
        {description ? (
          <p
            className={cn(
              'text-ink-2',
              compact ? 'line-clamp-2 text-[13px] text-ink-3' : 'max-w-[68ch] text-sm',
            )}
          >
            {description}
          </p>
        ) : null}
        {meta ? <p className={cn('figure text-[15px] text-ink-2', metaClassName)}>{meta}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}
