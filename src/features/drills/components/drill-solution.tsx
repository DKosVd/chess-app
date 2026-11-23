import type { DrillItem, DrillTopMove } from '@/api/drills';
import { Badge } from '@/components/ui/badge';
import { sanToUci, turnOf, uciToSan } from '@/features/board/utils/chess-utils';
import { sameUciMove } from '@/features/board/utils/solution';
import { formatEvaluation } from '@/lib/format-eval';
import { cn } from '@/lib/cn';
import { moveQualityOf } from '@/lib/move-quality';
import { MOVE_QUALITY_TONE_CLASS, moveQualityLabel } from '@/ui/move-quality-label';
import { STR } from '@/ui/strings';
import {
  capitalizeFirst,
  evalCategoryDisplay,
  evalCategoryLabel,
  evalValueLabel,
} from '@/features/drills/utils/eval-label';
import { evalCategoryOf } from '@/features/drills/utils/eval';
import type { DrillAnswer } from '@/features/drills/hooks/use-drill-solver';



function CandidateList({
  fen,
  moves,
  playedUci,
}: {
  fen: string;
  moves: readonly DrillTopMove[];
  
  playedUci: string | null;
}) {
  return (
    <div className="overflow-hidden rounded-md border border-border">
      <table
        aria-label={STR.drills.bestMoves}
        className="w-full table-fixed border-collapse text-sm"
      >
        <thead className="bg-surface-2 text-[13px] tracking-wide text-ink-3 uppercase">
          <tr>
            <th scope="col" className="px-2.5 py-1.5 text-left font-semibold">
              {STR.drills.bestMoves}
            </th>
            <th scope="col" className="w-20 px-2.5 py-1.5 text-right font-semibold">
              {STR.drills.bestMovesEval}
            </th>
          </tr>
        </thead>
        <tbody>
          {moves.map((move) => {
            const uci = move.uci ?? sanToUci(fen, move.san);
            const isPlayed = playedUci !== null && uci !== null && sameUciMove(playedUci, uci);
            return (
              <tr
                key={move.uci ?? move.san}
                className={cn('border-t border-border', isPlayed && 'bg-accent-soft')}
              >
                <td className="px-2.5 py-1.5 align-middle">
                  <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <span className="font-mono text-ink">{move.san}</span>
                    {isPlayed ? (
                      <Badge variant="accent" size="sm">
                        {STR.drills.playedMark}
                      </Badge>
                    ) : null}
                  </span>
                </td>
                <td className="figure px-2.5 py-1.5 text-right text-xs text-ink-2">
                  {formatEvaluation(move.evaluation)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}


function bestMovesOf(
  item: DrillItem,
  candidates: readonly DrillTopMove[] | null,
): readonly DrillTopMove[] {
  return item.kind === 'INTUITION' ? (candidates ?? []) : (item.topMoves ?? []);
}

function PlayedMoveLine({
  fen,
  playedUci,
  correct,
  lossCp,
}: {
  fen: string;
  playedUci: string | null;
  
  correct: boolean;
  lossCp: number | null;
}) {
  const san = playedUci ? uciToSan(fen, playedUci) : null;
  if (!san) return null;
  
  const band = correct ? null : moveQualityOf(lossCp);
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
      {STR.drills.solutionYourMove}:<span className="font-mono text-ink">{san}</span>
      {band ? (
        <span
          className={cn(
            'rounded-md border px-2 py-0.5 text-xs font-medium',
            MOVE_QUALITY_TONE_CLASS[band.tone],
          )}
        >
          {moveQualityLabel(band.id)}
        </span>
      ) : null}
      {lossCp !== null && lossCp > 0 ? (
        <span className="figure text-xs text-ink-3">
          {STR.drills.moveLossLabel} −{(lossCp / 100).toFixed(2)}
        </span>
      ) : null}
    </p>
  );
}

export function DrillSolution({
  item,
  answer,
  playedLossCp = null,
  candidates = null,
}: {
  item: DrillItem;
  answer: DrillAnswer;
  
  playedLossCp?: number | null;
  
  candidates?: readonly DrillTopMove[] | null;
}) {
  if (item.kind === 'INTUITION') {
    const fen = item.fen ?? '';
    const moves = bestMovesOf(item, candidates);
    return (
      <div className="flex flex-col gap-1.5">
        <PlayedMoveLine
          fen={fen}
          playedUci={answer.playedUci ?? null}
          correct={answer.correct}
          lossCp={playedLossCp}
        />
        {moves.length ? (
          <CandidateList fen={fen} moves={moves} playedUci={answer.playedUci ?? null} />
        ) : null}
      </div>
    );
  }

  if (item.kind === 'QUIET' && item.topMoves?.length) {
    const fen = item.fen ?? '';
    return (
      <div className="flex flex-col gap-1.5">
        
        <PlayedMoveLine
          fen={fen}
          playedUci={answer.playedUci ?? null}
          correct={answer.correct}
          lossCp={playedLossCp}
        />
        <CandidateList fen={fen} moves={item.topMoves} playedUci={answer.playedUci ?? null} />
      </div>
    );
  }

  if (item.kind === 'EVAL') {
    const sideToMove = turnOf(item.fen ?? '');
    const category = evalCategoryOf(item.evaluation ?? 0);
    
    const shown = evalCategoryDisplay(category, sideToMove);
    return (
      <div className="flex flex-col gap-1.5">
        <p className="text-sm text-ink-2">
          {STR.drills.evalCorrect}: <span className="font-mono text-ink">{shown.symbol}</span>{' '}
          <span className="text-xs">
            {capitalizeFirst(evalCategoryLabel(category, sideToMove))}
          </span>
        </p>
        <p className="text-sm text-ink-2">
          {STR.drills.evalValue}:{' '}
          <span className="figure text-ink">
            {evalValueLabel(item.evaluation ?? 0, sideToMove)}
          </span>
          {item.bestMove ? (
            <>
              {' · '}
              {STR.drills.bestMove}: <span className="font-mono text-ink">{item.bestMove}</span>
            </>
          ) : null}
        </p>
      </div>
    );
  }

  return null;
}
