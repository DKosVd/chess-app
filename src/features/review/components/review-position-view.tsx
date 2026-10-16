import type { ReactNode } from 'react';
import type { Position } from '@/api/session';
import { AnalyzeButton } from '@/features/analysis/components/open-in-analysis';
import { TreeViewer } from '@/features/board/components/tree-viewer';
import { PositionNotice } from '@/features/session/components/position-player';
import { positionLine } from '@/features/session/utils/position-line';
import { STR } from '@/ui/strings';


export function ReviewPositionView({
  position,
  back,
}: {
  position: Position;
  
  back?: ReactNode;
}) {
  const line = positionLine(position);

  
  
  if (!line) return <PositionNotice header={back} text={STR.common.noSolution} />;

  return (
    <TreeViewer
      title={position.questionTitle}
      description={position.questionDescription ?? undefined}
      tree={line.tree}
      startFen={line.fen}
      back={back}
      panelExtra={<ReviewNotDueNotice position={position} />}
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
