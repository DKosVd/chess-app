import type { Position } from '@/api/session';
import { Button } from '@/components/ui/button';
import { RouteLoading } from '@/components/route-loading';
import { AnalyzeButton } from '@/features/analysis/open-in-analysis';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { EngineAnalysisPanel } from '@/features/engine/engine-analysis-panel';
import { usePosition } from '@/features/session/use-position';
import { usePositionSolve } from '@/features/session/use-position-solve';
import type { SolvedAttempt } from '@/features/session/position-solver';
import { MoveHistoryPanel } from './move-history-panel';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


function PositionHeader({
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
      <p className="font-mono text-xs tracking-[0.18em] text-ink-faint uppercase">
        {position.topic} · {position.category}
      </p>
      <h2 className="text-lg font-semibold tracking-tight text-ink">{position.questionTitle}</h2>
      <p className="tabular text-xs text-ink-faint">
        {index + 1} / {total}
      </p>
      {position.questionDescription && (
        <p className="mt-1 text-sm text-ink-muted">{position.questionDescription}</p>
      )}
    </div>
  );
}


function PositionBoardBody({
  position,
  onAttempt,
  allowEngine = true,
}: {
  position: Position;
  onAttempt: (attempt: SolvedAttempt) => void;
  allowEngine?: boolean;
}) {
  const {
    fen,
    feedback,
    pending,
    moveHistory,
    makeDrop,
    selectSquare,
    promotion,
    pickPromotion,
    cancelPromotion,
    hintPiece,
    hintMove,
    skip,
    squareStyles,
    engineOn,
    toggleEngine,
    analysisStatus,
    analysisEval,
    analyzeTarget,
    advanceNow,
  } = usePositionSolve(position, onAttempt, allowEngine);
  const { prefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];

  const solved = pending !== null && pending.result !== 'SKIPPED';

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
        promotion={promotion}
        onPromotionPick={pickPromotion}
        onPromotionCancel={cancelPromotion}
      />

      <div className="flex w-full flex-col gap-3 lg:w-64">
        <MoveHistoryPanel moves={moveHistory} />

        {!pending ? (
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
        ) : solved ? (
          <>
            <p
              className={cn(
                'rounded-md border border-border-strong px-3 py-2 text-sm font-medium bg-success/10 text-success',
              )}
            >
              {STR.session.solvedText}
            </p>
            
            {allowEngine ? (
              <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-muted select-none">
                <input
                  type="checkbox"
                  checked={engineOn}
                  onChange={toggleEngine}
                  className="h-4 w-4 accent-primary"
                />
                {STR.session.engineToggle}
              </label>
            ) : null}
            {allowEngine && engineOn ? (
              <EngineAnalysisPanel
                fen={position.fen}
                status={analysisStatus}
                evaluation={analysisEval}
                onNext={advanceNow}
              />
            ) : (
              <Button variant="outline" size="sm" onClick={advanceNow} className="self-start">
                {STR.session.next}
              </Button>
            )}
            
            {analyzeTarget ? <AnalyzeButton {...analyzeTarget} /> : null}
          </>
        ) : (
          <p
            className={cn(
              'rounded-md border border-border-strong px-3 py-2 text-sm font-medium text-ink-muted',
            )}
          >
            {STR.session.skippedText}
          </p>
        )}
      </div>
    </div>
  );
}


function PositionBoard({
  position,
  index,
  total,
  onAttempt,
  allowEngine = true,
}: {
  position: Position;
  index: number;
  total: number;
  onAttempt: (attempt: SolvedAttempt) => void;
  allowEngine?: boolean;
}) {
  return (
    <div className="flex flex-col gap-5">
      <PositionHeader position={position} index={index} total={total} />
      <PositionBoardBody position={position} onAttempt={onAttempt} allowEngine={allowEngine} />
    </div>
  );
}


export function PositionPlayer({
  positionId,
  index,
  total,
  onAttempt,
  allowEngine = true,
}: {
  positionId: string;
  index: number;
  total: number;
  onAttempt: (attempt: SolvedAttempt) => void;
  
  allowEngine?: boolean;
}) {
  const { data: position, isLoading, isError, refetch } = usePosition(positionId);

  
  
  if (isError && !position) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p role="alert" className="text-sm text-danger">
          {STR.session.loadError}
        </p>
        <Button variant="outline" size="sm" onClick={() => void refetch()}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  if (isLoading || !position) return <RouteLoading />;

  return (
    <PositionBoard
      key={position.id}
      position={position}
      index={index}
      total={total}
      onAttempt={onAttempt}
      allowEngine={allowEngine}
    />
  );
}
