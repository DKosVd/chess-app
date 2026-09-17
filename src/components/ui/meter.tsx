import { cn } from '@/lib/cn';


export function Meter({
  percent,
  label,
  className,
}: {
  
  percent: number;
  
  label: string;
  className?: string;
}) {
  const safe = Number.isFinite(percent) ? Math.round(percent) : 0;
  const clamped = Math.min(100, Math.max(0, safe));

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className="h-[3px] flex-1 bg-rule"
      >
        <span className="block h-full bg-ink" style={{ width: `${clamped}%` }} />
      </span>
      <span className="figure text-[0.8125rem] text-ink-2">{clamped}%</span>
    </div>
  );
}
