import { cn } from '@/lib/cn';


export function Meter({
  percent,
  label,
  showValue = true,
  className,
}: {
  
  percent: number;
  
  label: string;
  
  showValue?: boolean;
  className?: string;
}) {
  const safe = Number.isFinite(percent) ? Math.round(percent) : 0;
  const clamped = Math.min(100, Math.max(0, safe));

  
  return (
    <div data-shape="meter" className={cn('flex items-center gap-3', className)}>
      <span
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3"
      >
        <span className="block h-full rounded-full bg-accent" style={{ width: `${clamped}%` }} />
      </span>
      {showValue ? (
        <span className="figure w-9 shrink-0 text-right text-[13px] text-ink-2">{clamped}%</span>
      ) : null}
    </div>
  );
}
