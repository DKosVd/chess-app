import type { PgnEvalScore, PgnEvaluation } from './pgn-eval.ts';
import type { PgnMarkup } from './pgn-markup.ts';




export interface MoveNode {
  id: string;
  parentId: string | null;
  
  children: string[];
  
  san: string | null;
  
  uci: string | null;
  
  before: string;
  
  after: string;
  
  ply: number;
  
  comment?: string;
  
  beforeComment?: string;
  
  glyph?: string;
  
  markup?: PgnMarkup;
  
  beforeMarkup?: PgnMarkup;
  
  evaluation?: PgnEvaluation;
  
  evalCp?: PgnEvalScore;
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
  
  comment?: string;
  
  beforeComment?: string;
  
  glyph?: string;
  
  markup?: PgnMarkup;
  
  beforeMarkup?: PgnMarkup;
  
  evaluation?: PgnEvaluation;
  
  evalCp?: PgnEvalScore;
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
    ...(move.comment ? { comment: move.comment } : {}),
    ...(move.beforeComment ? { beforeComment: move.beforeComment } : {}),
    ...(move.glyph ? { glyph: move.glyph } : {}),
    ...(move.markup ? { markup: move.markup } : {}),
    ...(move.beforeMarkup ? { beforeMarkup: move.beforeMarkup } : {}),
    ...(move.evaluation ? { evaluation: move.evaluation } : {}),
    ...(move.evalCp !== undefined ? { evalCp: move.evalCp } : {}),
  };
  const nodes = new Map(tree.nodes);
  nodes.set(nodeId, node);
  nodes.set(parentId, { ...parent, children: [...parent.children, nodeId] });
  return { tree: { ...tree, nodes, nextId: tree.nextId + 1 }, nodeId };
}


export function appendMoveStrict(
  tree: MoveTree,
  parentId: string,
  move: PlayedMoveData,
): { tree: MoveTree; nodeId: string } {
  const added = appendMove(tree, parentId, move);
  if (!added) throw new Error(`Узел ${parentId} не найден в дереве ходов`);
  return added;
}


export function childByUci(tree: MoveTree, parentId: string, uci: string): string | null {
  const parent = tree.nodes.get(parentId);
  if (!parent) return null;
  for (const childId of parent.children) {
    if (tree.nodes.get(childId)?.uci === uci) return childId;
  }
  return null;
}


export function canPromoteVariation(tree: MoveTree, nodeId: string): boolean {
  const node = tree.nodes.get(nodeId);
  if (!node || node.parentId === null) return false;
  const parent = tree.nodes.get(node.parentId);
  return parent ? parent.children.indexOf(nodeId) > 0 : false;
}


export function promoteVariation(tree: MoveTree, nodeId: string): MoveTree | null {
  const node = tree.nodes.get(nodeId);
  if (!node || node.parentId === null) return null;
  const parent = tree.nodes.get(node.parentId);
  if (!parent) return null;
  const index = parent.children.indexOf(nodeId);
  if (index <= 0) return null;
  const children = [nodeId, ...parent.children.filter((id) => id !== nodeId)];
  const nodes = new Map(tree.nodes);
  nodes.set(parent.id, { ...parent, children });
  return { ...tree, nodes };
}


export function canPromoteLine(tree: MoveTree, nodeId: string): boolean {
  return nodePath(tree, nodeId).some(
    (node) => node.parentId !== null && canPromoteVariation(tree, node.id),
  );
}


export function promoteLine(tree: MoveTree, nodeId: string): MoveTree | null {
  
  let current = tree;
  let changed = false;
  for (const node of nodePath(tree, nodeId)) {
    
    
    const promoted = promoteVariation(current, node.id);
    if (!promoted) continue;
    current = promoted;
    changed = true;
  }
  return changed ? current : null;
}


export interface NodeEvaluationData {
  
  evaluation?: PgnEvaluation;
  
  evalCp?: PgnEvalScore;
}


export function setComment(tree: MoveTree, nodeId: string, text: string): MoveTree | null {
  const node = tree.nodes.get(nodeId);
  if (!node) return null;
  const trimmed = text.trim();
  if ((node.comment ?? '') === trimmed) return null;
  const nodes = new Map(tree.nodes);
  if (trimmed) {
    nodes.set(nodeId, { ...node, comment: trimmed });
  } else {
    const { comment: _removed, ...rest } = node;
    nodes.set(nodeId, rest);
  }
  return { ...tree, nodes };
}


export function setEvaluation(
  tree: MoveTree,
  nodeId: string,
  data: NodeEvaluationData,
): MoveTree | null {
  const node = tree.nodes.get(nodeId);
  if (!node) return null;
  if (node.evaluation === data.evaluation && node.evalCp === data.evalCp) return null;
  const nodes = new Map(tree.nodes);
  const { evaluation: _dropEval, evalCp: _dropScore, ...rest } = node;
  nodes.set(nodeId, {
    ...rest,
    ...(data.evaluation ? { evaluation: data.evaluation } : {}),
    ...(data.evalCp !== undefined ? { evalCp: data.evalCp } : {}),
  });
  return { ...tree, nodes };
}


