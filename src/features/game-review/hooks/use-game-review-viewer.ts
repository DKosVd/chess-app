import { useMemo } from 'react';
import { turnOf, type Side } from '@/features/board/utils/chess-utils';
import type { LastMove } from '@/features/board/utils/move-targets';
import { useBoardFlip, type BoardFlipState } from '@/features/board/hooks/use-board-flip';
import { useTreeViewer } from '@/features/board/hooks/use-tree-viewer';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import type { MoveListToken } from '@/lib/move-tree';
import type { ReviewGame } from '@/features/game-review/utils/review-game';



export interface GameReviewViewer {
  fen: string;
  turn: Side;
  lastMove: LastMove | null;
  
  tokens: MoveListToken[];
  
  currentNodeId: string | null;
  
  ply: number;
  canPrev: boolean;
  canNext: boolean;
  toStart: () => void;
  toPrev: () => void;
  toNext: () => void;
  toEnd: () => void;
  jumpTo: (nodeId: string) => void;
  orientation: 'white' | 'black';
  flip: BoardFlipState;
  look: ReturnType<typeof useBoardLook>;
  showNotation: boolean;
}

export function useGameReviewViewer(game: ReviewGame): GameReviewViewer {
  const viewer = useTreeViewer(game.tree, game.startFen);
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  
  const flip = useBoardFlip();

  
  const ply = useMemo(() => {
    if (!viewer.currentNodeId) return 0;
    const token = viewer.tokens.find(
      (item) => item.kind === 'move' && item.nodeId === viewer.currentNodeId,
    );
    return token?.kind === 'move' ? token.ply : 0;
  }, [viewer.tokens, viewer.currentNodeId]);

  return {
    fen: viewer.fen,
    turn: turnOf(viewer.fen),
    lastMove: viewer.lastMove,
    tokens: viewer.tokens,
    currentNodeId: viewer.currentNodeId,
    ply,
    canPrev: viewer.canGoBack,
    canNext: viewer.canNext,
    toStart: viewer.reset,
    toPrev: viewer.goBack,
    toNext: viewer.toNext,
    toEnd: viewer.toEnd,
    jumpTo: viewer.goToNode,
    orientation: flip.flipped ? 'black' : 'white',
    flip,
    look,
    showNotation: prefs.showNotation,
  };
}
