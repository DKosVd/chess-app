import { Chessboard, ChessboardProvider } from 'react-chessboard';
import type { Position } from '@/api/session';
import { Button } from '@/components/ui/button';
import { RouteLoading } from '@/components/route-loading';
import { EngineAnalysisPanel } from '@/features/engine/engine-analysis-panel';
import { usePosition } from '@/features/session/use-position';
import { usePositionSolve } from '@/features/session/use-position-solve';
import type { SolvedAttempt } from '@/features/session/position-solver';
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
      <h2 className="text-lg font-semibold tracking-tight text-ink">
        {position.questionTitle}
      </h2>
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
}: {
  position: Position;
  onAttempt: (attempt: SolvedAttempt) => void;
}) {
  const {
    fen,
    feedback,
    pending,
    makeDrop,
    hintPiece,
    hintMove,
    skip,
    squareStyles,
    analysisStatus,
    analysisEval,
    advanceNow,
  } = usePositionSolve(position, onAttempt);

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <div className="w-full max-w-[560px] overflow-hidden rounded-lg ring-1 ring-border-strong">
        <ChessboardProvider
          options={{
            position: fen,
            boardOrientation: 'white',
            allowDrawingArrows: false,
            squareStyles,
            darkSquareStyle: { backgroundColor: '#3a4452' },
            lightSquareStyle: { backgroundColor: '#dde3ea' },
            onPieceDrop: ({ piece, sourceSquare, targetSquare }) =>
              targetSquare
                ? makeDrop(sourceSquare, targetSquare, piece.pieceType)
                : false,
          }}
        >
          <Chessboard />
        </ChessboardProvider>
      </div>

      <div className="flex w-full flex-col gap-3 lg:w-56">
        {pending ? (
          pending.result === 'SKIPPED' ? (
            <p
              className={cn(
                'rounded-md border border-border-strong px-3 py-2 text-sm font-medium text-ink-muted',
              )}
            >
              {STR.session.skippedText}
            </p>
          ) : (
            <>
              <p
                className={cn(
                  'rounded-md border border-border-strong px-3 py-2 text-sm font-medium bg-success/10 text-success',
                )}
              >
                {STR.session.solvedText}
              </p>
              <EngineAnalysisPanel
                fen={position.fen}
                status={analysisStatus}
                evaluation={analysisEval}
                onNext={advanceNow}
              />
            </>
          )
        ) : (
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
}: {
  position: Position;
  index: number;
  total: number;
  onAttempt: (attempt: SolvedAttempt) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <PositionHeader position={position} index={index} total={total} />
      <PositionBoardBody position={position} onAttempt={onAttempt} />
    </div>
  );
}


export function PositionPlayer({
  positionId,
  index,
  total,
  onAttempt,
}: {
  positionId: string;
  index: number;
  total: number;
  onAttempt: (attempt: SolvedAttempt) => void;
}) {
  const { data: position, isLoading, isError, refetch } = usePosition(positionId);

  if (isLoading || !position) return <RouteLoading />;

  if (isError) {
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

  return (
    <PositionBoard
      key={position.id}
      position={position}
      index={index}
      total={total}
      onAttempt={onAttempt}
    />
  );
}
