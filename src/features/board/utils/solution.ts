import { normalizeFen, play, turnOf, type Side } from './chess-utils';
import type { MoveListToken } from '@/lib/move-tree';
import { parsePgn, variationTokens, type PgnMove } from '@/lib/pgn';
import type { PgnEvalScore, PgnEvaluation } from '@/lib/pgn-eval';
import type { PgnMarkup } from '@/lib/pgn-markup';




export interface SolutionNode {
  id: string;
  uciMove: string;
  san?: string | null;
  
  isDecisionPoint?: boolean;
  
  acceptedAlternatives?: string[];
  
  replyUci?: string | null;
  
  comment?: string | null;
  
  beforeComment?: string | null;
  
  replyComment?: string | null;
  
  replyGlyph?: string;
  
  replyEvaluation?: PgnEvaluation;
  
  replyEvalCp?: PgnEvalScore;
  
  replyMarkup?: PgnMarkup;
  
  markup?: PgnMarkup;
  
  glyph?: string;
  
  evaluation?: PgnEvaluation;
  
  evalCp?: PgnEvalScore;
  
  variations?: readonly (readonly PgnMove[])[];
  children?: SolutionNode[];
}


export interface SolutionTree {
  rootChildren: SolutionNode[];
}


export interface SolutionPrefix {
  
  startFen: string;
  
  moves: {
    san: string;
    color: Side;
    uci: string;
    comment?: string;
    beforeComment?: string;
    
    variations?: readonly (readonly PgnMove[])[];
    
    markup?: PgnMarkup;
    
    glyph?: string;
    
    evaluation?: PgnEvaluation;
    
    evalCp?: PgnEvalScore;
  }[];
}


export interface SolutionLine {
  
  fen: string;
  tree: SolutionTree;
  
  prefix?: SolutionPrefix;
  
  movesToSolve?: number | null;
}


export function solveLimitOf(movesToSolve: number | null | undefined): number | null {
  return typeof movesToSolve === 'number' && movesToSolve > 0 ? movesToSolve : null;
}

export function mainlineMovesOf(line: SolutionLine): { san: string; color: Side; uci: string }[] {
  const moves: { san: string; color: Side; uci: string }[] = [];
  let fen = line.fen;
  
  let node: SolutionNode | undefined = line.tree.rootChildren[0];
  while (node) {
    for (const uci of [node.uciMove, node.replyUci]) {
      if (!uci) continue;
      const color = turnOf(fen);
      const played = play(fen, uci);
      
      if (!played) return moves;
      moves.push({ san: played.san, color, uci });
      fen = played.fen;
    }
    node = node.children?.[0];
  }
  return moves;
}

const CASTLE_ALIASES: readonly (readonly [alias: string, standard: string])[] = [
  ['e1a1', 'e1c1'],
  ['e1h1', 'e1g1'],
  ['e8a8', 'e8c8'],
  ['e8h8', 'e8g8'],
];


const STANDARD_BY_ALIAS = new Map(CASTLE_ALIASES);

const ALIAS_BY_STANDARD = new Map(CASTLE_ALIASES.map(([alias, standard]) => [standard, alias]));


export function canonicalUci(uci: string): string {
  return STANDARD_BY_ALIAS.get(uci) ?? uci;
}


function castleAlternative(uci: string): string | null {
  return STANDARD_BY_ALIAS.get(uci) ?? ALIAS_BY_STANDARD.get(uci) ?? null;
}


function castleForms(uci: string): string[] {
  const alt = castleAlternative(uci);
  return alt ? [uci, alt] : [uci];
}


export function sameUciMove(played: string, expected: string): boolean {
  return played === expected || canonicalUci(played) === canonicalUci(expected);
}


interface LinePly {
  uci: string;
  san: string;
  before: string;
  
  alternatives: string[];
  
  variations: readonly (readonly PgnMove[])[];
  
  comment?: string;
  
  beforeComment?: string;
  
  markup?: PgnMarkup;
  
  glyph?: string;
  
  evaluation?: PgnEvaluation;
  
  evalCp?: PgnEvalScore;
}


function acceptedAlternatives(ply: LinePly): string[] {
  const list = [...ply.alternatives.flatMap(castleForms), ...castleForms(ply.uci)];
  return [...new Set(list)].filter((uci) => uci !== ply.uci);
}


