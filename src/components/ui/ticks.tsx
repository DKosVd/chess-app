import { cn } from '@/lib/cn';


export function Ticks({
  total,
  filled,
  className,
}: {
  total: number;
  filled: number;
  className?: string;
}) {
  if (total < 1) return null;

  return (
    <span aria-hidden="true" className={cn('flex items-end gap-[3px]', className)}>
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={cn('h-3.5 w-[4px]', index < filled ? 'bg-ink' : 'bg-rule')} />
      ))}
    </span>
  );
}
