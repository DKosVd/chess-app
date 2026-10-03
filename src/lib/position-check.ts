

import {
  CASTLING_FLAGS,
  FILES,
  RANKS,
  SQUARES,
  enPassantOptions,
  fileIndex,
  rankIndex,
  sideOfPiece,
  type CastlingFlag,
  type PieceCode,
  type PositionSetup,
  type SetupSide,
  type Square,
} from './board-setup';
import { isSquareAttacked } from './attacks';


export type PositionFlawId =
  
  | 'noWhiteKing'
  
  | 'noBlackKing'
  
  | 'extraKing'
  
  | 'pawnOnEdgeRow'
  
  | 'tooManyPawns'
  
  | 'tooManyPieces'
  
  | 'kingsAdjacent'
  
  | 'opponentInCheck'
  
  | 'castlingWithoutRook'
  
  | 'enPassantWithoutPawn';


export type PositionCheck = { ok: true } | { ok: false; flaw: PositionFlawId };


const MAX_PAWNS = 8;
const MAX_PIECES = 16;


const CASTLING_HOME: Record<CastlingFlag, readonly [Square, PieceCode, Square, PieceCode]> = {
  K: ['e1', 'K', 'h1', 'R'],
  Q: ['e1', 'K', 'a1', 'R'],
  k: ['e8', 'k', 'h8', 'r'],
  q: ['e8', 'k', 'a8', 'r'],
};


export function checkPosition(setup: PositionSetup): PositionCheck {
  const counts = countPieces(setup);
  if (counts.kings.w === 0) return flaw('noWhiteKing');
  if (counts.kings.b === 0) return flaw('noBlackKing');
  if (counts.kings.w > 1 || counts.kings.b > 1) return flaw('extraKing');
  if (counts.pawnOnEdgeRow) return flaw('pawnOnEdgeRow');
  if (counts.pawns.w > MAX_PAWNS || counts.pawns.b > MAX_PAWNS) return flaw('tooManyPawns');
  if (counts.pieces.w > MAX_PIECES || counts.pieces.b > MAX_PIECES) return flaw('tooManyPieces');

  const whiteKing = counts.kingSquares.w[0];
  const blackKing = counts.kingSquares.b[0];
  if (kingsAdjacent(whiteKing, blackKing)) return flaw('kingsAdjacent');

  
  const waiting: SetupSide = setup.turn === 'w' ? 'b' : 'w';
  if (isSquareAttacked(setup.pieces, counts.kingSquares[waiting][0], setup.turn)) {
    return flaw('opponentInCheck');
  }

  if (CASTLING_FLAGS.some((flag) => setup.castling[flag] && !castlingHome(setup, flag))) {
    return flaw('castlingWithoutRook');
  }

  if (setup.enPassant && !enPassantReachable(setup, setup.enPassant)) {
    return flaw('enPassantWithoutPawn');
  }

  return { ok: true };
}


interface SetupCounts {
  kings: Record<SetupSide, number>;
  pawns: Record<SetupSide, number>;
  pieces: Record<SetupSide, number>;
  kingSquares: Record<SetupSide, Square[]>;
  pawnOnEdgeRow: boolean;
}


function countPieces(setup: PositionSetup): SetupCounts {
  const counts: SetupCounts = {
    kings: { w: 0, b: 0 },
    pawns: { w: 0, b: 0 },
    pieces: { w: 0, b: 0 },
    kingSquares: { w: [], b: [] },
    pawnOnEdgeRow: false,
  };

  for (const square of SQUARES) {
    const piece = setup.pieces[square];
    if (!piece) continue;
    const side = sideOfPiece(piece);
    counts.pieces[side] += 1;
    if (piece === 'P' || piece === 'p') {
      counts.pawns[side] += 1;
      const rank = square.charAt(1);
      if (rank === '1' || rank === '8') counts.pawnOnEdgeRow = true;
      continue;
    }
    if (piece === 'K' || piece === 'k') {
      counts.kings[side] += 1;
      counts.kingSquares[side].push(square);
    }
  }

  return counts;
}


function kingsAdjacent(white: Square, black: Square): boolean {
  return (
    Math.abs(fileIndex(white) - fileIndex(black)) <= 1 &&
    Math.abs(rankIndex(white) - rankIndex(black)) <= 1
  );
}


function castlingHome(setup: PositionSetup, flag: CastlingFlag): boolean {
  const [kingSquare, king, rookSquare, rook] = CASTLING_HOME[flag];
  return setup.pieces[kingSquare] === king && setup.pieces[rookSquare] === rook;
}


function enPassantReachable(setup: PositionSetup, target: Square): boolean {
  if (!enPassantOptions(setup.turn).includes(target)) return false;
  if (setup.pieces[target]) return false;
  
  
  
  const behind: Square = `${FILES[fileIndex(target)]}${
    RANKS[rankIndex(target) + (setup.turn === 'w' ? -1 : 1)]
  }`;
  const pawn: PieceCode = setup.turn === 'w' ? 'p' : 'P';
  return setup.pieces[behind] === pawn;
}


function flaw(id: PositionFlawId): PositionCheck {
  return { ok: false, flaw: id };
}
