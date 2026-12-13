import { describe, expect, it } from 'vitest';
import { questDayEnd, questTimeLeft } from '@/features/gamification/utils/quest-time';

describe('Срок задания по дню набора', () => {
  it('конец дня — полночь следующего дня в локальной зоне', () => {
    const end = questDayEnd('2026-12-13');

    expect(end?.getFullYear()).toBe(2026);
    expect(end?.getMonth()).toBe(11);
    expect(end?.getDate()).toBe(14);
    expect(end?.getHours()).toBe(0);
  });

  it('считает часы до конца дня: «22 ч» в полдень', () => {
    expect(questTimeLeft('2026-12-13', new Date(2026, 11, 13, 12, 0))).toEqual({
      kind: 'hours',
      value: 12,
    });
  });

  it('меньше часа — минуты, больше суток — дни', () => {
    expect(questTimeLeft('2026-12-13', new Date(2026, 11, 13, 23, 30))).toEqual({
      kind: 'minutes',
      value: 30,
    });
    
    expect(questTimeLeft('2026-12-20', new Date(2026, 11, 13, 12, 0))).toEqual({
      kind: 'days',
      value: 8,
    });
  });

  it('срок вышел или дата не разобралась — срока нет', () => {
    expect(questTimeLeft('2026-12-10', new Date(2026, 11, 13, 12, 0))).toBeNull();
    expect(questTimeLeft('', new Date(2026, 11, 13, 12, 0))).toBeNull();
    expect(questTimeLeft(undefined, new Date(2026, 11, 13, 12, 0))).toBeNull();
    expect(questTimeLeft('не дата', new Date(2026, 11, 13, 12, 0))).toBeNull();
  });
});
