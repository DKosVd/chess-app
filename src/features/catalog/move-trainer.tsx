import { useCallback, type ReactNode } from 'react';
import type { CourseVariation } from '@/api/catalog';
import { Button } from '@/components/ui/button';
import { BoardLayout } from '@/features/board/board-layout';
import { orientationForSide, turnOf } from '@/features/board/chess-utils';
import { MoveList } from '@/features/board/move-list';
import { useBoardFlip } from '@/features/board/use-board-flip';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { useBoardLook } from '@/features/board-prefs/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { PositionNotice } from '@/features/session/position-player';
import type { CourseLine } from '@/features/catalog/course-line';
import { useCourseLine } from '@/features/catalog/use-course-line';
import {
  useMoveTrainer,
  type LineMoveMark,
  type TrainerResult,
} from '@/features/catalog/use-move-trainer';
import { STR } from '@/ui/strings';


function MoveTrainerHeader({ variation }: { variation: CourseVariation }) {
  return (
    <div className="flex max-w-xl flex-col gap-1">
      <h2 className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
        {variation.title}
      </h2>
      {variation.text ? <p className="text-[13px] text-ink-3">{variation.text}</p> : null}
    </div>
  );
}


function MoveTrainerMeta({
  variation,
  pageMeta,
}: {
  variation: CourseVariation;
  pageMeta?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      {pageMeta}
      <MoveTrainerHeader variation={variation} />
    </div>
  );
}


const MARK_LABEL: Record<Exclude<LineMoveMark, null>, string> = {
  your: STR.trainer.yourMove,
  auto: STR.trainer.autoMove,
};


const NO_MISTAKES: TrainerResult = { perfect: true, mistakes: 0 };


function MoveTrainerBody({
  header,
  line,
  onComplete,
  onExit,
}: {
  
  header?: ReactNode;
  
  line: CourseLine;
  onComplete: (result: TrainerResult) => void;
  onExit: () => void;
}) {
  const trainer = useMoveTrainer(line, onComplete);
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  
  const flip = useBoardFlip();

  const running = trainer.phase === 'running';
  const result = trainer.result ?? NO_MISTAKES;

  
  const badgeOf = useCallback(
    (nodeId: string) => {
      const mark = trainer.markOf(nodeId);
      return mark ? MARK_LABEL[mark] : null;
    },
    [trainer.markOf],
  );

  return (
    <BoardLayout
      header={header}
      turn={running ? turnOf(trainer.fen) : null}
      flip={flip}
      board={
        <InteractiveBoard
          fen={trainer.fen}
          
          orientation={orientationForSide(trainer.userColor, flip.flipped)}
          squareStyles={trainer.squareStyles}
          look={look}
          showNotation={prefs.showNotation}
          onPieceDrop={trainer.makeDrop}
          onSquareClick={trainer.selectSquare}
          promotion={trainer.promotion}
          onPromotionPick={trainer.pickPromotion}
          onPromotionCancel={trainer.cancelPromotion}
        />
      }
      panel={
        <>
          <MoveList
            tokens={trainer.tokens}
            currentId={trainer.currentId}
            badgeOf={badgeOf}
            title={STR.trainer.movesLabel}
          />

          {running ? (
            <>
              {trainer.feedback === 'wrong' && (
                <p role="alert" className="text-sm text-miss-text">
                  {STR.trainer.wrongText}
                </p>
              )}
              <Button variant="outline" size="sm" type="button" onClick={trainer.revealMove}>
                {STR.trainer.showMove}
              </Button>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1 rounded-md border border-border bg-surface-2 px-3 py-2">
                <p className="text-sm font-medium text-ink">{STR.trainer.doneTitle}</p>
                <p className="text-sm">
                  {result.perfect ? (
                    <span className="text-good-text">{STR.trainer.donePerfect}</span>
                  ) : (
                    <span className="text-ink">
                      {STR.trainer.doneMistakes}
                      {result.mistakes > 0 ? `: ${result.mistakes}` : ''}
                    </span>
                  )}
                </p>
              </div>
              <Button variant="outline" size="sm" type="button" onClick={trainer.reset}>
                {STR.trainer.repeat}
              </Button>
            </>
          )}

          
          <Button variant="ghost" size="sm" type="button" className="self-start" onClick={onExit}>
            {STR.trainer.backToVariations}
          </Button>
        </>
      }
    />
  );
}


export function MoveTrainer({
  variation,
  courseColor,
  pageMeta,
  onComplete,
  onExit,
}: {
  variation: CourseVariation;
  
  courseColor: string;
  
  pageMeta?: ReactNode;
  onComplete: (result: TrainerResult) => void;
  onExit: () => void;
}) {
  const line = useCourseLine(variation, courseColor);
  const meta = <MoveTrainerMeta variation={variation} pageMeta={pageMeta} />;

  return line ? (
    <MoveTrainerBody line={line} onComplete={onComplete} onExit={onExit} header={meta} />
  ) : (
    
    
    <div className="flex flex-col items-start gap-3">
      <PositionNotice header={meta} text={STR.course.noLine} />
      <Button variant="outline" size="sm" type="button" onClick={onExit}>
        {STR.trainer.backToVariations}
      </Button>
    </div>
  );
}
