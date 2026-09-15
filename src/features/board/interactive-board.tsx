import { memo, useMemo, type CSSProperties } from 'react';
import { Chessboard, ChessboardProvider, defaultArrowOptions, type Arrow } from 'react-chessboard';
import { PromotionPicker } from './promotion-picker';
import { kingInCheckSquare, type PromotionPiece, type Side } from './chess-utils';
import { ARROW_COLORS, BOARD_DARK_SQUARE, BOARD_LIGHT_SQUARE, NOTATION } from './constants';
import { checkSquareStyle, mergeSquareStyles } from './board-marks';
import { useBoardMarks } from './use-board-marks';
import { cn } from '@/lib/cn';


export type BoardArrow = Arrow;


const ARROW_OPTIONS = {
  ...defaultArrowOptions,
  colors: {
    default: ARROW_COLORS.primary,
    shift: ARROW_COLORS.success,
    ctrl: ARROW_COLORS.danger,
    alt: ARROW_COLORS.info,
    meta: ARROW_COLORS.ink,
  },
};


export interface InteractiveBoardProps {
  fen: string;
  orientation?: 'white' | 'black';
  squareStyles?: Record<string, CSSProperties>;
  
  lightSquare?: string;
  darkSquare?: string;
  
  showNotation?: boolean;
  
  arrows?: BoardArrow[];
  
  onPieceDrop?: (from: string, to: string, pieceType: string) => boolean;
  
  onSquareClick?: (square: string, pieceType: string | null) => void;
  
  promotion?: { color: Side } | null;
  
  onPromotionPick?: (piece: PromotionPiece) => void;
  
  onPromotionCancel?: () => void;
  
  className?: string;
}

export const InteractiveBoard = memo(function InteractiveBoard({
  fen,
  orientation = 'white',
  squareStyles,
  lightSquare = BOARD_LIGHT_SQUARE,
  darkSquare = BOARD_DARK_SQUARE,
  showNotation = true,
  arrows,
  onPieceDrop,
  onSquareClick,
  promotion,
  onPromotionPick,
  onPromotionCancel,
  className,
}: InteractiveBoardProps) {
  
  const marks = useBoardMarks(fen);

  
  
  
  const mergedSquareStyles = useMemo(() => {
    const checked = kingInCheckSquare(fen);
    return mergeSquareStyles(
      squareStyles,
      marks.styles,
      checked ? { [checked]: checkSquareStyle() } : undefined,
    );
  }, [fen, marks.styles, squareStyles]);

  return (
    <div
      className={cn(
        'relative w-full max-w-[560px] overflow-hidden rounded-lg ring-1 ring-border-strong',
        className,
      )}
    >
      <ChessboardProvider
        options={{
          position: fen,
          boardOrientation: orientation,
          showNotation,
          
          
          showAnimations: true,
          squareStyles: mergedSquareStyles,
          
          
          
          
          arrows,
          arrowOptions: ARROW_OPTIONS,
          darkSquareStyle: { backgroundColor: darkSquare },
          lightSquareStyle: { backgroundColor: lightSquare },
          
          darkSquareNotationStyle: NOTATION.onDark,
          lightSquareNotationStyle: NOTATION.onLight,
          alphaNotationStyle: NOTATION.alpha,
          numericNotationStyle: NOTATION.numeric,
          onPieceDrop: ({ piece, sourceSquare, targetSquare }) =>
            targetSquare && onPieceDrop
              ? onPieceDrop(sourceSquare, targetSquare, piece.pieceType)
              : false,
          onSquareClick: ({ square, piece }) => {
            
            
            marks.clearMarks();
            onSquareClick?.(square, piece?.pieceType ?? null);
          },
          
          
          onSquareMouseDown: (_args, event) => {
            if (event.button !== 2) return;
            marks.rememberModifiers(event);
          },
          onSquareRightClick: ({ square }) => marks.toggleMark(square),
        }}
      >
        <Chessboard />
      </ChessboardProvider>

      
      {promotion && onPromotionPick ? (
        <PromotionPicker
          color={promotion.color}
          onPick={onPromotionPick}
          onCancel={onPromotionCancel ?? (() => undefined)}
        />
      ) : null}
    </div>
  );
});
