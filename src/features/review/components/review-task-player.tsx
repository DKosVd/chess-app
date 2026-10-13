import { useMemo, type ReactNode } from 'react';
import type { Position } from '@/api/session';
import { Button } from '@/components/ui/button';
import { BoardLayout } from '@/features/board/components/board-layout';
import { orientationForSide, turnOf } from '@/features/board/utils/chess-utils';
import { HistoryPanel } from '@/features/board/components/history-panel';
import { markupArrows, markupSquareStyles } from '@/features/board/utils/markup-styles';
import { useBoardFlip } from '@/features/board/hooks/use-board-flip';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { lineNotes, type SolutionLine } from '@/features/board/utils/solution';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { useReviewAttempt } from '@/features/review/hooks/use-review-attempt';
import { useReviewTaskSolve } from '@/features/review/hooks/use-review-task-solve';
import { positionLine } from '@/features/session/utils/position-line';
import { PositionNotice } from '@/features/session/components/position-player';
import { usePlayedHistory } from '@/features/session/hooks/use-played-history';
import { TaskBack } from '@/features/task-actions/components/task-back';
import type { TaskExit } from '@/features/task-actions/constants';
import { VideoBlock } from '@/features/video/components/video-block';
import { videoSourceOf } from '@/features/video/utils/video-source';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function ReviewTaskPlayer({
  position,
  header,
  exit,
  mediaRefresh,
}: {
  position: Position;
  
  header?: ReactNode;
  
  exit: TaskExit;
  
  mediaRefresh?: () => void;
}) {
  const line = positionLine(position);
  if (!line) return <PositionNotice header={header} text={STR.common.noSolution} />;

  return (
    <ReviewTaskBoard
      position={position}
      line={line}
      header={header}
      exit={exit}
      mediaRefresh={mediaRefresh}
    />
  );
}


function ReviewTaskBoard({
  position,
  line,
  header,
  exit,
  mediaRefresh,
}: {
  position: Position;
  line: SolutionLine;
  header?: ReactNode;
  exit: TaskExit;
  mediaRefresh?: () => void;
}) {
  const userId = useAuthStore((s) => s.user?.id);
  const { finished, solved, ...solver } = useReviewTaskSolve(line);
  const attempt = useReviewAttempt(userId, position.id);
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  
  const flip = useBoardFlip();
  
  const notes = useMemo(() => (finished ? lineNotes(line) : undefined), [line, finished]);
  
  
  const history = usePlayedHistory(line.fen, solver.fen, solver.moveHistory, line.prefix, notes);
  
  
  const markupArrowsOfBoard = useMemo(() => markupArrows(history.markup), [history.markup]);
  const markupStyles = useMemo(() => markupSquareStyles(history.markup), [history.markup]);

  const handleDone = () => {
    if (finished && !attempt.isPending && !attempt.isSuccess) {
      attempt.submit(finished);
    }
  };

  return (
    <BoardLayout
      header={header}
      
      back={<TaskBack exit={exit} />}
      turn={finished ? null : turnOf(history.fen)}
      flip={flip}
      board={
        <InteractiveBoard
          fen={history.fen}
          
          arrows={markupArrowsOfBoard}
          lastMove={history.lastMove}
          
          orientation={orientationForSide(turnOf(line.fen), flip.flipped)}
          
          
          
          squareStyles={
            history.viewing ? markupStyles : { ...solver.squareStyles, ...markupStyles }
          }
          look={look}
          showNotation={prefs.showNotation}
          onPieceDrop={history.viewing ? undefined : solver.makeDrop}
          onSquareClick={history.viewing ? undefined : solver.selectSquare}
        />
      }
      panel={
        <>
          <HistoryPanel
            list={{
              tokens: history.tokens,
              currentId: history.currentId,
              onJump: history.jumpTo,
            }}
            nav={{
              canPrev: history.canPrev,
              canNext: history.canNext,
              onStart: history.toStart,
              onPrev: history.toPrev,
              onNext: history.toNext,
              onEnd: history.toEnd,
            }}
          />

          {history.viewing ? (
            <p role="status" className="text-[13px] text-hint-text">
              {STR.session.historyViewing}
            </p>
          ) : !finished ? (
            <>
              {solver.feedback === 'wrong' && (
                <p role="alert" className="text-sm text-miss-text">
                  {STR.session.wrongText}
                </p>
              )}
              <Button variant="outline" size="sm" onClick={solver.hintPiece}>
                {STR.session.hintPiece}
              </Button>
              <Button variant="outline" size="sm" onClick={solver.hintMove}>
                {STR.session.hintMove}
              </Button>
            </>
          ) : attempt.isSuccess ? (
            <p
              role="status"
              className={cn(
                'rounded-md border border-good-edge px-3 py-2 text-sm font-medium bg-good-soft text-good-text',
              )}
            >
              {STR.review.attemptSent}
            </p>
          ) : (
            <>
              <p
                role="status"
                className={cn(
                  'rounded-md border border-border-strong px-3 py-2 text-sm font-medium',
                  solved ? 'bg-good-soft text-good-text' : 'text-ink-2',
                )}
              >
                {solved ? STR.session.solvedText : STR.session.skippedText}
              </p>
              {attempt.isError ? (
                <p role="alert" className="text-sm text-miss-text">
                  {STR.review.attemptError}
                </p>
              ) : null}
              <div className="flex flex-col items-start gap-2">
                <Button size="sm" type="button" disabled={attempt.isPending} onClick={handleDone}>
                  {attempt.isPending ? STR.common.loading : STR.review.done}
                </Button>
                <p className="text-xs text-ink-3">{STR.review.doneHint}</p>
              </div>
            </>
          )}

          
          {finished ? (
            <VideoBlock
              source={videoSourceOf(position)}
              title={STR.video.titles.position}
              onRefresh={mediaRefresh}
            />
          ) : null}
        </>
      }
    />
  );
}
