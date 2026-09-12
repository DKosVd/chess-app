import { Chess, DEFAULT_POSITION } from 'chess.js';




export type PgnErrorId = 'empty' | 'invalid' | 'invalidFen' | 'illegalMove';


export interface ParsedPgn {
  
  startFen: string;
  
  moves: string[];
  
  sans: string[];
  headers: Record<string, string>;
  
  games: number;
  
  hasVariations: boolean;
}

export type PgnParseResult = { ok: true; value: ParsedPgn } | { ok: false; error: PgnErrorId };


function splitHead(pgn: string): { head: string; movetext: string } {
  const lines = pgn.split(/\r?\n/);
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
  return movetext
    .replace(/;[^\n]*/g, ' ')
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/\$\d+/g, ' ');
}


export function stripPgnAnnotations(pgn: string): string {
  const { head, movetext } = splitHead(pgn);
  const clean = bareMovetext(movetext).replace(/\s+/g, ' ').trim();
  return head ? `${head}\n\n${clean}` : clean;
}


export function hasVariations(pgn: string): boolean {
  return /\(/.test(bareMovetext(splitHead(pgn).movetext));
}


export function splitPgnGames(text: string): string[] {
  const blocks: string[] = [];
  let current: string[] = [];
  let movetextSeen = false;

  for (const line of text.split(/\r?\n/)) {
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


export function parsePgn(text: string): PgnParseResult {
  const source = text.trim();
  if (!source) return { ok: false, error: 'empty' };

  const games = splitPgnGames(source);
  if (games.length === 0) return { ok: false, error: 'invalid' };

  const first = games[0];
  const chess = new Chess();
  try {
    chess.loadPgn(stripPgnAnnotations(first));
  } catch (error) {
    return { ok: false, error: classifyError(error) };
  }

  const headers = chess.getHeaders();
  const moves = chess.history({ verbose: true });

  return {
    ok: true,
    value: {
      startFen: headers.FEN ?? DEFAULT_POSITION,
      moves: moves.map((move) => `${move.from}${move.to}${move.promotion ?? ''}`),
      sans: moves.map((move) => move.san),
      headers,
      games: games.length,
      hasVariations: hasVariations(first),
    },
  };
}


export function lineToPgn(startFen: string, sans: readonly string[]): string {
  const fields = startFen.split(/\s+/);
  let number = Number(fields[5] ?? '1') || 1;
  let mover: 'w' | 'b' = fields[1] === 'b' ? 'b' : 'w';
  const parts: string[] = [];

  if (mover === 'b') parts.push(`${number}...`);
  for (const san of sans) {
    if (mover === 'w') parts.push(`${number}.`);
    parts.push(san);
    if (mover === 'w') {
      mover = 'b';
    } else {
      mover = 'w';
      number += 1;
    }
  }

  const header = startFen === DEFAULT_POSITION ? '' : `[SetUp "1"]\n[FEN "${startFen}"]\n\n`;
  return `${header}${parts.join(' ')}`;
}
