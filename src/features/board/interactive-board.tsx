import { memo, useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
import {
  Chessboard,
  ChessboardProvider,
  defaultArrowOptions,
  type Arrow,
  type ChessboardOptions,
  type SquareHandlerArgs,
} from 'react-chessboard';
import { PromotionPicker } from './promotion-picker';
import { kingInCheckSquare, turnOf, type PromotionPiece, type Side } from './chess-utils';
import {
  ARROW_COLORS,
  BOARD_ANIMATION_MS,
  DRAGGING_PIECE_STYLE,
  DROP_SQUARE_STYLE,
  NOTATION,
  notationStylesOf,
} from './constants';
import { checkSquareStyle, mergeSquareStyles } from './board-marks';
import {
  ARROW_OPACITY,
  ARROW_SHAFT_WIDTH,
  arrowShape,
  type ArrowOrientation,
} from './arrow-geometry';
import { lastMoveSquareStyles, targetSquareStyles, type LastMove } from './move-targets';
import { useBoardAnimation } from './use-board-animation';
import { useBoardDrawing } from './board-extras-store';
import { useBoardMarks } from './use-board-marks';
import { useBoardSound } from './use-board-sound';
import { useReducedMotion } from './use-reduced-motion';
import {
  DEFAULT_BOARD_LOOK,
  boardLookVars,
  type BoardLook,
} from '@/features/board-prefs/appearance';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export type BoardArrow = Arrow;


const ARROW_OPTIONS = {
  ...defaultArrowOptions,
  arrowWidthDenominator: 6.4,
  sameTargetArrowLengthReducerDenominator: 3.2,
  activeArrowWidthMultiplier: 0.85,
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
  
  lastMove?: LastMove | null;
  
  look?: BoardLook;
  
  showNotation?: boolean;
  
  canDragPiece?: (pieceType: string, square: string) => boolean;
  
  onSquareRightClick?: (square: string) => void;
  
  allowDrawing?: boolean;
  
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


const ArrowLayer = memo(function ArrowLayer({
  arrows,
  orientation,
}: {
  arrows?: BoardArrow[] | undefined;
  orientation: ArrowOrientation;
}) {
  const shapes = useMemo(
    () =>
      (arrows ?? []).flatMap((arrow) => {
        const shape = arrowShape(arrow.startSquare, arrow.endSquare, orientation);
        if (!shape) return [];
        return [{ id: `${arrow.startSquare}-${arrow.endSquare}`, color: arrow.color, ...shape }];
      }),
    [arrows, orientation],
  );

  if (shapes.length === 0) return null;

  return (
    <svg
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      
      viewBox="0 0 8 8"
      aria-hidden="true"
    >
      
      {shapes.map((shape, index) => (
        <g key={`arrow-${shape.id}-${index}`} data-arrow={shape.id} opacity={ARROW_OPACITY}>
          <path
            d={shape.shaft}
            stroke={shape.color}
            strokeWidth={ARROW_SHAFT_WIDTH}
            strokeLinecap="round"
            fill="none"
          />
          <polygon points={shape.head} fill={shape.color} />
        </g>
      ))}
    </svg>
  );
});

export const InteractiveBoard = memo(function InteractiveBoard({
  fen,
  orientation = 'white',
  squareStyles,
  lastMove = null,
  look = DEFAULT_BOARD_LOOK,
  showNotation = true,
  canDragPiece: canDragPieceRule,
  onSquareRightClick,
  allowDrawing,
  arrows,
  onPieceDrop,
  onSquareClick,
  promotion,
  onPromotionPick,
  onPromotionCancel,
  className,
}: InteractiveBoardProps) {
  
  const drawing = useBoardDrawing();
  
  
  const canDraw = allowDrawing ?? drawing;
  const marks = useBoardMarks(fen, canDraw);
  
  
  useBoardSound(fen);
  
  const turn = turnOf(fen);
  
  
  const describeId = useId();
  const animation = useBoardAnimation(fen);
  
  const reducedMotion = useReducedMotion();
  
  const [dragFrom, setDragFrom] = useState<string | null>(null);
  
  
  const dragTargets = useMemo(
    () => (dragFrom ? targetSquareStyles(fen, dragFrom) : undefined),
    [dragFrom, fen],
  );
  
  
  useEffect(() => {
    setDragFrom(null);
  }, [fen]);

  
  
  
  const mergedSquareStyles = useMemo(() => {
    const checked = kingInCheckSquare(fen);
    return mergeSquareStyles(
      
      lastMoveSquareStyles(lastMove),
      squareStyles,
      dragTargets,
      marks.styles,
      
      
      animation.captureFade,
      checked ? { [checked]: checkSquareStyle() } : undefined,
    );
  }, [animation.captureFade, dragTargets, fen, lastMove, marks.styles, squareStyles]);

  
  
  const squareColors = useMemo(
    () => ({
      darkSquareStyle: { backgroundColor: look.dark },
      lightSquareStyle: { backgroundColor: look.light },
    }),
    [look.dark, look.light],
  );

  
  const lookVars = useMemo(() => boardLookVars(look) as CSSProperties, [look]);

  
  
  const notationStyles = useMemo(
    () => ({
      darkSquareNotationStyle: notationStylesOf(look).onDark,
      lightSquareNotationStyle: notationStylesOf(look).onLight,
      alphaNotationStyle: NOTATION.alpha,
      numericNotationStyle: NOTATION.numeric,
    }),
    [look],
  );
  
  const rightClick = useMemo(() => {
    if (onSquareRightClick) {
      return ({ square }: SquareHandlerArgs) => onSquareRightClick(square);
    }
    if (!canDraw) return undefined;
    return ({ square }: SquareHandlerArgs) => marks.toggleMark(square);
  }, [onSquareRightClick, canDraw, marks.toggleMark]);
  
  const options = useMemo<ChessboardOptions>(
    () => ({
      position: fen,
      boardOrientation: orientation,
      showNotation,
      
      
      
      
      showAnimations: !reducedMotion,
      
      
      animationDurationInMs: reducedMotion ? 0 : BOARD_ANIMATION_MS,
      
      
      allowDragging: onPieceDrop !== undefined,
      
      
      
      
      canDragPiece: ({ piece, square }) => {
        if (canDragPieceRule && square) return canDragPieceRule(piece.pieceType, square);
        return piece.pieceType[0] === turn;
      },
      squareStyles: mergedSquareStyles,
      
      
      pieces: look.pieces,
      
      
      
      
      
      
      
      
      arrows: [],
      arrowOptions: ARROW_OPTIONS,
      
      
      allowDrawingArrows: canDraw,
      
      dropSquareStyle: DROP_SQUARE_STYLE,
      
      draggingPieceStyle: DRAGGING_PIECE_STYLE,
      
      onPieceDrag: ({ square }) => setDragFrom(square),
      onPieceDragCancel: () => setDragFrom(null),
      ...squareColors,
      
      
      ...notationStyles,
      onPieceDrop: ({ piece, sourceSquare, targetSquare }) =>
        targetSquare && onPieceDrop
          ? 
            
            ((animation.viaDrag.current = true),
            setDragFrom(null),
            onPieceDrop(sourceSquare, targetSquare, piece.pieceType))
          : (setDragFrom(null), false),
      onSquareClick: ({ square, piece }) => {
        
        
        marks.clearMarks();
        onSquareClick?.(square, piece?.pieceType ?? null);
      },
      
      
      onSquareMouseDown: (_args, event) => {
        if (event.button !== 2) return;
        marks.rememberModifiers(event);
      },
      
      
      ...(rightClick ? { onSquareRightClick: rightClick } : {}),
    }),
    [
      fen,
      turn,
      orientation,
      showNotation,
      reducedMotion,
      mergedSquareStyles,
      squareColors,
      
      
      look.pieces,
      onPieceDrop,
      onSquareClick,
      canDraw,
      canDragPieceRule,
      rightClick,
      animation.viaDrag,
      marks.clearMarks,
      marks.rememberModifiers,
    ],
  );

  return (
    <div
      data-board=""
      
      role="group"
      aria-label={STR.board.boardAria}
      aria-describedby={describeId}
      style={lookVars}
      className={cn(
        
        
        
        
        
        'relative w-full overflow-hidden rounded-lg ring-1 ring-border-strong shadow-[var(--shadow-1)] [contain:paint]',
        className,
      )}
    >
      <div
        
        
        key={animation.positionKey}
        
        className="relative"
      >
        <BoardSurface options={options} />
        <ArrowLayer arrows={arrows} orientation={orientation} />
      </div>

      
      <p id={describeId} className="sr-only">
        {turn === 'b' ? STR.board.turnBlack : STR.board.turnWhite} · {fen}
      </p>

      
      {promotion && onPromotionPick ? (
        <PromotionPicker
          color={promotion.color}
          
          pieces={look.pieces}
          onPick={onPromotionPick}
          onCancel={onPromotionCancel ?? (() => undefined)}
        />
      ) : null}
    </div>
  );
});
