import { type ReactNode } from 'react';
import { HistoryPanel } from '@/features/board/components/history-panel';
import type { TreeViewerState } from '@/features/board/hooks/use-tree-viewer';
import { STR } from '@/ui/strings';
import { TaskActions } from './task-actions';


export function SolutionRevealPanel({
  viewer,
  onSkip,
  extra,
  moves = 'list',
  announce = true,
  text,
  showNav = true,
  showText = true,
}: {
  
  viewer: TreeViewerState;
  
  onSkip?: () => void;
  
  extra?: ReactNode;
  
  moves?: 'list' | 'nav';
  
  announce?: boolean;
  
  text?: string;
  
  showNav?: boolean;
  
  showText?: boolean;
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
        nav={
          showNav
            ? {
                canPrev: viewer.canGoBack,
                canNext: viewer.canNext,
                onStart: viewer.reset,
                onPrev: viewer.goBack,
                onNext: viewer.toNext,
                onEnd: viewer.toEnd,
                
                ply: viewer.ply,
              }
            : undefined
        }
      />

      {showText ? (
        <p role={announce ? 'status' : undefined} className="text-[15px] text-hint-text">
          {text ?? STR.session.revealedText}
        </p>
      ) : null}

      
      {extra}

      <TaskActions onSkip={onSkip} />
    </>
  );
}
