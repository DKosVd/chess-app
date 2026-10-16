import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Position } from '@/api/session';
import { Button } from '@/components/ui/button';
import { AreaLoader } from '@/components/ui/loader';
import { AnalyzeButton } from '@/features/analysis/components/open-in-analysis';
import { BoardLayout } from '@/features/board/components/board-layout';
import { orientationForSide, turnOf, type Side } from '@/features/board/utils/chess-utils';
import { useBoardFlip } from '@/features/board/hooks/use-board-flip';
import { InteractiveBoard, type BoardArrow } from '@/features/board/components/interactive-board';
import {
  lineNotes,
  mainlineMovesOf,
  viewTreeFromSolution,
  type SolutionLine,
} from '@/features/board/utils/solution';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { EngineAnalysisPanel } from '@/features/engine/components/engine-analysis-panel';
import { positionLine } from '@/features/session/utils/position-line';
import { positionMeta } from '@/features/session/utils/position-meta';
import { usePosition } from '@/features/session/hooks/use-position';
import { usePositionSolve } from '@/features/session/hooks/use-position-solve';
import { usePlayedHistory } from '@/features/session/hooks/use-played-history';
import type { SolvedAttempt } from '@/features/session/utils/position-solver';
import { markupArrows, markupSquareStyles } from '@/features/board/utils/markup-styles';
import { solutionNodeById } from '@/features/board/utils/solution';
import { VideoBlock } from '@/features/video/components/video-block';
import { videoSourceOf } from '@/features/video/utils/video-source';
import { HistoryPanel } from '@/features/board/components/history-panel';
import { useTreeViewer } from '@/features/board/hooks/use-tree-viewer';
import { TaskActions } from '@/features/task-actions/components/task-actions';
import { TaskHints } from '@/features/task-actions/components/task-hints';
import { TaskBack } from '@/features/task-actions/components/task-back';
import { SolutionRevealPanel } from '@/features/task-actions/components/solution-reveal';
import type { TaskExit } from '@/features/task-actions/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { VERDICT_REGION_CLASS } from '@/ui/tone';


const NO_ARROWS: readonly BoardArrow[] = [];


export function PositionHeader({
  position,
  index,
  total,
}: {
  position: Position;
  index: number;
  total: number;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
          {position.questionTitle}
        </h2>
        <span className="figure text-[13px] text-ink-3">
          {index + 1} / {total}
        </span>
      </div>
      {position.questionDescription && (
        <p className="mt-1 max-w-[68ch] text-sm text-ink-2">{position.questionDescription}</p>
      )}
    </div>
  );
}



const NO_MOVES: never[] = [];

export interface BoardSendState {
  
  status: 'idle' | 'sending' | 'failed';
  
  sending: string;
  
  error: string | null;
  onRetry: () => void;
}


export function PositionNotice({ header, text }: { header?: ReactNode; text: string }) {
  return (
    <div className="flex flex-col gap-3">
      {header}
      
      <p
        role="status"
        className="rounded-md border border-border bg-surface-2 px-3 py-2 text-sm text-ink-2"
      >
        {text}
      </p>
    </div>
  );
}


