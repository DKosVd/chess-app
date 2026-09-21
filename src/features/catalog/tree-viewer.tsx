import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { SolutionNode, SolutionTree } from '@/api/session';
import { play, turnOf } from '@/features/board/chess-utils';
import { useBoardFlip } from '@/features/board/use-board-flip';
import { BoardLayout } from '@/features/board/board-layout';
import { GameHistoryNav } from '@/features/board/game-history';
import { MoveList } from '@/features/board/move-list';
import { solutionTokens } from '@/features/board/solution-tokens';
import { useHistoryKeyboard } from '@/features/board/use-history-keyboard';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { useBoardLook } from '@/features/board-prefs/use-board-look';
import type { MoveListToken } from '@/lib/move-tree';
import { STR } from '@/ui/strings';




export interface TreeViewerState {
  fen: string;
  
  tokens: MoveListToken[];
  
  currentNodeId: string | null;
  canGoBack: boolean;
  
  canNext: boolean;
  goBack: () => void;
  
  goToNode: (nodeId: string) => void;
  
  reset: () => void;
  
  toNext: () => void;
  
  toEnd: () => void;
}


function fenAfterPath(startFen: string, path: SolutionNode[]): string {
  let fen = startFen;
  for (const node of path) {
    const next = play(fen, node.uciMove);
    if (!next) break;
    fen = next.fen;
  }
  return fen;
}


interface TreeIndex {
  nodes: Map<string, SolutionNode>;
  parents: Map<string, string>;
}


function indexTree(tree: SolutionTree): TreeIndex {
  const nodes = new Map<string, SolutionNode>();
  const parents = new Map<string, string>();
  const walk = (list: readonly SolutionNode[]): void => {
    for (const node of list) {
      nodes.set(node.id, node);
      const children = node.children ?? [];
      for (const child of children) parents.set(child.id, node.id);
      walk(children);
    }
  };
  walk(tree.rootChildren);
  return { nodes, parents };
}


const MAX_LINE_PLIES = 600;


export function useTreeViewer(tree: SolutionTree, startFen: string): TreeViewerState {
  const [path, setPath] = useState<SolutionNode[]>([]);

  const currentNode = path.length > 0 ? path[path.length - 1] : null;
  
  const options = currentNode?.children?.length
    ? currentNode.children
    : path.length === 0
      ? tree.rootChildren
      : [];

  
  const mainNext = options[0];

  const fen = useMemo(() => fenAfterPath(startFen, path), [startFen, path]);
  
  
  const tokens = useMemo(() => solutionTokens(tree, startFen), [tree, startFen]);
  const index = useMemo(() => indexTree(tree), [tree]);

  const goBack = useCallback(() => {
    setPath((prev) => prev.slice(0, -1));
  }, []);

  
  const goToNode = useCallback(
    (nodeId: string) => {
      setPath((prev) => {
        const list: SolutionNode[] = [];
        const seen = new Set<string>();
        let id: string | undefined = nodeId;
        while (id && !seen.has(id)) {
          const node = index.nodes.get(id);
          if (!node) return prev;
          seen.add(id);
          list.unshift(node);
          id = index.parents.get(id);
        }
        return list.length > 0 ? list : prev;
      });
    },
    [index],
  );

  const reset = useCallback(() => setPath([]), []);

  const toNext = useCallback(() => {
    if (mainNext) setPath((prev) => [...prev, mainNext]);
  }, [mainNext]);

  
  const toEnd = useCallback(() => {
    setPath((prev) => {
      const next = [...prev];
      let step: SolutionNode | undefined = mainNext;
      while (step && next.length < MAX_LINE_PLIES) {
        next.push(step);
        step = step.children?.[0];
      }
      return next.length === prev.length ? prev : next;
    });
  }, [mainNext]);

  
  useHistoryKeyboard({ toStart: reset, toPrev: goBack, toNext, toEnd });

  return {
    fen,
    tokens,
    currentNodeId: currentNode?.id ?? null,
    canGoBack: path.length > 0,
    canNext: mainNext !== undefined,
    goBack,
    goToNode,
    reset,
    toNext,
    toEnd,
  };
}


function TreeViewerHeader({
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
}: {
  
  header?: ReactNode;
  state: TreeViewerState;
  
  onExit?: () => void;
}) {
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  
  const flip = useBoardFlip();

  return (
    <BoardLayout
      header={header}
      turn={turnOf(state.fen)}
      flip={flip}
      board={
        <InteractiveBoard
          fen={state.fen}
          orientation={flip.flipped ? 'black' : 'white'}
          look={look}
          showNotation={prefs.showNotation}
        />
      }
      panel={
        <>
          <GameHistoryNav
            canPrev={state.canGoBack}
            canNext={state.canNext}
            onStart={state.reset}
            onPrev={state.goBack}
            onNext={state.toNext}
            onEnd={state.toEnd}
          />

          
          <MoveList tokens={state.tokens} currentId={state.currentNodeId} onJump={state.goToNode} />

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
}: {
  title: string;
  description?: string | null;
  tree: SolutionTree;
  startFen: string;
  onExit?: () => void;
  
  back?: ReactNode;
}) {
  const state = useTreeViewer(tree, startFen);
  return (
    <Card className="w-full">
      <CardContent className="flex flex-col gap-4 pt-6">
        <TreeViewerBody
          state={state}
          onExit={onExit}
          header={<TreeViewerHeader title={title} description={description} back={back} />}
        />
      </CardContent>
    </Card>
  );
}
