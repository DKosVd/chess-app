import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { fill } from '@/features/gamification/utils/format';


export function ThresholdBar({
  weightDone,
  threshold,
  className,
}: {
  weightDone: number;
  threshold: number;
  className?: string;
}) {
  const current = Math.max(0, Math.min(100, Math.round(weightDone)));
  const mark = Math.max(0, Math.min(100, Math.round(threshold)));

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div
        role="progressbar"
        aria-label={STR.gamification.day.pointsAria}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={current}
        aria-valuetext={fill(STR.gamification.day.progress, {
          done: current,
          left: Math.max(0, mark - current),
        })}
        className="relative h-2 overflow-hidden rounded-full bg-surface-3"
      >
        <span
          className="block h-full rounded-full bg-accent transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${current}%` }}
        />
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-0.5 -translate-x-1/2 bg-ink shadow-[0_0_0_1px_var(--surface)]"
          style={{ left: `${mark}%` }}
        />
      </div>
      <div className="flex items-center justify-end text-[11px] text-ink-3">
        <span>{fill(STR.gamification.day.threshold, { threshold: mark })}</span>
      </div>
    </div>
  );
}
