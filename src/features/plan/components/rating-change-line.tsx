import type { RatingChange } from '@/api/daily-plan';
import { progressCategoryName } from '@/features/progress/utils/category-label';
import { cn } from '@/lib/cn';
import {
  RATING_DELTA_TONE_CLASS,
  formatDelta,
  formatRating,
  ratingDeltaSign,
} from '@/lib/rating-delta';
import { STR } from '@/ui/strings';


export function RatingChangeLine({ change }: { change: RatingChange }) {
  
  const before = Math.round(change.ratingBefore);
  const after = Math.round(change.ratingAfter);
  const delta = after - before;
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 text-[13px] text-ink-2">
      <span>{STR.daily.ratingChangeLabel}</span>
      <span>{progressCategoryName(change.category)}:</span>
      
      <span className="whitespace-nowrap tabular-nums text-ink">
        {formatRating(before)} <span aria-hidden="true">→</span> {formatRating(after)}
      </span>
      <span className={cn('tabular-nums', RATING_DELTA_TONE_CLASS[ratingDeltaSign(delta)])}>
        {formatDelta(delta)}
      </span>
    </p>
  );
}
