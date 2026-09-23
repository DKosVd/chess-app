import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { isWin, outcomeOf, resignOutcome } from './outcome';




const MATED_WHITE = 'rnb1kbnr/pppppppp/8/8/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';

describe('Итог по позиции', () => {
  it('мат: проигрывает сторона, чей ход', () => {
    
    const chess = new Chess(MATED_WHITE);

    
    expect(outcomeOf(chess, 'w')).toEqual({ kind: 'loss', reason: 'checkmate' });
    expect(outcomeOf(chess, 'b')).toEqual({ kind: 'win', reason: 'checkmate' });
  });

  it('пат — ничья, а не поражение того, кто не может ходить', () => {
    
    const chess = new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');

    
    expect(outcomeOf(chess, 'w')).toEqual({ kind: 'draw', reason: 'stalemate' });
    expect(outcomeOf(chess, 'b')).toEqual({ kind: 'draw', reason: 'stalemate' });
  });

  it('недостаток материала — ничья в обе стороны', () => {
    
    const chess = new Chess('8/8/4k3/8/8/4K3/8/8 w - - 0 1');

    
    expect(outcomeOf(chess, 'w')?.reason).toBe('material');
    expect(outcomeOf(chess, 'b')?.kind).toBe('draw');
  });

  it('50 ходов без взятий и ходов пешкой — ничья', () => {
    
    const chess = new Chess('8/8/8/3qk3/3K4/8/8/8 w - - 100 60');

    
    expect(outcomeOf(chess, 'w')).toEqual({ kind: 'draw', reason: 'fifty' });
  });

  it('троекратный повтор — ничья', () => {
    
    const chess = new Chess();
    for (const uci of ['g1f3', 'g8f6', 'f3g1', 'f6g8', 'g1f3', 'g8f6', 'f3g1', 'f6g8']) {
      chess.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
      });
    }

    
    expect(outcomeOf(chess, 'w')).toEqual({ kind: 'draw', reason: 'repetition' });
  });

  it('партия продолжается — итога нет', () => {
    
    expect(outcomeOf(new Chess(), 'w')).toBeNull();
  });
});

describe('Сдача босса', () => {
  it('сдача — победа игрока, а не ничья по правилам', () => {
    
    const outcome = resignOutcome();

    
    expect(outcome).toEqual({ kind: 'win', reason: 'resign' });
    expect(isWin(outcome)).toBe(true);
  });

  it('победа — только победа: ничья и поражение лестницу не двигают', () => {
    
    expect(isWin({ kind: 'draw', reason: 'stalemate' })).toBe(false);
    expect(isWin({ kind: 'loss', reason: 'checkmate' })).toBe(false);
    expect(isWin(null)).toBe(false);
  });
});
