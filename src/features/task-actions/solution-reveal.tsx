import { type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GameHistoryNav } from '@/features/board/game-history';
import { MoveList } from '@/features/board/move-list';
import type { TreeViewerState } from '@/features/board/use-tree-viewer';
import { STR } from '@/ui/strings';
import { TaskActions } from './task-actions';
import type { TaskExit } from './constants';


export function SolutionRevealPanel({
  viewer,
  exit,
  onSkip,
  onNext,
  extra,
}: {
  
  viewer: TreeViewerState;
  
  exit: TaskExit;
  
  onSkip?: () => void;
  
  onNext?: () => void;
  
  extra?: ReactNode;
}) {
  return (
    <>
      <GameHistoryNav
        canPrev={viewer.canGoBack}
        canNext={viewer.canNext}
        onStart={viewer.reset}
        onPrev={viewer.goBack}
        onNext={viewer.toNext}
        onEnd={viewer.toEnd}
      />
      <MoveList
        tokens={viewer.tokens}
        currentId={viewer.currentNodeId}
        onJump={viewer.goToNode}
        empty={STR.session.historyEmpty}
      />

      <p role="status" className="text-[13px] text-hint-text">
        {STR.session.revealedText}
      </p>

      {onNext ? (
        <Button type="button" onClick={onNext}>
          <ArrowRight aria-hidden="true" />
          {STR.session.next}
        </Button>
      ) : null}

      
      {extra}

      <TaskActions onSkip={onSkip} exit={exit} />
    </>
  );
}
