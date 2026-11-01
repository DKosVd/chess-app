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


export interface BoardMarksSurface {
  marks: BoardMarks;
  
  key: string;
  onChange: (next: BoardMarks) => void;
}

export interface BoardMarksState {
  
  styles: Record<string, CSSProperties>;
  
  rememberModifiers: (modifiers: MarkModifiers) => void;
  
  toggleMark: (square: string) => void;
  
  clearMarks: () => void;
}


export function useBoardMarks(
  fen: string,
  enabled = true,
  surface?: BoardMarksSurface,
): BoardMarksState {
  const [state, setState] = useState<{ fen: string; key: string | null; marks: BoardMarks }>(
    () => ({
      fen,
      key: surface?.key ?? null,
      marks: surface?.marks ?? NO_MARKS,
    }),
  );
  
  
  
  
  
  const roleRef = useRef<BoardMarkRole>('success');

  
  if (state.fen !== fen || state.key !== (surface?.key ?? null)) {
    setState({ fen, key: surface?.key ?? null, marks: surface?.marks ?? NO_MARKS });
  }

  
  
  const marks = (enabled || surface) && state.fen === fen ? state.marks : NO_MARKS;

  
  const styles = useMemo(
    () => (Object.keys(marks).length === 0 ? EMPTY_SQUARE_STYLES : markSquareStyles(marks)),
    [marks],
  );

  const rememberModifiers = useCallback((modifiers: MarkModifiers) => {
    roleRef.current = markRoleOf(modifiers);
  }, []);

  const toggleMark = useCallback(
    (square: string) => {
      const base = state.fen === fen ? state.marks : NO_MARKS;
      const next = withMark(base, square, roleRef.current);
      setState({ fen, key: surface?.key ?? null, marks: next });
      surface?.onChange(next);
    },
    [fen, state.fen, state.marks, surface],
  );

  
  const clearMarks = useCallback(() => {
    setState((previous) =>
      previous.fen === fen && previous.marks === NO_MARKS
        ? previous
        : { fen, key: surface?.key ?? null, marks: NO_MARKS },
    );
    surface?.onChange(NO_MARKS);
  }, [fen, surface]);

  return {
    styles,
    rememberModifiers,
    toggleMark,
    clearMarks,
  };
}
