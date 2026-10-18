import type { RatingChange } from '@/api/daily-plan';
import { progressCategoryName } from '@/features/progress/utils/category-label';
import { cn } from '@/lib/cn';
import { RATING_DELTA_TONE_CLASS, formatDelta, ratingDeltaSign } from '@/lib/rating-delta';
import { STR } from '@/ui/strings';


export function RatingChangeLine({ change }: { change: RatingChange }) {
  const delta = change.ratingAfter - change.ratingBefore;
  return (
    <p
      
      role="status"
      className="flex flex-wrap items-baseline gap-x-2 text-[13px] text-ink-2"
    >
      <span>{STR.daily.ratingChangeLabel}</span>
      <span>{progressCategoryName(change.category)}:</span>
      
      <span className="whitespace-nowrap tabular-nums text-ink">
        {change.ratingBefore} <span aria-hidden="true">→</span> {change.ratingAfter}
      </span>
      <span className={cn('tabular-nums', RATING_DELTA_TONE_CLASS[ratingDeltaSign(delta)])}>
        {formatDelta(delta)}
      </span>
    </p>
  );
}
