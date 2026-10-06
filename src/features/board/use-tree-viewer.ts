import { useCallback, useMemo, useState } from 'react';
import type { SolutionNode, SolutionTree } from '@/api/session';
import { play } from '@/features/board/chess-utils';
import type { CSSProperties } from 'react';
import { markupArrows, markupSquareStyles } from '@/features/board/markup-styles';
import { lastMoveOfUci, type LastMove } from '@/features/board/move-targets';
import type { BoardArrow } from '@/features/board/interactive-board';
import { solutionTokens } from '@/features/board/solution-tokens';
import { useHistoryKeyboard } from '@/features/board/use-history-keyboard';
import type { MoveListToken } from '@/lib/move-tree';




export interface TreeViewerState {
  fen: string;
  
  tokens: MoveListToken[];
  
  currentNodeId: string | null;
  
  lastMove: LastMove | null;
  canGoBack: boolean;
  
  canNext: boolean;
  goBack: () => void;
  
  goToNode: (nodeId: string) => void;
  
  reset: () => void;
  
  toNext: () => void;
  
  toEnd: () => void;
  
  arrows: BoardArrow[];
  
  squareStyles: Record<string, CSSProperties>;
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


const noop = (): void => {};


export function useTreeViewer(
  tree: SolutionTree,
  startFen: string,
  
  active = true,
): TreeViewerState {
  const [path, setPath] = useState<SolutionNode[]>([]);

  const currentNode = path.length > 0 ? path[path.length - 1] : null;
  
  const options = currentNode?.children?.length
    ? currentNode.children
    : path.length === 0
      ? tree.rootChildren
      : [];

  
  const mainNext = options[0];

  const fen = useMemo(() => fenAfterPath(startFen, path), [startFen, path]);
  
  
  const lastMove = useMemo(() => lastMoveOfUci(currentNode?.uciMove), [currentNode]);
  
  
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

  
  
  useHistoryKeyboard({
    toStart: active ? reset : noop,
    toPrev: active ? goBack : noop,
    toNext: active ? toNext : noop,
    toEnd: active ? toEnd : noop,
  });

  
  const markup = currentNode?.markup;
  const arrows = useMemo(() => markupArrows(markup), [markup]);
  const squareStyles = useMemo(() => markupSquareStyles(markup), [markup]);

  return {
    fen,
    tokens,
    currentNodeId: currentNode?.id ?? null,
    lastMove,
    canGoBack: path.length > 0,
    canNext: mainNext !== undefined,
    goBack,
    goToNode,
    reset,
    toNext,
    toEnd,
    arrows,
    squareStyles,
  };
}
