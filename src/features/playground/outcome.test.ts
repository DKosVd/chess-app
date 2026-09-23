import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { START_FEN } from './constants';
import { outcomeOf, outcomeOfLine, resignOutcome } from './outcome';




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
    
    expect(resignOutcome()).toEqual({ kind: 'win', reason: 'resign' });
  });
});

describe('Итог по линии партии', () => {
  it('идущая партия — без итога', () => {
    
    expect(outcomeOfLine(START_FEN, ['e4', 'Nc6'], 'w')).toBeNull();
  });

  it('мат в линии виден: позиция собирается по ходам', () => {
    
    const outcome = outcomeOfLine(START_FEN, ['f3', 'e5', 'g4', 'Qh4#'], 'w');

    
    expect(outcome).toEqual({ kind: 'loss', reason: 'checkmate' });
  });

  it('повтор в линии виден — из одной позиции FEN его не собрать', () => {
    
    const outcome = outcomeOfLine(
      START_FEN,
      ['Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1', 'Ng8'],
      'w',
    );

    
    expect(outcome).toEqual({ kind: 'draw', reason: 'repetition' });
  });

  it('битый ход в линии — итога нет: запись не закрывает бой', () => {
    
    expect(outcomeOfLine(START_FEN, ['e4', 'не ход'], 'w')).toBeNull();
  });
});
