import { Chess, type Move, type Square } from 'chess.js';


export type Side = 'w' | 'b';


export type BoardOrientation = 'white' | 'black';


export function oppositeOrientation(orientation: BoardOrientation): BoardOrientation {
  return orientation === 'white' ? 'black' : 'white';
}


export function orientationForSide(side: Side, flipped: boolean): BoardOrientation {
  const base: BoardOrientation = side === 'b' ? 'black' : 'white';
  return flipped ? oppositeOrientation(base) : base;
}


export interface PositionMove {
  
  from: string;
  
  to: string;
  promotion?: string;
  
  captured?: string;
  
  direction: 'forward' | 'back';
}


function moveTo(fen: string, target: string): Move | null {
  let chess: Chess;
  try {
    chess = new Chess(fen);
  } catch {
    return null;
  }
  for (const move of chess.moves({ verbose: true })) {
    const clone = new Chess(fen);
    const uci = `${move.from}${move.to}${move.promotion ?? ''}`;
    if (!playOn(clone, uci)) continue;
    if (normalizeFen(clone.fen()) !== target) continue;
    return move;
  }
  return null;
}


export function moveBetween(before: string, after: string): PositionMove | null {
  const key = `${before}|${after}`;
  const cached = moveBetweenCache;
  if (cached && cached.key === key) return cached.move;

  const move = computeMoveBetween(before, after);
  moveBetweenCache = { key, move };
  return move;
}


let moveBetweenCache: { key: string; move: PositionMove | null } | null = null;


function computeMoveBetween(before: string, after: string): PositionMove | null {
  const target = normalizeFen(after);
  const source = normalizeFen(before);
  if (!target || !source || source === target) return null;

  const forward = moveTo(source, target);
  if (forward) {
    return {
      from: forward.from,
      to: forward.to,
      ...(forward.promotion ? { promotion: forward.promotion } : {}),
      ...(forward.captured ? { captured: forward.captured } : {}),
      direction: 'forward',
    };
  }

  
  const back = moveTo(target, source);
  if (back) return { from: back.to, to: back.from, direction: 'back' };

  return null;
}


export interface ParsedUci {
  from: string;
  to: string;
  promotion?: string;
}


export interface PlayedMove {
  move: Move;
  san: string;
  fen: string;
}




export function parseUci(uci: string): ParsedUci {
  return {
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci.length > 4 ? uci[4] : undefined,
  };
}


export function sideOf(value: string): Side {
  return value === 'b' ? 'b' : 'w';
}


export function turnOf(fen: string): Side {
  return sideOf(fen.split(' ')[1] ?? 'w');
}


export function playOn(chess: Chess, uci: string): Move | null {
  const { from, to, promotion } = parseUci(uci);
  try {
    return (
      chess.move({
        from: from as Square,
        to: to as Square,
        ...(promotion ? { promotion: promotion as 'q' | 'r' | 'b' | 'n' } : {}),
      }) ?? null
    );
  } catch {
    return null;
  }
}


export function play(fen: string, uci: string): PlayedMove | null {
  try {
    const chess = new Chess(fen);
    const move = playOn(chess, uci);
    if (!move) return null;
    return { move, san: move.san, fen: chess.fen() };
  } catch {
    return null;
  }
}


export function uciToSan(fen: string, uci: string): string | null {
  return play(fen, uci)?.san ?? null;
}


export function isMateMove(fen: string, uci: string): boolean {
  return uciToSan(fen, uci)?.endsWith('#') ?? false;
}


export function normalizeFen(fen: string): string | null {
  try {
    return new Chess(fen).fen();
  } catch {
    return null;
  }
}


export function promotionFor(fen: string, from: string, to: string): string | undefined {
  try {
    const chess = new Chess(fen);
    const piece = chess.get(from as Square);
    if (!piece || piece.type !== 'p') return undefined;
    if (piece.color === 'w' && to[1] === '8') return 'q';
    if (piece.color === 'b' && to[1] === '1') return 'q';
  } catch {
    
  }
  return undefined;
}


export function legalTargets(fen: string, from: string): string[] {
  try {
    const chess = new Chess(fen);
    return chess.moves({ square: from as Square, verbose: true }).map((m) => m.to as string);
  } catch {
    return [];
  }
}


const CASTLE_ROOK_BY_MOVE = new Map<string, string>([
  ['e1g1', 'h1'],
  ['e1c1', 'a1'],
  ['e8g8', 'h8'],
  ['e8c8', 'a8'],
]);


const CASTLE_DESTINATION_BY_ROOK = new Map<string, string>(
  [...CASTLE_ROOK_BY_MOVE].map(([move, rook]) => [`${move.slice(0, 2)}${rook}`, move.slice(2)]),
);


function isCastlingMove(fen: string, from: string, to: string): boolean {
  try {
    const chess = new Chess(fen);
    return chess
      .moves({ square: from as Square, verbose: true })
      .some((move) => move.to === to && (move.flags.includes('k') || move.flags.includes('q')));
  } catch {
    return false;
  }
}


export function castlingRookOf(fen: string, from: string, to: string): string | null {
  const rook = CASTLE_ROOK_BY_MOVE.get(`${from}${to}`);
  if (!rook) return null;
  return isCastlingMove(fen, from, to) ? rook : null;
}


export function castlingDestination(fen: string, from: string, to: string): string | null {
  const destination = CASTLE_DESTINATION_BY_ROOK.get(`${from}${to}`);
  if (!destination) return null;
  return isCastlingMove(fen, from, destination) ? destination : null;
}


export type TargetKind = 'move' | 'capture' | 'castle';


export function legalMoveKinds(fen: string, from: string): Record<string, TargetKind> {
  try {
    const chess = new Chess(fen);
    const kinds: Record<string, TargetKind> = {};
    for (const m of chess.moves({ square: from as Square, verbose: true })) {
      const kind: TargetKind = m.flags.includes('c') || m.flags.includes('e') ? 'capture' : 'move';
      const prev = kinds[m.to];
      if (!prev || prev === 'move') kinds[m.to] = kind;
    }
    return kinds;
  } catch {
    return {};
  }
}


export function kingInCheckSquare(fen: string): string | null {
  try {
    const chess = new Chess(fen);
    if (!chess.inCheck()) return null;
    const board = chess.board();
    for (let row = 0; row < 8; row += 1) {
      for (let col = 0; col < 8; col += 1) {
        const piece = board[row][col];
        if (piece && piece.type === 'k' && piece.color === chess.turn()) {
          return `${String.fromCharCode(97 + col)}${8 - row}`;
        }
      }
    }
  } catch {
    
  }
  return null;
}


export type PromotionPiece = 'q' | 'r' | 'b' | 'n';


export function needsPromotion(fen: string, from: string, to: string): boolean {
  try {
    const chess = new Chess(fen);
    return chess
      .moves({ square: from as Square, verbose: true })
      .some((m) => m.to === to && m.flags.includes('p'));
  } catch {
    return false;
  }
}


export function sanToUci(fen: string, san: string): string | null {
  try {
    const chess = new Chess(fen);
    
    const move = chess.move(san);
    return `${move.from}${move.to}${move.promotion ?? ''}`;
  } catch {
    return null;
  }
}