function lineFrom(plies: readonly LinePly[], player: Side): SolutionLine | null {
  const rootChildren: SolutionNode[] = [];
  
  let level: SolutionNode[] = rootChildren;
  
  let awaiting: SolutionNode | null = null;
  
  let fen: string | null = null;
  let index = -1;

  for (const ply of plies) {
    index += 1;

    
    if (turnOf(ply.before) !== player) {
      if (awaiting) {
        awaiting.replyUci = ply.uci;
        
        
        if (ply.comment) awaiting.replyComment = ply.comment;
        
        
        if (ply.glyph) awaiting.replyGlyph = ply.glyph;
        if (ply.evaluation) awaiting.replyEvaluation = ply.evaluation;
        if (ply.evalCp !== undefined) awaiting.replyEvalCp = ply.evalCp;
        
        if (ply.markup) awaiting.replyMarkup = ply.markup;
      }
      awaiting = null;
      continue;
    }

    if (fen === null) fen = ply.before;
    const children: SolutionNode[] = [];
    const node: SolutionNode = {
      id: `n${index}`,
      uciMove: ply.uci,
      san: ply.san,
      acceptedAlternatives: acceptedAlternatives(ply),
      isDecisionPoint: ply.alternatives.length > 0,
      replyUci: null,
      children,
      ...(ply.comment ? { comment: ply.comment } : {}),
      ...(ply.beforeComment ? { beforeComment: ply.beforeComment } : {}),
      ...(ply.markup ? { markup: ply.markup } : {}),
      ...(ply.glyph ? { glyph: ply.glyph } : {}),
      ...(ply.evaluation ? { evaluation: ply.evaluation } : {}),
      ...(ply.evalCp !== undefined ? { evalCp: ply.evalCp } : {}),
      ...(ply.variations.length > 0 ? { variations: ply.variations } : {}),
    };
    level.push(node);
    level = children;
    awaiting = node;
  }

  if (fen === null) return null;
  return { fen, tree: { rootChildren } };
}


function pliesFromPgn(nodes: readonly PgnMove[]): LinePly[] {
  return nodes.map((node) => ({
    uci: node.uci,
    san: node.san,
    before: node.before,
    
    
    alternatives: node.variations.map((line) => line[0]!.uci),
    variations: node.variations,
    
    ...(node.comment ? { comment: node.comment } : {}),
    ...(node.beforeComment ? { beforeComment: node.beforeComment } : {}),
    
    ...(node.markup ? { markup: node.markup } : {}),
    
    
    ...(node.glyph ? { glyph: node.glyph } : {}),
    ...(node.evaluation ? { evaluation: node.evaluation } : {}),
    ...(node.evalCp !== undefined ? { evalCp: node.evalCp } : {}),
  }));
}


export function solutionFromPgn(
  pgn: string,
  sideToMove?: Side,
  startFen?: string,
  movesToSolve?: number | null,
): SolutionLine | null {
  const parsed = parsePgn(pgn);
  if (!parsed.ok) return null;
  const plies = pliesFromPgn(parsed.value.nodes);
  const player = sideToMove ?? turnOf(parsed.value.startFen);

  
  const cut = startFen ? plies.findIndex((ply) => sameFen(ply.before, startFen)) : -1;
  const line = lineFrom(cut > 0 ? plies.slice(cut) : plies, player);
  if (!line) return null;
  
  
  if (movesToSolve !== undefined) line.movesToSolve = movesToSolve;

  if (cut > 0) {
    line.prefix = {
      startFen: parsed.value.startFen,
      moves: plies.slice(0, cut).map((ply) => ({
        san: ply.san,
        color: turnOf(ply.before),
        uci: ply.uci,
        ...(ply.comment ? { comment: ply.comment } : {}),
        ...(ply.beforeComment ? { beforeComment: ply.beforeComment } : {}),
        ...(ply.markup ? { markup: ply.markup } : {}),
        ...(ply.glyph ? { glyph: ply.glyph } : {}),
        ...(ply.evaluation ? { evaluation: ply.evaluation } : {}),
        ...(ply.evalCp !== undefined ? { evalCp: ply.evalCp } : {}),
        ...(ply.variations.length > 0 ? { variations: ply.variations } : {}),
      })),
    };
  }
  return line;
}


function sameFen(left: string, right: string): boolean {
  return normalizeFen(left) === normalizeFen(right);
}


export interface TaskLineSource {
  
  fen: string;
  
