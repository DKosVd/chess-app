import { ArrowUpRight, Check, Eye, EyeSlash } from '@phosphor-icons/react';
import { useEffect, useRef, type ReactNode } from 'react';
import type { CourseLineType, CourseVariation } from '@/api/catalog';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { moveVerdictBadge } from '@/features/board/components/move-verdict-badge';
import { VERDICT_REGION_CLASS } from '@/ui/tone';
import { cn } from '@/lib/cn';
import { BoardLayout } from '@/features/board/components/board-layout';
import { orientationForSide, turnOf } from '@/features/board/utils/chess-utils';
import { HistoryPanel } from '@/features/board/components/history-panel';
import { useBoardFlip } from '@/features/board/hooks/use-board-flip';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { useIsMobilePanel } from '@/features/board/hooks/use-is-mobile-panel';
import { PositionNotice } from '@/features/session/components/position-player';
import { VideoBlock } from '@/features/video/components/video-block';
import { videoSourceOf } from '@/features/video/utils/video-source';
import type { CourseLine } from '@/features/catalog/utils/course-line';
import { continueTarget } from '@/features/catalog/utils/continue-target';
import { useCourseLine } from '@/features/catalog/hooks/use-course-line';
import { useLineView } from '@/features/catalog/hooks/use-line-view';
import { splitLineTitle } from '@/features/catalog/utils/line-title';
import { useMoveTrainer, type TrainerResult } from '@/features/catalog/hooks/use-move-trainer';
import { TaskActions } from '@/features/task-actions/components/task-actions';
import { TaskHintButton } from '@/features/task-actions/components/task-hints';
import { STR } from '@/ui/strings';


export interface TrainerSeries {
  done: number;
  target: number;
  
  solved: boolean;
}


function MoveTrainerHeader({ variation }: { variation: CourseVariation }) {
  
  
  const { title } = splitLineTitle(variation.title);

  return (
    <div className="flex max-w-xl flex-col gap-1">
      <h2 className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
        {title}
      </h2>
      {variation.text ? <p className="text-[13px] text-ink-3">{variation.text}</p> : null}
    </div>
  );
}


const NO_MISTAKES: TrainerResult = { perfect: true, mistakes: 0 };


function LineModeToggle({
  visible,
  reading,
  done,
  onToggle,
}: {
  
  visible: boolean;
  
  reading: boolean;
  
  done: boolean;
  onToggle: () => void;
}) {
  
  
  
  const hint = visible
    ? reading && !done
      ? STR.trainer.backToTraining
      : STR.trainer.hideMoves
    : STR.trainer.showMoves;
  return (
    <Tooltip label={hint}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-7 text-ink-2"
        aria-label={STR.trainer.showMoves}
        aria-pressed={visible}
        onClick={onToggle}
      >
        {visible ? (
          <EyeSlash aria-hidden="true" className="size-4" />
        ) : (
          <Eye aria-hidden="true" className="size-4" />
        )}
      </Button>
    </Tooltip>
  );
}


