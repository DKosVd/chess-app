import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { GUESS_TONE_CLASS, guessMoveTone, guessMoveVerdict } from './guess-verdict';
import type { GuessCounters, GuessMoveRecord } from './guess-moves';
import type { GuessRatingEstimate } from './guess-rating';




function share(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}


function CounterCard({
  label,
  value,
  shareValue,
  tone,
}: {
  label: string;
  value: number;
  shareValue?: number;
  tone: 'best' | 'plain' | 'muted';
}) {
  const toneClass =
    tone === 'best' ? GUESS_TONE_CLASS.best : tone === 'plain' ? GUESS_TONE_CLASS.good : null;
  return (
    <div
      className={cn(
        'flex flex-col gap-1 rounded-md border px-2 py-1.5',
        toneClass ?? 'border-border bg-surface-2/60',
      )}
    >
      <dt className="text-xs text-ink-faint">{label}</dt>
      <dd className="tabular flex items-baseline gap-1.5 font-medium">
        <span className={cn(!toneClass && 'text-ink')}>{value}</span>
        {shareValue !== undefined ? (
          <span className="text-xs opacity-80">{shareValue} %</span>
        ) : null}
      </dd>
    </div>
  );
}


function MoveRow({ record }: { record: GuessMoveRecord }) {
  const tone = guessMoveTone(record);
  return (
    <li className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-surface-2/60 px-3 py-1.5">
      <span className="tabular w-20 shrink-0 text-sm text-ink">
        {record.moveNumber}. {record.userSan}
      </span>
      <span
        className={cn('rounded-md border px-2 py-0.5 text-xs font-medium', GUESS_TONE_CLASS[tone])}
      >
        {guessMoveVerdict(record)}
      </span>
      {!record.same ? (
        <span className="text-xs text-ink-faint">
          {STR.drills.guessMovesGame}: {record.playerSan}
        </span>
      ) : null}
      {record.bestSan !== null && record.bestUci !== record.userUci ? (
        <span className="text-xs text-ink-faint">
          {STR.drills.guessMovesEngine}: {record.bestSan}
        </span>
      ) : null}
    </li>
  );
}


function RatingBlock({ estimate }: { estimate: GuessRatingEstimate }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border-strong bg-surface-2/60 p-4">
      <p className="text-sm font-medium text-ink">{STR.drills.guessRatingTitle}</p>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="tabular text-3xl font-semibold text-ink">{estimate.rating}</span>
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
          <div className="flex items-baseline gap-1">
            <dt>{STR.drills.guessRatingAccuracy}</dt>
            <dd className="tabular text-ink">{estimate.accuracy} %</dd>
          </div>
          <div className="flex items-baseline gap-1">
            <dt>{STR.drills.guessRatingLoss}</dt>
            <dd className="tabular text-ink">
              {(estimate.acpl / 100).toFixed(2)} {STR.drills.guessRatingPawns}
            </dd>
          </div>
          <div className="flex items-baseline gap-1">
            <dt>{STR.drills.guessRatingPlayer}</dt>
            <dd className="tabular text-ink">
              ≈ {estimate.playerBase}
              {estimate.playerElo !== null ? (
                <span className="text-ink-faint">
                  {' '}
                  ({STR.drills.guessRatingPlayerElo} {estimate.playerElo})
                </span>
              ) : null}
            </dd>
          </div>
        </dl>
      </div>
      <p className="text-xs text-ink-faint">{STR.drills.guessRatingHint}</p>
    </div>
  );
}


export function GuessSummary({
  counters,
  records,
  estimate,
}: {
  counters: GuessCounters;
  records: GuessMoveRecord[];
  estimate: GuessRatingEstimate | null;
}) {
  return (
    <section className="flex w-full flex-col gap-4">
      <h3 className="text-lg font-semibold tracking-tight text-ink">
        {STR.drills.guessSummaryTitle}
      </h3>

      <p
        className={cn(
          'self-start rounded-md border px-3 py-1.5 text-sm font-medium',
          GUESS_TONE_CLASS.best,
        )}
      >
        {STR.drills.guessSummaryMatched}: {counters.sameMoves} / {counters.movesPlayed} (
        {share(counters.sameMoves, counters.movesPlayed)} %)
      </p>

      <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        <CounterCard
          label={STR.drills.guessMovesPlayed}
          value={counters.movesPlayed}
          tone="muted"
        />
        <CounterCard
          label={STR.drills.guessYourGoodMoves}
          value={counters.yourGoodMoves}
          shareValue={share(counters.yourGoodMoves, counters.movesPlayed)}
          tone="plain"
        />
        <CounterCard
          label={STR.drills.guessPlayerGoodMoves}
          value={counters.playerGoodMoves}
          shareValue={share(counters.playerGoodMoves, counters.movesPlayed)}
          tone="muted"
        />
        <CounterCard
          label={STR.drills.guessSameMoves}
          value={counters.sameMoves}
          shareValue={share(counters.sameMoves, counters.movesPlayed)}
          tone="best"
        />
      </dl>

      {estimate ? <RatingBlock estimate={estimate} /> : null}

      {records.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-ink">{STR.drills.guessMovesTitle}</p>
          <ul className="flex max-h-96 flex-col gap-1.5 overflow-y-auto pr-1">
            {records.map((record) => (
              <MoveRow key={`${record.moveNumber}-${record.userUci}`} record={record} />
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
