import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Position } from '@/api/session';
import { Button } from '@/components/ui/button';
import { AreaLoader } from '@/components/ui/loader';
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
import { TaskNextRow } from '@/features/task-actions/components/task-next-row';
import { TaskBack } from '@/features/task-actions/components/task-back';
import { SolutionRevealPanel } from '@/features/task-actions/components/solution-reveal';
import {
  TaskBottomBar,
  TaskHeroCard,
  TaskMascot,
  TaskSoundButton,
  TaskTopRow,
  type TaskMascotState,
} from '@/features/plan/components/task-panel';
import { BoardFlipButton } from '@/features/board/components/board-flip-button';
import { BoardLookMenu } from '@/features/board/components/board-look-menu';
import { moveVerdictBadge } from '@/features/board/components/move-verdict-badge';
import type { TaskExit } from '@/features/task-actions/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { STATUS_STRIP_CLASS, VERDICT_REGION_CLASS } from '@/ui/tone';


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
        <h2 className="text-[19px] leading-tight font-semibold tracking-[-0.01em] text-ink">
          {position.questionTitle}
        </h2>
        <span className="figure text-[15px] text-ink-3">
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
  meta,
  position,
  taskPanel,
  onAttempt,
  allowSkip = true,
  enginePanel,
  warnAlternatives = false,
  submitOnSolve,
  freeHints,
  send,
  exit,
  onNext,
  nextReward = null,
  revealSkip,
  onRevealSolved,
  panelExtra,
  result,
  afterVerdict,
  mediaRefresh,
  moves = 'list',
  wholeLineWhenSolved = false,
}: {
  
  header?: ReactNode;
  
  taskPanel?: { topic: string; title: string; index: number; total: number };
  
  meta?: ReactNode;
  position: Position;
  onAttempt: (attempt: SolvedAttempt) => void;
  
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
  
  nextReward?: number | null;
  
  revealSkip?: boolean;
  
  onRevealSolved?: (attempt: SolvedAttempt) => void;
  
  panelExtra?: ReactNode;
  
  result?: ReactNode;
  
  afterVerdict?: ReactNode;
  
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
      meta={meta}
      taskPanel={taskPanel}
      line={line}
      onAttempt={onAttempt}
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
      nextReward={nextReward}
      revealSkip={revealSkip}
      onRevealSolved={onRevealSolved}
      panelExtra={panelExtra}
      
      result={result}
      afterVerdict={afterVerdict}
      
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
    <p role="status" className="text-[15px] text-hint-text">
      {text}
    </p>
  );
}


