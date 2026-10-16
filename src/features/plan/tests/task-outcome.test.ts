import { describe, expect, it } from 'vitest';
import { outcomeOfAttempt } from '@/features/plan/utils/task-outcome';


describe('Итог задачи по результату попытки', () => {
  it('решение — с подсказкой, с ошибкой и чистое', () => {
    expect(outcomeOfAttempt('SOLVED')).toBe('SOLVED');
    expect(outcomeOfAttempt('SOLVED_WITH_HELP')).toBe('SOLVED');
    expect(outcomeOfAttempt('SOLVED_AFTER_ERROR')).toBe('SOLVED');
  });

  it('пропуск остаётся пропуском: его человек выбрал сам', () => {
    expect(outcomeOfAttempt('SKIPPED')).toBe('SKIPPED');
  });

  it('провал — не решение и не пропуск', () => {
    expect(outcomeOfAttempt('FAILED')).toBe('FAILED');
  });
});
