import { beforeEach, describe, expect, it } from 'vitest';
import { drillStats, recordDrillAttempt, resetDrillState } from './drills';




const INTUITION_ID = 'd1000000-0000-4000-8000-000000000001';
const INTUITION_SECOND_ID = 'd1000000-0000-4000-8000-000000000002';

describe('Моки дриллов: статистика вида', () => {
  beforeEach(() => {
    resetDrillState();
  });

  it('вид без попыток отдаёт нули, а не NaN и не стартовый рейтинг', () => {
    
    const stats = drillStats('user-1');

    
    expect(stats).toHaveLength(4);
    expect(stats.every((item) => item.attempted === 0 && item.percentCorrect === 0)).toBe(true);
  });

  it('верный ответ считается попыткой и верным решением', () => {
    
    const response = recordDrillAttempt('user-1', INTUITION_ID, { correct: true });

    
    expect(response).toMatchObject({
      applied: true,
      attempted: 1,
      correct: 1,
      percentCorrect: 100,
    });
    expect(drillStats('user-1').find((item) => item.kind === 'INTUITION')).toMatchObject({
      attempted: 1,
      correct: 1,
      percentCorrect: 100,
    });
  });

  it('неверный ответ попытку считает, а верное решение — нет', () => {
    
    const response = recordDrillAttempt('user-1', INTUITION_ID, { correct: false });

    
    expect(response).toMatchObject({ attempted: 1, correct: 0, percentCorrect: 0 });
  });

  it('частичный балл от половины зачитывается как верное решение', () => {
    
    recordDrillAttempt('user-1', INTUITION_ID, { score: 0.5 });
    const response = recordDrillAttempt('user-1', INTUITION_SECOND_ID, { score: 0.2 });

    
    expect(response).toMatchObject({ attempted: 2, correct: 1, percentCorrect: 50 });
  });

  it('точность округляется до целого процента', () => {
    
    recordDrillAttempt('user-1', INTUITION_ID, { correct: true });
    recordDrillAttempt('user-1', INTUITION_SECOND_ID, { correct: true });
    const response = recordDrillAttempt('user-1', 'd1000000-0000-4000-8000-000000000003', {
      correct: false,
    });

    
    expect(response).toMatchObject({ attempted: 3, correct: 2, percentCorrect: 67 });
  });

  it('пропуск карточки в статистику не идёт', () => {
    
    const response = recordDrillAttempt('user-1', INTUITION_ID, {});

    
    expect(response).toMatchObject({ applied: false, attempted: 0, correct: 0, percentCorrect: 0 });
    expect(drillStats('user-1').find((item) => item.kind === 'INTUITION')?.attempted).toBe(0);
  });

  it('неизвестная карточка — null (handler отвечает 404)', () => {
    expect(recordDrillAttempt('user-1', 'нет-такой', { correct: true })).toBeNull();
  });

  it('сброс состояния (тесты) чистит статистику', () => {
    
    recordDrillAttempt('user-1', INTUITION_ID, { correct: true });

    
    resetDrillState();

    
    expect(drillStats('user-1').every((item) => item.attempted === 0)).toBe(true);
  });

  it('статистика считается по пользователю, а не общая', () => {
    
    recordDrillAttempt('user-1', INTUITION_ID, { correct: true });

    
    expect(drillStats('user-2').every((item) => item.attempted === 0)).toBe(true);
  });
});
