import { memo, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  Chessboard,
  ChessboardProvider,
  type Arrow,
  type ChessboardOptions,
  type SquareHandlerArgs,
} from 'react-chessboard';
import { PromotionPicker } from './promotion-picker';
import {
  kingInCheckSquare,
  turnOf,
  type PromotionPiece,
  type Side,
} from '@/features/board/utils/chess-utils';
import {
  ARROW_COLORS,
  BOARD_ANIMATION_MS,
  BOARD_STYLE,
  DRAGGING_PIECE_STYLE,
  DROP_SQUARE_STYLE,
  NOTATION,
  notationStylesOf,
} from '@/features/board/constants';
import { checkSquareStyle, mergeSquareStyles } from '@/features/board/utils/board-marks';
import type { BoardMarks } from '@/features/board/utils/board-marks';
import type { DrawnArrow } from '@/features/board/utils/board-arrows';
import {
  ARROW_OPACITY,
  ARROW_SHAFT_WIDTH,
  arrowShape,
  type ArrowOrientation,
} from '@/features/board/utils/arrow-geometry';
import {
  lastMoveSquareStyles,
  targetSquareStyles,
  type LastMove,
} from '@/features/board/utils/move-targets';
import { useBoardA11y } from '@/features/board/hooks/use-board-a11y';
import { useBoardAnimation } from '@/features/board/hooks/use-board-animation';
import { useBoardDrawing } from '@/features/board/hooks/board-extras-store';
import { useBoardArrows } from '@/features/board/hooks/use-board-arrows';
import { squareBadgeStyle } from '@/features/board/utils/square-corner';
import { useBoardMarks } from '@/features/board/hooks/use-board-marks';
import { useBoardSound } from '@/features/board/hooks/use-board-sound';
import { useReducedMotion } from '@/features/board/hooks/use-reduced-motion';
import {
  DEFAULT_BOARD_LOOK,
  boardLookVars,
  type BoardLook,
} from '@/features/board-prefs/utils/appearance';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export type BoardArrow = Arrow;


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
  
  pieceBadge?: PieceBadge | null;
  
  onPieceDrop?: (from: string, to: string, pieceType: string) => boolean;
  
  onPieceDropOutside?: (from: string, pieceType: string) => boolean;
  
  onInputStart?: () => void;
  
  onSquareClick?: (square: string, pieceType: string | null) => void;
  
  promotion?: { color: Side } | null;
  
  busy?: boolean;
  
  onPromotionPick?: (piece: PromotionPiece) => void;
  
  onPromotionCancel?: () => void;
  
  surfaceMarkup?: BoardSurfaceMarkup;
  
  className?: string;
}


export interface BoardSurfaceMarkup {
  arrows: readonly DrawnArrow[];
  squares: BoardMarks;
  
  key: string;
  onChangeArrows: (next: readonly DrawnArrow[]) => void;
  onChangeSquares: (next: BoardMarks) => void;
}


export interface PieceBadge {
  
  square: string;
  
  marker: React.ReactNode;
  
  title?: string;
  
  className?: string;
  
  squareStyle?: CSSProperties;
}


const BoardSurface = memo(function BoardSurface({ options }: { options: ChessboardOptions }) {
  return (
    <ChessboardProvider options={options}>
      <Chessboard />
    </ChessboardProvider>
  );
});



