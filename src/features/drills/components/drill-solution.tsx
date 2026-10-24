import type { ReactNode } from 'react';
import type { DrillItem, DrillTopMove } from '@/api/drills';
import { sanToUci, turnOf, uciToSan } from '@/features/board/utils/chess-utils';
import { formatEvaluation } from '@/lib/format-eval';
import { cn } from '@/lib/cn';
import { moveQualityOf } from '@/lib/move-quality';
import { MOVE_QUALITY_TONE_CLASS, moveQualityLabel } from '@/ui/move-quality-label';
import { STR } from '@/ui/strings';
import { EVAL_CATEGORIES } from '@/features/drills/constants';
import {
  capitalizeFirst,
  evalCategoryDisplay,
  evalCategoryLabel,
  evalValueLabel,
} from '@/features/drills/utils/eval-label';
import { evalCategoryOf, formatEvalPa } from '@/features/drills/utils/eval';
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
    <div className="flex flex-col gap-1.5">
      <p className="text-xs font-semibold tracking-wide text-ink-3 uppercase">
        {STR.drills.candidates}
      </p>
      <ul className="flex flex-col gap-1">
        {moves.map((move) => {
          const uci = move.uci ?? sanToUci(fen, move.san);
          const isPlayed = playedUci !== null && uci === playedUci;
          return (
            <li
              key={move.uci ?? move.san}
              className="flex items-center justify-between gap-2 rounded-md border border-border bg-surface px-2 py-1 text-sm"
            >
              <span className="font-mono text-ink">
                {move.san}
                {isPlayed ? (
                  <span className="ml-2 font-ui text-xs text-accent-text">
                    · {STR.drills.playedMark}
                  </span>
                ) : null}
              </span>
              <span className="figure text-xs text-ink-2">{formatEvaluation(move.evaluation)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function DrillSolution({
  item,
  answer,
  playedLossCp = null,
  engineAssessment = null,
  candidates = null,
  verdict = null,
}: {
  item: DrillItem;
  answer: DrillAnswer;
  
  playedLossCp?: number | null;
  
  engineAssessment?: { bestUci: string | null; scoreCp: number | null } | null;
  
  candidates?: readonly DrillTopMove[] | null;
  
  verdict?: { text: string; className: string; note: ReactNode } | null;
}) {
  if (item.kind === 'INTUITION') {
    if (!item.topMove) return null;
    const fen = item.fen ?? '';
    const playedSan = answer.playedUci ? uciToSan(fen, answer.playedUci) : null;
    
    const band = answer.correct ? null : moveQualityOf(playedLossCp);
    const engineBestSan =
      engineAssessment?.bestUci && engineAssessment.bestUci !== answer.playedUci
        ? uciToSan(fen, engineAssessment.bestUci)
        : null;
    
    const verdictBadge = verdict ? (
      <span
        role="alert"
        className={cn('rounded-md border px-2 py-0.5 text-xs font-medium', verdict.className)}
      >
        {verdict.text}
        {verdict.note}
      </span>
    ) : null;
    return (
      <div className="flex flex-col gap-1.5">
        {playedSan ? (
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
            {verdictBadge}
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
        {engineBestSan ? (
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
            {STR.drills.enginePreferred}:{' '}
            <span className="font-mono text-ink">{engineBestSan}</span>
            {engineAssessment?.scoreCp != null ? (
              <span className="figure text-xs text-ink-3">
                {formatEvaluation(engineAssessment.scoreCp)}
              </span>
            ) : null}
          </p>
        ) : null}
        <p className="text-sm text-ink-2">
          {STR.drills.expected}: <span className="font-mono text-ink">{item.topMove.san}</span>
          {item.evaluation != null ? (
            <span className="figure text-xs text-ink-3"> {formatEvaluation(item.evaluation)}</span>
          ) : null}
        </p>
        {candidates?.length ? (
          <CandidateList fen={fen} moves={candidates} playedUci={answer.playedUci ?? null} />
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
    const picked = answer.picked ? EVAL_CATEGORIES.find((c) => c.id === answer.picked) : null;
    
    const shown = evalCategoryDisplay(category, sideToMove);
    const shownPicked = picked ? evalCategoryDisplay(picked, sideToMove) : null;
    return (
      <div className="flex flex-col gap-1.5">
        <p className="text-sm text-ink-2">
          {STR.drills.evalCorrect}: <span className="font-mono text-ink">{shown.symbol}</span>{' '}
          <span className="text-xs">
            {capitalizeFirst(evalCategoryLabel(category, sideToMove))}
          </span>
        </p>
        {picked && picked.id !== category.id ? (
          <p className="text-sm text-ink-2">
            {STR.drills.evalPicked}:{' '}
            
            {answer.pickedPa != null ? (
              <span className="figure text-ink">{formatEvalPa(answer.pickedPa)} · </span>
            ) : null}
            <span className="font-mono text-ink">{shownPicked?.symbol}</span>{' '}
            <span className="text-xs">
              {capitalizeFirst(evalCategoryLabel(picked, sideToMove))}
            </span>
          </p>
        ) : null}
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
