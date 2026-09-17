import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';


export function SectionHead({
  title,
  note,
  action,
  className,
}: {
  title: string;
  note?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-x-4 gap-y-2', className)}>
      <div className="flex min-w-0 items-baseline gap-2">
        <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        {note ? <p className="truncate text-[13px] text-ink-3">{note}</p> : null}
      </div>
      {action}
    </div>
  );
}
