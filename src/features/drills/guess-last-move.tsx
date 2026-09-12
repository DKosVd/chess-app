import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { GUESS_TONE_CLASS, guessMoveTone, guessMoveVerdict, moveLoss } from './guess-verdict';
import type { GuessMoveRecord } from './guess-moves';


export function GuessLastMove({ record }: { record: GuessMoveRecord }) {
  const loss = moveLoss(record);
  const tone = guessMoveTone(record);
  return (
    <div
      className={cn(
        'flex flex-col gap-1 rounded-md border px-3 py-2',
        record.same ? 'border-success/30 bg-success/10' : 'border-border bg-surface-2/60',
      )}
    >
      <p className="text-xs text-ink-faint">{STR.drills.guessLastMoveTitle}</p>
      <p className="flex flex-wrap items-baseline gap-2">
        <span className="tabular text-base font-semibold text-ink">{record.userSan}</span>
        <span
          className={cn(
            'rounded-md border px-2 py-0.5 text-xs font-medium',
            record.same ? 'border-success/40 bg-success/15 text-success' : GUESS_TONE_CLASS[tone],
          )}
        >
          {record.same ? STR.drills.guessLastMoveMatched : guessMoveVerdict(record)}
        </span>
        {loss !== null && loss > 0 ? (
          <span className="tabular text-xs text-ink-muted">−{(loss / 100).toFixed(2)}</span>
        ) : null}
      </p>
      {!record.same ? (
        <p className="text-xs text-ink-muted">
          {STR.drills.guessLastMovePlayer}:{' '}
          <span className="tabular text-ink">{record.playerSan}</span>
        </p>
      ) : null}
    </div>
  );
}
