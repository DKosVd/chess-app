import { useCallback, useMemo, useState } from 'react';
import type { PgnMarkup } from '@/lib/pgn-markup';
import { lastMoveOfUci, type LastMove } from '@/features/board/utils/move-targets';
import { play as playOnFen, turnOf, type Side } from '@/features/board/utils/chess-utils';
import {
  ROOT_NODE_ID,
  appendMove,
  canPromoteLine,
  canPromoteVariation,
  childByUci,
  childNodes,
  createMoveTree,
  mainlineEndId,
  moveListTokens,
  nodePath,
  promoteLine,
  promoteVariation,
  removeBranch,
  siblingVariationId,
  setComment,
  setEvaluation,
  setMarkup,
  type MoveListToken,
  type MoveNode,
  type MoveTree,
  type NodeEvaluationData,
} from '@/lib/move-tree';


export interface FocusRequest {
  
  nodeId: string | null;
}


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
  
  lastMove: LastMove | null;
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
  
  canPromote: (nodeId: string) => boolean;
  
  promoteAt: (nodeId: string) => void;
  
  canPromoteLine: (nodeId: string) => boolean;
  
  promoteLineAt: (nodeId: string) => void;
  
  removeAt: (nodeId: string) => void;
  
  setCommentAt: (nodeId: string, text: string) => void;
  
  setEvaluationAt: (nodeId: string, data: NodeEvaluationData) => void;
  
  setMarkupAt: (nodeId: string, markup: PgnMarkup | undefined) => void;
  
  updateMarkupAt: (
    nodeId: string,
    update: (markup: PgnMarkup | undefined) => PgnMarkup | undefined,
  ) => void;
  
  focus: FocusRequest | null;
  loadPosition: (fen: string) => void;
  
  loadTree: (tree: MoveTree, currentId?: string) => void;
}

interface TreeState {
  tree: MoveTree;
  currentId: string;
  focus: FocusRequest | null;
}

export function useAnalysisTree(
  initialTree: MoveTree,
  initialCurrentId: string = ROOT_NODE_ID,
): AnalysisTreeState {
  
  const [state, setState] = useState<TreeState>(() => ({
    tree: initialTree,
    currentId: initialCurrentId,
    focus: null,
  }));
  const { tree, currentId } = state;

  const current = tree.nodes.get(currentId) ?? tree.nodes.get(ROOT_NODE_ID)!;
  const fen = current.after;

  const tokens = useMemo(() => moveListTokens(tree), [tree]);
  const nodes = useMemo(() => childNodes(tree), [tree]);
  const path = useMemo(() => nodePath(tree, currentId), [tree, currentId]);
  
  
  const lastMove = useMemo(() => lastMoveOfUci(current.uci), [current]);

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

  
  const canPromote = useCallback((nodeId: string) => canPromoteVariation(tree, nodeId), [tree]);

  const promoteAt = useCallback((nodeId: string) => {
    setState((prev) => {
      const nextTree = promoteVariation(prev.tree, nodeId);
      return nextTree ? { ...prev, tree: nextTree } : prev;
    });
  }, []);

  const canPromoteLineAt = useCallback((nodeId: string) => canPromoteLine(tree, nodeId), [tree]);

  
  const promoteLineAt = useCallback((nodeId: string) => {
    setState((prev) => {
      const nextTree = promoteLine(prev.tree, nodeId);
      return nextTree ? { ...prev, tree: nextTree } : prev;
    });
  }, []);

  const removeAt = useCallback((nodeId: string) => {
    setState((prev) => {
      const removed = removeBranch(prev.tree, nodeId);
      if (!removed) return prev;
      const { tree: nextTree, parentId } = removed;
      
      
      const nextId = nextTree.nodes.has(prev.currentId) ? prev.currentId : parentId;
      return {
        ...prev,
        tree: nextTree,
        currentId: nextId,
        focus: { nodeId: nextId === ROOT_NODE_ID ? null : nextId },
      };
    });
  }, []);

  
  const setCommentAt = useCallback((nodeId: string, text: string) => {
    setState((prev) => {
      const nextTree = setComment(prev.tree, nodeId, text);
      return nextTree ? { ...prev, tree: nextTree } : prev;
    });
  }, []);

  
  const setEvaluationAt = useCallback((nodeId: string, data: NodeEvaluationData) => {
    setState((prev) => {
      const nextTree = setEvaluation(prev.tree, nodeId, data);
      return nextTree ? { ...prev, tree: nextTree } : prev;
    });
  }, []);

  
  const setMarkupAt = useCallback((nodeId: string, markup: PgnMarkup | undefined) => {
    setState((prev) => {
      const nextTree = setMarkup(prev.tree, nodeId, markup);
      return nextTree ? { ...prev, tree: nextTree } : prev;
    });
  }, []);

  const updateMarkupAt = useCallback(
    (nodeId: string, update: (markup: PgnMarkup | undefined) => PgnMarkup | undefined) => {
      setState((prev) => {
        const markup = update(prev.tree.nodes.get(nodeId)?.markup);
        const nextTree = setMarkup(prev.tree, nodeId, markup);
        return nextTree ? { ...prev, tree: nextTree } : prev;
      });
    },
    [],
  );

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
        return added ? { ...prev, tree: added.tree, currentId: added.nodeId } : prev;
      });
      return true;
    },
    [fen],
  );

  
  const loadPosition = useCallback((nextFen: string) => {
    setState({ tree: createMoveTree(nextFen), currentId: ROOT_NODE_ID, focus: null });
  }, []);

  
  const loadTree = useCallback((nextTree: MoveTree, nextCurrentId?: string) => {
    setState({
      tree: nextTree,
      currentId: nextCurrentId ?? mainlineEndId(nextTree, ROOT_NODE_ID),
      focus: null,
    });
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
    lastMove,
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
    canPromote,
    promoteAt,
    canPromoteLine: canPromoteLineAt,
    promoteLineAt,
    removeAt,
    setCommentAt,
    setEvaluationAt,
    setMarkupAt,
    updateMarkupAt,
    focus: state.focus,
    loadPosition,
    loadTree,
  };
}