export function PositionBoardBody({
  header,
  position,
  onAttempt,
  allowEngine = true,
  allowSkip = true,
  enginePanel,
  warnAlternatives = false,
  submitOnSolve,
  freeHints,
  send,
  exit,
  onNext,
  revealSkip,
  onRevealSolved,
  panelExtra,
  mediaRefresh,
  moves = 'list',
  wholeLineWhenSolved = false,
}: {
  
  header?: ReactNode;
  position: Position;
  onAttempt: (attempt: SolvedAttempt) => void;
  allowEngine?: boolean;
  
  allowSkip?: boolean;
  
  enginePanel?: (view: {
    fen: string;
    turn: Side;
    onArrows: (arrows: BoardArrow[]) => void;
  }) => ReactNode;
  
  warnAlternatives?: boolean;
  
  submitOnSolve?: 'immediate' | 'delayed';
  
  freeHints?: number;
  
  send?: BoardSendState;
  
  exit: TaskExit;
  
  onNext?: () => void;
  
  revealSkip?: boolean;
  
  onRevealSolved?: (attempt: SolvedAttempt) => void;
  
  panelExtra?: ReactNode;
  
  mediaRefresh?: () => void;
  
  moves?: 'list' | 'nav';
  
  wholeLineWhenSolved?: boolean;
}) {
  
  
  
  const line = useMemo(() => positionLine(position), [position]);
  
  
  
  const video = videoSourceOf(position);
  if (!line) return <PositionNotice header={header} text={STR.common.noSolution} />;

  return (
    <SolutionBoardBody
      header={header}
      line={line}
      onAttempt={onAttempt}
      allowEngine={allowEngine}
      allowSkip={allowSkip}
      enginePanel={enginePanel}
      warnAlternatives={warnAlternatives}
      submitOnSolve={submitOnSolve}
      freeHints={freeHints}
      
      wordsHint={positionMeta(position)}
      
      analyzePgn={position.pgn}
      send={send}
      exit={exit}
      onNext={onNext}
      revealSkip={revealSkip}
      onRevealSolved={onRevealSolved}
      panelExtra={panelExtra}
      
      video={
        video ? (
          <VideoBlock source={video} title={STR.video.titles.position} onRefresh={mediaRefresh} />
        ) : null
      }
      moves={moves}
      wholeLineWhenSolved={wholeLineWhenSolved}
    />
  );
}


function HintNotice({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p role="status" className="text-[13px] text-hint-text">
      {text}
    </p>
  );
}


