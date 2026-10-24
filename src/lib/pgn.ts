import { Chess, DEFAULT_POSITION } from 'chess.js';
import type { Move } from 'chess.js';
import {
  ROOT_NODE_ID,
  appendMoveStrict,
  createMoveTree,
  moveListTokens,
  type MoveListToken,
  type MoveTree,
} from './move-tree.ts';
import { formatPgnMarkup, mergePgnMarkup, parsePgnMarkup, type PgnMarkup } from './pgn-markup.ts';
import {
  evaluationToNag,
  nagToEvaluation,
  parsePgnEval,
  type PgnEvalScore,
  type PgnEvaluation,
} from './pgn-eval.ts';




export type PgnErrorId = 'empty' | 'invalid' | 'invalidFen' | 'illegalMove';


export const MAX_VARIATION_DEPTH = 32;


export interface PgnMove {
  san: string;
  uci: string;
  
  before: string;
  
  after: string;
  
  variations: PgnMove[][];
  
  comment?: string;
  
  beforeComment?: string;
  
  markup?: PgnMarkup;
  
  beforeMarkup?: PgnMarkup;
  
  evaluation?: PgnEvaluation;
  
  evalCp?: PgnEvalScore;
  
  evalTag?: string;
  
  glyph?: string;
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

const PERCENT_ANNOTATION_RE = /\[%[^\]]*\]/g;

const COMMENT_RE = /\{[^}]*\}|;[^\n]*/g;

const COMMENT_MARK_RE = /^[{;\s]+|[\s}]+$/g;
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


const ESCAPED_QUOTE_RE = /\\"/g;

const ESCAPED_NEWLINE_RE = /\\r\\n|\\n|\\r/g;


export function unescapePgnText(text: string): string {
  return text.replace(ESCAPED_QUOTE_RE, '"').replace(ESCAPED_NEWLINE_RE, '\n');
}


function moveMarkOf(before: string): { label: string; ply: number; isWhite: boolean } {
  const fields = before.split(SPACES_SPLIT_RE);
  const number = Number(fields[5]) || 1;
  const isWhite = fields[1] !== 'b';
  return {
    label: `${number}${isWhite ? '.' : '...'}`,
    ply: number * 2 - (isWhite ? 1 : 0),
    isWhite,
  };
}


export function variationTokens(
  lines: readonly (readonly PgnMove[])[],
  idPrefix: string,
): MoveListToken[] {
  const tokens: MoveListToken[] = [];
  let seq = 0;

  const emit = (moves: readonly PgnMove[], depth: number): void => {
    tokens.push({ kind: 'open' });
    moves.forEach((move, index) => {
      seq += 1;
      const nodeId = `${idPrefix}:${seq}`;
      const mark = moveMarkOf(move.before);
      
      if (move.beforeComment) {
        tokens.push({
          kind: 'comment',
          nodeId,
          text: move.beforeComment,
          placement: 'before',
          depth,
        });
      }
      
      
      if (index === 0 || mark.isWhite) tokens.push({ kind: 'number', text: mark.label });
      tokens.push({
        kind: 'move',
        nodeId,
        san: move.san,
        ply: mark.ply,
        depth,
        fen: move.after,
        uci: move.uci,
        ...(move.glyph ? { glyph: move.glyph } : {}),
        ...(move.evaluation ? { evaluation: move.evaluation } : {}),
        ...(move.evalCp !== undefined ? { evalCp: move.evalCp } : {}),
      });
      if (move.comment) {
        tokens.push({ kind: 'comment', nodeId, text: move.comment, placement: 'after', depth });
      }
      for (const sub of move.variations) emit(sub, depth + 1);
    });
    tokens.push({ kind: 'close' });
  };

  for (const line of lines) emit(line, 1);
  return tokens;
}


