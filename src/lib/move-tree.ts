


export interface MoveNode {
  id: string;
  parentId: string | null;
  
  children: string[];
  
  san: string | null;
  
  uci: string | null;
  
  before: string;
  
  after: string;
  
  ply: number;
}

export interface MoveTree {
  rootFen: string;
  nodes: Map<string, MoveNode>;
  
  nextId: number;
}


export const ROOT_NODE_ID = '0';


export interface PlayedMoveData {
  san: string;
  uci: string;
  before: string;
  after: string;
}


export function createMoveTree(rootFen: string): MoveTree {
  const root: MoveNode = {
    id: ROOT_NODE_ID,
    parentId: null,
    children: [],
    san: null,
    uci: null,
    before: rootFen,
    after: rootFen,
    ply: 0,
  };
  return { rootFen, nodes: new Map([[root.id, root]]), nextId: 1 };
}

export function nodeById(tree: MoveTree, nodeId: string): MoveNode | null {
  return tree.nodes.get(nodeId) ?? null;
}


export function appendMove(
  tree: MoveTree,
  parentId: string,
  move: PlayedMoveData,
): { tree: MoveTree; nodeId: string } | null {
  const parent = tree.nodes.get(parentId);
  if (!parent) return null;
  const nodeId = String(tree.nextId);
  const node: MoveNode = {
    id: nodeId,
    parentId,
    children: [],
    san: move.san,
    uci: move.uci,
    before: move.before,
    after: move.after,
    ply: parent.ply + 1,
  };
  const nodes = new Map(tree.nodes);
  nodes.set(nodeId, node);
  nodes.set(parentId, { ...parent, children: [...parent.children, nodeId] });
  return { tree: { ...tree, nodes, nextId: tree.nextId + 1 }, nodeId };
}


export function childByUci(tree: MoveTree, parentId: string, uci: string): string | null {
  const parent = tree.nodes.get(parentId);
  if (!parent) return null;
  for (const childId of parent.children) {
    if (tree.nodes.get(childId)?.uci === uci) return childId;
  }
  return null;
}


export function nodePath(tree: MoveTree, nodeId: string): MoveNode[] {
  const path: MoveNode[] = [];
  let node = tree.nodes.get(nodeId) ?? null;
  while (node) {
    path.push(node);
    node = node.parentId ? (tree.nodes.get(node.parentId) ?? null) : null;
  }
  return path.reverse();
}


export function mainlineEndId(tree: MoveTree, nodeId: string): string {
  let node = tree.nodes.get(nodeId) ?? null;
  while (node && node.children.length > 0) {
    node = tree.nodes.get(node.children[0]) ?? null;
  }
  return node?.id ?? nodeId;
}


export function mainlineSans(tree: MoveTree): string[] {
  const sans: string[] = [];
  let node = tree.nodes.get(ROOT_NODE_ID) ?? null;
  while (node && node.children.length > 0) {
    node = tree.nodes.get(node.children[0]) ?? null;
    if (node?.san) sans.push(node.san);
  }
  return sans;
}


export function pathSans(tree: MoveTree, nodeId: string): string[] {
  return nodePath(tree, nodeId)
    .map((node) => node.san)
    .filter((san): san is string => san !== null);
}


export function childNodes(tree: MoveTree): MoveNode[] {
  const nodes: MoveNode[] = [];
  for (const node of tree.nodes.values()) {
    if (node.parentId !== null) nodes.push(node);
  }
  return nodes;
}


export function siblingVariationId(
  tree: MoveTree,
  nodeId: string,
  direction: 1 | -1,
): string | null {
  const start = tree.nodes.get(nodeId);
  if (!start) return null;
  const targetPly = start.ply;

  let node: MoveNode | null = start;
  while (node && node.parentId !== null) {
    const parent = tree.nodes.get(node.parentId);
    if (!parent) return null;
    if (parent.children.length > 1) {
      const index = parent.children.indexOf(node.id);
      if (index === -1) return null;
      const siblingId =
        parent.children[(index + direction + parent.children.length) % parent.children.length];
      let cursor = tree.nodes.get(siblingId) ?? null;
      while (cursor && cursor.ply < targetPly) {
        const nextId = cursor.children[0];
        const next = nextId ? tree.nodes.get(nextId) : null;
        if (!next) break;
        cursor = next;
      }
      return cursor?.id ?? null;
    }
    node = parent;
  }
  return null;
}


export type MoveListToken =
  | { kind: 'number'; text: string }
  
  | { kind: 'move'; nodeId: string; san: string; ply: number; depth: number }
  | { kind: 'open' }
  | { kind: 'close' };


function numberLabel(ply: number): string {
  return `${Math.ceil(ply / 2)}${ply % 2 === 1 ? '.' : '...'}`;
}


export function moveListTokens(tree: MoveTree): MoveListToken[] {
  const tokens: MoveListToken[] = [];
  const root = tree.nodes.get(ROOT_NODE_ID);
  const firstChild = root?.children[0];
  if (firstChild) emitLine(tree, firstChild, tokens, { needNumber: true }, 0);
  return tokens;
}


interface NumberState {
  needNumber: boolean;
}


function emitLine(
  tree: MoveTree,
  startId: string,
  tokens: MoveListToken[],
  state: NumberState,
  depth: number,
): void {
  let nodeId: string | null = startId;
  while (nodeId !== null) {
    const node = tree.nodes.get(nodeId);
    if (!node) return;
    if (state.needNumber || node.ply % 2 === 1) {
      tokens.push({ kind: 'number', text: numberLabel(node.ply) });
    }
    tokens.push({ kind: 'move', nodeId: node.id, san: node.san ?? '', ply: node.ply, depth });
    state.needNumber = false;

    
    
    const parent = node.parentId ? tree.nodes.get(node.parentId) : null;
    if (parent && parent.children[0] === node.id) {
      for (const alternativeId of parent.children.slice(1)) {
        tokens.push({ kind: 'open' });
        emitLine(tree, alternativeId, tokens, { needNumber: true }, depth + 1);
        tokens.push({ kind: 'close' });
        state.needNumber = true;
      }
    }

    nodeId = node.children[0] ?? null;
  }
}
