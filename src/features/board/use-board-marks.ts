import { useCallback, useRef, useState, type CSSProperties } from 'react';
import {
  markRoleOf,
  markSquareStyles,
  withMark,
  type BoardMarkRole,
  type BoardMarks,
  type MarkModifiers,
} from './board-marks';


const NO_MARKS: BoardMarks = {};

export interface BoardMarksState {
  
  styles: Record<string, CSSProperties>;
  
  rememberModifiers: (modifiers: MarkModifiers) => void;
  
  toggleMark: (square: string) => void;
  
  clearMarks: () => void;
}


export function useBoardMarks(fen: string): BoardMarksState {
  const [state, setState] = useState<{ fen: string; marks: BoardMarks }>({
    fen,
    marks: NO_MARKS,
  });
  
  
  const roleRef = useRef<BoardMarkRole>('primary');

  const marks = state.fen === fen ? state.marks : NO_MARKS;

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
    styles: Object.keys(marks).length === 0 ? {} : markSquareStyles(marks),
    rememberModifiers,
    toggleMark,
    clearMarks,
  };
}