function MoveTrainerBody({
  variation,
  line,
  onRefresh,
  onComplete,
  onExit,
  exitLabel,
  series,
  note,
  firstPass = false,
  showLine = false,
  onContinue,
  depthMoves = null,
  kind = 'repeat',
  autoAdvance = false,
}: {
  variation: CourseVariation;
  
  line: CourseLine;
  
  onRefresh?: (() => void) | undefined;
  onComplete: (result: TrainerResult) => void;
  
  onExit?: (() => void) | undefined;
  
  exitLabel?: string | undefined;
  
  series?: TrainerSeries | undefined;
  
  note?: ReactNode;
  
  firstPass?: boolean;
  
  showLine?: boolean;
  
  onContinue?: (() => void) | undefined;
  
  depthMoves?: number | null;
  
  kind?: CourseLineType;
  
  autoAdvance?: boolean;
}) {
  const trainer = useMoveTrainer(line, onComplete, { firstPass, depthMoves, kind });
  
  const view = useLineView(
    line,
    {
      fen: trainer.fen,
      currentId: trainer.currentId,
      ply: trainer.shownPly,
      finished: trainer.phase === 'done',
    },
    { showList: firstPass && showLine },
  );
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  
  const flip = useBoardFlip();
  
  const mobilePanel = useIsMobilePanel();

  const running = trainer.phase === 'running';
  const result = trainer.result ?? NO_MISTAKES;
  
  const lineLearned = kind === 'exercise' || continueTarget(series) === 'next';
  
  const autoResult = trainer.result;
  const resetTrainer = trainer.reset;
  
  const doneAtFinish = useRef<number | null>(null);
  const seriesDone = series?.done ?? null;
  useEffect(() => {
    if (autoResult === null) {
      doneAtFinish.current = null;
      return;
    }
    if (doneAtFinish.current === null) doneAtFinish.current = seriesDone;
  }, [autoResult, seriesDone]);

  useEffect(() => {
    if (!autoAdvance || autoResult === null) return;
    const before = doneAtFinish.current;
    
    if (before !== null && seriesDone !== null && seriesDone <= before) return;
    if (lineLearned) {
      onContinue?.();
      return;
    }
    resetTrainer();
  }, [autoAdvance, autoResult, doneAtFinish, lineLearned, onContinue, resetTrainer, seriesDone]);
  
  const video = videoSourceOf(variation);

  
  const lineToggle = (
    <LineModeToggle
      visible={view.listVisible}
      reading={view.reading}
      done={!running}
      onToggle={view.toggle}
    />
  );
  const history = (
    <HistoryPanel
      list={{
        tokens: view.tokens,
        currentId: view.currentId,
        onJump: view.onJump,
        title: STR.trainer.movesLabel,
        header: mobilePanel ? undefined : lineToggle,
      }}
      nav={
        view.nav
          ? {
              canPrev: view.nav.canPrev,
              canNext: view.nav.canNext,
              onStart: view.nav.toStart,
              onPrev: view.nav.toPrev,
              onNext: view.nav.toNext,
              onEnd: view.nav.toEnd,
              ply: view.nav.ply,
            }
          : undefined
      }
    />
  );

  return (
    <BoardLayout
      header={<MoveTrainerHeader variation={variation} />}
      
      turn={view.reading || running ? turnOf(view.fen) : null}
      turnSpace
      videoPanel={video != null}
      
      listView
      flip={flip}
      board={
        <InteractiveBoard
          fen={view.fen}
          
          lastMove={view.lastMove}
          
          orientation={orientationForSide(trainer.userColor, flip.flipped)}
          
          arrows={view.arrows}
          
          squareStyles={view.interactive ? trainer.squareStyles : view.squareStyles}
          look={look}
          showNotation={prefs.showNotation}
          
          pieceBadge={
            view.interactive && trainer.lastMoveMark
              ? moveVerdictBadge(trainer.lastMoveMark.verdict, trainer.lastMoveMark.square)
              : null
          }
          
          onPieceDrop={view.interactive ? trainer.makeDrop : undefined}
          onSquareClick={view.interactive ? trainer.selectSquare : undefined}
          
          
          onInputStart={trainer.onInputStart}
          promotion={trainer.promotion}
          onPromotionPick={trainer.pickPromotion}
          onPromotionCancel={trainer.cancelPromotion}
        />
      }
      panel={
        <>
          
          {video ? (
            <VideoBlock source={video} title={STR.video.titles.line} onRefresh={onRefresh} />
          ) : null}

          
          {mobilePanel ? (
            <div className="flex items-start gap-2">
              <div className="shrink-0">{lineToggle}</div>
              <div className="min-w-0 flex-1">{history}</div>
            </div>
          ) : (
            history
          )}

          
          {running && !view.reading ? (
            <TaskActions
              stretch
              beforeReveal={
                trainer.canHint ? (
                  <TaskHintButton
                    className="min-w-0 flex-1"
                    icon={<ArrowUpRight aria-hidden="true" />}
                    onClick={trainer.revealMove}
                  >
                    {STR.trainer.showMove}
                  </TaskHintButton>
                ) : undefined
              }
              onReveal={kind === 'exercise' ? trainer.revealSolution : undefined}
            />
          ) : null}

          
          {running && !view.reading ? (
            <>
              
              {trainer.feedback === 'wrong' && (
                <p
                  role="alert"
                  className={cn(
                    'rounded-md border px-3 py-2 text-sm font-medium',
                    VERDICT_REGION_CLASS.danger,
                  )}
                >
                  {STR.session.wrongText}
                </p>
              )}
              
              {trainer.feedback === 'alternative' && (
                <p
                  role="status"
                  className="rounded-md border border-hint-edge bg-hint-soft px-3 py-2 text-sm font-medium text-hint-text"
                >
                  {STR.session.alternativeText}
                </p>
              )}
              
            </>
          ) : null}

          
          {kind === 'repeat' && series ? (
            <div className="flex flex-col gap-0.5 rounded-md border border-border bg-surface-2 px-3 py-2">
              <p className="text-sm font-medium text-ink">{STR.trainer.seriesTitle}</p>
              {series.solved ? (
                <span className="flex items-center gap-1.5 text-[13px]">
                  <Check aria-hidden="true" className="size-4 shrink-0 text-good-text" />
                  <span className="text-good-text">{STR.trainer.seriesDone}</span>
                </span>
              ) : (
                <>
                  <p className="figure text-[13px] text-ink-2">
                    
                    {Math.min(series.done, series.target)} / {series.target}
                  </p>
                </>
              )}
            </div>
          ) : null}

          
          {note ? <div className="flex flex-col gap-2">{note}</div> : null}

          
          {running ? null : (
            <>
              {kind === 'theoretic' ? (
                
                <>
                  <p className="rounded-md border border-border bg-surface-2 px-3 py-2 text-sm text-ink-2">
                    {STR.trainer.theoryNote}
                  </p>
                  {onContinue ? (
                    <Button size="sm" type="button" className="self-start" onClick={onContinue}>
                      {STR.trainer.continue}
                    </Button>
                  ) : null}
                </>
              ) : (
                <>
                  <div className="flex flex-col gap-1 rounded-md border border-border bg-surface-2 px-3 py-2">
                    
                    <p className="text-sm font-medium text-ink">
                      {kind === 'exercise'
                        ? trainer.revealed
                          ? STR.trainer.taskUnsolved
                          : STR.trainer.taskSolved
                        : STR.trainer.doneTitle}
                    </p>
                    <p className="text-sm">
                      {kind === 'exercise' && trainer.revealed ? (
                        <span className="text-ink-2">{STR.trainer.solutionShown}</span>
                      ) : result.perfect ? (
                        <span className="text-good-text">{STR.trainer.donePerfect}</span>
                      ) : result.mistakes > 0 ? (
                        <span className="text-ink">
                          {STR.trainer.doneMistakes}: {result.mistakes}
                        </span>
                      ) : (
                        
                        <span className="text-ink-2">{STR.trainer.doneHinted}</span>
                      )}
                    </p>
                  </div>
                  
                  {trainer.hasKeys || onContinue ? (
                    <Button
                      size="sm"
                      type="button"
                      className="self-start"
                      onClick={lineLearned ? (onContinue ?? trainer.reset) : trainer.reset}
                    >
                      {STR.trainer.continue}
                    </Button>
                  ) : null}
                </>
              )}
            </>
          )}

          
          {onExit ? (
            <Button variant="ghost" size="sm" type="button" className="self-start" onClick={onExit}>
              {exitLabel ?? STR.trainer.backToVariations}
            </Button>
          ) : null}
        </>
      }
    />
  );
}


