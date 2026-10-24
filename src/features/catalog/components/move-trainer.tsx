import { Check, Eye, EyeOff } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import type { CourseVariation } from '@/api/catalog';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { BoardLayout } from '@/features/board/components/board-layout';
import { orientationForSide, turnOf } from '@/features/board/utils/chess-utils';
import { HistoryPanel } from '@/features/board/components/history-panel';
import { useBoardFlip } from '@/features/board/hooks/use-board-flip';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { PositionNotice } from '@/features/session/components/position-player';
import { VideoBlock } from '@/features/video/components/video-block';
import { videoSourceOf } from '@/features/video/utils/video-source';
import type { CourseLine } from '@/features/catalog/utils/course-line';
import { lineText } from '@/features/catalog/utils/course-line';
import { continueTarget } from '@/features/catalog/utils/continue-target';
import { useCourseLine } from '@/features/catalog/hooks/use-course-line';
import { useLineView } from '@/features/catalog/hooks/use-line-view';
import { useLineText } from '@/features/catalog/hooks/use-line-text';
import { splitLineTitle } from '@/features/catalog/utils/line-title';
import { useMoveTrainer, type TrainerResult } from '@/features/catalog/hooks/use-move-trainer';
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
  reading,
  done,
  onToggle,
}: {
  reading: boolean;
  
  done: boolean;
  onToggle: () => void;
}) {
  const hint = reading
    ? done
      ? STR.trainer.hideMoves
      : STR.trainer.backToTraining
    : STR.trainer.showMoves;
  return (
    <Tooltip label={hint}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-7 text-ink-2"
        aria-label={STR.trainer.showMoves}
        aria-pressed={reading}
        onClick={onToggle}
      >
        {reading ? (
          <EyeOff aria-hidden="true" className="size-4" />
        ) : (
          <Eye aria-hidden="true" className="size-4" />
        )}
      </Button>
    </Tooltip>
  );
}


function LineTextToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <Tooltip label={shown ? STR.trainer.hideLine : STR.trainer.showLine}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-7 text-ink-2"
        aria-label={STR.trainer.lineTitle}
        aria-pressed={shown}
        onClick={onToggle}
      >
        {shown ? (
          <EyeOff aria-hidden="true" className="size-4" />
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
  theory = false,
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
  
  theory?: boolean;
  
  autoAdvance?: boolean;
}) {
  const trainer = useMoveTrainer(line, onComplete, { firstPass, depthMoves, theory });
  
  const view = useLineView(line, {
    fen: trainer.fen,
    currentId: trainer.currentId,
    ply: trainer.shownPly,
    finished: trainer.phase === 'done',
  });
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  
  const flip = useBoardFlip();

  const running = trainer.phase === 'running';
  const result = trainer.result ?? NO_MISTAKES;
  
  const lineLearned = continueTarget(series) === 'next';
  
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
  
  const lineTextNote = firstPass && showLine ? lineText(variation.pgn ?? '') : null;
  
  
  const lineNote = useLineText(lineTextNote, firstPass);

  return (
    <BoardLayout
      header={<MoveTrainerHeader variation={variation} />}
      
      turn={view.reading || running ? turnOf(view.fen) : null}
      videoPanel={video != null}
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

          
          {lineNote.text ? (
            <div className="flex flex-col gap-1 rounded-md border border-border bg-surface-2 px-3 py-2">
              <p className="text-sm font-medium text-ink">{STR.trainer.lineTitle}</p>
              <p className="font-mono text-[13px] break-words text-ink-2">{lineNote.text}</p>
            </div>
          ) : null}

          
          <HistoryPanel
            list={{
              header: (
                <div className="flex items-center justify-between gap-1">
                  <LineModeToggle reading={view.reading} done={!running} onToggle={view.toggle} />
                  {lineNote.available ? (
                    <LineTextToggle shown={lineNote.shown} onToggle={lineNote.toggle} />
                  ) : null}
                </div>
              ),
              tokens: view.tokens,
              currentId: view.currentId,
              onJump: view.onJump,
              title: STR.trainer.movesLabel,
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

          
          {running && !view.reading ? (
            <>
              
              {firstPass && trainer.hasKeys ? (
                <p className="text-[13px] text-ink-3">{STR.trainer.firstPassNote}</p>
              ) : null}
              {trainer.feedback === 'wrong' && (
                <p role="alert" className="text-sm text-miss-text">
                  {STR.trainer.wrongText}
                </p>
              )}
              {firstPass && trainer.hasKeys ? (
                <Button variant="outline" size="sm" type="button" onClick={trainer.revealMove}>
                  {STR.trainer.showMove}
                </Button>
              ) : null}
            </>
          ) : null}

          
          {series && !theory ? (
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
                  <p className="text-[13px] text-ink-3">{STR.trainer.seriesHint}</p>
                </>
              )}
            </div>
          ) : null}

          
          {note ? <div className="flex flex-col gap-2">{note}</div> : null}

          
          {running ? null : (
            <>
              {theory ? (
                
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
  theory,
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
  
  theory?: boolean;
  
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
      theory={theory}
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
