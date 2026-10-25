import { CircleNotch } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import type { DrillItem } from '@/api/drills';
import { AnalyzeButton } from '@/features/analysis/components/open-in-analysis';
import { BoardLayout } from '@/features/board/components/board-layout';
import { orientationForSide } from '@/features/board/utils/chess-utils';
import { useBoardFlip } from '@/features/board/hooks/use-board-flip';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { BoardActionsRow } from '@/features/board/components/board-actions';
import { lastMoveOfUci } from '@/features/board/utils/move-targets';
import { moveVerdictBadge, type MoveVerdict } from '@/features/board/components/move-verdict-badge';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { TaskBack } from '@/features/task-actions/components/task-back';
import type { TaskExit } from '@/features/task-actions/constants';
import { GameMeta } from './game-meta';
import {
  answerScore,
  drillVerdict,
  verdictSourceLabel,
} from '@/features/drills/utils/drill-verdict';
import { DrillSolution } from './drill-solution';
import { EvalAnswer } from './eval-answer';
import type { DrillAnswer } from '@/features/drills/hooks/use-drill-solver';
import { useDrillSolver } from '@/features/drills/hooks/use-drill-solver';


export function DrillCard({
  item,
  onAnswer,
  actions,
  header,
  exit,
}: {
  item: DrillItem;
  onAnswer: (answer: DrillAnswer) => void;
  actions?: ReactNode;
  
  header?: ReactNode;
  
  exit: TaskExit;
}) {
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  const solver = useDrillSolver(item, onAnswer);
  
  const flip = useBoardFlip();

  
  
  const sideToMove = solver.sideToMove;
  const answer = solver.answer;
  const score = answer ? answerScore(answer) : 0;
  const verdict = drillVerdict(score, answer?.verdictSource);
  
  const mark = answer ? lastMoveOfUci(solver.playedUci) : null;
  const markVerdict: MoveVerdict =
    verdict.tone === 'success' ? 'correct' : verdict.tone === 'warning' ? 'neutral' : 'wrong';
  
  const sourceLabel = verdictSourceLabel(item.kind, answer?.verdictSource);
  
  const verdictNote: ReactNode = (
    <>
      {answer?.score !== undefined && score !== 1 ? (
        <span className="figure ml-2 text-xs">
          {STR.drills.scoreLabel}: {score.toFixed(1)}
        </span>
      ) : null}
      {sourceLabel !== null ? (
        <span className="ml-2 text-xs font-normal text-ink-2">{sourceLabel}</span>
      ) : null}
    </>
  );
  
  const inlineVerdict = item.kind === 'INTUITION' && Boolean(item.topMove);

  return (
    <BoardLayout
      header={header}
      back={<TaskBack exit={exit} />}
      
      meta={item.game ? <GameMeta game={item.game} /> : null}
      flip={flip}
      
      
      
      turn={solver.isMoveKind ? sideToMove : null}
      
      turnSpace={solver.isMoveKind}
      board={
        <InteractiveBoard
          fen={solver.fen}
          
          lastMove={lastMoveOfUci(solver.playedUci)}
          
          pieceBadge={mark ? moveVerdictBadge(markVerdict, mark.to) : null}
          
          orientation={orientationForSide(solver.sideToMove, flip.flipped)}
          squareStyles={solver.squareStyles}
          look={look}
          showNotation={prefs.showNotation}
          
          
          busy={solver.verdictPending}
          
          onPieceDrop={solver.isMoveKind && !solver.verdictPending ? solver.makeDrop : undefined}
          onSquareClick={
            solver.isMoveKind && !solver.verdictPending ? solver.selectSquare : undefined
          }
        />
      }
      panel={
        <>
          
          {solver.verdictPending ? (
            <p
              role="status"
              aria-busy="true"
              className="flex items-center gap-2 text-sm text-live-text"
            >
              <CircleNotch aria-hidden="true" className="size-4 motion-safe:animate-spin" />
              {STR.drills.evaluating}
            </p>
          ) : null}
          

          {answer ? (
            <>
              
              {inlineVerdict ? null : (
                <p
                  role="alert"
                  className={cn(
                    'rounded-md border px-3 py-2 text-sm font-medium',
                    verdict.className,
                  )}
                >
                  {verdict.text}
                  {verdictNote}
                </p>
              )}
              {answer.revalidate ? (
                <p className="rounded-md border border-hint-edge bg-hint-soft px-3 py-2 text-xs text-hint-text">
                  <span className="font-medium">{STR.drills.revalidateTitle}. </span>
                  {STR.drills.revalidateText}
                </p>
              ) : null}
              <DrillSolution
                item={item}
                answer={answer}
                playedLossCp={solver.playedLossCp}
                engineAssessment={solver.engineAssessment}
                candidates={solver.candidates}
                verdict={
                  inlineVerdict
                    ? { text: verdict.text, className: verdict.className, note: verdictNote }
                    : null
                }
              />
              
              {item.fen ? <AnalyzeButton fen={item.fen} /> : null}
              
              {solver.isMoveKind ? null : (
                <EvalAnswer
                  sideToMove={sideToMove}
                  answered={answer}
                  onPickCategory={solver.pickCategory}
                  onPickValue={solver.pickValue}
                />
              )}
            </>
          ) : (
            <>
              
              {solver.verdictPending || solver.isMoveKind ? null : (
                <EvalAnswer
                  sideToMove={sideToMove}
                  answered={null}
                  onPickCategory={solver.pickCategory}
                  onPickValue={solver.pickValue}
                />
              )}
            </>
          )}

          {actions}
          
          <BoardActionsRow />
        </>
      }
    />
  );
}
