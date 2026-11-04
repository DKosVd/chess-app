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
  referenceUci = null,
}: {
  fen: string;
  moves: readonly DrillTopMove[];
  
  playedUci: string | null;
  
  referenceUci?: string | null;
}) {
  return (
    <div className="overflow-hidden rounded-md border border-border">
      <table className="w-full table-fixed border-collapse text-sm">
        <caption className="px-2.5 pt-2 pb-1 text-left text-[11px] font-semibold tracking-wide text-ink-3 uppercase">
          {STR.drills.bestMoves}
        </caption>
        <thead className="bg-surface-2 text-[11px] tracking-wide text-ink-3 uppercase">
          <tr>
            <th scope="col" className="px-2.5 py-1.5 text-left font-semibold">
              {STR.drills.bestMovesMove}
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
            const isReference =
              referenceUci !== null && uci !== null && sameUciMove(referenceUci, uci);
            return (
              <tr
                key={move.uci ?? move.san}
                className={cn('border-t border-border', isPlayed && 'bg-accent-soft')}
              >
                <td className="px-2.5 py-1.5 align-middle">
                  <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <span className="font-mono text-ink">{move.san}</span>
                    {isReference ? (
                      <Badge variant="neutral" size="sm">
                        {STR.drills.referenceMark}
                      </Badge>
                    ) : null}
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
  fen: string,
): { moves: DrillTopMove[]; referenceUci: string | null } {
  if (item.kind !== 'INTUITION' || !item.topMove) {
    return { moves: [...(item.topMoves ?? [])], referenceUci: null };
  }
  const referenceUci = item.topMove.uci ?? sanToUci(fen, item.topMove.san);
  const referenceSan = item.topMove.san;
  const reference: DrillTopMove = {
    san: referenceSan,
    uci: referenceUci,
    
    evaluation: Math.round(item.topMove.evaluation * 100),
  };
  const rest = (candidates ?? []).filter((move) => {
    const uci = move.uci ?? sanToUci(fen, move.san);
    if (referenceUci !== null && uci !== null) return !sameUciMove(uci, referenceUci);
    return move.san !== referenceSan;
  });
  return { moves: [reference, ...rest], referenceUci };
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
    if (!item.topMove) return null;
    const fen = item.fen ?? '';
    const playedSan = answer.playedUci ? uciToSan(fen, answer.playedUci) : null;
    
    const band = answer.correct ? null : moveQualityOf(playedLossCp);
    const best = bestMovesOf(item, candidates, fen);
    return (
      <div className="flex flex-col gap-1.5">
        {playedSan ? (
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
            {STR.drills.solutionYourMove}:<span className="font-mono text-ink">{playedSan}</span>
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
            {playedLossCp !== null && playedLossCp > 0 ? (
              <span className="figure text-xs text-ink-3">
                {STR.drills.moveLossLabel} −{(playedLossCp / 100).toFixed(2)}
              </span>
            ) : null}
          </p>
        ) : null}
        {best.moves.length ? (
          <CandidateList
            fen={fen}
            moves={best.moves}
            playedUci={answer.playedUci ?? null}
            referenceUci={best.referenceUci}
          />
        ) : null}
      </div>
    );
  }

  if (item.kind === 'QUIET' && item.topMoves?.length) {
    return (
      <CandidateList
        fen={item.fen ?? ''}
        moves={item.topMoves}
        playedUci={answer.playedUci ?? null}
      />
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
