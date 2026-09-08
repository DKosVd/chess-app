import type { Position } from '@/api/session';
import { Button } from '@/components/ui/button';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { useReviewTaskSolve } from '@/features/review/use-review-task-solve';
import { MoveHistoryPanel } from '@/features/session/move-history-panel';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function ReviewTaskPlayer({ position }: { position: Position }) {
  const {
    fen,
    feedback,
    finished,
    solved,
    moveHistory,
    makeDrop,
    selectSquare,
    hintPiece,
    hintMove,
    skip,
    squareStyles,
    submit,
  } = useReviewTaskSolve(position);
  const { prefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <InteractiveBoard
        fen={fen}
        orientation={prefs.boardOrientation}
        squareStyles={squareStyles}
        lightSquare={theme.light}
        darkSquare={theme.dark}
        showNotation={prefs.showNotation}
        onPieceDrop={makeDrop}
        onSquareClick={selectSquare}
      />

      <div className="flex w-full flex-col gap-3 lg:w-64">
        <MoveHistoryPanel moves={moveHistory} />

        {!finished ? (
          <>
            {feedback === 'wrong' && (
              <p role="alert" className="text-sm text-danger">
                {STR.session.wrongText}
              </p>
            )}
            <Button variant="outline" size="sm" onClick={hintPiece}>
              {STR.session.hintPiece}
            </Button>
            <Button variant="outline" size="sm" onClick={hintMove}>
              {STR.session.hintMove}
            </Button>
            <Button variant="ghost" size="sm" onClick={skip}>
              {STR.session.skip}
            </Button>
          </>
        ) : (
          <>
            <p
              className={cn(
                'rounded-md border border-border-strong px-3 py-2 text-sm font-medium',
                solved ? 'bg-success/10 text-success' : 'text-ink-muted',
              )}
            >
              {solved ? STR.session.solvedText : STR.session.skippedText}
            </p>
            <div className="flex flex-col items-start gap-2">
              <Button size="sm" type="button" onClick={submit}>
                {STR.review.done}
              </Button>
              <p className="text-xs text-ink-faint">{STR.review.doneHint}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