export function SolutionBoardBody({
  header,
  line,
  onAttempt,
  allowEngine = true,
  allowSkip = true,
  mateWins = false,
  submitOnSolve,
  warnAlternatives = false,
  freeHints,
  wordsHint,
  analyzePgn,
  enginePanel,
  send,
  exit,
  onNext,
  revealSkip = true,
  hintNotice,
  revealNotice,
  wrongNotice,
  verdictInPanel = false,
  onRevealSolved,
  panelExtra,
  video,
  moves = 'list',
  wholeLineWhenSolved = false,
}: {
  header?: ReactNode;
  line: SolutionLine;
  onAttempt: (attempt: SolvedAttempt) => void;
  allowEngine?: boolean;
  
  allowSkip?: boolean;
  
  mateWins?: boolean;
  
  submitOnSolve?: 'immediate' | 'delayed';
  
  warnAlternatives?: boolean;
  
  freeHints?: number;
  
  analyzePgn?: string;
  
  wordsHint?: string;
  
  moves?: 'list' | 'nav';
  
  wholeLineWhenSolved?: boolean;
  
  enginePanel?: (view: {
    fen: string;
    turn: Side;
    onArrows: (arrows: BoardArrow[]) => void;
  }) => ReactNode;
  send?: BoardSendState;
  
  exit: TaskExit;
  
  onNext?: () => void;
  
  revealSkip?: boolean;
  
  hintNotice?: string;
  
  wrongNotice?: string;
  
  verdictInPanel?: boolean;
  
  revealNotice?: string;
  
  onRevealSolved?: (attempt: SolvedAttempt) => void;
  
  panelExtra?: ReactNode;
  
  video?: ReactNode;
}) {
  const {
    fen,
    feedback,
    pending,
    revealed,
    
    hintsExhausted,
    reveal,
    hintUsed,
    moveHistory,
    makeDrop,
    selectSquare,
    promotion,
    pickPromotion,
    cancelPromotion,
    hintPiece,
    hintWords,
    wordsShown,
    hintMove,
    skip,
    squareStyles,
    engineOn,
    toggleEngine,
    analysisStatus,
    analysisEval,
    analyzeTarget,
    advanceNow,
    closedAttempt,
  } = usePositionSolve(line, onAttempt, {
    engineAfter: allowEngine,
    mateWins,
    submitOnSolve,
    warnAlternatives,
    freeHints,
    sourcePgn: analyzePgn,
  });
  
  const solved = pending !== null && pending.result !== 'SKIPPED';
  
  const [engineArrows, setEngineArrows] = useState<readonly BoardArrow[]>(NO_ARROWS);
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  
  const flip = useBoardFlip();
  
  
  
  
  
  
  const notes = useMemo(() => (solved ? lineNotes(line) : undefined), [line, solved]);
  
  const wholeLine = wholeLineWhenSolved && (solved || revealed);
  const lineMoves = useMemo(
    () => (wholeLine ? mainlineMovesOf(line) : NO_MOVES),
    [wholeLine, line],
  );
  const history = usePlayedHistory(
    line.fen,
    fen,
    wholeLine ? lineMoves : moveHistory,
    line.prefix,
    notes,
    wholeLine ? moveHistory.length : undefined,
  );
  
  
  
  
  
  
  const viewTree = useMemo(() => viewTreeFromSolution(line), [line]);
  const viewer = useTreeViewer(viewTree, line.fen, revealed);
  
  
  const markup = revealed
    ? (solutionNodeById(viewTree, viewer.currentNodeId ?? '')?.markup ?? undefined)
    : history.markup;
  const markupArrowsOfBoard = useMemo(() => markupArrows(markup), [markup]);
  const markupStyles = useMemo(() => markupSquareStyles(markup), [markup]);

  const toEnd = viewer.toEnd;
  const jumpedToEndRef = useRef(false);
  useEffect(() => {
    if (!revealed || jumpedToEndRef.current) return;
    jumpedToEndRef.current = true;
    toEnd();
  }, [revealed, toEnd]);

  
  const revealSolvedRef = useRef(false);
  useEffect(() => {
    if (!revealed || revealSolvedRef.current) return;
    revealSolvedRef.current = true;
    
    
    onRevealSolved?.(closedAttempt());
  }, [revealed, onRevealSolved, closedAttempt]);

  
  const goNext = submitOnSolve && onNext ? onNext : advanceNow;

  
  const frozen = history.viewing || revealed;

  return (
    <BoardLayout
      header={header}
      
      back={<TaskBack exit={exit} />}
      
      videoPanel={video != null}
      
      
      turn={pending || revealed ? null : turnOf(history.fen)}
      flip={flip}
      board={
        <InteractiveBoard
          fen={revealed ? viewer.fen : history.fen}
          
          
          arrows={[...engineArrows, ...markupArrowsOfBoard] as BoardArrow[]}
          
          lastMove={revealed ? viewer.lastMove : history.lastMove}
          
          
          orientation={orientationForSide(turnOf(line.fen), flip.flipped)}
          
          
          
          
          squareStyles={frozen ? markupStyles : { ...squareStyles, ...markupStyles }}
          look={look}
          showNotation={prefs.showNotation}
          onPieceDrop={frozen ? undefined : makeDrop}
          onSquareClick={frozen ? undefined : selectSquare}
          promotion={frozen ? null : promotion}
          onPromotionPick={pickPromotion}
          onPromotionCancel={cancelPromotion}
        />
      }
      panel={
        revealed ? (
          <SolutionRevealPanel
            viewer={viewer}
            
            text={hintsExhausted ? STR.session.hintsLimited : undefined}
            
            moves={wholeLineWhenSolved ? 'list' : moves}
            
            announce={!verdictInPanel}
            
            onSkip={revealSkip ? skip : undefined}
            onNext={onNext}
            extra={panelExtra}
          />
        ) : (
          <>
            
            
            {solved ? (
              <>
                
                {verdictInPanel ? null : (
                  <p
                    className={cn(
                      'rounded-md border px-3 py-2 text-sm font-medium',
                      VERDICT_REGION_CLASS.success,
                    )}
                  >
                    {STR.session.solvedText}
                  </p>
                )}
                
                <HintNotice text={hintUsed ? hintNotice : undefined} />
                
                {send && send.status !== 'idle' ? (
                  send.status === 'sending' ? (
                    <p role="status" className="text-sm text-ink-2">
                      {send.sending}
                    </p>
                  ) : (
                    <div className="flex flex-col items-start gap-3">
                      <p role="alert" className="text-sm text-miss-text">
                        {send.error}
                      </p>
                      <Button variant="outline" size="sm" onClick={send.onRetry}>
                        {STR.common.retry}
                      </Button>
                    </div>
                  )
                ) : submitOnSolve && !onNext ? null : (
                  <>
                    {allowEngine && !enginePanel ? (
                      <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-2 select-none">
                        <input
                          type="checkbox"
                          checked={engineOn}
                          onChange={toggleEngine}
                          className="size-4 accent-accent"
                        />
                        {STR.session.engineToggle}
                      </label>
                    ) : null}
                    {allowEngine && engineOn && !enginePanel ? (
                      <EngineAnalysisPanel
                        fen={line.fen}
                        status={analysisStatus}
                        evaluation={analysisEval}
                        onNext={goNext}
                      />
                    ) : (
                      <Button onClick={goNext}>
                        <ArrowRight aria-hidden="true" />
                        {STR.session.next}
                      </Button>
                    )}
                  </>
                )}
                
                {analyzeTarget ? <AnalyzeButton {...analyzeTarget} /> : null}
                
                {video}
              </>
            ) : null}

            
            {moves === 'nav' && !wholeLine && enginePanel && solved
              ? enginePanel({
                  fen: history.fen,
                  turn: turnOf(history.fen),
                  onArrows: setEngineArrows,
                })
              : null}
            <HistoryPanel
              list={
                moves === 'nav' && !wholeLine
                  ? undefined
                  : {
                      header:
                        enginePanel && solved
                          ? enginePanel({
                              fen: history.fen,
                              turn: turnOf(history.fen),
                              onArrows: setEngineArrows,
                            })
                          : null,
                      tokens: history.tokens,
                      currentId: history.currentId,
                      onJump: history.jumpTo,
                    }
              }
              nav={{
                canPrev: history.canPrev,
                canNext: history.canNext,
                onStart: history.toStart,
                onPrev: history.toPrev,
                onNext: history.toNext,
                onEnd: history.toEnd,
                
                ply: history.ply,
              }}
            />

            {history.viewing ? (
              <p role="status" className="text-[13px] text-hint-text">
                {STR.session.historyViewing}
              </p>
            ) : !pending ? (
              <>
                
                {feedback === 'wrong' && (
                  <p
                    role="alert"
                    className={cn(
                      'rounded-md border px-3 py-2 text-sm font-medium',
                      VERDICT_REGION_CLASS.danger,
                    )}
                  >
                    {wrongNotice ?? STR.session.wrongText}
                  </p>
                )}
                
                {feedback === 'alternative' && (
                  <p
                    role="alert"
                    className="rounded-md border border-hint-edge bg-hint-soft px-3 py-2 text-sm font-medium text-hint-text"
                  >
                    {STR.session.alternativeText}
                  </p>
                )}
                
                <div className="flex flex-col gap-2">
                  <TaskHints
                    onHighlight={hintPiece}
                    onWords={wordsHint ? hintWords : undefined}
                    onMove={hintMove}
                  />
                  
                  {wordsShown && wordsHint ? <HintNotice text={wordsHint} /> : null}
                  
                  <HintNotice text={hintUsed ? hintNotice : undefined} />
                </div>
                
                {revealNotice ? <p className="text-[13px] text-ink-2">{revealNotice}</p> : null}
                <TaskActions onSkip={allowSkip ? skip : undefined} onReveal={reveal} />
              </>
            ) : solved ? null : verdictInPanel ? null : (
              
              
              <p
                className={cn(
                  'rounded-md border border-border bg-surface-2 px-3 py-2 text-sm font-medium text-ink-2',
                )}
              >
                {STR.session.skippedText}
              </p>
            )}
            
            {panelExtra}
          </>
        )
      }
    />
  );
}


