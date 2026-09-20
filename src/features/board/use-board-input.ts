import { useCallback, useMemo, useState, type CSSProperties } from 'react';
import { HIGHLIGHT } from './constants';
import {
  legalMoveKinds,
  legalTargets,
  needsPromotion,
  promotionFor,
  turnOf,
  type PromotionPiece,
  type Side,
} from './chess-utils';


export interface BoardInputOptions {
  
  fen: string;
  
  onMove: (from: string, to: string, promotion?: string) => boolean;
  
  targetsFor?: (from: string, fen: string) => string[];
}

export interface BoardInput {
  selectedFrom: string | null;
  targets: string[];
  
  pendingPromotion: { from: string; to: string; color: Side } | null;
  squareStyles: Record<string, CSSProperties>;
  
  selectSquare: (square: string, pieceType: string | null) => void;
  
  makeDrop: (from: string, to: string, pieceType: string) => boolean;
  
  promote: (piece: PromotionPiece) => void;
  
  cancelPromotion: () => void;
  clearSelection: () => void;
}

export function useBoardInput({ fen, onMove, targetsFor }: BoardInputOptions): BoardInput {
  const [selectedFrom, setSelectedFrom] = useState<string | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
  } | null>(null);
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

  
  const attemptMove = useCallback(
    (from: string, to: string): boolean => {
      if (needsPromotion(fen, from, to)) {
        setPendingPromotion({ from, to });
        return false;
      }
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
        const ok = attemptMove(selectedFrom, square);
        if (ok) setSelectedFrom(null);
        
        return;
      }
      
      setSelectedFrom(null);
      if (isOwnPiece && targetsOf(square).length > 0) setSelectedFrom(square);
    },
    [selectedFrom, turn, targetsOf, attemptMove],
  );

  const makeDrop = useCallback(
    (from: string, to: string, pieceType: string): boolean => {
      if (!to) return false;
      
      if (to === from) return false;
      
      
      if (pieceType !== '' && pieceType[0] !== turn) return false;
      
      
      
      
      
      if (!legalTargets(fen, from).includes(to)) return false;
      
      
      if (needsPromotion(fen, from, to)) {
        setSelectedFrom(from);
        setPendingPromotion({ from, to });
        return false;
      }
      const promotion = promotionFor(fen, from, to);
      return onMove(from, to, promotion);
    },
    [fen, onMove],
  );

  
  const promote = useCallback(
    (piece: PromotionPiece): void => {
      if (!pendingPromotion) return;
      const ok = onMove(pendingPromotion.from, pendingPromotion.to, piece);
      setPendingPromotion(null);
      if (ok) setSelectedFrom(null);
    },
    [pendingPromotion, onMove],
  );

  const cancelPromotion = useCallback(() => setPendingPromotion(null), []);

  const clearSelection = useCallback(() => setSelectedFrom(null), []);

  
  
  const squareStyles = useMemo<Record<string, CSSProperties>>(() => {
    const styles: Record<string, CSSProperties> = {};
    if (selectedFrom) {
      
      
      
      styles[selectedFrom] = { backgroundColor: HIGHLIGHT.selected };
    }
    for (const target of targets) {
      if (target === selectedFrom) continue;
      
      
      if (targetKinds[target] === 'capture') {
        styles[target] = { backgroundColor: HIGHLIGHT.target };
      } else {
        styles[target] = {
          backgroundImage: `radial-gradient(circle, ${HIGHLIGHT.dot} 0 18%, transparent 22%)`,
        };
      }
    }
    return styles;
  }, [selectedFrom, targetKinds, targets]);

  
  
  
  const promotion = useMemo(
    () => (pendingPromotion ? { ...pendingPromotion, color: turn } : null),
    [pendingPromotion, turn],
  );

  return {
    selectedFrom,
    targets,
    pendingPromotion: promotion,
    squareStyles,
    selectSquare,
    makeDrop,
    promote,
    cancelPromotion,
    clearSelection,
  };
}
