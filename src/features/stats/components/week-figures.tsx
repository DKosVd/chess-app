import { Button } from '@/components/ui/button';
import type { ReactNode } from 'react';
import { LoadingArea } from '@/components/ui/loader';
import { useWeeklyReview } from '@/features/stats/hooks/use-stats';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { independentPercent, solvedPercent } from '@/features/stats/utils/weekly-metrics';


export interface WeekLabels {
  days: string;
  positions: string;
  solved: string;
  independent: string;
}


export function WeekFigures({
  userId,
  labels,
  className,
}: {
  userId?: string;
  labels: WeekLabels;
  className?: string;
}) {
  const { data, isLoading, isError, refetch } = useWeeklyReview(userId);

  const isEmpty = data !== undefined && data.positionsAttempted === 0 && data.trainingDays === 0;

  if (isLoading) return <LoadingArea />;
  if (isError || !data) {
    return (
      
      <div className={cn('flex flex-col items-start gap-3', className)}>
        <p role="alert" className="text-sm text-miss-text">
          {STR.weekly.error}
        </p>
        <Button variant="outline" size="sm" type="button" onClick={() => void refetch()}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }
  if (isEmpty) return <p className={cn('text-sm text-ink-2', className)}>{STR.weekly.empty}</p>;

  return (
    
    <ul className={cn('flex flex-col gap-2', className)}>
      <WeekRow label={labels.days} value={data.trainingDays} />
      <WeekRow label={labels.positions} value={data.positionsAttempted} />
      <WeekRow label={labels.solved} value={`${solvedPercent(data)}%`} />
      <WeekRow label={labels.independent} value={`${independentPercent(data)}%`} />
    </ul>
  );
}


function WeekRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <li className="flex items-baseline justify-between gap-3">
      <span className="min-w-0 text-[13px] text-ink-2">{label}</span>
      <span className="figure shrink-0 text-[1.75rem] leading-none font-semibold tracking-[-0.02em] text-ink">
        {value}
      </span>
    </li>
  );
}