  pgn?: string | null;
  
  moves?: string | null;
}


export function solutionFromCard(source: TaskLineSource, sideToMove?: Side): SolutionLine | null {
  const pgn = source.pgn?.trim();
  if (pgn) return solutionFromPgn(pgn, sideToMove, source.fen);
  const moves = source.moves?.trim();
  return moves ? solutionFromUci(source.fen, moves, sideToMove) : null;
}


export function lineNotes(line: SolutionLine): Map<string, SolutionNote> {
  const notes = new Map<string, SolutionNote>();

  
  const put = (uci: string, note: SolutionNote): void => {
    
    
    if (
      note.comment ||
      note.beforeComment ||
      note.variations?.length ||
      note.markup ||
      note.glyph ||
      note.evaluation ||
      note.evalCp !== undefined
    ) {
      notes.set(uci, note);
    }
  };

  
  const branchTokens = (
    variations: readonly (readonly PgnMove[])[] | undefined,
    idPrefix: string,
  ): MoveListToken[] | undefined =>
    variations?.length ? variationTokens(variations, idPrefix) : undefined;

  for (const [index, move] of (line.prefix?.moves ?? []).entries()) {
    put(move.uci, {
      comment: move.comment,
      beforeComment: move.beforeComment,
      variations: branchTokens(move.variations, `p${index}`),
      ...(move.markup ? { markup: move.markup } : {}),
      ...(move.glyph ? { glyph: move.glyph } : {}),
      ...(move.evaluation ? { evaluation: move.evaluation } : {}),
      ...(move.evalCp !== undefined ? { evalCp: move.evalCp } : {}),
    });
  }

  const walk = (nodes: readonly SolutionNode[]): void => {
    for (const node of nodes) {
      put(node.uciMove, {
        comment: node.comment,
        beforeComment: node.beforeComment,
        variations: branchTokens(node.variations, node.id),
        ...(node.markup ? { markup: node.markup } : {}),
        ...(node.glyph ? { glyph: node.glyph } : {}),
        ...(node.evaluation ? { evaluation: node.evaluation } : {}),
        ...(node.evalCp !== undefined ? { evalCp: node.evalCp } : {}),
      });
      
      
      if (node.replyUci) {
        put(node.replyUci, {
          comment: node.replyComment,
          ...(node.replyMarkup ? { markup: node.replyMarkup } : {}),
          ...(node.replyGlyph ? { glyph: node.replyGlyph } : {}),
          ...(node.replyEvaluation ? { evaluation: node.replyEvaluation } : {}),
          ...(node.replyEvalCp !== undefined ? { evalCp: node.replyEvalCp } : {}),
        });
      }
      walk(node.children ?? []);
    }
  };
  walk(line.tree.rootChildren);

  return notes;
}


export interface SolutionNote {
  comment?: string | null;
  beforeComment?: string | null;
  
  evalCp?: PgnEvalScore;
  
  variations?: MoveListToken[];
  
  markup?: PgnMarkup;
  
  glyph?: string;
  
  evaluation?: PgnEvaluation;
}


export function solutionNodeById(tree: SolutionTree, nodeId: string): SolutionNode | null {
  const stack = [...tree.rootChildren];
  while (stack.length > 0) {
    
    const node = stack.pop()!;
    if (node.id === nodeId) return node;
    stack.push(...(node.children ?? []));
  }
  return null;
}


export function viewTreeFromPgn(pgn: string): SolutionLine | null {
  const parsed = parsePgn(pgn);
  if (!parsed.ok) return null;

  
  const seq = { value: 0 };
  const rootChildren = viewLevel(parsed.value.nodes, seq);
  if (rootChildren.length === 0) return null;
  return { fen: parsed.value.startFen, tree: { rootChildren } };
}


function viewLevel(nodes: readonly PgnMove[], seq: { value: number }): SolutionNode[] {
  const head = nodes[0];
  if (!head) return [];
  const main = viewNode(head, viewLevel(nodes.slice(1), seq), seq);
  
  const sides = head.variations.map((line) =>
    viewNode(line[0]!, viewLevel(line.slice(1), seq), seq),
  );
  return [main, ...sides];
}


