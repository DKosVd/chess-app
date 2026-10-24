import type { ReactNode } from 'react';
import type { Position } from '@/api/session';
import { AnalyzeButton } from '@/features/analysis/components/open-in-analysis';
import { BoardActionsRow } from '@/features/board/components/board-actions';
import { BoardLayout } from '@/features/board/components/board-layout';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { useBoardFlip } from '@/features/board/hooks/use-board-flip';
import { orientationForSide, turnOf, type Side } from '@/features/board/utils/chess-utils';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { STR } from '@/ui/strings';


export function ReviewPositionView({
  position,
  header,
}: {
  position: Position;
  
  header?: ReactNode;
}) {
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  
  const flip = useBoardFlip();
  const turn: Side = turnOf(position.fen);

  return (
    <BoardLayout
      header={header}
      turn={turn}
      
      turnSpace
      flip={flip}
      board={
        <InteractiveBoard
          fen={position.fen}
          lastMove={null}
          orientation={orientationForSide(turn, flip.flipped)}
          look={look}
          showNotation={prefs.showNotation}
        />
      }
      panel={
        <>
          
          <BoardActionsRow />
          <ReviewNotDueNotice position={position} />
        </>
      }
    />
  );
}


function ReviewNotDueNotice({ position }: { position: Position }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-md border border-border bg-surface-2 px-3 py-2.5">
      <p className="text-sm font-medium text-ink">{STR.review.notDueTitle}</p>
      <p className="text-[13px] text-ink-2">{STR.review.notDueText}</p>
      
      <AnalyzeButton fen={position.fen} pgn={position.pgn} variant="outline" />
    </div>
  );
}
