import { cn } from '@/lib/cn';
import { MOVE_QUALITY_TONE_CLASS } from '@/ui/move-quality-label';
import { STR } from '@/ui/strings';
import type { GuessMoveRecord } from './guess-moves';


export function GuessLastMove({
  record,
  stale = false,
}: {
  record: GuessMoveRecord;
  
  stale?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-1.5 rounded-md border px-3 py-2',
        record.same ? MOVE_QUALITY_TONE_CLASS.success : 'border-border bg-surface-2/60',
      )}
    >
      {stale ? (
        <span className="text-xs text-ink-faint">{STR.drills.guessPreviousMove}</span>
      ) : null}
      <dl className="flex flex-col gap-0.5">
        <MoveLine label={STR.drills.guessLastMoveTitle} san={record.userSan} />
        <MoveLine label={STR.drills.guessMasterMove} san={record.playerSan} />
      </dl>
      {record.same ? (
        <span
          className={cn(
            'self-start rounded-md border px-2 py-0.5 text-xs font-medium',
            MOVE_QUALITY_TONE_CLASS.success,
          )}
        >
          {STR.drills.guessMatch}
        </span>
      ) : null}
      {stale ? <span className="text-xs text-ink-faint">{STR.drills.guessAnalyzing}</span> : null}
    </div>
  );
}


function MoveLine({ label, san }: { label: string; san: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="w-24 shrink-0 text-xs text-ink-faint">{label}</dt>
      <dd className="tabular text-base leading-tight font-semibold text-ink">{san}</dd>
    </div>
  );
}
