import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import type { MoveLabel } from '@/features/game-review/utils/classification';
import { CLASSIFICATION_BORDER_CLASS } from '@/features/game-review/utils/classification-label';
import { LabelBadge } from './label-badge';


export function MoveHint({
  hint,
  score,
  label,
}: {
  hint: string;
  
  score?: string | null;
  
  label?: MoveLabel | null;
}) {
  if (!hint) return null;

  return (
    <section
      className={cn(
        'flex flex-col gap-2 rounded-lg border bg-surface p-3.5',
        label ? CLASSIFICATION_BORDER_CLASS[label] : 'border-border',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold text-ink-3">{STR.gameReview.hintTitle}</h2>
        <span className="flex items-center gap-2">
          
          {score ? <span className="figure text-xs text-ink-2">{score}</span> : null}
          {label ? <LabelBadge label={label} /> : null}
        </span>
      </div>
      <p className="text-[15px] text-ink-2">{hint}</p>
    </section>
  );
}
