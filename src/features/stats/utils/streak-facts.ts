import type { DailyRatingChange } from '@/api/progress';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface StreakFacts {
  
  trainingDays: number;
  
  positions: number;
}

export interface StreakMonthDay {
  day: number;
  iso: string;
  trained: boolean;
}

export interface StreakMonth {
  
  key: string;
  year: number;
  
  month: number;
  
  leading: number;
  days: StreakMonthDay[];
  trainedDays: number;
}

function trainedDates(history: readonly Pick<DailyRatingChange, 'date' | 'ratedPositions'>[]): {
  dates: Set<string>;
  positions: number;
} {
  const dates = new Set<string>();
  let positions = 0;

  for (const point of history) {
    if (ISO_DATE.test(point.date)) dates.add(point.date);
    positions += Number.isFinite(point.ratedPositions) ? point.ratedPositions : 0;
  }

  return { dates, positions };
}


export function streakFacts(
  history: readonly Pick<DailyRatingChange, 'date' | 'ratedPositions'>[],
): StreakFacts {
  const { dates, positions } = trainedDates(history);
  return { trainingDays: dates.size, positions };
}


export function streakMonths(
  history: readonly Pick<DailyRatingChange, 'date' | 'ratedPositions'>[],
): StreakMonth[] {
  const { dates } = trainedDates(history);
  const keys = new Set([...dates].map((date) => date.slice(0, 7)));

  return [...keys]
    .sort()
    .reverse()
    .map((key) => {
      const year = Number(key.slice(0, 4));
      const month = Number(key.slice(5, 7));
      const leading = (new Date(year, month - 1, 1).getDay() + 6) % 7;
      const daysInMonth = new Date(year, month, 0).getDate();
      const days = Array.from({ length: daysInMonth }, (_, index) => {
        const day = index + 1;
        const iso = `${key}-${String(day).padStart(2, '0')}`;
        return { day, iso, trained: dates.has(iso) };
      });

      return {
        key,
        year,
        month,
        leading,
        days,
        trainedDays: days.filter((day) => day.trained).length,
      };
    });
}