const PieceBadgeLayer = memo(function PieceBadgeLayer({
  badge,
  orientation,
}: {
  badge?: PieceBadge | null;
  orientation: ArrowOrientation;
}) {
  const style = badge ? squareBadgeStyle(badge.square, orientation) : null;
  if (!badge || !style) return null;

  return (
    <span
      data-piece-badge=""
      title={badge.title}
      aria-hidden
      style={style}
      className={cn(
        'pointer-events-none absolute z-20 flex items-center gap-1 rounded-full border border-border-strong bg-surface px-1 py-0.5 shadow-[var(--shadow-1)]',
        badge.className,
      )}
    >
      {badge.marker}
    </span>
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
  pieceBadge,
  surfaceMarkup,
  onPieceDrop,
  onPieceDropOutside,
  onInputStart,
  onSquareClick,
  promotion,
  onPromotionPick,
  onPromotionCancel,
  busy,
  className,
}: InteractiveBoardProps) {
  
  const drawing = useBoardDrawing();
  
  
  const canDraw = allowDrawing ?? drawing;
  const marksSurface = useMemo(
    () =>
      surfaceMarkup && {
        marks: surfaceMarkup.squares,
        key: surfaceMarkup.key,
        onChange: surfaceMarkup.onChangeSquares,
      },
    [surfaceMarkup],
  );
  const arrowsSurface = useMemo(
    () =>
      surfaceMarkup && {
        arrows: surfaceMarkup.arrows,
        key: surfaceMarkup.key,
        onChange: surfaceMarkup.onChangeArrows,
      },
    [surfaceMarkup],
  );
  const marks = useBoardMarks(fen, canDraw, marksSurface);
  
  
  
  const drawn = useBoardArrows(fen, canDraw, arrowsSurface);
  
  const boardArrows = useMemo(() => {
    const policy = new Set(
      (arrows ?? []).map((arrow) => `${arrow.startSquare}-${arrow.endSquare}`),
    );
    const drawnList = drawn.dragging ? [...drawn.drawn, drawn.dragging] : drawn.drawn;
    const extra = drawnList
      .filter((arrow) => !policy.has(`${arrow.from}-${arrow.to}`))
      .map((arrow) => ({
        startSquare: arrow.from,
        endSquare: arrow.to,
        color: ARROW_COLORS[arrow.role],
      }));
    return extra.length === 0 ? arrows : [...(arrows ?? []), ...extra];
  }, [arrows, drawn.dragging, drawn.drawn]);
  
  
  useBoardSound(fen);
  
  const turn = turnOf(fen);
  
  const rootRef = useRef<HTMLDivElement>(null);
  
  
  const dragHintId = useId();

  useBoardA11y(rootRef, dragHintId, fen);

  
  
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
      
      pieceBadge?.squareStyle ? { [pieceBadge.square]: pieceBadge.squareStyle } : undefined,
      marks.styles,
      
      
      animation.captureFade,
      checked ? { [checked]: checkSquareStyle() } : undefined,
    );
  }, [animation.captureFade, dragTargets, fen, lastMove, marks.styles, pieceBadge, squareStyles]);

  
  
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
  
  const drewArrow = useRef(false);
  
  const rightClick = useMemo(() => {
    if (!onSquareRightClick && !canDraw) return undefined;
    return ({ square }: SquareHandlerArgs) => {
      
      if (drewArrow.current) {
        drewArrow.current = false;
        return;
      }
      if (onSquareRightClick) onSquareRightClick(square);
      else marks.toggleMark(square);
    };
  }, [onSquareRightClick, canDraw, marks.toggleMark]);
  
  const options = useMemo<ChessboardOptions>(
    () => ({
      position: fen,
      boardOrientation: orientation,
      showNotation,
      
      
      
      
      showAnimations: !reducedMotion,
      
      
      animationDurationInMs: reducedMotion ? 0 : BOARD_ANIMATION_MS,
      
      
      allowDragging: onPieceDrop !== undefined || onPieceDropOutside !== undefined,
      
      
      
      
      canDragPiece: ({ piece, square }) => {
        if (canDragPieceRule && square) return canDragPieceRule(piece.pieceType, square);
        return piece.pieceType[0] === turn;
      },
      squareStyles: mergedSquareStyles,
      
      boardStyle: BOARD_STYLE,
      
      
      pieces: look.pieces,
      
      
      
      arrows: [],
      
      
      
      allowDrawingArrows: false,
      
      dropSquareStyle: DROP_SQUARE_STYLE,
      
      draggingPieceStyle: DRAGGING_PIECE_STYLE,
      
      onPieceDrag: ({ square }) => {
        
        onInputStart?.();
        setDragFrom(square);
      },
      onPieceDragCancel: () => setDragFrom(null),
      ...squareColors,
      
      
      ...notationStyles,
      onPieceDrop: ({ piece, sourceSquare, targetSquare }) => {
        
        
        if (!targetSquare)
          return (setDragFrom(null), onPieceDropOutside?.(sourceSquare, piece.pieceType)) ?? false;
        return onPieceDrop
          ? 
            
            ((animation.viaDrag.current = true),
            setDragFrom(null),
            onPieceDrop(sourceSquare, targetSquare, piece.pieceType))
          : (setDragFrom(null), false);
      },
      onSquareClick: ({ square, piece }) => {
        
        
        
        
        
        if (!surfaceMarkup) {
          marks.clearMarks();
          drawn.clear();
        }
        onSquareClick?.(square, piece?.pieceType ?? null);
      },
      
      
      
      onSquareMouseDown: ({ square }, event) => {
        
        
        onInputStart?.();
        if (event.button !== 2) return;
        marks.rememberModifiers(event);
        drawn.begin(square, event);
      },
      
      
      onMouseOverSquare: ({ square }) => drawn.over(square),
      
      
      onSquareMouseUp: ({ square }, event) => {
        if (event.button !== 2) return;
        drewArrow.current = drawn.finish(square, event);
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
      drawn.begin,
      drawn.over,
      drawn.finish,
      drawn.clear,
      onPieceDrop,
      onPieceDropOutside,
      onInputStart,
      onSquareClick,
      canDraw,
      canDragPieceRule,
      rightClick,
      animation.viaDrag,
      marks.clearMarks,
      marks.rememberModifiers,
      surfaceMarkup,
    ],
  );

  return (
    <div
      ref={rootRef}
      data-board=""
      
      data-orientation={orientation}
      
      role="group"
      aria-label={STR.board.boardAria}
      aria-describedby={describeId}
      
      aria-busy={busy || undefined}
      style={lookVars}
      className={cn(
        
        
        
        
        
        
        
        
        
        'relative w-full rounded-sm ring-1 ring-border-strong shadow-[var(--shadow-1)]',
        className,
      )}
    >
      <div
        
        
        key={animation.positionKey}
        
        className="relative"
      >
        <BoardSurface options={options} />
        <ArrowLayer arrows={boardArrows} orientation={orientation} />
        <PieceBadgeLayer badge={pieceBadge} orientation={orientation} />
      </div>

      
      <p id={describeId} className="sr-only">
        {turn === 'b' ? STR.board.turnBlack : STR.board.turnWhite} · {fen}
      </p>

      
      <p id={dragHintId} className="sr-only">
        {STR.board.dragHint}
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
