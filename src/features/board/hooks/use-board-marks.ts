import { useCallback, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  EMPTY_SQUARE_STYLES,
  markRoleOf,
  markSquareStyles,
  withMark,
  type BoardMarkRole,
  type BoardMarks,
  type MarkModifiers,
} from '@/features/board/utils/board-marks';


const NO_MARKS: BoardMarks = {};

export interface BoardMarksState {
  
  styles: Record<string, CSSProperties>;
  
  rememberModifiers: (modifiers: MarkModifiers) => void;
  
  toggleMark: (square: string) => void;
  
  clearMarks: () => void;
}


export function useBoardMarks(fen: string, enabled = true): BoardMarksState {
  const [state, setState] = useState<{ fen: string; marks: BoardMarks }>({
    fen,
    marks: NO_MARKS,
  });
  
  
  
  
  
  const roleRef = useRef<BoardMarkRole>('success');

  
  
  const marks = enabled && state.fen === fen ? state.marks : NO_MARKS;

  
  const styles = useMemo(
    () => (Object.keys(marks).length === 0 ? EMPTY_SQUARE_STYLES : markSquareStyles(marks)),
    [marks],
  );

  const rememberModifiers = useCallback((modifiers: MarkModifiers) => {
    roleRef.current = markRoleOf(modifiers);
  }, []);

  const toggleMark = useCallback(
    (square: string) => {
      setState((previous) => {
        const base = previous.fen === fen ? previous.marks : NO_MARKS;
        return { fen, marks: withMark(base, square, roleRef.current) };
      });
    },
    [fen],
  );

  
  const clearMarks = useCallback(() => {
    setState((previous) =>
      previous.fen === fen && previous.marks === NO_MARKS ? previous : { fen, marks: NO_MARKS },
    );
  }, [fen]);

  return {
    styles,
    rememberModifiers,
    toggleMark,
    clearMarks,
  };
}
