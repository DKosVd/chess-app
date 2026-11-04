import { describe, expect, it } from 'vitest';
import {
  ACCEPT_LOSS_CP,
  INTUITION_MISTAKE_CP,
  INTUITION_REFERENCE_CP,
  judgeEval,
  judgeIntuition,
  judgeMove,
} from '@/features/drills/utils/verdict';




const REFERENCE = new Set(['g5f6']);

describe('Вердикт хода: эталон главный', () => {
  it('ход совпал с эталоном — верно, даже если движок считает иначе', () => {
    const verdict = judgeMove({
      playedUci: 'g5f6',
      expected: REFERENCE,
      engineBestUci: 'c3d5',
      lossCp: 260,
    });

    expect(verdict).toEqual({ correct: true, source: 'server', lossCp: 260 });
  });

  it('эталон есть, движка нет: вердикт без слова «ошибка» — источник unchecked', () => {
    const verdict = judgeMove({
      playedUci: 'e2e4',
      expected: REFERENCE,
      engineBestUci: null,
      lossCp: null,
    });

    
    
    expect(verdict).toEqual({ correct: false, source: 'unchecked', lossCp: null });
  });
});

describe('Вердикт хода: движок оценивает расхождение', () => {
  it('ход не эталон, но это лучший ход движка — верно', () => {
    const verdict = judgeMove({
      playedUci: 'c3d5',
      expected: REFERENCE,
      engineBestUci: 'c3d5',
      lossCp: 0,
    });

    expect(verdict).toEqual({ correct: true, source: 'engine', lossCp: 0 });
  });

  it('потеря в пределах допуска — верно, ровно на границе включительно', () => {
    const within = judgeMove({
      playedUci: 'c3d5',
      expected: REFERENCE,
      engineBestUci: 'e4e5',
      lossCp: ACCEPT_LOSS_CP,
    });
    const over = judgeMove({
      playedUci: 'c3d5',
      expected: REFERENCE,
      engineBestUci: 'e4e5',
      lossCp: ACCEPT_LOSS_CP + 1,
    });

    expect(within).toEqual({ correct: true, source: 'tolerance', lossCp: ACCEPT_LOSS_CP });
    expect(over).toEqual({ correct: false, source: 'engine', lossCp: ACCEPT_LOSS_CP + 1 });
  });

  it('ход не эталон и теряет много — ошибка с оценкой потери', () => {
    const verdict = judgeMove({
      playedUci: 'c3d5',
      expected: REFERENCE,
      engineBestUci: 'e4e5',
      lossCp: 180,
    });

    expect(verdict).toEqual({ correct: false, source: 'engine', lossCp: 180 });
  });
});

describe('Вердикт оценки (EVAL)', () => {
  it('движок не ответил — судим по эталону категорий', () => {
    expect(judgeEval({ picked: 'equal', stored: 'equal', engineCategory: null })).toMatchObject({
      correct: true,
      score: 1,
      source: 'stored',
      revalidate: false,
    });
    expect(judgeEval({ picked: 'slight', stored: 'equal', engineCategory: null })).toMatchObject({
      correct: false,
      score: 0.5,
      source: 'stored',
    });
  });

  it('движок подтвердил эталон — правило как раньше', () => {
    expect(judgeEval({ picked: 'equal', stored: 'equal', engineCategory: 'equal' })).toMatchObject({
      correct: true,
      score: 1,
      source: 'engine',
      revalidate: false,
    });
  });

  it('эталон сомнительный: принимаем категорию движка и помечаем позицию', () => {
    const byEngine = judgeEval({
      picked: 'bigEdge',
      stored: 'slight',
      engineCategory: 'bigEdge',
    });
    const byStored = judgeEval({
      picked: 'slight',
      stored: 'slight',
      engineCategory: 'bigEdge',
    });

    
    expect(byEngine).toMatchObject({ correct: true, score: 1, revalidate: true });
    
    expect(byStored).toMatchObject({ correct: true, score: 1, revalidate: true });
  });

  it('мимо обеих категорий — частичный балл по лучшей из них', () => {
    const verdict = judgeEval({
      picked: 'losing',
      stored: 'slight',
      engineCategory: 'bigEdge',
    });

    
    expect(verdict.correct).toBe(false);
    expect(verdict.score).toBeLessThanOrEqual(0.5);
    expect(verdict.revalidate).toBe(true);
  });
});


describe('Вердикт «Интуиции»: судит потеря движка', () => {
  it('потеря до 0.3 пешки включительно — эталонный ход', () => {
    expect(
      judgeIntuition({
        playedUci: 'g5f6',
        expected: REFERENCE,
        lossCp: INTUITION_REFERENCE_CP,
      }),
    ).toEqual({ correct: true, source: 'engine', lossCp: INTUITION_REFERENCE_CP });
  });

  it('потеря 0.3–0.5 — не ошибка, но и не эталон: засчитываем в допуске', () => {
    const above = judgeIntuition({
      playedUci: 'g5f6',
      expected: REFERENCE,
      lossCp: INTUITION_REFERENCE_CP + 1,
    });
    const edge = judgeIntuition({
      playedUci: 'g5f6',
      expected: REFERENCE,
      lossCp: INTUITION_MISTAKE_CP,
    });

    expect(above).toEqual({
      correct: true,
      source: 'tolerance',
      lossCp: INTUITION_REFERENCE_CP + 1,
    });
    
    expect(edge).toEqual({
      correct: true,
      source: 'tolerance',
      lossCp: INTUITION_MISTAKE_CP,
    });
  });

  it('потеря больше 0.5 — ошибка, даже если ход совпал с эталоном сервера', () => {
    const verdict = judgeIntuition({
      playedUci: 'g5f6',
      expected: REFERENCE,
      lossCp: INTUITION_MISTAKE_CP + 1,
    });

    expect(verdict).toEqual({
      correct: false,
      source: 'engine',
      lossCp: INTUITION_MISTAKE_CP + 1,
    });
  });

  it('без движка эталон принимаем, а расхождение — честно «не проверил»', () => {
    
    expect(judgeIntuition({ playedUci: 'g5f6', expected: REFERENCE, lossCp: null })).toEqual({
      correct: true,
      source: 'server',
      lossCp: null,
    });
    
    expect(judgeIntuition({ playedUci: 'e2e4', expected: REFERENCE, lossCp: null })).toEqual({
      correct: false,
      source: 'unchecked',
      lossCp: null,
    });
  });
});
