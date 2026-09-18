import { describe, expect, it } from 'vitest';
import { DEMO_POSITIONS } from '@/mocks/data/positions';
import type { ChallengePuzzleResult } from './constants';
import { challengeReviewRows } from './use-challenge-review';




const [mateInOne, startPosition] = DEMO_POSITIONS;
if (!mateInOne || !startPosition) throw new Error('В сиде моков нет нужных позиций');


function played(
  overrides: Pick<ChallengePuzzleResult, 'sans'> & Partial<ChallengePuzzleResult>,
): ChallengePuzzleResult {
  return {
    puzzle: startPosition,
    number: 1,
    result: 'wrong',
    playedSan: null,
    expectedSan: null,
    ...overrides,
  };
}

describe('Строки разбора челленджа', () => {
  it('линия из одного хода: ссылка ведёт на позицию пазла, без PGN', () => {
    
    const rows = challengeReviewRows([
      played({ puzzle: mateInOne, sans: ['Qg7#'], playedSan: 'Qg7#', expectedSan: 'Qa1#' }),
    ]);

    
    expect(rows[0]?.target).toEqual({ fen: mateInOne.fen });
    expect(rows[0]?.wrong).toBe(true);
    expect(rows[0]?.playedSan).toBe('Qg7#');
    expect(rows[0]?.expectedSan).toBe('Qa1#');
  });

  it('длинная линия: последний ход в ссылку не идёт', () => {
    
    const rows = challengeReviewRows([played({ sans: ['e4', 'e5', 'Nf3'] })]);

    
    const pgn = rows[0]?.target.pgn ?? '';
    expect(pgn).toContain('e4');
    expect(pgn).toContain('e5');
    expect(pgn).not.toContain('Nf3');
    expect(rows[0]?.target.fen).toBe(startPosition.fen);
  });

  it('решённый пазл без ходов: остаётся одна позиция, ссылка рабочая', () => {
    
    const rows = challengeReviewRows([played({ sans: [], result: 'correct' })]);

    
    expect(rows[0]?.target).toEqual({ fen: startPosition.fen });
    expect(rows[0]?.wrong).toBe(false);
    expect(rows[0]?.number).toBe(1);
  });
});
