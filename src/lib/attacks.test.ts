import { describe, expect, it } from 'vitest';
import { Chess, DEFAULT_POSITION } from 'chess.js';
import { SQUARES, setupFromFen, type SetupPieces, type SetupSide } from './board-setup';
import { isSquareAttacked } from './attacks';


function piecesOf(fen: string): SetupPieces {
  const setup = setupFromFen(fen);
  if (!setup) throw new Error(`не разобран: ${fen}`);
  return setup.pieces;
}

describe('Атака клетки: фигуры', () => {
  it('пешка бьёт по диагонали вперёд и только так', () => {
    
    const pieces = piecesOf('8/8/8/8/4P3/8/8/8 w - - 0 1');

    
    expect(isSquareAttacked(pieces, 'd5', 'w')).toBe(true);
    expect(isSquareAttacked(pieces, 'f5', 'w')).toBe(true);
    expect(isSquareAttacked(pieces, 'e5', 'w')).toBe(false); 
    expect(isSquareAttacked(pieces, 'd3', 'w')).toBe(false); 
  });

  it('чёрная пешка бьёт вниз', () => {
    
    const pieces = piecesOf('8/8/8/4p3/8/8/8/8 b - - 0 1');

    
    expect(isSquareAttacked(pieces, 'd4', 'b')).toBe(true);
    expect(isSquareAttacked(pieces, 'f4', 'b')).toBe(true);
    expect(isSquareAttacked(pieces, 'd6', 'b')).toBe(false);
  });

  it('конь бьёт «буквой Г» и не выходит за край доски', () => {
    
    const pieces = piecesOf('8/8/8/8/8/8/8/N7 w - - 0 1');

    
    expect(isSquareAttacked(pieces, 'b3', 'w')).toBe(true);
    expect(isSquareAttacked(pieces, 'c2', 'w')).toBe(true);
    expect(isSquareAttacked(pieces, 'a3', 'w')).toBe(false); 
    expect(isSquareAttacked(pieces, 'c1', 'w')).toBe(false); 
  });

  it('ладья бьёт по лучу до первой фигуры', () => {
    
    const pieces = piecesOf('7k/8/8/8/8/8/P7/R7 w - - 0 1');

    
    expect(isSquareAttacked(pieces, 'a2', 'w')).toBe(true);
    expect(isSquareAttacked(pieces, 'a3', 'w')).toBe(false);
    expect(isSquareAttacked(pieces, 'a8', 'w')).toBe(false);
    expect(isSquareAttacked(pieces, 'h1', 'w')).toBe(true); 
  });

  it('слон бьёт по диагоналям и не бьёт по прямым', () => {
    
    const pieces = piecesOf('7k/8/8/8/8/8/8/2B5 w - - 0 1');

    
    expect(isSquareAttacked(pieces, 'b2', 'w')).toBe(true);
    expect(isSquareAttacked(pieces, 'h6', 'w')).toBe(true);
    expect(isSquareAttacked(pieces, 'h1', 'w')).toBe(false); 
  });

  it('чужая фигура на луче закрывает, а не даёт атаку', () => {
    
    const pieces = piecesOf('r7/p7/8/8/8/8/8/K7 b - - 0 1');

    
    expect(isSquareAttacked(pieces, 'a1', 'b')).toBe(false);
    expect(isSquareAttacked(pieces, 'a7', 'b')).toBe(true); 
  });

  it('ферзь бьёт и по прямым, и по диагоналям', () => {
    
    const pieces = piecesOf('7k/8/8/8/8/8/8/Q7 w - - 0 1');

    
    expect(isSquareAttacked(pieces, 'a8', 'w')).toBe(true);
    expect(isSquareAttacked(pieces, 'h1', 'w')).toBe(true);
    expect(isSquareAttacked(pieces, 'd4', 'w')).toBe(true);
    expect(isSquareAttacked(pieces, 'h8', 'w')).toBe(true); 
    expect(isSquareAttacked(pieces, 'b3', 'w')).toBe(false);
  });

  it('король бьёт только соседние клетки', () => {
    
    const pieces = piecesOf('8/8/8/8/8/8/4k3/4K3 w - - 0 1');

    
    expect(isSquareAttacked(pieces, 'e2', 'w')).toBe(true);
    expect(isSquareAttacked(pieces, 'd2', 'w')).toBe(true); 
    expect(isSquareAttacked(pieces, 'e3', 'w')).toBe(false); 
    expect(isSquareAttacked(pieces, 'd2', 'b')).toBe(true);
    expect(isSquareAttacked(pieces, 'e3', 'b')).toBe(true);
    expect(isSquareAttacked(pieces, 'e4', 'b')).toBe(false);
  });
});

describe('Атака клетки: сверка с chess.js', () => {
  
  it('совпадает с chess.js на всех 64 клетках обеих сторон', () => {
    
    const fens = [
      DEFAULT_POSITION,
      'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 0 1',
      'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 4 4',
      '8/8/8/8/8/8/8/K6k w - - 0 1',
    ];

    for (const fen of fens) {
      const pieces = piecesOf(fen);
      const chess = new Chess(fen);
      for (const square of SQUARES) {
        for (const side of ['w', 'b'] as SetupSide[]) {
          
          expect(isSquareAttacked(pieces, square, side)).toBe(
            chess.attackers(square, side).length > 0,
          );
        }
      }
    }
  });
});
