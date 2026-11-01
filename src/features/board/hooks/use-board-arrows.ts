import { useCallback, useEffect, useRef, useState } from 'react';
import { markRoleOf, type MarkModifiers } from '@/features/board/utils/board-marks';
import { withArrow, type DrawnArrow } from '@/features/board/utils/board-arrows';


const NO_ARROWS: readonly DrawnArrow[] = [];


export interface BoardArrowsSurface {
  arrows: readonly DrawnArrow[];
  
  key: string;
  onChange: (next: readonly DrawnArrow[]) => void;
}

export interface BoardArrowsState {
  
  drawn: readonly DrawnArrow[];
  
  dragging: DrawnArrow | null;
  
  begin: (square: string, modifiers: MarkModifiers) => void;
  
  over: (square: string) => void;
  
  finish: (square: string, modifiers: MarkModifiers) => boolean;
  
  clear: () => void;
}


export function useBoardArrows(
  fen: string,
  enabled = true,
  surface?: BoardArrowsSurface,
): BoardArrowsState {
  const [state, setState] = useState<{
    fen: string;
    key: string | null;
    arrows: readonly DrawnArrow[];
  }>(() => ({ fen, key: surface?.key ?? null, arrows: surface?.arrows ?? NO_ARROWS }));
  const [dragging, setDragging] = useState<DrawnArrow | null>(null);
  
  const dragRef = useRef<DrawnArrow | null>(null);

  
  
  if (state.fen !== fen || state.key !== (surface?.key ?? null)) {
    setState({ fen, key: surface?.key ?? null, arrows: surface?.arrows ?? NO_ARROWS });
  }

  
  
  
  const drawn = (enabled || surface) && state.fen === fen ? state.arrows : NO_ARROWS;

  const begin = useCallback(
    (square: string, modifiers: MarkModifiers) => {
      if (!enabled) return;
      const next = { from: square, to: square, role: markRoleOf(modifiers) };
      dragRef.current = next;
      setDragging(next);
    },
    [enabled],
  );

  const over = useCallback((square: string) => {
    const current = dragRef.current;
    if (!current) return;
    const next = { ...current, to: square };
    dragRef.current = next;
    setDragging(next);
  }, []);

  const finish = useCallback(
    (square: string, modifiers: MarkModifiers): boolean => {
      const current = dragRef.current;
      dragRef.current = null;
      setDragging(null);
      
      if (!current || !enabled || current.from === square) return false;
      const role = markRoleOf(modifiers);
      const next = withArrow(
        state.fen === fen ? state.arrows : NO_ARROWS,
        current.from,
        square,
        role,
      );
      setState({ fen, key: surface?.key ?? null, arrows: next });
      surface?.onChange(next);
      return true;
    },
    [enabled, fen, state.arrows, state.fen, surface],
  );

  const clear = useCallback(() => {
    dragRef.current = null;
    setDragging(null);
    setState({ fen, key: surface?.key ?? null, arrows: NO_ARROWS });
    surface?.onChange(NO_ARROWS);
  }, [fen, surface]);

  
  
  useEffect(() => {
    if (!dragging) return;
    const stop = () => {
      dragRef.current = null;
      setDragging(null);
    };
    window.addEventListener('mouseup', stop, { once: true });
    return () => window.removeEventListener('mouseup', stop);
  }, [dragging]);

  return { drawn, dragging, begin, over, finish, clear };
}
