import { cn } from '@/lib/cn';
import { AnalyzeButton } from '@/features/analysis/components/open-in-analysis';
import { formatEvaluation, MATE_SCORE_CP } from '@/lib/format-eval';
import type { MoveQualityTone } from '@/lib/move-quality';
import { MOVE_QUALITY_TONE_CLASS } from '@/ui/move-quality-label';
import { STR } from '@/ui/strings';
import {
  guessMatchLabel,
  whitePovCp,
  guessMoveTone,
  guessMoveVerdict,
  guessSharedMistake,
  guessToneClass,
  isDecidedPosition,
  moveLoss,
} from '@/features/drills/utils/guess-verdict';
import type { GuessCounters, GuessMoveRecord } from '@/features/drills/utils/guess-moves';
import type { GuessRatingEstimate } from '@/features/drills/utils/guess-rating';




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
  tone: MoveQualityTone | 'muted';
}) {
  const toneClass = tone === 'muted' ? null : MOVE_QUALITY_TONE_CLASS[tone];
  return (
    <div
      className={cn(
        'flex flex-col gap-1 rounded-md border px-2 py-1.5',
        toneClass ?? 'border-border bg-surface-2',
      )}
    >
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className="figure flex items-baseline gap-1.5 font-medium">
        <span className={cn(!toneClass && 'text-ink')}>{value}</span>
        {shareValue !== undefined ? (
          <span className="text-xs opacity-80">{shareValue} %</span>
        ) : null}
      </dd>
    </div>
  );
}


function lossLabel(record: GuessMoveRecord): string | null {
  const loss = moveLoss(record);
  if (loss === null || loss === 0) return null;
  const after = record.userCp;
  if (after !== null && Math.abs(after) >= MATE_SCORE_CP) return STR.drills.guessLossMate;
  return `−${(loss / 100).toFixed(2)}`;
}


function evalPair(record: GuessMoveRecord): string | null {
  if (record.rootCp === null && record.userCp === null) return null;
  const before =
    record.rootCp === null
      ? STR.drills.guessVerdictNoEval
      : formatEvaluation(whitePovCp(record.rootCp, record.beforeFen));
  const after =
    record.userCp === null
      ? STR.drills.guessVerdictNoEval
      : formatEvaluation(whitePovCp(record.userCp, record.beforeFen));
  return `${STR.drills.guessEvalBefore} ${before} → ${STR.drills.guessEvalAfter} ${after}`;
}


function MoveRow({ record }: { record: GuessMoveRecord }) {
  const tone = guessMoveTone(record);
  const loss = lossLabel(record);
  const matched = guessMatchLabel(record);
  const shared = guessSharedMistake(record);
  const evals = evalPair(record);
  return (
    <li className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-surface-2 px-3 py-1.5">
      <span className="figure w-20 shrink-0 text-sm text-ink">
        {record.moveNumber}. {record.userSan}
      </span>
      <span
        className={cn('rounded-md border px-2 py-0.5 text-xs font-medium', guessToneClass(tone))}
      >
        {guessMoveVerdict(record)}
      </span>
      {loss !== null ? <span className="figure text-xs text-ink-2">{loss}</span> : null}
      {matched !== null ? (
        <span
          className={cn(
            'rounded-md border px-2 py-0.5 text-xs font-medium',
            MOVE_QUALITY_TONE_CLASS.success,
          )}
        >
          {matched}
        </span>
      ) : null}
      
      {shared !== null ? <span className="text-xs text-ink-3">{shared}</span> : null}
      {!record.same ? (
        <span className="text-xs text-ink-3">
          {STR.drills.guessMovesGame}: {record.playerSan}
        </span>
      ) : null}
      {record.bestSan !== null && record.bestUci !== record.userUci ? (
        <span className="figure text-xs text-ink-3">
          {STR.drills.guessMovesEngine}: {record.bestSan}
          
          {record.rootCp !== null
            ? ` ${formatEvaluation(whitePovCp(record.rootCp, record.beforeFen))}`
            : ''}
        </span>
      ) : null}
      {evals !== null ? <span className="figure ml-auto text-xs text-ink-3">{evals}</span> : null}
      
      <AnalyzeButton
        fen={record.beforeFen}
        pgn={record.linePgn || undefined}
        label={`${STR.analysisBoard.openInAnalysis} · ${record.moveNumber}`}
      />
    </li>
  );
}


function RatingBlock({ estimate }: { estimate: GuessRatingEstimate }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface-2 p-4">
      <p className="text-sm font-medium text-ink">{STR.drills.guessRatingTitle}</p>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="figure text-[28px] leading-tight font-semibold text-ink">
          {estimate.rating}
        </span>
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2">
          <div className="flex items-baseline gap-1">
            <dt>{STR.drills.guessCleanMoves}</dt>
            <dd className="figure text-ink">
              {estimate.cleanMoves} ({estimate.cleanShare} %)
            </dd>
          </div>
          <div className="flex items-baseline gap-1">
            <dt>{STR.drills.guessRatingLoss}</dt>
            <dd className="figure text-ink">
              {(estimate.acpl / 100).toFixed(2)} {STR.drills.guessRatingPawns}
            </dd>
          </div>
          <div className="flex items-baseline gap-1">
            <dt>{STR.drills.guessRatingPlayer}</dt>
            <dd className="figure text-ink">
              ≈ {estimate.playerBase}
              {estimate.playerElo !== null ? (
                <span className="text-ink-3">
                  {' '}
                  ({STR.drills.guessRatingPlayerElo} {estimate.playerElo})
                </span>
              ) : null}
            </dd>
          </div>
        </dl>
      </div>
      <p className="text-xs text-ink-3">{STR.drills.guessRatingHint}</p>
      {estimate.counted < estimate.total ? (
        <p className="text-xs text-hint-text">
          {STR.drills.guessPartialNote} {estimate.total - estimate.counted} / {estimate.total}
        </p>
      ) : null}
    </div>
  );
}


export function GuessSummary({
  counters,
  records,
  estimate,
  completed = true,
}: {
  counters: GuessCounters;
  records: GuessMoveRecord[];
  estimate: GuessRatingEstimate | null;
  
  completed?: boolean;
}) {
  return (
    <section className="flex w-full flex-col gap-4">
      <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
        {STR.drills.guessSummaryTitle}
      </h3>

      <p
        className={cn(
          'self-start rounded-md border px-3 py-1.5 text-sm font-medium',
          MOVE_QUALITY_TONE_CLASS.success,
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
          tone="success"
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
          tone="success"
        />
      </dl>

      {estimate ? <RatingBlock estimate={estimate} /> : null}
      {!completed && records.length > 0 ? (
        <p className="rounded-md border border-border bg-surface-2 px-3 py-2 text-[13px] text-ink-2">
          {STR.drills.guessRatingSkipped}
        </p>
      ) : null}

      {records.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-ink">{STR.drills.guessMovesTitle}</p>
          {records.some((record) => isDecidedPosition(record.rootCp)) ? (
            <p className="text-xs text-ink-3">{STR.drills.guessDecidedHint}</p>
          ) : null}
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
