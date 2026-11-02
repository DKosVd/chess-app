import { Flame } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';


export function StreakChip({ days }: { days: number }) {
  const live = days > 0;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1',
        live
          ? 'border-flame-edge bg-flame-soft text-flame-text'
          : 'border-border bg-surface-2 text-ink-2',
      )}
    >
      
      <Flame
        aria-hidden="true"
        weight={live ? 'fill' : 'regular'}
        className={cn('size-4', live && 'text-flame')}
        strokeWidth={2.2}
      />
      <span className="figure text-sm font-semibold">{days}</span>
      <span className="sr-only">{pluralForm(days, STR.home.streakForms)}</span>
    </span>
  );
}
