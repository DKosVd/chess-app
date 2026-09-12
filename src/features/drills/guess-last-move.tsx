import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { guessMoveTone, guessMoveVerdict, guessToneClass, moveLoss } from './guess-verdict';
import type { GuessMoveRecord } from './guess-moves';


export function GuessLastMove({ record }: { record: GuessMoveRecord }) {
  const loss = moveLoss(record);
  const tone = guessMoveTone(record);

  return (
    <div className={cn('flex flex-col gap-2 rounded-md border px-3 py-2', guessToneClass(tone))}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs text-ink-faint">{STR.drills.guessLastMoveTitle}</span>
        {loss !== null && loss > 0 ? (
          <span className="tabular text-xs font-medium">−{(loss / 100).toFixed(2)}</span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="tabular text-lg leading-none font-semibold text-ink">
          {record.userSan}
        </span>
        <span
          className={cn('rounded-md border px-2 py-0.5 text-xs font-medium', guessToneClass(tone))}
        >
          {guessMoveVerdict(record)}
        </span>
      </div>

      <p className="text-xs text-ink-muted">
        {record.same ? (
          STR.drills.guessMatch
        ) : (
          <>
            {STR.drills.guessLastMovePlayer}:{' '}
            <span className="tabular text-ink">{record.playerSan}</span>
          </>
        )}
      </p>
    </div>
  );
}
