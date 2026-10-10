import { Button } from '@/components/ui/button';
import { Figure } from '@/components/ui/figure';
import { LoadingArea } from '@/components/ui/loader';
import { useWeeklyReview } from '@/features/stats/use-stats';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { independentPercent, solvedPercent } from './weekly-metrics';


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
    <div className={cn('grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4', className)}>
      <Figure value={data.trainingDays} label={labels.days} />
      <Figure value={data.positionsAttempted} label={labels.positions} />
      <Figure value={`${solvedPercent(data)}%`} label={labels.solved} />
      <Figure value={`${independentPercent(data)}%`} label={labels.independent} />
    </div>
  );
}