function viewNode(node: PgnMove, children: SolutionNode[], seq: { value: number }): SolutionNode {
  seq.value += 1;
  return {
    id: `v${seq.value}`,
    uciMove: node.uci,
    san: node.san,
    acceptedAlternatives: [],
    isDecisionPoint: false,
    replyUci: null,
    children,
    ...(node.comment ? { comment: node.comment } : {}),
    ...(node.beforeComment ? { beforeComment: node.beforeComment } : {}),
    ...(node.markup ? { markup: node.markup } : {}),
    ...(node.glyph ? { glyph: node.glyph } : {}),
    ...(node.evaluation ? { evaluation: node.evaluation } : {}),
    ...(node.evalCp !== undefined ? { evalCp: node.evalCp } : {}),
  };
}


export function viewTreeFromSolution(line: SolutionLine): SolutionTree {
  const seq = { value: 0 };
  return { rootChildren: viewSolutionLevel(line.tree.rootChildren, line.fen, seq) };
}


function viewSolutionLevel(
  nodes: readonly SolutionNode[],
  fenBefore: string,
  seq: { value: number },
): SolutionNode[] {
  const head = nodes[0];
  if (!head) return [];
  const main = viewSolutionNode(head, fenBefore, seq);
  
  
  const sides = [
    ...nodes.slice(1).map((node) => viewSolutionNode(node, fenBefore, seq)),
    ...(head.variations ?? []).flatMap((line) => viewLevel(line, seq)),
  ];
  return [main, ...sides];
}


function viewSolutionNode(
  node: SolutionNode,
  fenBefore: string,
  seq: { value: number },
): SolutionNode {
  const played = play(fenBefore, node.uciMove);
  const fenAfter = played?.fen ?? fenBefore;
  const replyUci = node.replyUci ?? null;
  
  const reply = replyUci === null ? null : play(fenAfter, replyUci);
  const children = viewSolutionLevel(node.children ?? [], reply?.fen ?? fenAfter, seq);
  seq.value += 1;
  return {
    id: `s${seq.value}`,
    uciMove: node.uciMove,
    san: played?.san ?? node.san ?? null,
    acceptedAlternatives: [],
    isDecisionPoint: false,
    replyUci: null,
    
    
    ...(node.comment ? { comment: node.comment } : {}),
    ...(node.beforeComment ? { beforeComment: node.beforeComment } : {}),
    ...(node.markup ? { markup: node.markup } : {}),
    ...(node.glyph ? { glyph: node.glyph } : {}),
    ...(node.evaluation ? { evaluation: node.evaluation } : {}),
    ...(node.evalCp !== undefined ? { evalCp: node.evalCp } : {}),
    children:
      replyUci !== null && reply !== null
        ? [
            viewReplyNode(
              replyUci,
              reply.san,
              children,
              seq,
              node.replyComment ?? null,
              node.replyGlyph,
              node.replyEvaluation,
              node.replyEvalCp,
              node.replyMarkup,
            ),
          ]
        : children,
  };
}


function viewReplyNode(
  uci: string,
  san: string,
  children: SolutionNode[],
  seq: { value: number },
  
  comment: string | null,
  
  glyph: string | undefined,
  
  evaluation: PgnEvaluation | undefined,
  
  evalCp: PgnEvalScore | undefined,
  
  markup: PgnMarkup | undefined,
): SolutionNode {
  seq.value += 1;
  return {
    id: `s${seq.value}`,
    uciMove: uci,
    san,
    acceptedAlternatives: [],
    isDecisionPoint: false,
    replyUci: null,
    ...(comment ? { comment } : {}),
    ...(glyph ? { glyph } : {}),
    ...(evaluation ? { evaluation } : {}),
    ...(evalCp !== undefined ? { evalCp } : {}),
    ...(markup ? { markup } : {}),
    children,
  };
}


export function solutionFromUci(
  fen: string,
  moves: string,
  sideToMove?: Side,
): SolutionLine | null {
  const plies: LinePly[] = [];
  
  let cursor = fen;
  
  let afterSetup: string | null = null;

  for (const raw of moves.trim().split(/\s+/)) {
    if (!raw) continue;
    const played = play(cursor, raw) ?? play(cursor, canonicalUci(raw));
    if (!played) break;
    plies.push({ uci: raw, san: played.san, before: cursor, alternatives: [], variations: [] });
    cursor = played.fen;
    if (afterSetup === null) afterSetup = cursor;
  }

  const player = sideToMove ?? (afterSetup === null ? 'w' : turnOf(afterSetup));
  return lineFrom(plies, player);
}