export function setMarkup(
  tree: MoveTree,
  nodeId: string,
  markup: PgnMarkup | undefined,
): MoveTree | null {
  const node = tree.nodes.get(nodeId);
  if (!node) return null;
  const empty = !markup || (markup.arrows.length === 0 && markup.squares.length === 0);
  const same =
    !empty &&
    node.markup !== undefined &&
    node.markup.arrows.length === markup.arrows.length &&
    node.markup.squares.length === markup.squares.length &&
    node.markup.arrows.every((arrow, index) => {
      const next = markup.arrows[index];
      return next?.from === arrow.from && next.to === arrow.to && next.color === arrow.color;
    }) &&
    node.markup.squares.every((square, index) => {
      const next = markup.squares[index];
      return next?.square === square.square && next.color === square.color;
    });
  if (empty ? node.markup === undefined : same) return null;

  const nodes = new Map(tree.nodes);
  const { markup: _dropMarkup, ...rest } = node;
  nodes.set(nodeId, empty ? rest : { ...rest, markup });
  return { ...tree, nodes };
}


export function branchIds(tree: MoveTree, nodeId: string): string[] {
  const ids: string[] = [];
  if (!tree.nodes.has(nodeId)) return ids;
  ids.push(nodeId);
  
  for (let index = 0; index < ids.length; index += 1) {
    const node = tree.nodes.get(ids[index]);
    if (node) ids.push(...node.children);
  }
  return ids;
}


export function removeBranch(
  tree: MoveTree,
  nodeId: string,
): { tree: MoveTree; parentId: string } | null {
  const node = tree.nodes.get(nodeId);
  if (!node || node.parentId === null) return null;
  const parent = tree.nodes.get(node.parentId);
  if (!parent) return null;
  const doomed = new Set(branchIds(tree, nodeId));
  const nodes = new Map(tree.nodes);
  for (const id of doomed) nodes.delete(id);
  nodes.set(parent.id, {
    ...parent,
    children: parent.children.filter((id) => !doomed.has(id)),
  });
  return { tree: { ...tree, nodes }, parentId: parent.id };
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
  
  | {
      kind: 'move';
      nodeId: string;
      san: string;
      ply: number;
      depth: number;
      fen?: string;
      uci?: string;
      
      glyph?: string;
      
      evaluation?: PgnEvaluation;
      
      evalCp?: PgnEvalScore;
    }
  
  | {
      kind: 'comment';
      nodeId: string;
      text: string;
      placement: 'before' | 'after';
      depth: number;
    }
  | { kind: 'open' }
  | { kind: 'close' };


interface NumberBase {
  
  whiteFirst: boolean;
  
  offset: number;
  
  firstNumber: number;
}

function numberBaseOf(rootFen: string): NumberBase {
  const fields = rootFen.split(/\s+/);
  const whiteFirst = fields[1] !== 'b';
  return { whiteFirst, offset: whiteFirst ? 0 : 1, firstNumber: Number(fields[5]) || 1 };
}


function isWhiteMove(base: NumberBase, ply: number): boolean {
  return (ply - 1 + base.offset) % 2 === 0;
}


function numberLabel(base: NumberBase, ply: number): string {
  const number = base.firstNumber + Math.floor((ply - 1 + base.offset) / 2);
  return `${number}${isWhiteMove(base, ply) ? '.' : '...'}`;
}


export function moveNumberLabel(rootFen: string, ply: number): string {
  return numberLabel(numberBaseOf(rootFen), ply);
}


export function isWhiteMovePly(rootFen: string, ply: number): boolean {
  return isWhiteMove(numberBaseOf(rootFen), ply);
}


export function moveListTokens(tree: MoveTree): MoveListToken[] {
  const tokens: MoveListToken[] = [];
  const root = tree.nodes.get(ROOT_NODE_ID);
  const firstChild = root?.children[0];
  if (firstChild) {
    const state: NumberState = { needNumber: true, base: numberBaseOf(tree.rootFen) };
    emitLine(tree, firstChild, tokens, state, 0);
  }
  return tokens;
}


interface NumberState {
  needNumber: boolean;
  base: NumberBase;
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
    
    if (node.beforeComment) {
      tokens.push({
        kind: 'comment',
        nodeId: node.id,
        text: node.beforeComment,
        placement: 'before',
        depth,
      });
    }
    if (state.needNumber || isWhiteMove(state.base, node.ply)) {
      tokens.push({ kind: 'number', text: numberLabel(state.base, node.ply) });
    }
    tokens.push({
      kind: 'move',
      nodeId: node.id,
      san: node.san ?? '',
      ply: node.ply,
      depth,
      
      
      ...(node.uci ? { uci: node.uci } : {}),
      ...(node.glyph ? { glyph: node.glyph } : {}),
      ...(node.evaluation ? { evaluation: node.evaluation } : {}),
      ...(node.evalCp !== undefined ? { evalCp: node.evalCp } : {}),
    });
    
    if (node.comment) {
      tokens.push({
        kind: 'comment',
        nodeId: node.id,
        text: node.comment,
        placement: 'after',
        depth,
      });
    }
    state.needNumber = false;

    
    
    const parent = node.parentId ? tree.nodes.get(node.parentId) : null;
    if (parent && parent.children[0] === node.id) {
      for (const alternativeId of parent.children.slice(1)) {
        tokens.push({ kind: 'open' });
        state.needNumber = true;
        emitLine(tree, alternativeId, tokens, state, depth + 1);
        tokens.push({ kind: 'close' });
        state.needNumber = true;
      }
    }

    nodeId = node.children[0] ?? null;
  }
}
