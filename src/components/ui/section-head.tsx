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
    <div
      className={cn(
        'flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t-2 border-rule-strong pt-2 pb-2',
        className,
      )}
    >
      <h2 className="plate text-[0.8125rem] font-bold text-ink-3">{title}</h2>
      {note ? <p className="book text-[0.8125rem] text-ink-2">{note}</p> : null}
      {action}
    </div>
  );
}
