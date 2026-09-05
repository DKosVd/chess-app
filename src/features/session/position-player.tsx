import { Chessboard, ChessboardProvider } from 'react-chessboard';
import type { Position } from '@/api/session';
import { Button } from '@/components/ui/button';
import { RouteLoading } from '@/components/route-loading';
import { EngineAnalysisPanel } from '@/features/engine/engine-analysis-panel';
import { usePosition } from '@/features/session/use-position';
import { usePositionSolve } from '@/features/session/use-position-solve';
import {
  type MoveRecord,
  type SolvedAttempt,
} from '@/features/session/position-solver';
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


interface MoveRow {
  n: number;
  white?: string;
  black?: string;
}

function groupMoves(moves: MoveRecord[]): MoveRow[] {
  const rows: MoveRow[] = [];
  let white = 0;
  let black = 0;
  for (const m of moves) {
    if (m.color === 'w') {
      white += 1;
      rows.push({ n: white, white: m.san });
    } else {
      black += 1;
      const last = rows[rows.length - 1];
      if (last && last.n === black) last.black = m.san;
      else rows.push({ n: black, black: m.san });
    }
  }
  return rows;
}


function MoveHistoryPanel({ moves }: { moves: MoveRecord[] }) {
  const rows = groupMoves(moves);
  return (
    <div className="flex flex-col gap-1.5 rounded-md border border-border-strong bg-surface-2/40 px-3 py-2.5">
      <p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
        {STR.session.historyTitle}
      </p>
      {rows.length === 0 ? (
        <p className="text-xs text-ink-muted">{STR.session.historyEmpty}</p>
      ) : (
        <ol className="flex flex-col gap-0.5 font-mono text-xs text-ink">
          {rows.map((row) => (
            <li
              key={row.n}
              className="grid grid-cols-[1.4rem_1fr_1fr] items-center gap-x-2"
            >
              <span className="text-ink-faint">{row.n}.</span>
              <span>{row.white ?? ''}</span>
              <span className="text-ink-muted">{row.black ?? ''}</span>
            </li>
          ))}
        </ol>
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
    moveHistory,
    makeDrop,
    selectSquare,
    hintPiece,
    hintMove,
    skip,
    squareStyles,
    engineOn,
    toggleEngine,
    analysisStatus,
    analysisEval,
    advanceNow,
  } = usePositionSolve(position, onAttempt);

  const solved = pending !== null && pending.result !== 'SKIPPED';

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <div className="w-full max-w-[560px] overflow-hidden rounded-lg ring-1 ring-border-strong">
        <ChessboardProvider
          options={{
            position: fen,
            boardOrientation: 'white',
            allowDrawingArrows: false,
            
            
            showAnimations: true,
            squareStyles,
            darkSquareStyle: { backgroundColor: '#3a4452' },
            lightSquareStyle: { backgroundColor: '#dde3ea' },
            onPieceDrop: ({ piece, sourceSquare, targetSquare }) =>
              targetSquare
                ? makeDrop(sourceSquare, targetSquare, piece.pieceType)
                : false,
            
            onSquareClick: ({ square, piece }) =>
              selectSquare(square, piece?.pieceType ?? null),
          }}
        >
          <Chessboard />
        </ChessboardProvider>
      </div>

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
            
            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-muted select-none">
              <input
                type="checkbox"
                checked={engineOn}
                onChange={toggleEngine}
                className="h-4 w-4 accent-primary"
              />
              {STR.session.engineToggle}
            </label>
            {engineOn ? (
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