function splitHead(pgn: string): { head: string; movetext: string } {
  const lines = pgn.split(LINE_BREAK_RE);
  let index = 0;
  while (index < lines.length && (/^\s*\[/.test(lines[index]) || lines[index].trim() === '')) {
    index += 1;
  }
  return {
    head: lines.slice(0, index).join('\n'),
    
    
    movetext: lines.slice(index).join('\n'),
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


function parseHeaders(head: string): Record<string, string> {
  const headers: Record<string, string> = {};
  for (const line of head.split(LINE_BREAK_RE)) {
    const match = line.match(HEADER_RE);
    if (match) headers[match[1]] = match[2];
  }
  return headers;
}


type PgnToken =
  | {
      kind: 'move';
      san: string;
      glyph?: string;
      evaluation?: PgnEvaluation;
      
      evalCp?: PgnEvalScore;
      
      evalTag?: string;
    }
  | { kind: 'comment'; text: string; markup?: PgnMarkup }
  | { kind: 'open' }
  | { kind: 'close' }
  | { kind: 'end' };


const NAG_GLYPHS: Record<number, string> = {
  1: '!',
  2: '?',
  3: '!!',
  4: '??',
  5: '!?',
  6: '?!',
};


export function cleanPgnComment(text: string): string {
  return text.replace(PERCENT_ANNOTATION_RE, ' ').split(SPACES_SPLIT_RE).filter(Boolean).join(' ');
}


function evalCpOfComment(text: string): PgnEvalScore | undefined {
  for (const annotation of text.match(PERCENT_ANNOTATION_RE) ?? []) {
    const value = /\[%eval\s+([^\]]*)\]/.exec(annotation)?.[1];
    const evalCp = value === undefined ? undefined : parsePgnEval(value);
    if (evalCp !== undefined) return evalCp;
  }
  return undefined;
}


function evalTagOfComment(text: string): string | undefined {
  for (const annotation of text.match(PERCENT_ANNOTATION_RE) ?? []) {
    const value = /\[%eval\s+([^\]]*)\]/.exec(annotation)?.[1];
    if (value !== undefined && parsePgnEval(value) !== undefined) return value.trim();
  }
  return undefined;
}


function lastMoveToken(tokens: PgnToken[]): Extract<PgnToken, { kind: 'move' }> | undefined {
  for (let index = tokens.length - 1; index >= 0; index -= 1) {
    const token = tokens[index];
    if (token.kind === 'comment') continue;
    return token.kind === 'move' ? token : undefined;
  }
  return undefined;
}


function attachGlyph(tokens: PgnToken[], glyph: string | undefined): void {
  if (!glyph) return;
  const last = lastMoveToken(tokens);
  if (last && !last.glyph) last.glyph = glyph;
}


function attachEvaluation(tokens: PgnToken[], evaluation: PgnEvaluation | undefined): void {
  if (!evaluation) return;
  const last = lastMoveToken(tokens);
  if (last && !last.evaluation) last.evaluation = evaluation;
}


function attachEvalCp(tokens: PgnToken[], evalCp: PgnEvalScore | undefined): void {
  if (evalCp === undefined) return;
  const last = lastMoveToken(tokens);
  if (last && last.evalCp === undefined) last.evalCp = evalCp;
}


function attachEvalTag(tokens: PgnToken[], evalTag: string | undefined): void {
  if (evalTag === undefined) return;
  const last = lastMoveToken(tokens);
  if (last && last.evalTag === undefined) last.evalTag = evalTag;
}


function pushCodeTokens(code: string, tokens: PgnToken[]): void {
  
  
  const spaced = code.replace(OPEN_PAREN_RE, ' ( ').replace(CLOSE_PAREN_RE, ' ) ');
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
    
    
    const nags = token.match(NAG_RE);
    const named = token.replace(NAG_RE, '').replace(MOVE_NUMBER_RE, '').trim();
    const nagId = nags ? Number(nags[0].slice(1)) : undefined;
    const nagGlyph = nagId === undefined ? undefined : NAG_GLYPHS[nagId];
    const nagEval = nagId === undefined ? undefined : nagToEvaluation(nagId);
    
    
    if (!named) {
      attachGlyph(tokens, nagGlyph);
      attachEvaluation(tokens, nagEval);
      continue;
    }
    
    
    const suffix = named.match(ANNOTATION_RE)?.[0];
    const san = named.replace(ANNOTATION_RE, '').trim();
    
    
    if (!san) {
      attachGlyph(tokens, suffix);
      continue;
    }
    const glyph = suffix ?? nagGlyph;
    tokens.push({
      kind: 'move',
      san,
      ...(glyph ? { glyph } : {}),
      ...(nagEval ? { evaluation: nagEval } : {}),
    });
  }
}


function tokenizeMovetext(movetext: string): PgnToken[] {
  const tokens: PgnToken[] = [];
  let cursor = 0;

  for (const match of movetext.matchAll(COMMENT_RE)) {
    pushCodeTokens(movetext.slice(cursor, match.index), tokens);
    const raw = match[0].replace(COMMENT_MARK_RE, '');
    
    const markup = parsePgnMarkup(raw);
    
    
    
    attachEvalCp(tokens, evalCpOfComment(raw));
    attachEvalTag(tokens, evalTagOfComment(raw));
    const text = cleanPgnComment(raw);
    
    
    if (text || markup) tokens.push({ kind: 'comment', text, ...(markup ? { markup } : {}) });
    cursor = match.index + match[0].length;
  }
  pushCodeTokens(movetext.slice(cursor), tokens);

  return tokens;
}


