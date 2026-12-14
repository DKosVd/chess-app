import { cn } from '@/lib/cn';


export function Meter({
  percent,
  label,
  showValue = true,
  tone = 'surface',
  size = 'sm',
  className,
}: {
  
  percent: number;
  
  label: string;
  
  showValue?: boolean;
  
  tone?: 'surface' | 'on-accent';
  
  size?: 'sm' | 'md';
  className?: string;
}) {
  const safe = Number.isFinite(percent) ? Math.round(percent) : 0;
  const clamped = Math.min(100, Math.max(0, safe));
  const onAccent = tone === 'on-accent';

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className={cn(
          'flex-1 overflow-hidden rounded-full',
          size === 'md' ? 'h-2.5' : 'h-1.5',
          onAccent ? 'bg-accent-ink-2/30' : 'bg-surface-3',
        )}
      >
        <span
          className={cn('block h-full rounded-full', onAccent ? 'bg-accent-ink' : 'bg-accent')}
          style={{ width: `${clamped}%` }}
        />
      </span>
      {showValue ? (
        <span
          className={cn(
            'figure w-9 shrink-0 text-right text-[15px]',
            onAccent ? 'text-accent-ink-2' : 'text-ink-2',
          )}
        >
          {clamped}%
        </span>
      ) : null}
    </div>
  );
}
