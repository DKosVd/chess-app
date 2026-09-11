import { Chess } from 'chess.js';



const GLYPH: Record<string, string> = {
  k: '♚',
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟',
};

const CELL = 12;


function cellColor(file: number, rank: number): string {
  return (file + rank) % 2 === 0 ? '#f0d9b5' : '#b58863';
}


export function fenToBoardSvg(fen: string, size = 96): string | null {
  let board;
  try {
    board = new Chess(fen).board();
  } catch {
    return null;
  }

  const parts: string[] = [];
  for (let rank = 0; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      parts.push(
        `<rect x="${file * CELL}" y="${rank * CELL}" width="${CELL}" height="${CELL}" fill="${cellColor(file, rank)}"/>`,
      );
    }
  }

  for (let rank = 0; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      const piece = board[rank][file];
      if (!piece) continue;
      const isWhite = piece.color === 'w';
      const x = file * CELL + CELL / 2;
      const y = rank * CELL + CELL / 2 + 1;
      parts.push(
        `<text x="${x}" y="${y}" font-size="10" text-anchor="middle" dominant-baseline="middle" fill="${isWhite ? '#f8fafc' : '#111827'}" stroke="${isWhite ? '#111827' : '#f8fafc'}" stroke-width="0.5">${GLYPH[piece.type] ?? ''}</text>`,
      );
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="${size}" height="${size}">${parts.join('')}</svg>`;
}
