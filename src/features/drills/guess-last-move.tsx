import { cn } from '@/lib/cn';
import { formatEvaluation } from '@/lib/format-eval';
import { STR } from '@/ui/strings';
import {
  guessMoveTone,
  guessMoveVerdict,
  guessToneClass,
  isDecidedPosition,
  moveLoss,
} from './guess-verdict';
import type { GuessMoveRecord } from './guess-moves';


export function GuessLastMove({
  record,
  stale = false,
}: {
  record: GuessMoveRecord;
  
  stale?: boolean;
}) {
  const loss = moveLoss(record);
  const tone = guessMoveTone(record);
  const decided = isDecidedPosition(record.rootCp);

  return (
    <div className={cn('flex flex-col gap-2 rounded-md border px-3 py-2', guessToneClass(tone))}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs text-ink-faint">
          {stale ? STR.drills.guessPreviousMove : STR.drills.guessLastMoveTitle}
        </span>
        {record.rootCp !== null && record.userCp !== null ? (
          <span className="tabular flex items-baseline gap-1.5 text-xs text-ink-faint">
            {STR.drills.guessEvalBefore} {formatEvaluation(record.rootCp)}
            <span aria-hidden>→</span>
            {STR.drills.guessEvalAfter} {formatEvaluation(record.userCp)}
          </span>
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
        <span className="tabular text-xs text-ink-muted">
          {STR.drills.guessLossLabel}:{' '}
          {loss === null
            ? STR.drills.guessVerdictNoEval
            : loss === 0
              ? STR.drills.guessLossNone
              : (loss / 100).toFixed(2)}
        </span>
      </div>

      <ul className="flex flex-col gap-0.5 text-xs text-ink-muted">
        {record.bestSan !== null ? (
          <li>
            {STR.drills.guessMovesEngine}:{' '}
            <span className="tabular text-ink">{record.bestSan}</span>
            {record.bestUci === record.userUci ? ` · ${STR.drills.guessEngineMatch}` : null}
          </li>
        ) : null}
        <li>
          {record.same ? (
            STR.drills.guessMatch
          ) : (
            <>
              {STR.drills.guessLastMovePlayer}:{' '}
              <span className="tabular text-ink">{record.playerSan}</span>
            </>
          )}
        </li>
      </ul>

      {decided ? <p className="text-xs text-ink-faint">{STR.drills.guessDecidedHint}</p> : null}
      {stale ? <p className="text-xs text-ink-faint">{STR.drills.guessAnalyzing}</p> : null}
    </div>
  );
}
