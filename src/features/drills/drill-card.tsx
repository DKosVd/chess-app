import type { ReactNode } from 'react';
import type { DrillGame, DrillItem } from '@/api/drills';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { sanToUci, turnOf } from '@/features/board/chess-utils';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { cn } from '@/lib/cn';
import { formatEvaluation } from '@/lib/format-eval';
import { STR } from '@/ui/strings';
import { EVAL_CATEGORIES, type EvalCategory, type EvalCategoryId } from './constants';
import { evalCategoryOf } from './eval';
import type { DrillAnswer } from './use-drill-solver';
import { useDrillSolver } from './use-drill-solver';


function gameLine(game: DrillGame): string | null {
  const players = [game.white, game.black].filter(Boolean).join(' — ');
  const year = game.playedOn?.slice(0, 4);
  if (players && year) return `${players}, ${year}`;
  if (players) return players;
  return year ?? null;
}


function answerTone(score: number): 'success' | 'warning' | 'danger' {
  if (score === 1) return 'success';
  return score > 0 ? 'warning' : 'danger';
}

function answerText(score: number): string {
  if (score === 1) return STR.drills.correct;
  return score > 0 ? STR.drills.partial : STR.drills.wrong;
}


function evalCategoryLabel(category: EvalCategory, sideToMove: 'w' | 'b'): string {
  const phrase = STR.drills.evalPhrases[category.degree];
  if (category.side === 'equal') return phrase;
  const better: 'w' | 'b' = category.side === 'mover' ? sideToMove : sideToMove === 'w' ? 'b' : 'w';
  const side = better === 'w' ? STR.drills.sideWhite : STR.drills.sideBlack;
  return `${phrase} ${side}`;
}


function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}


function EvalChoices({
  onPick,
  picked,
  disabled,
  sideToMove,
}: {
  onPick: (id: EvalCategoryId) => void;
  picked: EvalCategoryId | null;
  disabled: boolean;
  sideToMove: 'w' | 'b';
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
        {STR.drills.evalQuestion}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {EVAL_CATEGORIES.map((category) => {
          const label = capitalizeFirst(evalCategoryLabel(category, sideToMove));
          return (
            <button
              key={category.id}
              type="button"
              disabled={disabled}
              title={label}
              aria-label={label}
              aria-pressed={picked === category.id}
              onClick={() => onPick(category.id)}
              className={cn(
                
                
                'rounded-md border px-3 py-1.5 font-mono text-sm transition-colors',
                picked === category.id
                  ? 'border-primary bg-primary/10 text-ink'
                  : 'border-border-strong bg-surface-2 text-ink-muted hover:text-ink',
                disabled && picked !== category.id ? 'opacity-50' : null,
              )}
            >
              {category.symbol}
            </button>
          );
        })}
      </div>
    </div>
  );
}


function DrillSolution({
  item,
  answer,
  playedUci,
}: {
  item: DrillItem;
  answer: DrillAnswer;
  playedUci: string | null;
}) {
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


export function DrillCard({
  item,
  onAnswer,
  actions,
}: {
  item: DrillItem;
  onAnswer: (answer: DrillAnswer) => void;
  actions?: ReactNode;
}) {
  const { prefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];
  const solver = useDrillSolver(item, onAnswer);

  
  const sideToMove = item.colorToMove ?? turnOf(solver.fen);
  const orientation: 'white' | 'black' = sideToMove === 'b' ? 'black' : 'white';
  const meta = item.game ? gameLine(item.game) : null;
  const answer = solver.answer;
  const score = answer?.score ?? (answer?.correct ? 1 : 0);
  const tone = answerTone(score);

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <InteractiveBoard
        fen={solver.fen}
        orientation={orientation}
        squareStyles={solver.squareStyles}
        lightSquare={theme.light}
        darkSquare={theme.dark}
        showNotation={prefs.showNotation}
        
        onPieceDrop={solver.isMoveKind ? solver.makeDrop : undefined}
        onSquareClick={solver.isMoveKind ? solver.selectSquare : undefined}
      />

      <div className="flex w-full flex-col gap-3 lg:w-72">
        <p className="tabular text-xs text-ink-faint">
          {STR.drills.rating}: {item.rating}
        </p>
        {meta ? <p className="text-xs text-ink-muted">{meta}</p> : null}

        {answer ? (
          <>
            <p
              role="alert"
              className={cn(
                'rounded-md border px-3 py-2 text-sm font-medium',
                tone === 'success'
                  ? 'border-success/30 bg-success/10 text-success'
                  : tone === 'warning'
                    ? 'border-warning/30 bg-warning/10 text-warning'
                    : 'border-danger/30 bg-danger/10 text-danger',
              )}
            >
              {answerText(score)}
              {answer.score !== undefined && score !== 1 ? (
                <span className="tabular ml-2 text-xs">
                  {STR.drills.scoreLabel}: {score.toFixed(1)}
                </span>
              ) : null}
            </p>
            <DrillSolution item={item} answer={answer} playedUci={solver.playedUci} />
            
            {solver.isMoveKind ? null : (
              <EvalChoices
                onPick={solver.pickCategory}
                picked={answer.picked ?? null}
                disabled
                sideToMove={sideToMove}
              />
            )}
          </>
        ) : (
          <>
            {solver.isMoveKind ? (
              <p className="text-sm text-ink-muted">{STR.drills.answerHint}</p>
            ) : (
              <EvalChoices
                onPick={solver.pickCategory}
                picked={null}
                disabled={false}
                sideToMove={sideToMove}
              />
            )}
          </>
        )}

        {actions}
      </div>
    </div>
  );
}
