import type { DailyRatingChange } from '@/api/progress';
import { todayIsoDate } from '@/lib/today-iso';


export type StreakDayState = 'streak' | 'trained' | 'empty' | 'future';


export interface StreakWeekDay {
  
  iso: string;
  
  weekdayIndex: number;
  dayOfMonth: number;
  state: StreakDayState;
  isToday: boolean;
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;


function parseIso(iso: string): Date | null {
  const match = ISO_DATE.exec(iso);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}


function toIso(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}


export function startOfWeekIso(today: string): string {
  const date = parseIso(today);
  if (!date) return today;

  const weekday = date.getDay() || 7; 
  date.setDate(date.getDate() - weekday + 1);
  return toIso(date);
}


export function addDaysIso(iso: string, days: number): string {
  const date = parseIso(iso);
  if (!date) return iso;

  date.setDate(date.getDate() + days);
  return toIso(date);
}


export function streakWeek(
  history: readonly Pick<DailyRatingChange, 'date'>[],
  streak: number,
  today: string = todayIsoDate(),
): StreakWeekDay[] {
  const trainedDates = new Set(
    history.map((point) => point.date).filter((date) => ISO_DATE.test(date)),
  );
  const latestTrained = [...trainedDates]
    .filter((date) => date <= today)
    .sort()
    .pop();
  const streakDates = new Set<string>();

  for (let index = 0; index < Math.max(0, Math.floor(streak)); index += 1) {
    if (latestTrained) streakDates.add(addDaysIso(latestTrained, -index));
  }

  const weekStart = startOfWeekIso(today);

  return Array.from({ length: 7 }, (_, weekdayIndex) => {
    const iso = addDaysIso(weekStart, weekdayIndex);
    const state: StreakDayState =
      iso > today
        ? 'future'
        : streakDates.has(iso)
          ? 'streak'
          : trainedDates.has(iso)
            ? 'trained'
            : 'empty';

    return {
      iso,
      weekdayIndex,
      dayOfMonth: Number(iso.slice(8, 10)),
      state,
      isToday: iso === today,
    };
  });
}
