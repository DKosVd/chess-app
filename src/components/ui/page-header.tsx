import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';


export function PageHeader({
  title,
  description,
  meta,
  actions,
  className,
}: {
  title: string;
  description?: string;
  
  meta?: string;
  
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn('flex flex-wrap items-start justify-between gap-x-6 gap-y-3', className)}>
      <div className="flex min-w-0 flex-col gap-1.5">
        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {title}
        </h1>
        {description ? <p className="max-w-[68ch] text-sm text-ink-2">{description}</p> : null}
        {meta ? <p className="figure text-[13px] text-ink-3">{meta}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}
