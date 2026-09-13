import type { ReactNode } from 'react';
import type { DrillItem } from '@/api/drills';
import { AnalyzeButton } from '@/features/analysis/open-in-analysis';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { EVAL_CATEGORIES, type EvalCategoryId } from './constants';
import { evalCategoryDisplay, evalCategoryLabel } from './eval-label';
import { GameMeta } from './game-meta';
import { answerScore, drillVerdict } from './drill-verdict';
import { DrillSolution } from './drill-solution';
import type { DrillAnswer } from './use-drill-solver';
import { useDrillSolver } from './use-drill-solver';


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
      
      <div className="flex flex-col gap-1.5">
        {EVAL_CATEGORIES.map((category) => {
          const label = evalCategoryLabel(category, sideToMove);
          
          
          const shown = evalCategoryDisplay(category, sideToMove);
          const isPicked = picked === category.id;
          return (
            <button
              key={category.id}
              type="button"
              disabled={disabled}
              aria-label={`${shown.symbol} ${label}, ${shown.rangeLabel}`}
              aria-pressed={isPicked}
              onClick={() => onPick(category.id)}
              className={cn(
                'flex flex-col items-start gap-0.5 rounded-md border px-3 py-1.5 text-left transition-colors',
                isPicked
                  ? 'border-primary bg-primary/10 text-ink'
                  : 'border-border-strong bg-surface-2 text-ink-muted hover:text-ink',
                disabled && !isPicked ? 'opacity-50' : null,
              )}
            >
              <span className="text-sm">
                <span className="font-mono">{shown.symbol}</span> {label}
              </span>
              <span className="tabular font-mono text-[11px] text-ink-faint">
                {shown.rangeLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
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

  
  
  const sideToMove = solver.sideToMove;
  const answer = solver.answer;
  const score = answer ? answerScore(answer) : 0;
  const verdict = drillVerdict(score);

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <InteractiveBoard
        fen={solver.fen}
        orientation={solver.orientation}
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
        {item.game ? <GameMeta game={item.game} /> : null}

        {answer ? (
          <>
            <p
              role="alert"
              className={cn('rounded-md border px-3 py-2 text-sm font-medium', verdict.className)}
            >
              {verdict.text}
              {answer.score !== undefined && score !== 1 ? (
                <span className="tabular ml-2 text-xs">
                  {STR.drills.scoreLabel}: {score.toFixed(1)}
                </span>
              ) : null}
            </p>
            <DrillSolution item={item} answer={answer} playedLossCp={solver.playedLossCp} />
            
            {item.fen ? <AnalyzeButton fen={item.fen} /> : null}
            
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
