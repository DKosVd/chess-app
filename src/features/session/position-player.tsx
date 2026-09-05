import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Chessboard, ChessboardProvider } from 'react-chessboard';
import { sessionApi, type Position } from '@/api/session';
import { Button } from '@/components/ui/button';
import { RouteLoading } from '@/components/route-loading';
import { usePositionSolver, type SolvedAttempt } from '@/features/session/position-solver';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';

function promotionFor(piece: string, target: string): string | undefined {
  const color = piece[0];
  const kind = piece[1];
  const lastRank = target[1];
  if (kind === 'P') {
    if (color === 'w' && lastRank === '8') return 'q';
    if (color === 'b' && lastRank === '1') return 'q';
  }
  return undefined;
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
  const [pending, setPending] = useState<SolvedAttempt | null>(null);

  const handleFinish = (attempt: SolvedAttempt) => setPending(attempt);
  const solver = usePositionSolver(position, handleFinish);

  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(() => onAttempt(pending), 900);
    return () => window.clearTimeout(timer);
  }, [pending, onAttempt]);

  const squareStyles = useMemo(() => {
    const styles: Record<string, CSSProperties> = {};
    const { pieceHint, moveHint } = solver;
    if (pieceHint) {
      styles[pieceHint] = { boxShadow: 'inset 0 0 0 4px rgba(238, 242, 246, 0.55)' };
    }
    if (moveHint) {
      styles[moveHint.slice(0, 2)] = {
        boxShadow: 'inset 0 0 0 4px rgba(127, 167, 220, 0.7)',
      };
      styles[moveHint.slice(2, 4)] = {
        boxShadow: 'inset 0 0 0 4px rgba(83, 179, 131, 0.8)',
      };
    }
    return styles;
  }, [solver.pieceHint, solver.moveHint]);

  const dropPiece = (args: {
    piece: { pieceType: string };
    sourceSquare: string;
    targetSquare: string | null;
  }): boolean => {
    if (!args.targetSquare) return false;
    const promotion = promotionFor(
      args.piece.pieceType,
      args.targetSquare,
    );
    return solver.makeMove(args.sourceSquare, args.targetSquare, promotion);
  };

  return (
    <div className="flex flex-col gap-5">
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

      <div className="flex flex-col items-start gap-4 lg:flex-row">
        <div className="w-full max-w-[560px] overflow-hidden rounded-lg ring-1 ring-border-strong">
          <ChessboardProvider
            options={{
              position: solver.fen,
              boardOrientation: 'white',
              allowDrawingArrows: false,
              squareStyles,
              darkSquareStyle: { backgroundColor: '#3a4452' },
              lightSquareStyle: { backgroundColor: '#dde3ea' },
              onPieceDrop: dropPiece,
            }}
          >
            <Chessboard />
          </ChessboardProvider>
        </div>

        <div className="flex w-full flex-col gap-3 lg:w-56">
          {pending ? (
            <p
              className={cn(
                'rounded-md border border-border-strong px-3 py-2 text-sm font-medium',
                pending.result === 'SKIPPED'
                  ? 'text-ink-muted'
                  : 'bg-success/10 text-success',
              )}
            >
              {pending.result === 'SKIPPED'
                ? STR.session.skippedText
                : STR.session.solvedText}
            </p>
          ) : (
            <>
              {solver.feedback === 'wrong' && (
                <p role="alert" className="text-sm text-danger">
                  {STR.session.wrongText}
                </p>
              )}
              <Button variant="outline" size="sm" onClick={solver.hintPiece}>
                {STR.session.hintPiece}
              </Button>
              <Button variant="outline" size="sm" onClick={solver.hintMove}>
                {STR.session.hintMove}
              </Button>
              <Button variant="ghost" size="sm" onClick={solver.skip}>
                {STR.session.skip}
              </Button>
            </>
          )}
        </div>
      </div>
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
  const { data: position, isLoading, isError, refetch } = useQuery<Position>({
    queryKey: ['position', positionId],
    queryFn: () => sessionApi.getPosition(positionId),
    staleTime: 60_000,
    enabled: Boolean(positionId),
  });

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
