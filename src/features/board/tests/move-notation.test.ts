import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { longAlgebraic, moveNotationText } from '@/features/board/utils/move-notation';




function move(fen: string, san: string): { san: string; uci: string } {
  const game = new Chess(fen);
  const played = game.move(san);
  return { san: played.san, uci: `${played.from}${played.to}${played.promotion ?? ''}` };
}

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

describe('Запись хода: полная (с клетками)', () => {
  it('ход фигурой печатается фигурой и клетками: Ng1-f3', () => {
    
    const knight = move(START, 'Nf3');

    
    expect(longAlgebraic(knight.san, knight.uci)).toBe('Ng1-f3');
  });

  it('ход пешкой — двумя клетками с тире: e2-e4', () => {
    
    const pawn = move(START, 'e4');

    
    expect(longAlgebraic(pawn.san, pawn.uci)).toBe('e2-e4');
  });

  it('взятие пишется крестом, а не тире: e4xd5', () => {
    
    const game = new Chess(START);
    game.move('e4');
    game.move('d5');
    const capture = move(game.fen(), 'exd5');

    
    expect(longAlgebraic(capture.san, capture.uci)).toBe('e4xd5');
  });

  it('шах и мат остаются хвостом записи, а фигура — в начале', () => {
    
    const game = new Chess(START);
    game.move('f3');
    game.move('e5');
    game.move('g4');
    const mate = move(game.fen(), 'Qh4');

    
    expect(longAlgebraic(mate.san, mate.uci)).toBe('Qd8-h4#');
  });

  it('превращение печатается со знаком равно, шах остаётся: e7-e8=Q+', () => {
    
    const promotion = move('k7/4P3/8/8/8/8/8/4K3 w - - 0 1', 'e8Q');

    
    expect(longAlgebraic(promotion.san, promotion.uci)).toBe('e7-e8=Q+');
  });

  it('рокировка остаётся записью SAN: 0-0 и 0-0-0', () => {
    
    const king = move('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'O-O');
    const queen = move('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'O-O-O');

    
    expect(longAlgebraic(king.san, king.uci)).toBe('O-O');
    expect(longAlgebraic(queen.san, queen.uci)).toBe('O-O-O');
  });

  it('без клеток ход не теряется: печатается краткая запись', () => {
    
    expect(longAlgebraic('Nf3', undefined)).toBe('Nf3');
    expect(longAlgebraic('e4', 'e2')).toBe('e4');
  });
});

describe('Запись хода: выбор в списке', () => {
  it('краткая запись — SAN как есть, полная — с клетками', () => {
    
    expect(moveNotationText('Nf3', 'g1f3', 'short')).toBe('Nf3');
    expect(moveNotationText('Nf3', 'g1f3', 'long')).toBe('Ng1-f3');
  });
});
