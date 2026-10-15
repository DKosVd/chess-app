import { useCallback, useMemo, useState, type CSSProperties } from 'react';
import {
  legalMoveKinds,
  legalTargets,
  needsPromotion,
  promotionFor,
  turnOf,
  type PromotionPiece,
  type Side,
} from '@/features/board/utils/chess-utils';
import { targetSquareStyle } from '@/features/board/utils/move-targets';


export interface BoardInputOptions {
  
  fen: string;
  
  liveFen?: () => string;
  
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

export function useBoardInput({ fen, liveFen, onMove, targetsFor }: BoardInputOptions): BoardInput {
  const [selectedFrom, setSelectedFrom] = useState<string | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
  } | null>(null);

  
  const boardFen = useCallback(() => liveFen?.() ?? fen, [liveFen, fen]);
  
  const turnNow = useCallback(() => turnOf(boardFen()), [boardFen]);

  const targetsOf = useCallback(
    (from: string): string[] =>
      targetsFor ? targetsFor(from, boardFen()) : legalTargets(boardFen(), from),
    [targetsFor, boardFen],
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
      if (needsPromotion(boardFen(), from, to)) {
        setPendingPromotion({ from, to });
        return false;
      }
      const promotion = promotionFor(boardFen(), from, to);
      return onMove(from, to, promotion);
    },
    [boardFen, onMove],
  );

  const selectSquare = useCallback(
    (square: string, pieceType: string | null): void => {
      const isOwnPiece = pieceType !== null && pieceType[0] === turnNow();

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
    [selectedFrom, turnNow, targetsOf, attemptMove],
  );

  const makeDrop = useCallback(
    (from: string, to: string, pieceType: string): boolean => {
      if (!to) return false;
      
      if (to === from) return false;
      
      
      if (pieceType !== '' && pieceType[0] !== turnNow()) return false;
      
      
      
      
      
      if (!legalTargets(boardFen(), from).includes(to)) return false;
      
      
      if (needsPromotion(boardFen(), from, to)) {
        setSelectedFrom(from);
        setPendingPromotion({ from, to });
        return false;
      }
      const promotion = promotionFor(boardFen(), from, to);
      return onMove(from, to, promotion);
    },
    [boardFen, onMove, turnNow],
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
      
      
      
      styles[selectedFrom] = { backgroundColor: 'var(--board-active)' };
    }
    for (const target of targets) {
      if (target === selectedFrom) continue;
      
      
      styles[target] = targetSquareStyle(targetKinds[target]);
    }
    return styles;
  }, [selectedFrom, targetKinds, targets]);

  
  
  
  const promotion = useMemo(
    
    () => (pendingPromotion ? { ...pendingPromotion, color: turnNow() } : null),
    [pendingPromotion, turnNow],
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
