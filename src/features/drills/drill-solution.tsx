import type { DrillItem } from '@/api/drills';
import { sanToUci, turnOf } from '@/features/board/chess-utils';
import { formatEvaluation } from '@/lib/format-eval';
import { STR } from '@/ui/strings';
import { EVAL_CATEGORIES } from './constants';
import { capitalizeFirst, evalCategoryLabel } from './eval-label';
import { evalCategoryOf } from './eval';
import type { DrillAnswer } from './use-drill-solver';


export function DrillSolution({ item, answer }: { item: DrillItem; answer: DrillAnswer }) {
  if (item.kind === 'STORM') {
    if (!item.topMove) return null;
    return (
      <p className="text-sm text-ink-muted">
        {STR.drills.expected}: <span className="font-mono text-ink">{item.topMove}</span>
      </p>
    );
  }

  if (item.kind === 'QUIET' && item.topMoves?.length) {
    const fen = item.fen ?? '';
    const playedUci = answer.playedUci ?? null;
    return (
      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
          {STR.drills.candidates}
        </p>
        <ul className="flex flex-col gap-1">
          {item.topMoves.map((move) => {
            const uci = move.uci ?? sanToUci(fen, move.san);
            const isPlayed = playedUci !== null && uci === playedUci;
            return (
              <li
                key={move.uci ?? move.san}
                className="flex items-center justify-between gap-2 rounded-md border border-border bg-surface-2/60 px-2 py-1 text-sm"
              >
                <span className="font-mono text-ink">
                  {move.san}
                  {isPlayed ? (
                    <span className="ml-2 font-sans text-xs text-primary">
                      · {STR.drills.playedMark}
                    </span>
                  ) : null}
                </span>
                <span className="tabular text-xs text-ink-muted">
                  {formatEvaluation(move.evaluation)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  if (item.kind === 'EVAL') {
    const sideToMove = turnOf(item.fen ?? '');
    const category = evalCategoryOf(item.evaluation ?? 0);
    const picked = answer.picked ? EVAL_CATEGORIES.find((c) => c.id === answer.picked) : null;
    return (
      <div className="flex flex-col gap-1.5">
        <p className="text-sm text-ink-muted">
          {STR.drills.evalCorrect}: <span className="font-mono text-ink">{category.symbol}</span>{' '}
          <span className="text-xs">
            {capitalizeFirst(evalCategoryLabel(category, sideToMove))}
          </span>
        </p>
        {picked && picked.id !== category.id ? (
          <p className="text-sm text-ink-muted">
            {STR.drills.evalPicked}: <span className="font-mono text-ink">{picked.symbol}</span>{' '}
            <span className="text-xs">
              {capitalizeFirst(evalCategoryLabel(picked, sideToMove))}
            </span>
          </p>
        ) : null}
        <p className="text-sm text-ink-muted">
          {STR.drills.evalValue}:{' '}
          <span className="tabular text-ink">{formatEvaluation(item.evaluation ?? 0)}</span>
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
