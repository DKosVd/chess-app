import { describe, expect, it } from 'vitest';
import type { SolvedAttempt } from '@/features/session/utils/position-solver';
import {
  isErroredAttempt,
  isHintedAttempt,
  isPuzzleWin,
} from '@/features/puzzles/hooks/use-puzzle-run';




function attempt(overrides: Partial<SolvedAttempt> = {}): SolvedAttempt {
  return {
    result: 'SOLVED',
    hadError: false,
    hintPieceUsed: false,
    hintMoveUsed: false,
    wrongMoves: [],
    attemptCount: 1,
    pathNodeIds: ['n1'],
    timeSpentSeconds: 5,
    ...overrides,
  };
}

describe('Пазлы: зачёт попытки', () => {
  it('зачитывает чистое решение и снимает зачёт за ошибку по пути', () => {
    
    expect(isPuzzleWin(attempt())).toBe(true);
    expect(
      isPuzzleWin(attempt({ result: 'SOLVED_AFTER_ERROR', hadError: true, wrongMoves: ['e2e3'] })),
    ).toBe(false);
  });

  it('признак ошибки один — им итог выбирает текст «была ошибка»', () => {
    
    expect(isErroredAttempt(attempt())).toBe(false);
    expect(isErroredAttempt(attempt({ result: 'SOLVED_AFTER_ERROR', hadError: true }))).toBe(true);
  });

  it('снимает зачёт за любую подсказку: и «фигура», и «показать ход»', () => {
    
    expect(isPuzzleWin(attempt({ result: 'SOLVED_WITH_HELP', hintPieceUsed: true }))).toBe(false);
    expect(isPuzzleWin(attempt({ result: 'SOLVED_WITH_HELP', hintMoveUsed: true }))).toBe(false);
  });

  it('сдача не зачитывается, даже если подсказок не было', () => {
    
    expect(isPuzzleWin(attempt({ result: 'SKIPPED', attemptCount: 0, pathNodeIds: [] }))).toBe(
      false,
    );
  });

  it('признак подсказки один на оба вида помощи', () => {
    
    expect(isHintedAttempt(attempt())).toBe(false);
    expect(isHintedAttempt(attempt({ hintPieceUsed: true }))).toBe(true);
    expect(isHintedAttempt(attempt({ hintMoveUsed: true }))).toBe(true);
  });
});
