import { useCallback, useMemo, useState, type CSSProperties } from 'react';
import {
  castlingDestination,
  castlingRookOf,
  legalMoveKinds,
  legalTargets,
  needsPromotion,
  promotionFor,
  turnOf,
  type PromotionPiece,
  type Side,
  type TargetKind,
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
    (from: string): string[] => {
      const fen = boardFen();
      const base = targetsFor ? targetsFor(from, fen) : legalTargets(fen, from);
      const rooks = base
        .map((to) => castlingRookOf(fen, from, to))
        .filter((rook): rook is string => rook !== null);
      return rooks.length === 0 ? base : [...base, ...rooks];
    },
    [targetsFor, boardFen],
  );

  const targets = useMemo(
    () => (selectedFrom ? targetsOf(selectedFrom) : []),
    [selectedFrom, targetsOf],
  );

  
  
  const targetKinds = useMemo(() => {
    if (!selectedFrom) return {} as Record<string, TargetKind>;
    const kinds: Record<string, TargetKind> = legalMoveKinds(fen, selectedFrom);
    for (const target of targets) {
      const rook = castlingRookOf(fen, selectedFrom, target);
      if (rook) kinds[rook] = 'castle';
    }
    return kinds;
  }, [fen, selectedFrom, targets]);

  
  const resolvedTarget = useCallback(
    (from: string, to: string): string => castlingDestination(boardFen(), from, to) ?? to,
    [boardFen],
  );

  
  const attemptMove = useCallback(
    (from: string, to: string): boolean => {
      const target = resolvedTarget(from, to);
      if (needsPromotion(boardFen(), from, target)) {
        setPendingPromotion({ from, to: target });
        return false;
      }
      const promotion = promotionFor(boardFen(), from, target);
      return onMove(from, target, promotion);
    },
    [boardFen, onMove, resolvedTarget],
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
      
      
      
      
      
      
      
      const target = resolvedTarget(from, to);
      if (!legalTargets(boardFen(), from).includes(target)) return false;
      
      
      if (needsPromotion(boardFen(), from, target)) {
        setSelectedFrom(from);
        setPendingPromotion({ from, to: target });
        return false;
      }
      const promotion = promotionFor(boardFen(), from, target);
      return onMove(from, target, promotion);
    },
    [boardFen, onMove, resolvedTarget, turnNow],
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
