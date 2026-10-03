


export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;


export const RANKS = ['1', '2', '3', '4', '5', '6', '7', '8'] as const;


export const RANKS_DESC = [...RANKS].reverse();

export type File = (typeof FILES)[number];
export type Rank = (typeof RANKS)[number];


export type Square = `${File}${Rank}`;


export const SQUARES: readonly Square[] = FILES.flatMap((file): Square[] =>
  RANKS.map((rank): Square => `${file}${rank}`),
);


export const PIECE_CODES = ['P', 'N', 'B', 'R', 'Q', 'K', 'p', 'n', 'b', 'r', 'q', 'k'] as const;

export type PieceCode = (typeof PIECE_CODES)[number];


export type SetupSide = 'w' | 'b';


export const CASTLING_FLAGS = ['K', 'Q', 'k', 'q'] as const;

export type CastlingFlag = (typeof CASTLING_FLAGS)[number];


export type SetupCastling = Record<CastlingFlag, boolean>;


export type SetupPieces = Partial<Record<Square, PieceCode>>;


export interface PositionSetup {
  pieces: SetupPieces;
  turn: SetupSide;
  castling: SetupCastling;
  
  enPassant: Square | null;
}


export const EMPTY_SETUP: PositionSetup = {
  pieces: {},
  turn: 'w',
  castling: { K: false, Q: false, k: false, q: false },
  enPassant: null,
};


const BACK_RANK: readonly PieceCode[] = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];

const BACK_RANK_BLACK: readonly PieceCode[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];


function startPieces(): SetupPieces {
  const pieces: SetupPieces = {};
  FILES.forEach((file, index) => {
    pieces[`${file}1`] = BACK_RANK[index];
    pieces[`${file}2`] = 'P';
    pieces[`${file}7`] = 'p';
    pieces[`${file}8`] = BACK_RANK_BLACK[index];
  });
  return pieces;
}


export const START_SETUP: PositionSetup = {
  pieces: startPieces(),
  turn: 'w',
  castling: { K: true, Q: true, k: true, q: true },
  enPassant: null,
};


export const START_FEN = fenOfSetup(START_SETUP);


const EN_PASSANT_RANKS: Record<SetupSide, Rank> = { w: '6', b: '3' };


export function sideOfPiece(piece: PieceCode): SetupSide {
  return piece === piece.toUpperCase() ? 'w' : 'b';
}


function isFile(value: string): value is File {
  return (FILES as readonly string[]).includes(value);
}


function isRank(value: string): value is Rank {
  return (RANKS as readonly string[]).includes(value);
}


function isPieceCode(value: string): value is PieceCode {
  return (PIECE_CODES as readonly string[]).includes(value);
}


export function fileIndex(square: Square): number {
  return FILES.indexOf(square.charAt(0) as File);
}


export function rankIndex(square: Square): number {
  return RANKS.indexOf(square.charAt(1) as Rank);
}


export function squareAt(file: number, rank: number): Square | null {
  if (file < 0 || file > FILES.length - 1) return null;
  if (rank < 0 || rank > RANKS.length - 1) return null;
  return `${FILES[file]}${RANKS[rank]}`;
}


export function squareOf(value: string): Square | null {
  if (value.length !== 2) return null;
  const file = value.charAt(0);
  const rank = value.charAt(1);
  if (!isFile(file) || !isRank(rank)) return null;
  return `${file}${rank}`;
}


export function enPassantOptions(turn: SetupSide): Square[] {
  const rank = EN_PASSANT_RANKS[turn];
  return FILES.map((file): Square => `${file}${rank}`);
}


export function setupFromFen(text: string): PositionSetup | null {
  const fields = text.trim().split(/\s+/);
  
  
  const pieces = parsePlacement(fields[0]);
  if (!pieces) return null;
  const turn = parseTurn(fields[1] ?? 'w');
  if (!turn) return null;
  const castling = parseCastling(fields[2] ?? '-');
  if (!castling) return null;
  const enPassant = parseEnPassant(fields[3] ?? '-');
  if (enPassant === undefined) return null;
  return { pieces, turn, castling, enPassant };
}


