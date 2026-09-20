import { REVIEW_BADGE_TONE } from '@/features/review/constants';
import type { ReviewBadge } from '@/features/review/review-badge';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function ReviewBadgeChip({ badge }: { badge: ReviewBadge }) {
  return (
    <span
      className={cn(
        'self-start rounded-md border px-2 py-0.5 text-xs font-medium',
        REVIEW_BADGE_TONE[badge],
      )}
    >
      {STR.review.badge[badge]}
    </span>
  );
}
