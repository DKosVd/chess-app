import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import type { SolutionTree } from '@/api/session';
import { turnOf } from '@/features/board/chess-utils';
import { useBoardFlip } from '@/features/board/use-board-flip';
import { BoardLayout, type BoardVideoPane } from '@/features/board/board-layout';
import { HistoryPanel } from '@/features/board/history-panel';
import { useTreeViewer, type TreeViewerState } from '@/features/board/use-tree-viewer';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { useBoardLook } from '@/features/board-prefs/use-board-look';
import { STR } from '@/ui/strings';




export type { TreeViewerState } from '@/features/board/use-tree-viewer';


export function TreeViewerHeader({
  title,
  description,
  back,
}: {
  title: string;
  description?: string | null;
  
  back?: ReactNode;
}) {
  return (
    <div className="flex max-w-xl flex-col gap-2">
      {back}
      <h1 className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
        {title}
      </h1>
      {description ? <p className="text-[13px] text-ink-2">{description}</p> : null}
    </div>
  );
}


function TreeViewerBody({
  header,
  state,
  onExit,
  video,
  videoPane,
}: {
  
  header?: ReactNode;
  state: TreeViewerState;
  
  onExit?: () => void;
  
  video?: ReactNode;
  
  videoPane?: BoardVideoPane;
}) {
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  
  const flip = useBoardFlip();

  return (
    <BoardLayout
      header={header}
      turn={turnOf(state.fen)}
      flip={flip}
      
      video={videoPane}
      board={
        <InteractiveBoard
          fen={state.fen}
          lastMove={state.lastMove}
          orientation={flip.flipped ? 'black' : 'white'}
          look={look}
          showNotation={prefs.showNotation}
          
          arrows={state.arrows}
          squareStyles={state.squareStyles}
        />
      }
      panel={
        <>
          
          <HistoryPanel
            list={{
              tokens: state.tokens,
              currentId: state.currentNodeId,
              onJump: state.goToNode,
            }}
            nav={{
              canPrev: state.canGoBack,
              canNext: state.canNext,
              onStart: state.reset,
              onPrev: state.goBack,
              onNext: state.toNext,
              onEnd: state.toEnd,
            }}
          />

          {video}

          {onExit ? (
            <div className="flex items-center gap-2 border-t border-border pt-3">
              <Button variant="ghost" size="sm" type="button" onClick={onExit}>
                {STR.treeViewer.toList}
              </Button>
            </div>
          ) : null}
        </>
      }
    />
  );
}


export function TreeViewer({
  title,
  description,
  tree,
  startFen,
  onExit,
  back,
  video,
  videoPane,
}: {
  title: string;
  description?: string | null;
  tree: SolutionTree;
  startFen: string;
  onExit?: () => void;
  
  back?: ReactNode;
  
  video?: ReactNode;
  
  videoPane?: BoardVideoPane;
}) {
  const state = useTreeViewer(tree, startFen);
  return (
    <TreeViewerBody
      state={state}
      onExit={onExit}
      video={video}
      videoPane={videoPane}
      header={<TreeViewerHeader title={title} description={description} back={back} />}
    />
  );
}
