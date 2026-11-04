import { ArrowRight } from '@phosphor-icons/react';
import { type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { HistoryPanel } from '@/features/board/components/history-panel';
import type { TreeViewerState } from '@/features/board/hooks/use-tree-viewer';
import { STR } from '@/ui/strings';
import { TaskActions } from './task-actions';


export function SolutionRevealPanel({
  viewer,
  onSkip,
  onNext,
  extra,
  moves = 'list',
  announce = true,
  text,
}: {
  
  viewer: TreeViewerState;
  
  onSkip?: () => void;
  
  onNext?: () => void;
  
  extra?: ReactNode;
  
  moves?: 'list' | 'nav';
  
  announce?: boolean;
  
  text?: string;
}) {
  return (
    <>
      <HistoryPanel
        list={
          moves === 'nav'
            ? undefined
            : {
                tokens: viewer.tokens,
                currentId: viewer.currentNodeId,
                onJump: viewer.goToNode,
              }
        }
        nav={{
          canPrev: viewer.canGoBack,
          canNext: viewer.canNext,
          onStart: viewer.reset,
          onPrev: viewer.goBack,
          onNext: viewer.toNext,
          onEnd: viewer.toEnd,
          
          ply: viewer.ply,
        }}
      />

      <p role={announce ? 'status' : undefined} className="text-[13px] text-hint-text">
        {text ?? STR.session.revealedText}
      </p>

      {onNext ? (
        <Button
          type="button"
          variant="success"
          size="sm"
          className="w-full justify-center"
          onClick={onNext}
        >
          <ArrowRight aria-hidden="true" />
          {STR.session.next}
        </Button>
      ) : null}

      
      {extra}

      <TaskActions onSkip={onSkip} />
    </>
  );
}
