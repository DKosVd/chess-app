import { cn } from '@/lib/cn';
import { MOVE_QUALITY_TONE_CLASS } from '@/ui/move-quality-label';
import { STR } from '@/ui/strings';
import type { GuessMoveRecord } from '@/features/drills/utils/guess-moves';


export function GuessLastMove({
  record,
  phase = null,
}: {
  record: GuessMoveRecord;
  
  phase?: 'analyzing' | 'showing' | null;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-1.5 rounded-md border px-3 py-2',
        record.same ? MOVE_QUALITY_TONE_CLASS.success : 'border-border bg-surface-2',
      )}
    >
      {phase ? <span className="text-xs text-ink-3">{STR.drills.guessPreviousMove}</span> : null}
      
      {record.same ? (
        <p className="text-sm font-medium">{STR.drills.guessMatch}</p>
      ) : (
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-xs text-ink-3">{STR.drills.guessLastMoveTitle}</span>
          <span className="figure text-base leading-tight font-semibold text-ink">
            {record.userSan}
          </span>
          <span aria-hidden className="text-xs text-ink-3">
            ·
          </span>
          <span className="text-xs text-ink-3">{STR.drills.guessMasterMove}</span>
          <span className="figure text-base leading-tight font-semibold text-ink">
            {record.playerSan}
          </span>
        </p>
      )}
    </div>
  );
}
