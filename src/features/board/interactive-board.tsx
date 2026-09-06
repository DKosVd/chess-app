import { memo, type CSSProperties } from 'react';
import { Chessboard, ChessboardProvider } from 'react-chessboard';
import { BOARD_DARK_SQUARE, BOARD_LIGHT_SQUARE } from './constants';
import { cn } from '@/lib/cn';


export interface InteractiveBoardProps {
  fen: string;
  orientation?: 'white' | 'black';
  squareStyles?: Record<string, CSSProperties>;
  
  onPieceDrop?: (from: string, to: string, pieceType: string) => boolean;
  
  onSquareClick?: (square: string, pieceType: string | null) => void;
  
  className?: string;
}

export const InteractiveBoard = memo(function InteractiveBoard({
  fen,
  orientation = 'white',
  squareStyles,
  onPieceDrop,
  onSquareClick,
  className,
}: InteractiveBoardProps) {
  return (
    <div
      className={cn(
        'w-full max-w-[560px] overflow-hidden rounded-lg ring-1 ring-border-strong',
        className,
      )}
    >
      <ChessboardProvider
        options={{
          position: fen,
          boardOrientation: orientation,
          allowDrawingArrows: false,
          
          
          showAnimations: true,
          squareStyles,
          darkSquareStyle: { backgroundColor: BOARD_DARK_SQUARE },
          lightSquareStyle: { backgroundColor: BOARD_LIGHT_SQUARE },
          onPieceDrop: ({ piece, sourceSquare, targetSquare }) =>
            targetSquare && onPieceDrop
              ? onPieceDrop(sourceSquare, targetSquare, piece.pieceType)
              : false,
          onSquareClick: ({ square, piece }) =>
            onSquareClick?.(square, piece?.pieceType ?? null),
        }}
      >
        <Chessboard />
      </ChessboardProvider>
    </div>
  );
});
