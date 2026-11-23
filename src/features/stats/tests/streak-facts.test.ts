import { describe, expect, it } from 'vitest';
import { streakFacts, streakMonths } from '@/features/stats/utils/streak-facts';

describe('streakFacts', () => {
  it('считает уникальные дни и сумму позиций', () => {
    const facts = streakFacts([
      { date: '2026-11-20', ratedPositions: 3 },
      { date: '2026-11-20', ratedPositions: 2 },
      { date: '2026-11-18', ratedPositions: 4 },
    ]);

    expect(facts).toEqual({ trainingDays: 2, positions: 9 });
  });

  it('пустая история — без дней и позиций', () => {
    expect(streakFacts([])).toEqual({ trainingDays: 0, positions: 0 });
  });

  it('нечитаемую дату не считает тренировкой', () => {
    const facts = streakFacts([{ date: 'вчера', ratedPositions: 5 }]);

    expect(facts.trainingDays).toBe(0);
    expect(facts.positions).toBe(5);
  });
});

describe('streakMonths', () => {
  it('строит месяцы из истории, свежие — первыми', () => {
    const months = streakMonths([
      { date: '2026-10-31', ratedPositions: 3 },
      { date: '2026-11-02', ratedPositions: 2 },
      { date: '2026-11-20', ratedPositions: 4 },
    ]);

    expect(months.map((month) => month.key)).toEqual(['2026-11', '2026-10']);
    expect(months[0]?.trainedDays).toBe(2);
    expect(months[0]?.days[1]).toMatchObject({ day: 2, trained: true });
    expect(months[0]?.days[2]).toMatchObject({ day: 3, trained: false });
  });

  it('ставит пустые клетки до первого дня недели', () => {
    const [month] = streakMonths([{ date: '2026-11-01', ratedPositions: 1 }]);

    
    expect(month?.leading).toBe(6);
  });
});
