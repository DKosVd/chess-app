import { Chess, DEFAULT_POSITION } from 'chess.js';
import type { Move } from 'chess.js';
import {
  ROOT_NODE_ID,
  appendMove,
  createMoveTree,
  moveListTokens,
  type MoveTree,
} from './move-tree.ts';




export type PgnErrorId = 'empty' | 'invalid' | 'invalidFen' | 'illegalMove';


export interface PgnMove {
  san: string;
  uci: string;
  
  before: string;
  
  after: string;
  
  variations: PgnMove[][];
}


export interface ParsedPgn {
  
  startFen: string;
  
  nodes: PgnMove[];
  headers: Record<string, string>;
  
  games: number;
  
  hasVariations: boolean;
  
  droppedVariations: number;
}

export type PgnParseResult = { ok: true; value: ParsedPgn } | { ok: false; error: PgnErrorId };


const LINE_BREAK_RE = /\r?\n/;
const LINE_COMMENT_RE = /;[^\n]*/g;
const BLOCK_COMMENT_RE = /\{[^}]*\}/g;
const NAG_RE = /\$\d+/g;
const SPACES_RE = /\s+/g;
const SPACES_SPLIT_RE = /\s+/;
const HEADER_RE = /^\[(\w+)\s+"([^"]*)"\]/;
const RESULT_RE = /^(1-0|0-1|1\/2-1\/2|\*)$/;
const MOVE_NUMBER_RE = /^\d+\.*/;
const ANNOTATION_RE = /[!?]+$/;
const OPEN_PAREN_RE = /\(/g;
const CLOSE_PAREN_RE = /\)/g;

const EARLY_SPACES_AFTER_PAREN_RE = /\([ \t]+/g;
const SPACES_BEFORE_PAREN_RE = /[ \t]+\)/g;