export function MoveTrainer({
  variation,
  courseColor,
  onRefresh,
  onComplete,
  onExit,
  exitLabel,
  series,
  note,
  firstPass,
  showLine,
  onContinue,
  depthMoves,
  kind,
  autoAdvance,
}: {
  variation: CourseVariation;
  
  courseColor: string;
  
  onRefresh?: (() => void) | undefined;
  onComplete: (result: TrainerResult) => void;
  
  onExit?: (() => void) | undefined;
  
  exitLabel?: string | undefined;
  
  series?: TrainerSeries | undefined;
  
  note?: ReactNode;
  
  firstPass?: boolean;
  
  onContinue?: (() => void) | undefined;
  
  showLine?: boolean;
  
  depthMoves?: number | null;
  
  kind?: CourseLineType;
  
  autoAdvance?: boolean;
}) {
  const line = useCourseLine(variation, courseColor);

  return line ? (
    <MoveTrainerBody
      variation={variation}
      line={line}
      onRefresh={onRefresh}
      onComplete={onComplete}
      onExit={onExit}
      exitLabel={exitLabel}
      series={series}
      note={note}
      firstPass={firstPass}
      showLine={showLine}
      onContinue={onContinue}
      depthMoves={depthMoves}
      kind={kind}
      autoAdvance={autoAdvance}
    />
  ) : (
    
    
    <div className="flex flex-col items-start gap-3">
      <PositionNotice
        header={<MoveTrainerHeader variation={variation} />}
        text={STR.course.noLine}
      />
    </div>
  );
}
