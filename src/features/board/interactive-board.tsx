import { memo, useMemo, type CSSProperties } from 'react';
import {
  Chessboard,
  ChessboardProvider,
  defaultArrowOptions,
  type Arrow,
  type ChessboardOptions,
} from 'react-chessboard';
import { PromotionPicker } from './promotion-picker';
import { kingInCheckSquare, turnOf, type PromotionPiece, type Side } from './chess-utils';
import {
  ARROW_COLORS,
  BOARD_DARK_SQUARE,
  BOARD_LIGHT_SQUARE,
  DROP_SQUARE_STYLE,
  NOTATION,
} from './constants';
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


const BoardSurface = memo(function BoardSurface({ options }: { options: ChessboardOptions }) {
  return (
    <ChessboardProvider options={options}>
      <Chessboard />
    </ChessboardProvider>
  );
});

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
  
  const turn = turnOf(fen);

  
  
  
  const mergedSquareStyles = useMemo(() => {
    const checked = kingInCheckSquare(fen);
    return mergeSquareStyles(
      squareStyles,
      marks.styles,
      checked ? { [checked]: checkSquareStyle() } : undefined,
    );
  }, [fen, marks.styles, squareStyles]);

  
  
  const squareColors = useMemo(
    () => ({
      darkSquareStyle: { backgroundColor: darkSquare },
      lightSquareStyle: { backgroundColor: lightSquare },
    }),
    [darkSquare, lightSquare],
  );

  
  const options = useMemo<ChessboardOptions>(
    () => ({
      position: fen,
      boardOrientation: orientation,
      showNotation,
      
      
      showAnimations: true,
      
      
      allowDragging: onPieceDrop !== undefined,
      
      
      canDragPiece: ({ piece }) => piece.pieceType[0] === turn,
      squareStyles: mergedSquareStyles,
      
      
      
      
      arrows,
      arrowOptions: ARROW_OPTIONS,
      
      dropSquareStyle: DROP_SQUARE_STYLE,
      ...squareColors,
      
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
    }),
    [
      fen,
      turn,
      orientation,
      showNotation,
      mergedSquareStyles,
      arrows,
      squareColors,
      onPieceDrop,
      onSquareClick,
      marks.clearMarks,
      marks.rememberModifiers,
      marks.toggleMark,
    ],
  );

  return (
    <div
      className={cn(
        
        
        
        
        
        'relative w-full overflow-hidden rounded-lg ring-1 ring-border-strong shadow-[var(--shadow-1)] [contain:paint]',
        className,
      )}
    >
      <BoardSurface options={options} />

      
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