function splitHead(pgn: string): { head: string; movetext: string } {
  const lines = pgn.split(LINE_BREAK_RE);
  let index = 0;
  while (index < lines.length && (/^\s*\[/.test(lines[index]) || lines[index].trim() === '')) {
    index += 1;
  }
  return {
    head: lines.slice(0, index).join('\n'),
    movetext: lines.slice(index).join(' '),
  };
}


function bareMovetext(movetext: string): string {
  return movetext.replace(LINE_COMMENT_RE, ' ').replace(BLOCK_COMMENT_RE, ' ').replace(NAG_RE, ' ');
}


export function stripPgnAnnotations(pgn: string): string {
  const { head, movetext } = splitHead(pgn);
  const clean = bareMovetext(movetext).replace(SPACES_RE, ' ').trim();
  return head ? `${head}\n\n${clean}` : clean;
}


export function hasVariations(pgn: string): boolean {
  return /\(/.test(bareMovetext(splitHead(pgn).movetext));
}


export function splitPgnGames(text: string): string[] {
  const blocks: string[] = [];
  let current: string[] = [];
  let movetextSeen = false;

  for (const line of text.split(LINE_BREAK_RE)) {
    const trimmed = line.trim();
    const isHeader = trimmed.startsWith('[');
    if (isHeader && movetextSeen) {
      blocks.push(current.join('\n'));
      current = [];
      movetextSeen = false;
    }
    if (trimmed && !isHeader) movetextSeen = true;
    current.push(line);
  }
  blocks.push(current.join('\n'));

  return blocks.map((block) => block.trim()).filter((block) => block.length > 0);
}


function classifyError(error: unknown): PgnErrorId {
  const message = error instanceof Error ? error.message : '';
  if (/FEN/i.test(message)) return 'invalidFen';
  if (/Invalid move/i.test(message)) return 'illegalMove';
  return 'invalid';
}


function parseHeaders(head: string): Record<string, string> {
  const headers: Record<string, string> = {};
  for (const line of head.split(LINE_BREAK_RE)) {
    const match = line.match(HEADER_RE);
    if (match) headers[match[1]] = match[2];
  }
  return headers;
}


class PgnIllegalMainlineError extends Error {}


type PgnToken =
  | { kind: 'move'; san: string }
  | { kind: 'open' }
  | { kind: 'close' }
  | { kind: 'end' };


function tokenizeMovetext(movetext: string): PgnToken[] {
  const tokens: PgnToken[] = [];
  
  const spaced = bareMovetext(movetext)
    .replace(OPEN_PAREN_RE, ' ( ')
    .replace(CLOSE_PAREN_RE, ' ) ');
  for (const raw of spaced.split(SPACES_SPLIT_RE)) {
    const token = raw.trim();
    if (!token) continue;
    if (token === '(') {
      tokens.push({ kind: 'open' });
      continue;
    }
    if (token === ')') {
      tokens.push({ kind: 'close' });
      continue;
    }
    if (RESULT_RE.test(token)) {
      tokens.push({ kind: 'end' });
      continue;
    }
    
    const san = token.replace(MOVE_NUMBER_RE, '').replace(ANNOTATION_RE, '').trim();
    if (!san) continue;
    tokens.push({ kind: 'move', san });
  }
  return tokens;
}


function playSan(fen: string, san: string): { san: string; uci: string; after: string } | null {
  try {
    const chess = new Chess(fen);
    const move = chess.move(san);
    if (!move) return null;
    return {
      san: move.san,
      uci: `${move.from}${move.to}${move.promotion ?? ''}`,
      after: chess.fen(),
    };
  } catch {
    return null;
  }
}


interface ParseCounters {
  dropped: number;
}


function parseSequence(
  tokens: readonly PgnToken[],
  start: number,
  beforeFen: string,
  isMainline: boolean,
  counters: ParseCounters,
): { moves: PgnMove[]; next: number; failed: boolean } {
  const moves: PgnMove[] = [];
  let fen = beforeFen;
  let index = start;
  
  let failed = false;

  while (index < tokens.length) {
    const token = tokens[index];
    if (token.kind === 'end') break;
    if (token.kind === 'close') return { moves, next: index + 1, failed };
    if (token.kind === 'open') {
      const parent = moves[moves.length - 1];
      if (!parent) {
        
        const skipped = parseSequence(tokens, index + 1, fen, false, counters);
        counters.dropped += 1;
        index = skipped.next;
        continue;
      }
      const inner = parseSequence(tokens, index + 1, parent.before, false, counters);
      index = inner.next;
      
      
      if (!inner.failed && inner.moves.length > 0) parent.variations.push(inner.moves);
      continue;
    }

    if (failed) {
      index += 1;
      continue;
    }
    const played = playSan(fen, token.san);
    if (!played) {
      if (isMainline) throw new PgnIllegalMainlineError('illegalMove');
      counters.dropped += 1;
      failed = true;
      index += 1;
      continue;
    }
    moves.push({
      san: played.san,
      uci: played.uci,
      before: fen,
      after: played.after,
      variations: [],
    });
    fen = played.after;
    index += 1;
  }

  return { moves, next: index, failed };
}


export function parsePgn(text: string): PgnParseResult {
  const source = text.trim();
  if (!source) return { ok: false, error: 'empty' };

  const games = splitPgnGames(source);
  if (games.length === 0) return { ok: false, error: 'invalid' };

  const first = games[0];
  const { head, movetext } = splitHead(first);
  const headers = parseHeaders(head);

  let startFen = headers.FEN ?? DEFAULT_POSITION;
  try {
    startFen = new Chess(startFen).fen();
  } catch {
    return { ok: false, error: 'invalidFen' };
  }

  const counters: ParseCounters = { dropped: 0 };
  let nodes: PgnMove[];
  try {
    nodes = parseSequence(tokenizeMovetext(movetext), 0, startFen, true, counters).moves;
  } catch (error) {
    if (error instanceof PgnIllegalMainlineError) return { ok: false, error: 'illegalMove' };
    return { ok: false, error: classifyError(error) };
  }

  return {
    ok: true,
    value: {
      startFen,
      nodes,
      headers,
      games: games.length,
      hasVariations: hasVariations(first),
      droppedVariations: counters.dropped,
    },
  };
}


export function treeFromPgnNodes(startFen: string, nodes: readonly PgnMove[]): MoveTree {
  let tree = createMoveTree(startFen);

  
  const appendSequence = (parentId: string, sequence: readonly PgnMove[]): void => {
    let currentParent = parentId;
    for (const move of sequence) {
      const added = appendMove(tree, currentParent, {
        san: move.san,
        uci: move.uci,
        before: move.before,
        after: move.after,
      });
      if (!added) break;
      tree = added.tree;
      for (const variation of move.variations) appendSequence(currentParent, variation);
      currentParent = added.nodeId;
    }
  };

  appendSequence(ROOT_NODE_ID, nodes);
  return tree;
}


function headerFor(startFen: string): string {
  return startFen === DEFAULT_POSITION ? '' : `[SetUp "1"]\n[FEN "${startFen}"]\n\n`;
}


function joinParts(parts: readonly string[]): string {
  const lines: string[] = [];
  let line = '';
  for (const part of parts) {
    if (line && `${line} ${part}`.length > 80) {
      lines.push(line);
      line = part;
    } else {
      line = line ? `${line} ${part}` : part;
    }
  }
  if (line) lines.push(line);
  
  return lines
    .join('\n')
    .replace(EARLY_SPACES_AFTER_PAREN_RE, '(')
    .replace(SPACES_BEFORE_PAREN_RE, ')');
}


export function pgnFromSans(startFen: string, sans: readonly string[]): string {
  let chess: Chess;
  try {
    chess = new Chess(startFen);
  } catch {
    
    return '';
  }

  let tree = createMoveTree(startFen);
  let nodeId = ROOT_NODE_ID;
  for (const san of sans) {
    let move: Move | null = null;
    try {
      move = chess.move(san);
    } catch {
      move = null;
    }
    if (!move) break;
    const added = appendMove(tree, nodeId, {
      san: move.san,
      uci: `${move.from}${move.to}${move.promotion ?? ''}`,
      before: move.before,
      after: move.after,
    });
    if (!added) break;
    tree = added.tree;
    nodeId = added.nodeId;
  }
  return treeToPgn(tree);
}


export function treeToPgn(tree: MoveTree): string {
  const tokens = moveListTokens(tree);
  const parts = tokens.map((token) => {
    if (token.kind === 'number') return token.text;
    if (token.kind === 'move') return token.san;
    return token.kind === 'open' ? '(' : ')';
  });
  return `${headerFor(tree.rootFen)}${joinParts(parts)}`.trim();
}