function playSan(fen: string, san: string): { san: string; uci: string; after: string } | null {
  try {
    
    
    
    const chess = new Chess(fen);
    const move = chess.move(san);
    if (move.from === move.to) return null;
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


function joinComment(existing: string | undefined, text: string): string {
  return existing ? `${existing} ${text}` : text;
}


function parseSequence(
  tokens: readonly PgnToken[],
  start: number,
  beforeFen: string,
  isMainline: boolean,
  counters: ParseCounters,
  depth = 0,
): { moves: PgnMove[]; next: number; failed: boolean } {
  
  if (depth > MAX_VARIATION_DEPTH) throw new Error('variation nesting is too deep');
  const moves: PgnMove[] = [];
  let fen = beforeFen;
  let index = start;
  
  let failed = false;
  
  let pendingBefore = '';
  
  let pendingMarkup: PgnMarkup | undefined;

  while (index < tokens.length) {
    const token = tokens[index];
    if (token.kind === 'end') {
      
      
      
      if (!isMainline) {
        index += 1;
        continue;
      }
      break;
    }
    if (token.kind === 'close') return { moves, next: index + 1, failed };
    if (token.kind === 'comment') {
      index += 1;
      
      if (failed) continue;
      const last = moves[moves.length - 1];
      
      
      if (last) {
        if (token.text) last.comment = joinComment(last.comment, token.text);
        const merged = mergePgnMarkup(last.markup, token.markup);
        if (merged) last.markup = merged;
      } else {
        if (token.text) pendingBefore = joinComment(pendingBefore, token.text);
        pendingMarkup = mergePgnMarkup(pendingMarkup, token.markup);
      }
      continue;
    }
    if (token.kind === 'open') {
      const parent = moves[moves.length - 1];
      if (!parent) {
        
        const skipped = parseSequence(tokens, index + 1, fen, false, counters, depth + 1);
        counters.dropped += 1;
        index = skipped.next;
        continue;
      }
      const inner = parseSequence(tokens, index + 1, parent.before, false, counters, depth + 1);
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
      if (isMainline) {
        
        return { moves, next: index + 1, failed: true };
      }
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
      ...(pendingBefore ? { beforeComment: pendingBefore } : {}),
      ...(pendingMarkup ? { beforeMarkup: pendingMarkup } : {}),
      ...(token.glyph ? { glyph: token.glyph } : {}),
      ...(token.evaluation ? { evaluation: token.evaluation } : {}),
      ...(token.evalCp !== undefined ? { evalCp: token.evalCp } : {}),
      ...(token.evalTag !== undefined ? { evalTag: token.evalTag } : {}),
    });
    pendingBefore = '';
    pendingMarkup = undefined;
    fen = played.after;
    index += 1;
  }

  return { moves, next: index, failed };
}


export function parsePgn(text: string): PgnParseResult {
  
  
  const source = unescapePgnText(text).trim();
  if (!source) return { ok: false, error: 'empty' };

  const games = splitPgnGames(source);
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
  let parsed: { moves: PgnMove[]; failed: boolean };
  try {
    parsed = parseSequence(tokenizeMovetext(movetext), 0, startFen, true, counters);
  } catch {
    
    
    
    return { ok: false, error: 'invalid' };
  }
  if (parsed.failed) return { ok: false, error: 'illegalMove' };
  const nodes = parsed.moves;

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
      
      const added = appendMoveStrict(tree, currentParent, {
        san: move.san,
        uci: move.uci,
        before: move.before,
        after: move.after,
        
        
        ...(move.comment ? { comment: move.comment } : {}),
        ...(move.beforeComment ? { beforeComment: move.beforeComment } : {}),
        
        
        ...(move.markup ? { markup: move.markup } : {}),
        ...(move.beforeMarkup ? { beforeMarkup: move.beforeMarkup } : {}),
        
        
        
        ...(move.glyph ? { glyph: move.glyph } : {}),
        ...(move.evaluation ? { evaluation: move.evaluation } : {}),
        ...(move.evalCp !== undefined ? { evalCp: move.evalCp } : {}),
      });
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
    
    const added = appendMoveStrict(tree, nodeId, {
      san: move.san,
      uci: `${move.from}${move.to}${move.promotion ?? ''}`,
      before: move.before,
      after: move.after,
    });
    tree = added.tree;
    nodeId = added.nodeId;
  }
  return treeToPgn(tree);
}


export function treeToPgn(tree: MoveTree): string {
  const tokens = moveListTokens(tree);
  const parts = tokens.flatMap((token) => {
    if (token.kind === 'number') return [token.text];
    if (token.kind === 'move') {
      
      
      const glyph = `${token.san}${token.glyph ?? ''}`;
      
      const move = token.evaluation ? `${glyph} $${evaluationToNag(token.evaluation)}` : glyph;
      
      
      const markup = tree.nodes.get(token.nodeId)?.markup;
      return markup ? [move, `{ ${formatPgnMarkup(markup)} }`] : [move];
    }
    
    
    if (token.kind === 'comment') return [`{ ${token.text} }`];
    return [token.kind === 'open' ? '(' : ')'];
  });
  return `${headerFor(tree.rootFen)}${joinParts(parts)}`.trim();
}
