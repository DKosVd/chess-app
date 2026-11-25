import type { ReactNode } from 'react';
import { BoardLayout } from '@/features/board/components/board-layout';
import { HistoryPanel } from '@/features/board/components/history-panel';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { useBoardFlip } from '@/features/board/hooks/use-board-flip';
import { turnOf } from '@/features/board/utils/chess-utils';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { useStudyBoard } from '@/features/studies/hooks/use-study-board';


export function StudyBoard({
  pgn,
  onChangePgn,
  header,
}: {
  pgn: string;
  onChangePgn: (pgn: string) => void;
  
  header: ReactNode;
}) {
  const board = useStudyBoard({ pgn, onChangePgn });
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  const flip = useBoardFlip();

  return (
    <BoardLayout
      header={header}
      turn={turnOf(board.fen)}
      turnSpace
      flip={flip}
      listView
      board={
        <InteractiveBoard
          fen={board.fen}
          lastMove={board.lastMove}
          orientation={flip.flipped ? 'black' : 'white'}
          look={look}
          showNotation={prefs.showNotation}
          squareStyles={board.input.squareStyles}
          onPieceDrop={board.input.makeDrop}
          onSquareClick={board.input.selectSquare}
          promotion={board.input.pendingPromotion}
          onPromotionPick={board.input.promote}
          onPromotionCancel={board.input.cancelPromotion}
        />
      }
      panel={
        <HistoryPanel
          list={{
            tokens: board.tokens,
            currentId: board.currentId,
            onJump: board.jumpTo,
          }}
          nav={{
            canPrev: board.canPrev,
            canNext: board.canNext,
            canVariation: board.canVariation,
            onStart: board.toStart,
            onPrev: board.toPrev,
            onNext: board.toNext,
            onEnd: board.toEnd,
            onVariation: board.toVariation,
            ply: board.ply,
          }}
        />
      }
    />
  );
}
