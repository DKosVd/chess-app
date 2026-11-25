import {
  REVIEW_BADGE_TONE,
  REVIEW_CHIP_LABEL,
  REVIEW_CHIP_TONE,
} from '@/features/review/constants';
import type { ReviewBadge, ReviewChipKey } from '@/features/review/utils/review-badge';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export const CHIP_CLASS = 'rounded-md border px-2 py-0.5 text-[13px] font-medium';


export function ReviewBadgeChip({ badge }: { badge: ReviewBadge }) {
  return (
    <span className={cn(CHIP_CLASS, 'self-start', REVIEW_BADGE_TONE[badge])}>
      {STR.review.badge[badge]}
    </span>
  );
}


export function ReviewStatusChips({ chips }: { chips: ReviewChipKey[] }) {
  return (
    <>
      {chips.map((chip) => (
        <span key={chip} className={cn(CHIP_CLASS, REVIEW_CHIP_TONE[chip])}>
          {REVIEW_CHIP_LABEL[chip]}
        </span>
      ))}
    </>
  );
}
