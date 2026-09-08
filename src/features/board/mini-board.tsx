import { memo } from 'react';
import { Chessboard, ChessboardProvider } from 'react-chessboard';
import { BOARD_DARK_SQUARE, BOARD_LIGHT_SQUARE } from './constants';
import { cn } from '@/lib/cn';


export interface MiniBoardProps {
  fen: string;
  orientation?: 'white' | 'black';
  lightSquare?: string;
  darkSquare?: string;
  
  className?: string;
}

export const MiniBoard = memo(function MiniBoard({
  fen,
  orientation = 'white',
  lightSquare = BOARD_LIGHT_SQUARE,
  darkSquare = BOARD_DARK_SQUARE,
  className,
}: MiniBoardProps) {
  return (
    
    
    <div
      aria-hidden="true"
      className={cn('w-16 shrink-0 overflow-hidden rounded ring-1 ring-border-strong', className)}
    >
      <ChessboardProvider
        options={{
          position: fen,
          boardOrientation: orientation,
          showNotation: false,
          showAnimations: false,
          allowDragging: false,
          allowDragOffBoard: false,
          allowDrawingArrows: false,
          darkSquareStyle: { backgroundColor: darkSquare },
          lightSquareStyle: { backgroundColor: lightSquare },
        }}
      >
        <Chessboard />
      </ChessboardProvider>
    </div>
  );
});