function PositionBoard({
  position,
  index,
  total,
  onAttempt,
  allowEngine = true,
  allowSkip = true,
  pageMeta,
  exit,
  onNext,
  revealSkip,
  onRevealSolved,
  panelExtra,
  submitOnSolve,
  freeHints,
  send,
  warnAlternatives = false,
  moves = 'list',
  wholeLineWhenSolved = false,
  mediaRefresh,
}: {
  position: Position;
  index: number;
  total: number;
  onAttempt: (attempt: SolvedAttempt) => void;
  allowEngine?: boolean;
  
  allowSkip?: boolean;
  
  pageMeta?: ReactNode;
  
  exit: TaskExit;
  
  onNext?: () => void;
  
  revealSkip?: boolean;
  
  onRevealSolved?: (attempt: SolvedAttempt) => void;
  
  panelExtra?: ReactNode;
  
  submitOnSolve?: 'immediate' | 'delayed';
  
  freeHints?: number;
  
  send?: BoardSendState;
  
  warnAlternatives?: boolean;
  
  moves?: 'list' | 'nav';
  
  wholeLineWhenSolved?: boolean;
  
  mediaRefresh?: () => void;
}) {
  return (
    <PositionBoardBody
      position={position}
      onAttempt={onAttempt}
      allowEngine={allowEngine}
      allowSkip={allowSkip}
      exit={exit}
      onNext={onNext}
      revealSkip={revealSkip}
      onRevealSolved={onRevealSolved}
      panelExtra={panelExtra}
      submitOnSolve={submitOnSolve}
      freeHints={freeHints}
      send={send}
      warnAlternatives={warnAlternatives}
      moves={moves}
      wholeLineWhenSolved={wholeLineWhenSolved}
      mediaRefresh={mediaRefresh}
      header={
        <PositionBoardHeader position={position} index={index} total={total} pageMeta={pageMeta} />
      }
    />
  );
}


