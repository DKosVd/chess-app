import { cn } from '@/lib/cn';
import {
  CLASSIFICATION_BADGE_CLASS,
  classificationSymbol,
} from '@/features/game-review/utils/classification-label';
import type { MoveLabel } from '@/features/game-review/utils/classification';


export function LabelBadge({ label }: { label: MoveLabel }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-6 shrink-0 place-items-center rounded-full text-[13px] font-semibold text-surface',
        CLASSIFICATION_BADGE_CLASS[label],
      )}
    >
      {classificationSymbol(label)}
    </span>
  );
}
