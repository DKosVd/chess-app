

import {
  fileIndex,
  rankIndex,
  squareAt,
  type PieceCode,
  type SetupPieces,
  type SetupSide,
  type Square,
} from './board-setup';


type PieceKind = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king';


const CODES: Record<SetupSide, Record<PieceKind, PieceCode>> = {
  w: { pawn: 'P', knight: 'N', bishop: 'B', rook: 'R', queen: 'Q', king: 'K' },
  b: { pawn: 'p', knight: 'n', bishop: 'b', rook: 'r', queen: 'q', king: 'k' },
};


const ORTHOGONAL = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;


const DIAGONAL = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
] as const;


const RAYS: readonly {
  steps: readonly (readonly [number, number])[];
  kinds: readonly PieceKind[];
}[] = [
  { steps: ORTHOGONAL, kinds: ['rook', 'queen'] },
  { steps: DIAGONAL, kinds: ['bishop', 'queen'] },
];


const KNIGHT_STEPS = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
] as const;


const KING_STEPS = [...ORTHOGONAL, ...DIAGONAL];


export function isSquareAttacked(pieces: SetupPieces, square: Square, by: SetupSide): boolean {
  const codes = CODES[by];
  const file = fileIndex(square);
  const rank = rankIndex(square);

  
  const pawnRank = rank + (by === 'w' ? -1 : 1);
  if (
    [-1, 1].some((step) => {
      const from = squareAt(file + step, pawnRank);
      return from !== null && pieces[from] === codes.pawn;
    })
  ) {
    return true;
  }

  
  if (
    KNIGHT_STEPS.some(([df, dr]) => {
      const from = squareAt(file + df, rank + dr);
      return from !== null && pieces[from] === codes.knight;
    })
  ) {
    return true;
  }

  
  if (
    RAYS.some(({ steps, kinds }) =>
      steps.some(([df, dr]) => {
        const attacker = firstPieceOnRay(pieces, file, rank, df, dr);
        return attacker !== null && kinds.some((kind) => codes[kind] === attacker);
      }),
    )
  ) {
    return true;
  }

  
  return KING_STEPS.some(([df, dr]) => {
    const from = squareAt(file + df, rank + dr);
    return from !== null && pieces[from] === codes.king;
  });
}


function firstPieceOnRay(
  pieces: SetupPieces,
  file: number,
  rank: number,
  df: number,
  dr: number,
): PieceCode | null {
  let nextFile = file + df;
  let nextRank = rank + dr;
  for (;;) {
    const square = squareAt(nextFile, nextRank);
    if (!square) return null;
    const piece = pieces[square];
    if (piece) return piece;
    nextFile += df;
    nextRank += dr;
  }
}
