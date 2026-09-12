import { useCallback, useMemo, useState } from 'react';
import { play as playOnFen, turnOf, type Side } from '@/features/board/chess-utils';
import {
  ROOT_NODE_ID,
  appendMove,
  childByUci,
  childNodes,
  createMoveTree,
  mainlineEndId,
  moveListTokens,
  nodePath,
  siblingVariationId,
  type MoveListToken,
  type MoveNode,
  type MoveTree,
} from '@/lib/move-tree';


export interface AnalysisTreeState {
  
  rootFen: string;
  
  fen: string;
  turn: Side;
  tree: MoveTree;
  
  tokens: MoveListToken[];
  
  nodes: MoveNode[];
  currentId: string;
  
  path: MoveNode[];
  
  ply: number;
  canPrev: boolean;
  canNext: boolean;
  
  canVariation: boolean;
  
  playUci: (uci: string) => boolean;
  jumpTo: (nodeId: string) => void;
  toStart: () => void;
  toPrev: () => void;
  toNext: () => void;
  toEnd: () => void;
  
  toVariation: (direction: 1 | -1) => void;
  loadPosition: (fen: string) => void;
  loadLine: (fen: string, moves: readonly string[]) => void;
}

interface TreeState {
  tree: MoveTree;
  currentId: string;
}


function treeFromLine(rootFen: string, moves: readonly string[]): MoveTree {
  let tree = createMoveTree(rootFen);
  let parentId = ROOT_NODE_ID;
  for (const uci of moves) {
    const parent = tree.nodes.get(parentId);
    const played = parent ? playOnFen(parent.after, uci) : null;
    if (!parent || !played) break;
    const added = appendMove(tree, parentId, {
      san: played.san,
      uci,
      before: parent.after,
      after: played.fen,
    });
    if (!added) break;
    tree = added.tree;
    parentId = added.nodeId;
  }
  return tree;
}

export function useAnalysisTree(
  initialFen: string,
  initialMoves: readonly string[] = [],
): AnalysisTreeState {
  
  const [state, setState] = useState<TreeState>(() => {
    const tree = treeFromLine(initialFen, initialMoves);
    return { tree, currentId: mainlineEndId(tree, ROOT_NODE_ID) };
  });
  const { tree, currentId } = state;

  const current = tree.nodes.get(currentId) ?? tree.nodes.get(ROOT_NODE_ID)!;
  const fen = current.after;

  const tokens = useMemo(() => moveListTokens(tree), [tree]);
  const nodes = useMemo(() => childNodes(tree), [tree]);
  const path = useMemo(() => nodePath(tree, currentId), [tree, currentId]);

  const jumpTo = useCallback((nodeId: string) => {
    setState((prev) => (prev.tree.nodes.has(nodeId) ? { ...prev, currentId: nodeId } : prev));
  }, []);

  const toStart = useCallback(() => {
    setState((prev) =>
      prev.currentId === ROOT_NODE_ID ? prev : { ...prev, currentId: ROOT_NODE_ID },
    );
  }, []);

  const toPrev = useCallback(() => {
    setState((prev) => {
      const parentId = prev.tree.nodes.get(prev.currentId)?.parentId ?? null;
      return parentId ? { ...prev, currentId: parentId } : prev;
    });
  }, []);

  
  const toNext = useCallback(() => {
    setState((prev) => {
      const childId = prev.tree.nodes.get(prev.currentId)?.children[0];
      return childId ? { ...prev, currentId: childId } : prev;
    });
  }, []);

  const toEnd = useCallback(() => {
    setState((prev) => {
      const endId = mainlineEndId(prev.tree, prev.currentId);
      return endId === prev.currentId ? prev : { ...prev, currentId: endId };
    });
  }, []);

  
  const toVariation = useCallback((direction: 1 | -1) => {
    setState((prev) => {
      const nextId = siblingVariationId(prev.tree, prev.currentId, direction);
      return nextId ? { ...prev, currentId: nextId } : prev;
    });
  }, []);

  const playUci = useCallback(
    (uci: string): boolean => {
      
      
      const played = playOnFen(fen, uci);
      if (!played) return false;
      setState((prev) => {
        const existing = childByUci(prev.tree, prev.currentId, uci);
        if (existing) return { ...prev, currentId: existing };
        const added = appendMove(prev.tree, prev.currentId, {
          san: played.san,
          uci,
          before: fen,
          after: played.fen,
        });
        return added ? { tree: added.tree, currentId: added.nodeId } : prev;
      });
      return true;
    },
    [fen],
  );

  
  const loadPosition = useCallback((nextFen: string) => {
    setState({ tree: createMoveTree(nextFen), currentId: ROOT_NODE_ID });
  }, []);

  
  const loadLine = useCallback((nextFen: string, moves: readonly string[]) => {
    const nextTree = treeFromLine(nextFen, moves);
    setState({ tree: nextTree, currentId: mainlineEndId(nextTree, ROOT_NODE_ID) });
  }, []);

  return {
    rootFen: tree.rootFen,
    fen,
    turn: turnOf(fen),
    tree,
    tokens,
    nodes,
    currentId,
    path,
    ply: current.ply,
    canPrev: currentId !== ROOT_NODE_ID,
    canNext: current.children.length > 0,
    canVariation: siblingVariationId(tree, currentId, 1) !== null,
    playUci,
    jumpTo,
    toStart,
    toPrev,
    toNext,
    toEnd,
    toVariation,
    loadPosition,
    loadLine,
  };
}
