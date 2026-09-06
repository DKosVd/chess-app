import { memo, type CSSProperties } from 'react';
import { Chessboard, ChessboardProvider } from 'react-chessboard';
import { BOARD_DARK_SQUARE, BOARD_LIGHT_SQUARE } from './constants';
import { cn } from '@/lib/cn';


export interface InteractiveBoardProps {
  fen: string;
  orientation?: 'white' | 'black';
  squareStyles?: Record<string, CSSProperties>;
  
  lightSquare?: string;
  darkSquare?: string;
  
  showNotation?: boolean;
  
  onPieceDrop?: (from: string, to: string, pieceType: string) => boolean;
  
  onSquareClick?: (square: string, pieceType: string | null) => void;
  
  className?: string;
}

export const InteractiveBoard = memo(function InteractiveBoard({
  fen,
  orientation = 'white',
  squareStyles,
  lightSquare = BOARD_LIGHT_SQUARE,
  darkSquare = BOARD_DARK_SQUARE,
  showNotation = true,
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
          showNotation,
          
          
          showAnimations: true,
          squareStyles,
          darkSquareStyle: { backgroundColor: darkSquare },
          lightSquareStyle: { backgroundColor: lightSquare },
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
