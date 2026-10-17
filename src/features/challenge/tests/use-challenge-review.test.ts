import { describe, expect, it } from 'vitest';
import type { LichessPuzzleCard } from '@/api/challenge';
import type { ChallengePuzzleResult } from '@/features/challenge/constants';
import { challengeReviewRows } from '@/features/challenge/hooks/use-challenge-review';




const CARD: LichessPuzzleCard = {
  puzzleId: 'rev1x',
  fen: '6k1/5ppp/8/8/8/8/1R6/R5K1 b - - 0 1',
  moves: 'g8h8 a1a8',
  rating: 1600,
};


const START_FEN = '7k/5ppp/8/8/8/8/1R6/R5K1 w - - 0 2';


const START_POSITION_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';


function played(
  overrides: Pick<ChallengePuzzleResult, 'sans'> & Partial<ChallengePuzzleResult>,
): ChallengePuzzleResult {
  return {
    puzzle: CARD,
    startFen: START_FEN,
    number: 1,
    result: 'wrong',
    playedSan: null,
    expectedSan: null,
    ...overrides,
  };
}

describe('Строки разбора челленджа', () => {
  it('линия из одного хода: ссылка ведёт на позицию старта, без PGN', () => {
    
    const rows = challengeReviewRows([
      played({ sans: ['Ra8#'], playedSan: 'Ra8#', expectedSan: 'Ra8#' }),
    ]);

    
    expect(rows[0]?.target).toEqual({ fen: START_FEN });
    expect(rows[0]?.target.fen).not.toBe(CARD.fen);
    
    expect(rows[0]?.number).toBe(1);
    expect(rows[0]?.verdict).toBe('wrong');
    expect(rows[0]?.playedSan).toBe('Ra8#');
    expect(rows[0]?.expectedSan).toBe('Ra8#');
  });

  it('длинная линия: последний ход в ссылку не идёт, база — стартовая позиция', () => {
    
    
    const rows = challengeReviewRows([
      played({ sans: ['e4', 'e5', 'Nf3'], startFen: START_POSITION_FEN }),
    ]);

    
    const pgn = rows[0]?.target.pgn ?? '';
    expect(pgn).toContain('e4');
    expect(pgn).toContain('e5');
    expect(pgn).not.toContain('Nf3');
    expect(rows[0]?.target.fen).toBe(START_POSITION_FEN);
  });

  it('решённый пазл без ходов: остаётся одна позиция, ссылка рабочая', () => {
    
    const rows = challengeReviewRows([played({ sans: [], result: 'correct' })]);

    
    expect(rows[0]?.target).toEqual({ fen: START_FEN });
    expect(rows[0]?.verdict).toBe('correct');
    expect(rows[0]?.number).toBe(1);
  });

  it('«Пропустить» — ошибка: хода нет, но вердикт `wrong` и верный ход показан', () => {
    
    
    const rows = challengeReviewRows([
      played({ sans: [], result: 'wrong', playedSan: null, expectedSan: 'Ra8#' }),
    ]);

    
    expect(rows[0]?.verdict).toBe('wrong');
    expect(rows[0]?.playedSan).toBeNull();
    expect(rows[0]?.expectedSan).toBe('Ra8#');
  });
});
