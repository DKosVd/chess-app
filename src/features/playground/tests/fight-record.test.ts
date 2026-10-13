import { describe, expect, it } from 'vitest';
import { START_FEN } from '@/features/playground/constants';
import {
  fightPgnOf,
  moveUciOf,
  resumeFightFor,
  snapshotOf,
  uciLineOf,
} from '@/features/playground/utils/fight-record';
import type { FightSnapshot } from '@/features/playground/hooks/fight-store';




const PROMOTION_FEN = '8/P6k/8/8/8/8/8/K7 w - - 0 1';

describe('Линия боя: SAN → UCI', () => {
  it('обычные ходы переводятся в UCI', () => {
    
    expect(uciLineOf(START_FEN, ['e4', 'e5', 'Nf3'])).toEqual(['e2e4', 'e7e5', 'g1f3']);
  });

  it('превращение переводится с фигурой', () => {
    
    expect(uciLineOf(PROMOTION_FEN, ['a8=Q'])).toEqual(['a7a8q']);
    expect(moveUciOf({ from: 'e7', to: 'e8', promotion: 'q' })).toBe('e7e8q');
    expect(moveUciOf({ from: 'e2', to: 'e4' })).toBe('e2e4');
  });

  it('битый ход обрывает линию: дальше продолжать нечего', () => {
    
    expect(uciLineOf(START_FEN, ['e4', 'не ход', 'e5'])).toEqual(['e2e4']);
  });

  it('пустая линия — пустой список', () => {
    
    expect(uciLineOf(START_FEN, [])).toEqual([]);
  });
});

describe('Снимок боя', () => {
  it('собирает босса, сторону, линию и потраченный ход назад', () => {
    
    const moves = ['e2e4'];
    const snapshot = snapshotOf('larisa-rook', 'b', moves, true);

    
    expect(snapshot).toEqual({ bossId: 'larisa-rook', side: 'b', moves: ['e2e4'], undone: true });
    moves.push('e7e5');
    expect(snapshot.moves).toEqual(['e2e4']);
  });

  it('продолжаем только партию того же босса', () => {
    
    const fight: FightSnapshot = { bossId: 'cyclop-22', side: 'w', moves: ['e2e4'], undone: false };

    
    expect(resumeFightFor(fight, 'cyclop-22')).toEqual({
      side: 'w',
      moves: ['e2e4'],
      undone: false,
    });
    expect(resumeFightFor(fight, 'gosha-gambit')).toEqual({ side: null, moves: [], undone: false });
    expect(resumeFightFor(null, 'cyclop-22')).toEqual({ side: null, moves: [], undone: false });
  });

  it('линия продолжения копируется: правка записи не меняет бой', () => {
    
    const fight: FightSnapshot = { bossId: 'cyclop-22', side: 'b', moves: ['e2e4'], undone: true };

    
    const resume = resumeFightFor(fight, 'cyclop-22');
    resume.moves.push('e7e5');

    
    expect(fight.moves).toEqual(['e2e4']);
  });
});

describe('PGN для разбора', () => {
  it('собирает партию по сыгранной линии', () => {
    
    const pgn = fightPgnOf(START_FEN, ['e4', 'e5', 'Nf3']);

    
    expect(pgn).toContain('1. e4 e5 2. Nf3');
  });

  it('битая линия — не ссылка, а `null`', () => {
    
    expect(fightPgnOf(START_FEN, ['e4', 'не ход'])).toBeNull();
  });
});
