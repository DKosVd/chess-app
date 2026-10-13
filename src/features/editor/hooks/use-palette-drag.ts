import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import type { PieceCode, Square } from '@/lib/board-setup';
import { squareFromPoint } from '@/features/editor/utils/palette-drag';




const DRAG_THRESHOLD_PX = 4;


interface DragPoint {
  piece: PieceCode;
  x: number;
  y: number;
}


export interface PaletteDragState extends DragPoint {
  
  square: Square | null;
}

export interface PaletteDrag {
  
  drag: PaletteDragState | null;
  
  startDrag: (piece: PieceCode) => (event: ReactPointerEvent<HTMLElement>) => void;
}

export function usePaletteDrag({
  boardRef,
  orientation,
  onDrop,
}: {
  
  boardRef: RefObject<HTMLElement | null>;
  
  orientation: 'white' | 'black';
  
  onDrop: (square: Square, piece: PieceCode) => void;
}): PaletteDrag {
  const [drag, setDrag] = useState<PaletteDragState | null>(null);
  
  const pressedRef = useRef<DragPoint | null>(null);
  const dragRef = useRef<PaletteDragState | null>(null);
  
  const [pressed, setPressed] = useState(false);

  const apply = useCallback((next: PaletteDragState | null) => {
    dragRef.current = next;
    setDrag(next);
  }, []);

  const startDrag = useCallback(
    (piece: PieceCode) => (event: ReactPointerEvent<HTMLElement>) => {
      
      
      pressedRef.current = { piece, x: event.clientX, y: event.clientY };
      setPressed(true);
    },
    [],
  );

  useEffect(() => {
    if (!pressed) return;

    
    const squareAt = (x: number, y: number): Square | null => {
      const box = boardRef.current?.getBoundingClientRect();
      return box ? squareFromPoint(box, x, y, orientation) : null;
    };

    const move = (event: PointerEvent) => {
      const start = pressedRef.current;
      if (!start) return;
      
      if (!dragRef.current) {
        const moved =
          Math.abs(event.clientX - start.x) + Math.abs(event.clientY - start.y) >=
          DRAG_THRESHOLD_PX;
        if (!moved) return;
      }
      apply({
        piece: start.piece,
        x: event.clientX,
        y: event.clientY,
        square: squareAt(event.clientX, event.clientY),
      });
    };

    const finish = (event: PointerEvent) => {
      const start = pressedRef.current;
      
      
      if (dragRef.current && start) {
        const square = squareAt(event.clientX, event.clientY);
        if (square) onDrop(square, start.piece);
      }
      pressedRef.current = null;
      apply(null);
      setPressed(false);
    };

    
    const cancel = () => {
      pressedRef.current = null;
      apply(null);
      setPressed(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') cancel();
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', key);
    };
  }, [apply, boardRef, onDrop, orientation, pressed]);

  return { drag, startDrag };
}