function PositionBoardHeader({
  position,
  index,
  total,
  pageMeta,
}: {
  position: Position;
  index: number;
  total: number;
  pageMeta?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      {pageMeta}
      <PositionHeader position={position} index={index} total={total} />
    </div>
  );
}


export function PositionPlayer({
  positionId,
  index,
  total,
  onAttempt,
  allowEngine = true,
  allowSkip = true,
  pageMeta,
  exit,
  onNext,
  revealSkip,
  onRevealSolved,
  submitOnSolve,
  freeHints,
  send,
  warnAlternatives = false,
  moves = 'list',
  wholeLineWhenSolved = false,
}: {
  positionId: string;
  index: number;
  total: number;
  onAttempt: (attempt: SolvedAttempt) => void;
  
  allowEngine?: boolean;
  
  allowSkip?: boolean;
  
  pageMeta?: ReactNode;
  
  exit: TaskExit;
  
  onNext?: () => void;
  
  revealSkip?: boolean;
  
  onRevealSolved?: (attempt: SolvedAttempt) => void;
  
  submitOnSolve?: 'immediate' | 'delayed';
  
  freeHints?: number;
  
  send?: BoardSendState;
  
  warnAlternatives?: boolean;
  
  moves?: 'list' | 'nav';
  
  wholeLineWhenSolved?: boolean;
}) {
  const { data: position, isLoading, isError, refetch } = usePosition(positionId);

  
  
  if (isError && !position) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p role="alert" className="text-sm text-miss-text">
          {STR.session.loadError}
        </p>
        <Button variant="outline" size="sm" onClick={() => void refetch()}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  if (isLoading || !position) return <AreaLoader />;

  return (
    <PositionBoard
      key={position.id}
      position={position}
      index={index}
      total={total}
      onAttempt={onAttempt}
      allowEngine={allowEngine}
      allowSkip={allowSkip}
      pageMeta={pageMeta}
      exit={exit}
      onNext={onNext}
      revealSkip={revealSkip}
      onRevealSolved={onRevealSolved}
      submitOnSolve={submitOnSolve}
      freeHints={freeHints}
      send={send}
      warnAlternatives={warnAlternatives}
      moves={moves}
      wholeLineWhenSolved={wholeLineWhenSolved}
      mediaRefresh={() => void refetch()}
    />
  );
}
