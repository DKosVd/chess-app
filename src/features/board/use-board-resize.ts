import { useCallback, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import {
  BOARD_SIZE_MAX_PX,
  BOARD_SIZE_MIN_PX,
  BOARD_SIZE_MIN_SHARE,
  BOARD_SIZE_STEP_PX,
  clampBoardSize,
  useBoardSizeStore,
} from './board-size';


export interface BoardResize {
  
  size: number | null;
  
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  
  onReset: () => void;
}


interface SizeLimits {
  min: number;
  max: number;
}

export function useBoardResize(boxRef: RefObject<HTMLElement | null>): BoardResize {
  const size = useBoardSizeStore((state) => state.size);
  const setSize = useBoardSizeStore((state) => state.setSize);

  
  const limits = useCallback((): SizeLimits => {
    const available = boxRef.current?.parentElement?.clientWidth ?? 0;
    const max = available > 0 ? available : BOARD_SIZE_MAX_PX;
    return { min: Math.max(BOARD_SIZE_MIN_PX, Math.round(max * BOARD_SIZE_MIN_SHARE)), max };
  }, [boxRef]);

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const box = boxRef.current;
      if (!box || event.button !== 0) return;
      
      event.preventDefault();

      const startX = event.clientX;
      
      
      const startWidth = box.getBoundingClientRect().width || size || BOARD_SIZE_MAX_PX;
      const { min, max } = limits();
      const onMove = (moveEvent: globalThis.PointerEvent): void => {
        setSize(
          clampBoardSize(Math.min(max, Math.max(min, startWidth + moveEvent.clientX - startX))),
        );
      };
      const onEnd = (): void => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onEnd);
        window.removeEventListener('pointercancel', onEnd);
      };
      
      
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onEnd);
      window.addEventListener('pointercancel', onEnd);
    },
    [boxRef, limits, setSize, size],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const { min, max } = limits();
      const step = (delta: number): void => {
        
        
        setSize(clampBoardSize(Math.min(max, Math.max(min, (size ?? max) + delta))));
      };

      
      
      event.stopPropagation();
      if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
        event.preventDefault();
        step(-BOARD_SIZE_STEP_PX);
        return;
      }
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
        event.preventDefault();
        step(BOARD_SIZE_STEP_PX);
        return;
      }
      if (event.key === 'Home') {
        event.preventDefault();
        setSize(null);
      }
    },
    [limits, setSize, size],
  );

  const onReset = useCallback(() => setSize(null), [setSize]);

  return { size, onPointerDown, onKeyDown, onReset };
}
