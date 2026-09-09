import { useCallback, useMemo, useState, type CSSProperties } from 'react';
import { HIGHLIGHT } from './constants';
import { legalMoveKinds, legalTargets, promotionFor, turnOf } from './chess-utils';


export interface BoardInputOptions {
  
  fen: string;
  
  onMove: (from: string, to: string, promotion?: string) => boolean;
  
  targetsFor?: (from: string, fen: string) => string[];
}

export interface BoardInput {
  selectedFrom: string | null;
  targets: string[];
  squareStyles: Record<string, CSSProperties>;
  
  selectSquare: (square: string, pieceType: string | null) => void;
  
  makeDrop: (from: string, to: string, pieceType: string) => boolean;
  clearSelection: () => void;
}

export function useBoardInput({ fen, onMove, targetsFor }: BoardInputOptions): BoardInput {
  const [selectedFrom, setSelectedFrom] = useState<string | null>(null);
  const turn = turnOf(fen);

  const targetsOf = useCallback(
    (from: string): string[] => (targetsFor ? targetsFor(from, fen) : legalTargets(fen, from)),
    [targetsFor, fen],
  );

  const targets = useMemo(
    () => (selectedFrom ? targetsOf(selectedFrom) : []),
    [selectedFrom, targetsOf],
  );

  
  const targetKinds = useMemo(
    () => (selectedFrom ? legalMoveKinds(fen, selectedFrom) : {}),
    [fen, selectedFrom],
  );

  
  const tryMoveFrom = useCallback(
    (from: string, to: string): boolean => {
      const promotion = promotionFor(fen, from, to);
      return onMove(from, to, promotion);
    },
    [fen, onMove],
  );

  const selectSquare = useCallback(
    (square: string, pieceType: string | null): void => {
      const isOwnPiece = pieceType !== null && pieceType[0] === turn;

      if (selectedFrom === null) {
        
        if (isOwnPiece && targetsOf(square).length > 0) setSelectedFrom(square);
        return;
      }
      if (square === selectedFrom) {
        setSelectedFrom(null);
        return;
      }
      if (targetsOf(selectedFrom).includes(square)) {
        const ok = tryMoveFrom(selectedFrom, square);
        if (ok) setSelectedFrom(null);
        return;
      }
      
      setSelectedFrom(null);
      if (isOwnPiece && targetsOf(square).length > 0) setSelectedFrom(square);
    },
    [selectedFrom, turn, targetsOf, tryMoveFrom],
  );

  const makeDrop = useCallback(
    (from: string, to: string, _pieceType: string): boolean => {
      if (!to) return false;
      return tryMoveFrom(from, to);
    },
    [tryMoveFrom],
  );

  const clearSelection = useCallback(() => setSelectedFrom(null), []);

  const squareStyles: Record<string, CSSProperties> = {};
  if (selectedFrom) {
    squareStyles[selectedFrom] = { boxShadow: `inset 0 0 0 4px ${HIGHLIGHT.selected}` };
  }
  for (const target of targets) {
    if (target === selectedFrom) continue;
    
    if (targetKinds[target] === 'capture') {
      squareStyles[target] = { boxShadow: `inset 0 0 0 3px ${HIGHLIGHT.target}` };
    } else {
      squareStyles[target] = {
        backgroundImage: `radial-gradient(circle, ${HIGHLIGHT.dot} 0 18%, transparent 22%)`,
      };
    }
  }

  return { selectedFrom, targets, squareStyles, selectSquare, makeDrop, clearSelection };
}