export function SolutionBoardBody({
  header,
  meta,
  taskPanel,
  line,
  onAttempt,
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
  nextReward = null,
  revealSkip = true,
  hintNotice,
  revealNotice,
  wrongNotice,
  verdictInPanel = false,
  onRevealSolved,
  panelExtra,
  result,
  afterVerdict,
  video,
  moves = 'list',
  wholeLineWhenSolved = false,
}: {
  header?: ReactNode;
  
  meta?: ReactNode;
  
  taskPanel?: { topic: string; title: string; index: number; total: number };
  line: SolutionLine;
  onAttempt: (attempt: SolvedAttempt) => void;
  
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
  
  nextReward?: number | null;
  
  revealSkip?: boolean;
  
  hintNotice?: string;
  
  wrongNotice?: string;
  
  verdictInPanel?: boolean;
  
  revealNotice?: string;
  
  onRevealSolved?: (attempt: SolvedAttempt) => void;
  
  panelExtra?: ReactNode;
  
  result?: ReactNode;
  
  afterVerdict?: ReactNode;
  
  video?: ReactNode;
}) {
  const {
    fen,
    feedback,
    lastMoveMark,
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
    analyzeTarget,
    advanceNow,
    closedAttempt,
  } = usePositionSolve(line, onAttempt, {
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

  
  const verdict = revealed ? null : solved ? (
    verdictInPanel ? null : (
      <p
        
        role="status"
        className={cn(STATUS_STRIP_CLASS, VERDICT_REGION_CLASS.success)}
      >
        {STR.session.solvedText}
      </p>
    )
  ) : pending ? (
    verdictInPanel ? null : (
      <p className={cn(STATUS_STRIP_CLASS, 'border-border bg-surface-2 text-ink-2')}>
        {STR.session.skippedText}
      </p>
    )
  ) : history.viewing ? null : feedback === 'wrong' ? (
    <p role="alert" className={cn(STATUS_STRIP_CLASS, VERDICT_REGION_CLASS.danger)}>
      {wrongNotice ?? STR.session.wrongText}
    </p>
  ) : feedback === 'alternative' ? (
    <p
      role="alert"
      className={cn(STATUS_STRIP_CLASS, 'border-hint-edge bg-hint-soft text-hint-text')}
    >
      {STR.session.alternativeText}
    </p>
  ) : null;

  
  const continueAction =
    solved &&
    !revealed &&
    send?.status !== 'sending' &&
    send?.status !== 'failed' &&
    !(submitOnSolve && !onNext) ? (
      <TaskNextRow
        onNext={goNext}
        label={STR.session.next}
        analysis={analyzeTarget}
        reward={nextReward}
      />
    ) : revealed && onNext ? (
      <TaskNextRow
        onNext={onNext}
        label={STR.session.next}
        disabled={send?.status === 'sending'}
        reward={nextReward}
      />
    ) : null;

  
  const taskMode = taskPanel != null;
  
  const mascotState: TaskMascotState | null = revealed
    ? 'hint'
    : solved
      ? 'correct'
      : feedback === 'wrong'
        ? 'wrong'
        : null;

  
  const hintButton = (
    <TaskHints
      onHighlight={hintPiece}
      onWords={wordsHint ? hintWords : undefined}
      onMove={hintMove}
    />
  );
  
  const hintsBlock = (
    <div className="flex flex-col gap-2">
      {hintButton}
      
      {wordsShown && wordsHint ? <HintNotice text={wordsHint} /> : null}
      
      <HintNotice text={hintUsed ? hintNotice : undefined} />
    </div>
  );

  
  const actionsBlock = <TaskActions onSkip={allowSkip ? skip : undefined} onReveal={reveal} />;
  
  const heroActions = (
    <TaskActions onSkip={allowSkip ? skip : undefined} onReveal={reveal} tone="hero" />
  );

  
  const hintPill = (
    <div className="[&_button]:min-w-28 sm:[&_button]:min-w-36 [&_button]:justify-center [&_button]:rounded-full [&_button]:border-0 [&_button]:bg-accent-text [&_button]:text-[color:var(--accent-on-text)] [&_button]:hover:brightness-110">
      {hintButton}
    </div>
  );

  
  const panelBody = revealed ? (
    <SolutionRevealPanel
      viewer={viewer}
      
      text={hintsExhausted ? STR.session.hintsLimited : undefined}
      
      moves={wholeLineWhenSolved ? 'list' : moves}
      
      announce={!verdictInPanel}
      
      onSkip={taskMode || !revealSkip ? undefined : skip}
      extra={panelExtra}
      showNav={!taskMode}
      showText={!taskMode}
    />
  ) : (
    <>
      
      
      {solved ? (
        <>
          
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
          ) : null}
          
          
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
        
        nav={
          taskMode
            ? undefined
            : {
                canPrev: history.canPrev,
                canNext: history.canNext,
                onStart: history.toStart,
                onPrev: history.toPrev,
                onNext: history.toNext,
                onEnd: history.toEnd,
                
                ply: history.ply,
              }
        }
      />

      {history.viewing ? (
        <p role="status" className="text-[15px] text-hint-text">
          {STR.session.historyViewing}
        </p>
      ) : !pending ? (
        <>
          
          {taskMode ? (
            <>
              {wordsShown && wordsHint ? <HintNotice text={wordsHint} /> : null}
              <HintNotice text={hintUsed ? hintNotice : undefined} />
            </>
          ) : (
            hintsBlock
          )}
          
          {revealNotice ? <p className="text-[15px] text-ink-2">{revealNotice}</p> : null}
          {taskMode ? null : actionsBlock}
        </>
      ) : null}
      
      {panelExtra}
      
    </>
  );

  return (
    <BoardLayout
      
      header={
        taskMode ? (
          <TaskTopRow exit={exit} index={taskPanel.index} total={taskPanel.total}>
            
            <TaskSoundButton />
            <BoardFlipButton flipped={flip.flipped} onFlip={flip.flip} />
            <BoardLookMenu />
          </TaskTopRow>
        ) : (
          header
        )
      }
      
      actionsRow={!taskMode}
      meta={meta}
      
      back={taskMode ? undefined : <TaskBack exit={exit} />}
      
      listView={revealed ? wholeLineWhenSolved || moves === 'list' : wholeLine || moves === 'list'}
      
      videoPanel={video != null}
      
      
      turn={taskMode || pending || revealed ? null : turnOf(history.fen)}
      
      turnSpace={!taskMode}
      
      verdict={
        taskMode || (!verdict && !afterVerdict && !result && !continueAction) ? null : (
          <div className="flex flex-col gap-2">
            {verdict}
            {afterVerdict}
            {result}
            {continueAction}
          </div>
        )
      }
      flip={flip}
      board={
        <InteractiveBoard
          fen={revealed ? viewer.fen : history.fen}
          
          pieceBadge={
            frozen || lastMoveMark === null
              ? null
              : moveVerdictBadge(lastMoveMark.verdict, lastMoveMark.square)
          }
          
          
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
        taskMode ? (
          <div data-task-panel className="flex min-h-0 flex-col gap-5 lg:min-h-[calc(100dvh-7rem)]">
            <TaskHeroCard label={taskPanel.topic} title={taskPanel.title}>
              {pending || solved || revealed ? continueAction : heroActions}
            </TaskHeroCard>
            {panelBody}
            <div className="mt-auto flex flex-col gap-5">
              {mascotState ? (
                <TaskMascot state={mascotState}>{afterVerdict}</TaskMascot>
              ) : (
                afterVerdict
              )}
              <TaskBottomBar
                nav={{
                  canPrev: history.canPrev,
                  canNext: history.canNext,
                  onStart: history.toStart,
                  onPrev: history.toPrev,
                  onNext: history.toNext,
                  onEnd: history.toEnd,
                }}
                hint={revealed || pending ? undefined : hintPill}
              />
            </div>
          </div>
        ) : (
          panelBody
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
  allowSkip = true,
  pageMeta,
  exit,
  onNext,
  revealSkip,
  onRevealSolved,
  panelExtra,
  result,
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
  
  allowSkip?: boolean;
  
  pageMeta?: ReactNode;
  
  exit: TaskExit;
  
  onNext?: () => void;
  
  revealSkip?: boolean;
  
  onRevealSolved?: (attempt: SolvedAttempt) => void;
  
  panelExtra?: ReactNode;
  
  result?: ReactNode;
  
  submitOnSolve?: 'immediate' | 'delayed';
  
  freeHints?: number;
  
  send?: BoardSendState;
  
  warnAlternatives?: boolean;
  
  moves?: 'list' | 'nav';
  
  wholeLineWhenSolved?: boolean;
  
  mediaRefresh?: () => void;
  
  enginePanel?: (view: {
    fen: string;
    turn: Side;
    onArrows: (arrows: BoardArrow[]) => void;
  }) => ReactNode;
}) {
  return (
    <PositionBoardBody
      position={position}
      onAttempt={onAttempt}
      allowSkip={allowSkip}
      exit={exit}
      onNext={onNext}
      revealSkip={revealSkip}
      onRevealSolved={onRevealSolved}
      panelExtra={panelExtra}
      
      result={result}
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
  allowSkip = true,
  enginePanel,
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
  
  enginePanel?: (view: {
    fen: string;
    turn: Side;
    onArrows: (arrows: BoardArrow[]) => void;
  }) => ReactNode;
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
      allowSkip={allowSkip}
      enginePanel={enginePanel}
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