export function fenOfSetup(setup: PositionSetup): string {
  const rows = RANKS_DESC.map((rank) => placementRow(setup.pieces, rank));
  const castling = CASTLING_FLAGS.filter((flag) => setup.castling[flag]).join('') || '-';
  const enPassant = setup.enPassant ?? '-';
  return `${rows.join('/')} ${setup.turn} ${castling} ${enPassant} 0 1`;
}


export function withPiece(setup: PositionSetup, square: Square, piece: PieceCode): PositionSetup {
  return { ...setup, pieces: { ...setup.pieces, [square]: piece } };
}


export function withoutPiece(setup: PositionSetup, square: Square): PositionSetup {
  const pieces = { ...setup.pieces };
  delete pieces[square];
  return { ...setup, pieces };
}


export function withTurn(setup: PositionSetup, turn: SetupSide): PositionSetup {
  return { ...setup, turn, enPassant: null };
}


export function withCastling(
  setup: PositionSetup,
  flag: CastlingFlag,
  value: boolean,
): PositionSetup {
  return { ...setup, castling: { ...setup.castling, [flag]: value } };
}


const CASTLING_HOMES: Record<
  CastlingFlag,
  { king: Square; rook: Square; kingPiece: PieceCode; rookPiece: PieceCode }
> = {
  K: { king: 'e1', rook: 'h1', kingPiece: 'K', rookPiece: 'R' },
  Q: { king: 'e1', rook: 'a1', kingPiece: 'K', rookPiece: 'R' },
  k: { king: 'e8', rook: 'h8', kingPiece: 'k', rookPiece: 'r' },
  q: { king: 'e8', rook: 'a8', kingPiece: 'k', rookPiece: 'r' },
};


export function withoutCastlingOf(
  setup: PositionSetup,
  square: Square,
  piece: PieceCode | undefined,
): PositionSetup {
  
  if (!piece) return setup;
  const lost = CASTLING_FLAGS.filter((flag) => {
    const home = CASTLING_HOMES[flag];
    if (home.king === square) return home.kingPiece === piece;
    if (home.rook === square) return home.rookPiece === piece;
    return false;
  });
  if (lost.length === 0) return setup;
  const castling = { ...setup.castling };
  for (const flag of lost) castling[flag] = false;
  return { ...setup, castling };
}


export function withEnPassant(setup: PositionSetup, square: Square | null): PositionSetup {
  return { ...setup, enPassant: square };
}


function placementRow(pieces: SetupPieces, rank: Rank): string {
  let row = '';
  let empty = 0;
  for (const file of FILES) {
    const piece = pieces[`${file}${rank}`];
    if (!piece) {
      empty += 1;
      continue;
    }
    if (empty > 0) {
      row += String(empty);
      empty = 0;
    }
    row += piece;
  }
  return empty > 0 ? `${row}${empty}` : row;
}


function parsePlacement(text: string): SetupPieces | null {
  const rows = text.split('/');
  if (rows.length !== RANKS.length) return null;
  const pieces: SetupPieces = {};
  for (let index = 0; index < rows.length; index += 1) {
    
    const rank = RANKS_DESC[index];
    let file = 0;
    for (const char of rows[index]) {
      if (isPieceCode(char)) {
        if (file > FILES.length - 1) return null;
        pieces[`${FILES[file]}${rank}`] = char;
        file += 1;
        continue;
      }
      const empty = Number(char);
      if (!Number.isInteger(empty) || empty < 1) return null;
      file += empty;
    }
    
    if (file !== FILES.length) return null;
  }
  return pieces;
}


function parseTurn(text: string): SetupSide | null {
  if (text === 'w' || text === 'b') return text;
  return null;
}


function parseCastling(text: string): SetupCastling | null {
  const castling: SetupCastling = { K: false, Q: false, k: false, q: false };
  if (text === '-') return castling;
  for (const char of text) {
    if (!(CASTLING_FLAGS as readonly string[]).includes(char)) return null;
    castling[char as CastlingFlag] = true;
  }
  return castling;
}


function parseEnPassant(text: string): Square | null | undefined {
  if (text === '-') return null;
  const square = squareOf(text);
  if (!square) return undefined;
  const rank = square.charAt(1);
  return rank === '3' || rank === '6' ? square : undefined;
}
