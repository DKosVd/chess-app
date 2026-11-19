import { describe, expect, it } from 'vitest';
import { addDaysIso, startOfWeekIso, streakWeek } from './streak-week';


describe('Неделя стрика', () => {
  it('находит понедельник и переносит дату через границу месяца', () => {
    expect(startOfWeekIso('2026-11-19')).toBe('2026-11-16');
    expect(startOfWeekIso('2026-11-16')).toBe('2026-11-16');
    expect(addDaysIso('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDaysIso('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('красит последние дни серии и оставляет прочие тренировки тихими', () => {
    const days = streakWeek(
      [
        { date: '2026-11-16' },
        { date: '2026-11-17' },
        { date: '2026-11-18' },
        { date: '2026-11-19' },
      ],
      3,
      '2026-11-19',
    );

    expect(days.map((day) => day.state)).toEqual([
      'trained',
      'streak',
      'streak',
      'streak',
      'future',
      'future',
      'future',
    ]);
    expect(days.map((day) => day.iso)).toEqual([
      '2026-11-16',
      '2026-11-17',
      '2026-11-18',
      '2026-11-19',
      '2026-11-20',
      '2026-11-21',
      '2026-11-22',
    ]);
    expect(days[3]?.isToday).toBe(true);
  });

  it('без серии показывает только факты тренировок', () => {
    const days = streakWeek([{ date: '2026-11-17' }], 0, '2026-11-19');

    expect(days[1]?.state).toBe('trained');
    expect(days.filter((day) => day.state === 'streak')).toHaveLength(0);
  });

  it('серия может закончиться вчера, если сегодня ещё не тренировался', () => {
    const days = streakWeek([{ date: '2026-11-17' }, { date: '2026-11-18' }], 2, '2026-11-19');

    expect(days[1]?.state).toBe('streak');
    expect(days[2]?.state).toBe('streak');
    expect(days[3]?.state).toBe('empty');
  });
});
