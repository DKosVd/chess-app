import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { fill } from '@/features/gamification/utils/format';
import type { Trial } from '@/api/gamification';


export function TrialChip({ trial, className }: { trial: Trial; className?: string }) {
  if (!trial.active) return null;
  const lastDay = trial.daysUsed >= trial.daysTotal - 1;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-accent-edge bg-accent-soft px-2.5 py-1 text-[14px] font-semibold text-accent-text">
          {fill(STR.gamification.trial.chip, {
            used: trial.daysUsed,
            total: trial.daysTotal,
          })}
        </span>
        <span
          aria-label={fill(STR.gamification.trial.pointsAria, {
            used: trial.daysUsed,
            total: trial.daysTotal,
          })}
          className="flex gap-1"
        >
          {Array.from({ length: trial.daysTotal }, (_, index) => (
            <span
              key={index}
              aria-hidden="true"
              className={cn(
                'size-1.5 rounded-full',
                index < trial.daysUsed ? 'bg-accent' : 'bg-surface-3',
              )}
            />
          ))}
        </span>
      </div>
      {lastDay ? <p className="text-[14px] text-ink-2">{STR.gamification.trial.lastDay}</p> : null}
    </div>
  );
}
